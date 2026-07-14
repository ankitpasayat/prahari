# Prahari viability research — 2026-07-14

*Method: deep-research workflow — 5 search angles, 22 sources fetched, 109
claims extracted, top 25 put through 3-vote adversarial verification (24
confirmed, 1 refuted), synthesized to 12 findings. Every finding below
survived attempts to refute it against primary sources (government PDFs,
procurement documents, vendor releases). Confidence noted per finding.*

## Verdict

**No-go on the current pitch; conditional go as a narrower, differently
structured business.** The two-moat thesis (data-residency rules + national
constellation timing) does not survive verification as pitched. What survives
is a specific wedge: sub-annual-cadence, sub-meter-accuracy monitoring sold to
buyers outside L1 tender mechanics, by a resident-Indian-controlled company
that treats the 2021 Guidelines as a head start rather than a moat.

## The market is small

- Global commercial EO (data + services): **$5B (2023-24) → ~$8B by 2033
  (~5% CAGR)**; the downstream services/analytics layer grows $3.1B → $4.9B.
  All of Asia will be ~23% of the 2033 market. (Novaspace; corroborated by
  EUSPA, Grand View, Mordor. **High confidence.**)
- India's analytics-relevant downstream EO segment: **low hundreds of millions
  of dollars** — remote-sensing services ~$311M (2020) → ~$396M (2025); one
  analyst puts India's EO market at $185M (2024) → $379M (2030). Not billions.
  (EY–ISpA, Grand View. **High confidence.**)
- The government's **$44B space economy / $8B EO by 2033** figures are
  explicitly *aspirational targets* from IN-SPACe's Decadal Vision — planning
  numbers, not demand forecasts. Do not use them as TAM. (FICCI-EY.
  **High confidence.**)

## Moat 1 — the 2021 Geospatial Guidelines: real text, fragile in practice

**The textual core is genuine at sub-meter accuracy** (verified verbatim from
the DST PDF): finer than 1 m horizontal / 3 m vertical *on-site spatial
accuracy* → Indian-entity creation/ownership only, India-only storage and
processing, foreign firms restricted to license-via-API with no re-use/resale.
A Nov 2022 DST clarification extends the transfer prohibition to **derived
products** of sub-meter data and requires ≥51% Indian ownership.

**But it is fragile in three verified ways:**
1. **No enforcement machinery.** Self-certification, no licence, no audits, no
   penalties, no enforcement action found 2021–2026. The preamble itself
   concedes globally available data doesn't need regulating — while Maxar and
   Airbus openly sell 30–50 cm imagery of India worldwide.
2. **Non-statutory and mutable by office memo**, with the National Geospatial
   Policy 2022 explicitly pointed at further liberalization.
3. **It does not bite on moderate-resolution government analytics.** The
   PMFBY/YES-TECH national tender is open to international agencies with only
   a technical unit in India — no Indian-ownership or residency condition.
   Most of the ten proposed verticals are servable at above-threshold
   accuracy, where the moat simply doesn't apply.

**And it cuts against us:** "Indian Entity" means resident-Indian owned *or*
controlled (unsettled which), so the same rule that excludes foreign platforms
**handcuffs Prahari's cap table** — standard majority-foreign VC ownership
risks forfeiting the very status the moat depends on. (**High confidence**,
primary source.)

**The single most important unsettled question** — whether the Guidelines
cover *derived products like embeddings and analytics* in general — was the
one claim **refuted** in verification (the text is arguable, not settled; the
2022 OM covers sub-meter-derived products only). This determines whether the
moat protects our actual product layer. Get a legal opinion before betting
anything on it.

## Moat 2 — the constellation bet inverts

The Pixxel-led consortium (with Dhruva Space, PierSight, **SatSure**) won the
IN-SPACe award and signed as **Allied Orbits** (Jan 2026): 12 satellites,
₹1,200+ crore, first launches expected 2027, operational ~2029–31 (slippage
already observable). Verified commercial structure: they **design, build,
own, and operate** the constellation, sell satellite-as-a-service, and their
stated scope runs to **"value-added services and advanced analytics."**

So the "flood of Indian EO data with no analytics infrastructure behind it"
premise is wrong: Prahari would be a paying customer of a supplier that
competes with it downstream — and that supplier's part-owner is SatSure,
India's incumbent EO-analytics firm. (**High confidence.**)

## The free competitor already exists

