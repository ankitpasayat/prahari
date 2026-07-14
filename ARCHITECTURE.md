# Prahari platform — service boundaries & scaling map

*Written 2026-07-14, at PoC stage (192 cells, one AOI, two snapshots). This
document maps where the microservice boundaries **will** be and the trigger
that justifies each extraction. Until a trigger fires, everything stays a
modular monolith: at this stage service count is a cost, not an achievement —
every premature service adds a network boundary, a deploy pipeline, and a
failure mode to a product that doesn't have its first paying customer yet.*

## Current reality

```
ingest.py ──► embeddings.duckdb ──┬─► export_dashboard.py ─► webapp/src/data.ts (offline fallback)
                                  └─► server/ (FastAPI modular monolith)
                                        ├─ routers/geo        GET  /api/v1/aois
                                        ├─ routers/analytics  GET  /api/v1/aois/{id}/dashboard
                                        ├─ routers/vector     GET  /api/v1/aois/{id}/cells/{cid}/similar?k=
                                        └─ routers/alerts     GET  /alerts · POST /alerts/{cid}/ack
                                              │
webapp/ (React) ◄── live fetch, offline snapshot as fallback
```

The API monolith exists as of 2026-07-14, with modules named for the target
services. Reads come from DuckDB behind `server/store.py` (the seam that
becomes Postgres + pgvector); alert lifecycle state lives in sqlite behind
`server/alerts_repo.py` (the seam that becomes the alerts service). The React
app consumes the live API and falls back to the baked snapshot when no server
is reachable — the single-file offline build still works.

## Target platform services

Every one of the ten product dashboards is a **frontend skin** over the same
eight platform capabilities. Frontends are never microservices — they are
React apps calling shared APIs. The capabilities are the services:

| # | Service | Owns | Scales with | Extraction trigger — split it out when |
|---|---------|------|-------------|----------------------------------------|
| 1 | **ingest** | Sensor connectors (Sentinel-2/Clay today; Pixxel HSI, GalaxEye SAR, Cartosat/LISS later), scheduling, provenance | Data volume × sensor count | A **second sensor connector** lands, or ingest cadence goes monthly+ and batch windows collide with API traffic |
| 2 | **embeddings** | Model inference: Clay now, fine-tuned adapters for Indian sensors later. GPU-bound | Scene throughput; model count | The day we **generate** embeddings ourselves instead of downloading LGND's — GPU workloads never share a deployable with a CRUD API |
| 3 | **vector-index** | Similarity + change-vector queries (pgvector first; LanceDB/Milvus if needed) | Cells × epochs × tenants | > ~5M vectors, or first multi-tenant QPS contention, or p95 similarity query > 500 ms |
| 4 | **geo** | AOIs, parcels, corridors + chainage, admin boundaries (village/tehsil/ward), lease polygons. PostGIS | Tenant count, boundary datasets | Boundary/parcel data outgrows app Postgres, or two products need conflicting PostGIS versions/extensions |
| 5 | **analytics** | Change epochs, zonal aggregation, trajectories, seasonal envelopes, learned signatures ("quarry-ness") | AOI area × cadence × products | Batch jobs starve interactive queries — the classic OLAP/OLTP split |
| 6 | **alerts + workflow** | Flag → alert → acknowledge → inspect → resolve lifecycle, notifications, audit trail | Users × SLAs | **First paying SLA.** Uptime promises on alerting must not be hostage to a dashboard deploy |
| 7 | **imagery** | Before/after chips, tile serving, evidence exports | Storage + egress | First customer consuming chips at scale — egress cost and cache need isolation |
| 8 | **identity + tenancy + billing** | Orgs, roles, data-residency zones, usage metering | Tenant count | **Second paying tenant** (single-tenant pilots hardcode the org) |

## Product × service matrix

