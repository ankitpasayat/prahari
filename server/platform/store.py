"""Read-side store: loads the embedding DB once, serves dashboards + similarity.

DuckDB is the PoC store; this module is the seam that becomes Postgres
(pgvector + PostGIS) per ARCHITECTURE.md -- routers only ever see AoiStore,
never the database.
"""

from dataclasses import dataclass

import duckdb
import numpy as np

from pipeline.analyze import load
from pipeline.export_dashboard import build_payload

AOI = {
    "id": "bengaluru-ne",
    "name": "Bengaluru North-East Quadrant",
    "grid": "MajorTOM 2560 m",
    "years": (2024, 2025),
}


@dataclass
class AoiStore:
    payload: dict
    ids: list[str]  # short cell ids, aligned with embedding rows
    emb: np.ndarray  # unit-norm embeddings for the later year
    idx_by_id: dict[str, int]

    @classmethod
    def open(cls, db_path: str) -> "AoiStore":
        con = duckdb.connect(db_path, read_only=True)
        try:
            ids24, lon, lat, e24 = load(con, AOI["years"][0])
            ids25, _, _, e25 = load(con, AOI["years"][1])
        finally:
            con.close()
        assert ids24 == ids25, "cell sets must align for change detection"
        payload = build_payload(ids24, lon, lat, e24, e25)
        short = [c["id"] for c in payload["cells"]]
        emb = (e25 / np.linalg.norm(e25, axis=1, keepdims=True)).astype(np.float32)
        return cls(payload, short, emb, {s: i for i, s in enumerate(short)})

    def similar(self, cell_id: str, k: int = 10) -> list[dict] | None:
        """Top-k most similar cells (cosine, self excluded); None for unknown id."""
        i = self.idx_by_id.get(cell_id)
        if i is None:
            return None
        sims = self.emb @ self.emb[i]
        sims[i] = -np.inf
        k = max(1, min(k, len(self.ids) - 1))
        order = np.argsort(-sims)[:k]
        return [{"id": self.ids[j], "sim": round(float(sims[j]), 3)} for j in order]

    def flagged(self) -> list[dict]:
        th = self.payload["threshold"]
        return [c for c in self.payload["cells"] if c["d"] > th]
