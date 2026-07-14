"""analytics module: change epochs and (later) zonal aggregation."""

from fastapi import APIRouter, Request

from server.platform.deps import get_store

router = APIRouter(tags=["analytics"])


@router.get("/aois/{aoi_id}/dashboard")
def dashboard(request: Request, aoi_id: str) -> dict:
    """The full dashboard payload — the same contract as webapp/src/types.ts."""
    return get_store(request, aoi_id).payload
