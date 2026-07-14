"""geo module: AOIs (parcels, corridors, admin boundaries come later)."""

from fastapi import APIRouter, Request

router = APIRouter(tags=["geo"])


@router.get("/aois")
def list_aois(request: Request) -> list[dict]:
    out = []
    for aoi_id, store in request.app.state.stores.items():
        p = store.payload
        out.append({
            "id": aoi_id,
            "name": p["aoi"],
            "grid": p["grid"],
            "years": p["years"],
            "cells": len(p["cells"]),
        })
    return out
