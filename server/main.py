"""Prahari API gateway -- mounts every platform service as one process.

server/services/ holds the (future micro)services: geo, analytics, vector,
alerts. Each is an APIRouter today; a service leaves this process and gets its
own deployment when its trigger in ARCHITECTURE.md fires -- until then the
gateway IS the platform. Run with:

    uv run uvicorn server.main:app --reload
"""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI

from server.platform.alerts_repo import AlertsRepo
from server.platform.store import AOI, AoiStore
from server.services import alerts, analytics, geo, vector


def create_app() -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        store = AoiStore.open(os.environ.get("EMBEDDINGS_DB", "embeddings.duckdb"))
        repo = AlertsRepo(os.environ.get("STATE_DB", "platform_state.db"))
        repo.seed(AOI["id"], [c["id"] for c in store.flagged()])
        app.state.stores = {AOI["id"]: store}
        app.state.alerts = repo
        yield

    app = FastAPI(title="Prahari API", version="0.1.0", lifespan=lifespan)
    for r in (geo.router, analytics.router, vector.router, alerts.router):
        app.include_router(r, prefix="/api/v1")
    return app


app = create_app()
