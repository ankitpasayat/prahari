"""Analytics over the local embedding store: change detection + similarity search.

Change detection: cosine distance between a cell's 2024 and 2025 embedding.
A cell whose embedding moved a lot changed on the ground -- new construction,
land clearing, water loss. No labels, no training, no imagery download.

Similarity search: cosine similarity between one cell and every other cell in
the same year -- "find me everywhere else that looks like this".
"""

import json
import duckdb
import numpy as np

DB = "embeddings.duckdb"


def load(con, year):
    rows = con.sql(
        f"SELECT cell_id, lon, lat, embedding FROM chips WHERE year = {year} ORDER BY cell_id"
    ).fetchall()
    ids = [r[0] for r in rows]
    lon = np.array([r[1] for r in rows])
    lat = np.array([r[2] for r in rows])
    emb = np.array([r[3] for r in rows], dtype=np.float32)
    emb /= np.linalg.norm(emb, axis=1, keepdims=True)  # unit norm -> dot == cosine
    return ids, lon, lat, emb


def main() -> None:
    con = duckdb.connect(DB, read_only=True)

    ids24, lon, lat, e24 = load(con, 2024)
    ids25, _, _, e25 = load(con, 2025)
    assert ids24 == ids25, "cell sets must align for change detection"

    # --- change detection -------------------------------------------------
    change = 1.0 - np.sum(e24 * e25, axis=1)  # cosine distance per cell
    order = np.argsort(-change)

    print(f"change detection over {len(ids24)} cells, Bengaluru, Jun 2024 -> Jun 2025")
    print(f"  cosine distance: mean {change.mean():.4f}  sd {change.std():.4f}  max {change.max():.4f}\n")
    print("  top 10 most-changed cells:")
    for rank, i in enumerate(order[:10], 1):
        z = (change[i] - change.mean()) / change.std()
        print(f"   {rank:2}. {lat[i]:7.4f}N {lon[i]:7.4f}E   dist {change[i]:.4f}   {z:+.1f} sd")

    # --- similarity search ------------------------------------------------
    # Use the single most-changed cell as the query: "find everywhere else
    # that now looks like this" -- how you turn one flagged site into a sweep.
    q = order[0]
    sims = e25 @ e25[q]
    near = np.argsort(-sims)[1:6]  # skip self
    print(f"\nsimilarity search: cells most like the top-changed cell "
          f"({lat[q]:.4f}N {lon[q]:.4f}E) in 2025:")
    for rank, i in enumerate(near, 1):
        print(f"   {rank}. {lat[i]:7.4f}N {lon[i]:7.4f}E   cos sim {sims[i]:.4f}")

    # --- export -----------------------------------------------------------
    hi = change.mean() + 2 * change.std()
    feats = [
        {
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [float(lon[i]), float(lat[i])]},
            "properties": {
                "cell_id": ids24[i],
                "change": round(float(change[i]), 4),
                "sd": round(float((change[i] - change.mean()) / change.std()), 2),
                "flagged": bool(change[i] > hi),
            },
        }
        for i in range(len(ids24))
    ]
    with open("change.geojson", "w") as f:
        json.dump({"type": "FeatureCollection", "features": feats}, f, indent=1)

    n_flagged = sum(f["properties"]["flagged"] for f in feats)
    print(f"\nwrote change.geojson  ({n_flagged} cells flagged above +2sd)")


if __name__ == "__main__":
    main()
