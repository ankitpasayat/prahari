"""vector-index module: similarity queries over the embedding store."""

from fastapi import APIRouter, HTTPException, Query, Request

from server.platform.deps import get_store

router = APIRouter(tags=["vector"])


@router.get("/aois/{aoi_id}/cells/{cell_id}/similar")
def similar(request: Request, aoi_id: str, cell_id: str, k: int = Query(10, ge=1, le=191)) -> list[dict]:
    result = get_store(request, aoi_id).similar(cell_id, k)
    if result is None:
        raise HTTPException(status_code=404, detail=f"unknown cell {cell_id!r}")
    return result