Google/DeepMind's **AlphaEarth Satellite Embedding dataset**: 64-dim
embeddings per 10 m pixel, annual 2017–2025, global including India, CC-BY
4.0, free for research/education/nonprofit in Earth Engine — with Google's own
docs demonstrating **exactly our primitives** (dot-product change detection,
similarity workflows). Its verified limits — and therefore our only real
technical differentiation: **commercial use requires paid tiers, and the
annual cadence cannot do sub-annual monitoring** (encroachment alerting,
seasonal envelopes). (**High confidence.**)

## Procurement reality

- **The one vertical with verified, mandated, paying national demand is
  PMFBY/YES-TECH claims verification** (satellite yield estimation ≥30% weight
  in claims, national rollout since Kharif 2023, Cabinet-reconfirmed 2025).
- **And it is closed to us for ≥24 months:** empanelment requires ₹5 crore/yr
  crop-analytics turnover in each of FY21–23, 10 experts on payroll, 20
  districts × 5 years of history, **sole bidders only (no consortiums)** —
  then states award strictly **L1 lowest-cost** per-cluster rates. This is the
  template for how government verticals trap EO-analytics pricing.
  (**High confidence**, from the EoI PDF itself.)
- **One verified tailwind:** NGP 2022 para 5.2.2.5 directs ministries to
  procure geospatial services directly from the private sector (MoRTH/NHAI,
  MoEFCC, MoHUA are named nodal ministries) — policy-level backing for direct
  deals outside Survey-of-India intermediation, though still subject to
  GFR/GeM rules. (**High confidence.**)

## What the evidence supports doing

1. **Stay resident-Indian-controlled** (cap-table design constraint from day
   one; affects which VCs can lead).
2. **Sell where both the residency rules and Google's free annual layer fail
   to reach:** sub-annual cadence + sub-meter accuracy monitoring.
3. **Target buyers outside L1 tender mechanics:** commercial land/REIT
   monitoring (Land-Watch), infrastructure corridor owners (Corridor Guard),
   and ministry buyers using the NGP direct-procurement route.
4. **Treat the Guidelines as a fragile head start, not a moat** — and resolve
   the derived-products legal question with counsel.
5. **Deprioritize** PMFBY (locked out 24 months), and treat District Atlas /
   Property-Tax / municipal verticals as L1-trap risks until proven otherwise.

## Honest caveats (from the research itself)

Coverage gaps: nothing survived verification on the 2025-26 funding climate,
on incumbent revenues (SatSure, Pixxel Aurora, Suhora), or on procurement
precedent for **nine of the ten verticals** — so the requested ranked
ten-vertical revenue assessment is *not supportable from verified evidence*,
and the wedge recommendations are inferences from verified constraints, not
verified demand. Market figures are 2022–2025 vintage; the constellation
timeline is announced, not delivered; Google's free-tier terms are changeable;
the DST guidelines are mutable in either direction. Enforcement weakness cuts
both ways — weak against foreign platforms, yet it has still shaped hyperscaler
behavior in practice (Street View re-entered India only via Indian partners).

## Open questions worth real work

1. Do the Guidelines cover derived/value-added products (embeddings,
   analytics) in general? — legal opinion required; the pivotal moat question.
2. Procurement reality for the other nine verticals (deal sizes, L1 vs SaaS,
   cycle length) — needs primary research per buyer, not web sources.
3. Incumbent revenues and whether a resident-Indian-controlled cap table can
   raise at scale under the Indian Entity constraint.
4. Allied Orbits' actual data pricing/licensing — what "guaranteed national
   access" means for third-party analytics firms.

## Key sources (all verified by direct fetch)

- DST, *Guidelines for Acquiring and Producing Geospatial Data* (Feb 2021) — dst.gov.in
- Survey of India, *National Geospatial Policy 2022* (Gazette)
- MNCFC/DA&FW, *YES-TECH empanelment EoI* (Oct 2023) — pmfby.gov.in
- Novaspace, *EO market surpasses $8B by 2033* (Nov 2024)
- EY–ISpA, *Developing the Space Ecosystem in India* (2022)
- FICCI-EY, *Unlocking India's Space Economy* (Mar 2025)
- Pixxel, *EOSS consortium win* (Aug 2025) + Allied Orbits signing (Jan 2026)
- Google Earth Engine catalog, *Satellite Embedding V1* + DeepMind AlphaEarth blog