| Product | ingest | embed | vector | geo | analytics | alerts | imagery | identity |
|---|---|---|---|---|---|---|---|---|
| Land-Watch Console | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| District Change Atlas | ✓ | ✓ | | ✓ | ✓ | | | ✓ |
| Corridor Guard | ✓ | ✓ | | ✓ chainage | ✓ | ✓✓ | ✓ | ✓ |
| Property-Tax Leakage Finder | ✓ | ✓ | ✓ | ✓ parcels | ✓ | ✓ workflow | ✓ evidence | ✓ |
| Claims Verification Workbench | ✓ | ✓ | | ✓ parcels | ✓ trajectories | ✓ queue | ✓ | ✓ |
| Quarry & Mining Compliance | ✓ | ✓ | ✓ signatures | ✓ leases | ✓ | ✓ | ✓ | ✓ |
| Green-Cover Scorecard | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ |
| Lake & Water-Body Tracker | ✓ | ✓ | | ✓ | ✓ envelopes | ✓ | ✓ | ✓ |
| Asset Census Explorer | ✓ | ✓ | ✓✓ | ✓ | ✓ | | | ✓ |
| Sprawl & Growth Observatory | ✓ | ✓ | | ✓ | ✓✓ | | | ✓ |

Reading the columns: **every product needs ingest, embeddings, geo, analytics,
identity** — that's the platform. `alerts` is the first thing customers
actually pay for (seven of ten products). `vector-index` is load-bearing for
the similarity-driven products (Census, Tax, Quarry). The matrix is why the
ten dashboards are one company and not ten.

```mermaid
flowchart TB
  subgraph Frontends["React frontends (never services)"]
    LW[Land-Watch] --- CG[Corridor Guard] --- TX[Tax Finder] --- CV[Claims] --- more[...6 more]
  end
  GW[API gateway]
  Frontends --> GW
  subgraph Platform["Platform services (extracted on trigger)"]
    AL[alerts + workflow]
    AN[analytics]
    VI[vector-index]
    GEO[geo / PostGIS]
    IM[imagery]
    ID[identity · tenancy · billing]
  end
  GW --> AL & AN & VI & GEO & IM & ID
  subgraph Data["Data plane (batch, India-resident)"]
    IN[ingest connectors]
    EM[embeddings GPU]
    ST[(object store + Postgres/PostGIS/pgvector)]
  end
  IN --> EM --> ST
  AN --> ST
  VI --> ST
  IM --> ST
```

## What we adopt now (seams, not services)

1. **When the first server need arrives** (multi-user pilot, live alerts): one
   modular API monolith, modules named exactly as the eight services above.
   Modules talk through interfaces, never reach into each other's tables.
   **Runtime (decided 2026-07-14): Python everywhere.** FastAPI for the API
   layer, Python workers for ingest/embeddings/analytics — one toolchain, and
   the API sits in-process with the numpy/geo compute until scale forces the
   split. The React dashboards get their types from the OpenAPI schema
   (openapi-typescript codegen replaces the hand-written `types.ts` over
   time). A Node/TS API layer was considered and parked: shared TS types are
   nice, but not worth operating a second runtime at this stage.
2. **One Postgres** with PostGIS + pgvector, one schema per module — so
   extraction is "lift module + its schema," not surgery.
3. **Contracts are versioned**: `types.ts` becomes the OpenAPI schema for
   analytics v1. The React apps never see a database.
4. **Batch stays batch**: ingest/embedding/analytics run as workers from day
   one (same container, separate process) — that's the seam that later
   becomes services #1/#2/#5.

## Anti-goals at this stage

No Kubernetes, no service mesh, no message bus, no per-service repos, and no
gRPC while the whole platform fits in one process with workers. Each of these
is adopted the day its trigger fires, not before. A microservice we don't
operate yet is capability we ship faster; a microservice we operate too early
is ten deploys where one would do.

## Sequencing

Which seams harden first depends on the wedge (market research pending):
Corridor Guard pulls `geo` (chainage) + `alerts` first; Property-Tax pulls
`imagery` (evidence) + `workflow`; Asset Census pulls `vector-index`. The
platform table above doesn't change — only the build order does.
