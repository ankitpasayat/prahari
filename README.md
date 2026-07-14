# Prahari — land-change monitoring from satellite embeddings

**Prahari** (प्रहरी, *sentinel*) detects where the ground changed across an Indian
region — new construction, land clearing, encroachment — without downloading a
single satellite image. It compares open **geo-embedding vectors** between two
annual Sentinel-2 survey snapshots: a grid cell whose 1024-dimensional embedding
moved far in vector space changed on the ground. No labels, no model training,
no GPUs — one cosine distance per cell, and cosine similarity to sweep the
region for look-alikes of anything you find.

The dashboard is styled as a **Survey of India toposheet plate**, with a
first-class day/night mode:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-night.png">
  <img alt="Prahari Register of Changes — 192 cells over the Bengaluru North-East quadrant, flagged cells marked for inspection" src="docs/screenshots/dashboard-day.png">
</picture>

Selecting a flagged cell opens its record; **find similar** ranks every other
cell in the quadrant by cosine similarity and marks the top matches on the
plate — "show me everywhere else that looks like this":

![Similarity sweep — cell record for the top-ranked change with its ten nearest neighbours in embedding space](docs/screenshots/similarity-sweep.png)

## How it works

The pilot AOI is the Bengaluru North-East quadrant: 192 cells of 2560 m
(MajorTOM grid), June 2024 vs June 2025, from [LGND's open Clay v1.5
Sentinel-2 embeddings](https://source.coop/clay/lgnd-clay-v1-5-sentinel-2-l2a)
(CC-BY 4.0, 15.2B embeddings covering the whole Sentinel-2 archive).

```mermaid
flowchart LR
  SC[(Source Coop\nClay v1.5 parquet)] -->|pipeline/ingest.py| DB[(embeddings.duckdb)]
  DB -->|pipeline/analyze.py\ncosine Δ + kNN| DB
  DB --> API[FastAPI gateway\n/api/v1]
  DB -->|pipeline/export_dashboard.py| SNAP[baked snapshot\ndata.ts]
  API --> UI[React dashboard]
  SNAP -.offline fallback.-> UI
```

- **Change detection** — cosine distance between a cell's 2024 and 2025
  embeddings; cells beyond +2σ of the AOI mean are flagged for inspection.
- **Similarity search** — cosine similarity between one cell and every other
  cell in the same snapshot, served live by the API.
- **Alert workflow** — flagged cells carry an acknowledge lifecycle persisted
  server-side, the seed of the future alerts service.
- **Offline-first** — the frontend consumes the live API but falls back to a
  baked data snapshot (footer shows `LIVE API` vs `OFFLINE SNAPSHOT`), so
  `npm run build` emits a single self-contained `dist/index.html` that opens
  from a file share with no server at all.

## API

One FastAPI gateway (`server/main.py`), service-per-module, OpenAPI docs at `/docs`:

| Endpoint | Service |
|---|---|
| `GET /api/v1/aois` | geo — areas of interest |
| `GET /api/v1/aois/{id}/dashboard` | analytics — KPIs, cells, distribution |
| `GET /api/v1/aois/{id}/cells/{cid}/similar?k=` | vector — similarity search |
| `GET /api/v1/aois/{id}/alerts` · `POST …/alerts/{cid}/ack` | alerts — flag lifecycle |

## Layout

```
├─ pipeline/               batch data plane
│  ├─ ingest.py            pull embeddings for an AOI → embeddings.duckdb
│  ├─ analyze.py           change detection + similarity search
│  └─ export_dashboard.py  bake dashboard snapshot → webapp/land-watch/src/data.ts
├─ embeddings.duckdb       local embedding store (Bengaluru pilot AOI, ships with repo)
├─ server/                 Python platform — one FastAPI gateway, service-per-module
│  ├─ main.py              gateway: mounts every service under /api/v1
│  ├─ platform/            shared kernel: DuckDB store (→ pgvector seam), alerts repo
│  └─ services/            geo · analytics · vector · alerts
├─ webapp/                 micro frontends — one app per product
│  └─ land-watch/          Register of Changes console (React 19 + TS + Vite)
├─ tests/                  pytest: export math + API contract (vitest suite lives in the webapp)
└─ ARCHITECTURE.md         service boundaries and the trigger that extracts each one
```

## Run it

Prerequisites: [uv](https://docs.astral.sh/uv/) and Node 20+. The embedding
store ships with the repo, so no ingest is needed to get started.

```sh
uv sync                                       # Python deps
uv run python -m pipeline.export_dashboard    # bake the frontend snapshot

uv run uvicorn server.main:app --reload       # API at :8000 (docs at /docs)

cd webapp/land-watch
npm install
npm run dev                                   # dashboard at :5173, proxies /api → :8000
```

To re-pull embeddings from source (needs internet, ~2 min):
`uv run python -m pipeline.ingest`.

## Test & build

```sh
uv run pytest                            # export math + API contract
cd webapp/land-watch && npm test         # components + interactions
cd webapp/land-watch && npm run build    # typecheck + single-file offline bundle
```

## Status & background

This is a **proof of concept** built to pressure-test a venture idea: an
India-sovereign geo-embeddings analytics platform, timed against India's
data-residency rules and the upcoming private national EO constellation. The
thinking is in the repo:

- [NOTES.md](NOTES.md) — the venture concept, the landscape (LGND, AlphaEarth),
  and why the pure vector-DB play is dead
- [RESEARCH.md](RESEARCH.md) — adversarially-verified viability research; the
  verdict (no-go as pitched, conditional go on a narrower wedge) and why
- [ARCHITECTURE.md](ARCHITECTURE.md) — the ten-product platform map, and the
  explicit trigger each microservice must hit before it's allowed to exist

Everything runs local-first — DuckDB for vectors, SQLite for workflow state —
with the seams (Postgres + pgvector, extracted services) documented rather than
built, deliberately.

## Data & licences

- Embeddings: [Clay v1.5](https://clay-foundation.github.io/model/) Sentinel-2
  L2A, published openly by LGND on Source Cooperative under **CC-BY 4.0**.
- Type: IBM Plex (embedded subsets), SIL Open Font License.
