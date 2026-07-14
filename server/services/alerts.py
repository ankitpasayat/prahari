"""alerts+workflow module: flag -> alert -> acknowledge lifecycle."""

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from server.platform.deps import get_store

router = APIRouter(tags=["alerts"])


class AckBody(BaseModel):
    note: str | None = None


@router.get("/aois/{aoi_id}/alerts")
def list_alerts(request: Request, aoi_id: str) -> list[dict]:
    store = get_store(request, aoi_id)
    status = request.app.state.alerts.status_map(aoi_id)
    out = []
    for c in store.flagged():
        st = status.get(c["id"], {"status": "open", "ack_at": None, "note": None})
        out.append({**c, "cell_id": c["id"], **st})
    out.sort(key=lambda a: -a["d"])
    return out


@router.post("/aois/{aoi_id}/alerts/{cell_id}/ack")
def ack_alert(request: Request, aoi_id: str, cell_id: str, body: AckBody | None = None) -> dict:
    get_store(request, aoi_id)  # 404 on unknown AOI
    row = request.app.state.alerts.ack(aoi_id, cell_id, body.note if body else None)
    if row is None:
        raise HTTPException(status_code=404, detail=f"no alert for cell {cell_id!r}")
    return row
