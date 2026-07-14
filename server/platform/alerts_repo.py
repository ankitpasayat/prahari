"""Alert lifecycle state (open -> acknowledged).

sqlite for the PoC; this is the seam that becomes the alerts+workflow service
(ARCHITECTURE.md #6) at the first paying SLA.
"""

import sqlite3

_SCHEMA = """
CREATE TABLE IF NOT EXISTS alerts (
  aoi_id  TEXT NOT NULL,
  cell_id TEXT NOT NULL,
  status  TEXT NOT NULL DEFAULT 'open',
  ack_at  TEXT,
  note    TEXT,
  PRIMARY KEY (aoi_id, cell_id)
)
"""


class AlertsRepo:
    def __init__(self, path: str):
        self.path = path
        with self._con() as con:
            con.execute(_SCHEMA)

    def _con(self) -> sqlite3.Connection:
        con = sqlite3.connect(self.path)
        con.row_factory = sqlite3.Row
        return con

    def seed(self, aoi_id: str, cell_ids: list[str]) -> None:
        """Idempotent: new flagged cells become open alerts, existing keep state."""
        with self._con() as con:
            con.executemany(
                "INSERT OR IGNORE INTO alerts (aoi_id, cell_id) VALUES (?, ?)",
                [(aoi_id, c) for c in cell_ids],
            )

    def status_map(self, aoi_id: str) -> dict[str, dict]:
        with self._con() as con:
            rows = con.execute(
                "SELECT cell_id, status, ack_at, note FROM alerts WHERE aoi_id = ?",
                (aoi_id,),
            ).fetchall()
        return {r["cell_id"]: {"status": r["status"], "ack_at": r["ack_at"], "note": r["note"]} for r in rows}

    def ack(self, aoi_id: str, cell_id: str, note: str | None = None) -> dict | None:
        """Acknowledge an alert; idempotent. None if the alert doesn't exist."""
        with self._con() as con:
            row = con.execute(
                "SELECT status FROM alerts WHERE aoi_id = ? AND cell_id = ?",
                (aoi_id, cell_id),
            ).fetchone()
            if row is None:
                return None
            if row["status"] != "acknowledged":
                con.execute(
                    "UPDATE alerts SET status = 'acknowledged', ack_at = datetime('now'), note = ?"
                    " WHERE aoi_id = ? AND cell_id = ?",
                    (note, aoi_id, cell_id),
                )
            out = con.execute(
                "SELECT cell_id, status, ack_at, note FROM alerts WHERE aoi_id = ? AND cell_id = ?",
                (aoi_id, cell_id),
            ).fetchone()
        return dict(out)
