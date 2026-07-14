# Geo-Embeddings India — venture concept notes

*Started 2026-07-14. Concept stage, nothing committed.*

## The concept

Original idea: a vector DB with analytics for GIS/satellite data.

Refined after landscape research: **the vector DB layer is commodity** (pgvector/PostGIS,
FAISS, LanceDB; formats standardized to Zarr + GeoParquet). The defensible play is an
**India-sovereign geo-embeddings + analytics platform** — hosted in India, compliant with
data-residency rules, adapted to Indian sensors, timed against the national EO
constellation coming online (~2029–2030).

## Why the pure vector-DB play is dead

- **LGND AI** (founders of the open-source Clay foundation model) already built exactly
  the generic version: full-stack platform to create/store/serve geo-embeddings.
  API in public beta since March 2026 — embedding generation, vector similarity search
  (image or natural-language query), model training/versioning. Each embedding is a
  1024-dim float32 vector on a 2560 m MajorTOM grid cell. They published Clay v1.5
  embeddings for the entire Sentinel-2 L2A archive (15.2B embeddings, ~99.9% global
  coverage, June 2024 + June 2025 snapshots) **free and commercially usable** on Source
  Cooperative. Credit-based pricing for generating new embeddings.
- **Google AlphaEarth Foundations / Satellite Embedding dataset**: 64-dim embedding per
  10 m pixel, global, 2017–2024, free in Earth Engine; vector search via BigQuery.
- **Ai2 OlmoEarth**, geovibes (open-source FAISS-based search), Sensat, etc.
- Community standardization: geoembeddings.org; Zarr for pixel-level, GeoParquet for
  patch-level embeddings.

Conclusion: the data + storage layer is being deliberately given away to own the
platform on top. Don't compete there — build on it.

## The moat: India's data-residency regime

India Geospatial Data Guidelines, Feb 2021 (Dept. of Science and Technology):

- Geospatial data **finer than 1 m accuracy must be stored and processed in India**,
  and can only be **created/owned by Indian entities**.
- Foreign or foreign-controlled companies can only *license* sub-meter data from Indian
  entities, via APIs — they can't own or export it.
- Otherwise heavily liberalized: no licenses/approvals for Indian entities,
  self-certification regime, negative list of restricted attributes.
- Public-funded geospatial data (except classified security data) is open to Indian
  entities.

Implication: Google/LGND/AWS structurally **cannot** serve Indian high-res EO data.
Defence, government, insurers, and infra companies working with sub-meter Indian
imagery need an India-hosted platform. That's the wedge.

## Market timing

- Pixxel-led consortium (with Dhruva Space, PierSight, SatSure) won the IN-SPACe bid to
  build India's first private national EO constellation: 12 satellites, ~₹1,200 crore
  ($135M), operational in 4–5 years → flood of Indian EO data with no embeddings/search
  infrastructure behind it yet.
- Existing Indian players (SatSure, Pixxel Aurora, GalaxEye) are **vertical analytics**
  companies (agri, insurance, defence) — none is an embeddings-infrastructure play.
- Technical gap: Clay/AlphaEarth are trained on Sentinel/Landsat. Pixxel hyperspectral,
  GalaxEye SAR+optical, and ISRO sensors need adapted/fine-tuned embedding models.

## Positioning options (pick one wedge)

1. **India-sovereign embeddings infra** — self-hosted/India-cloud platform over
   ISRO/Bhuvan + national constellation data; sell to govt/defence/regulated sectors.
2. **Embeddings for Indian sensors** — fine-tune foundation models for hyperspectral /
   SAR; sell model + pipeline to the constellation operators themselves.
3. **Vertical analytics on commodity embeddings** — crop-insurance claims, encroachment
   detection, infra monitoring; buyer pays for answers, not vectors.

Current lean: (1) with (2) as the technical differentiator; (3) is the crowded path.

## Company formation path (from earlier research)

1. Incorporate Pvt Ltd (MCA, 1–2 weeks) → DPIIT startup registration (tax exemptions).
2. Register on IN-SPACe digital platform; authorization only needed for actual space
   activity — a pure data/analytics platform is downstream, lightest regulation.
   Self-certification under Geospatial Guidelines; watch the negative list.
3. Funding: IN-SPACe seed fund, ₹1,000 crore IN-SPACe VC fund, iDEX/DISC defence grants
   (up to ₹1.5 crore, more under iDEX Prime), TDF. FDI: 100% automatic route for
   downstream/data products.
4. Early revenue: govt/defence pilots via iDEX problem statements; supply the EOSS
   consortium members.

## Open questions

- [ ] What exactly is on the geospatial "negative list" of restricted attributes?
- [ ] Does the 1 m threshold apply to *embeddings derived from* sub-meter imagery, or
      only the imagery itself? (Legal question — embeddings may count as "geospatial
      data services". This determines whether the moat covers the product.)
- [ ] Can Clay (open source) be fine-tuned on hyperspectral/SAR economically, or does
      this need a foundation-model training budget?
- [ ] Who inside the EOSS consortium owns the data-distribution layer? Partner or
      competitor?
- [ ] GPU/compute cost for embedding India's landmass at 10 m vs sub-meter.
- [ ] MeitY-empanelled India cloud options with GPUs (data must stay in-country).

## Sources

- LGND API/pricing: https://lgnd.ai/support · https://lgnd.ai/pricing ·
  https://www.tipranks.com/news/private-companies/lgnd-ai-expands-geoai-platform-with-open-sentinel-2-embeddings-initiative
- LGND open Sentinel-2 embeddings: https://source.coop/clay/lgnd-clay-v1-5-sentinel-2-l2a
- Clay model: https://clay-foundation.github.io/model/
- Google Satellite Embedding: https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_SATELLITE_EMBEDDING_V1_ANNUAL
- BigQuery vector search over AlphaEarth: https://medium.com/google-earth/embedding-vector-search-and-beyond-with-big-query-earth-engine-and-alphaearth-foundations-147135d1eeab
- Geo-embeddings standardization: https://cloudnativegeo.org/blog/2026/04/geo-embeddings-sprint-march-2026/
- Geospatial Guidelines 2021: https://www.jsalaw.com/articles-publications/exclusive-india-demystifies-laws-on-maps-and-geospatial-data/ ·
  https://www.scconline.com/blog/post/2021/03/04/india-geospatial-data-guidelines-2021/
- Pixxel EOSS consortium win: https://www.pixxel.space/news/pixxel-led-consortium-with-partners-dhruva-space-piersight-and-satsure-wins-in-space-proposal-to-build-indias-national-eo-constellation
- Indian spacetech funding landscape: https://www.outlookbusiness.com/amp/story/start-up/news/how-agriculture-is-propelling-the-growth-of-indias-spacetech-start-ups
