"""Pull Clay/Sentinel-2 embeddings for an Indian AOI into a local DuckDB store.

This is the "sovereign hosting" half of the concept: the embeddings live in a
database we control, not in a US-hosted API. Source is LGND's open CC-BY release.
"""

import sys
import duckdb

SRC = "s3://clay/lgnd-clay-v1-5-sentinel-2-l2a/aggregated/geohash_l2={gh}/year={yr}/month=06/*.parquet"

# Bengaluru + surrounding peri-urban belt, where construction/encroachment is visible.
AOI = {"name": "bengaluru", "geohash": "td", "xmin": 77.40, "ymin": 12.80, "xmax": 77.80, "ymax": 13.10}
YEARS = (2024, 2025)
DB = "embeddings.duckdb"


def main() -> None:
    con = duckdb.connect(DB)
    con.sql("INSTALL httpfs; LOAD httpfs;")
    con.sql(
        "SET s3_region='us-west-2'; SET s3_endpoint='data.source.coop';"
        "SET s3_use_ssl=true; SET s3_url_style='path';"
    )

    con.sql("DROP TABLE IF EXISTS chips")
    con.sql(
        """
        CREATE TABLE chips (
            cell_id   VARCHAR,
            year      INTEGER,
            datetime  TIMESTAMP,
            lon       DOUBLE,
            lat       DOUBLE,
            embedding FLOAT[1024]
        )
        """
    )

    for year in YEARS:
        src = SRC.format(gh=AOI["geohash"], yr=year)
        print(f"  fetching {AOI['name']} {year} ...", flush=True)
        # bbox filter pushes down to row groups via geoparquet covering metadata,
        # so we read a slice of the 212MB file, not the whole thing.
        con.sql(
            f"""
            INSERT INTO chips
            SELECT cell_id,
                   {year} AS year,
                   datetime,
                   (bbox.xmin + bbox.xmax) / 2 AS lon,
                   (bbox.ymin + bbox.ymax) / 2 AS lat,
                   embedding
            FROM read_parquet('{src}')
            WHERE bbox.xmin >= {AOI['xmin']} AND bbox.xmax <= {AOI['xmax']}
              AND bbox.ymin >= {AOI['ymin']} AND bbox.ymax <= {AOI['ymax']}
            """
        )
        n = con.sql(f"SELECT count(*) FROM chips WHERE year = {year}").fetchone()[0]
        print(f"    {n:,} chips", flush=True)

    total, cells = con.sql("SELECT count(*), count(DISTINCT cell_id) FROM chips").fetchone()
    print(f"\nstored {total:,} embeddings over {cells:,} distinct cells -> {DB}")

    both = con.sql(
        """
        SELECT count(*) FROM (
            SELECT cell_id FROM chips GROUP BY cell_id HAVING count(DISTINCT year) = 2
        )
        """
    ).fetchone()[0]
    print(f"{both:,} cells present in both {YEARS[0]} and {YEARS[1]} (usable for change detection)")

    if both == 0:
        print("no paired cells -- change detection will have nothing to compare", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
