"""Shared router helpers."""

from fastapi import HTTPException, Request

from server.platform.store import AoiStore


def get_store(request: Request, aoi_id: str) -> AoiStore:
    store = request.app.state.stores.get(aoi_id)
    if store is None:
        raise HTTPException(status_code=404, detail=f"unknown AOI {aoi_id!r}")
    return store
