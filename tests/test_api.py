"""API contract tests for the Prahari server (runs against the real PoC store)."""

import os

import pytest
from fastapi.testclient import TestClient

AOI = "bengaluru-ne"


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    os.environ["STATE_DB"] = str(tmp_path_factory.mktemp("state") / "state.db")
    from server.main import create_app

    with TestClient(create_app()) as c:  # context manager runs lifespan
        yield c


def test_aois_lists_the_pilot(client):
    aois = client.get("/api/v1/aois").json()
    assert len(aois) == 1
    assert aois[0]["id"] == AOI
    assert aois[0]["cells"] == 192


def test_dashboard_payload_invariants(client):
    p = client.get(f"/api/v1/aois/{AOI}/dashboard").json()
    assert len(p["cells"]) == 192
    assert p["threshold"] == pytest.approx(p["mean"] + 2 * p["sd"], abs=1e-3)
    for i, row in enumerate(p["topk"]):
        assert all(j != i for j, _ in row)


def test_dashboard_unknown_aoi_404(client):
    assert client.get("/api/v1/aois/nowhere/dashboard").status_code == 404


def test_similar_ranked_self_excluded(client):
    cells = client.get(f"/api/v1/aois/{AOI}/dashboard").json()["cells"]
    cid = cells[0]["id"]
    rows = client.get(f"/api/v1/aois/{AOI}/cells/{cid}/similar", params={"k": 5}).json()
    assert len(rows) == 5
    assert all(r["id"] != cid for r in rows)
    sims = [r["sim"] for r in rows]
    assert sims == sorted(sims, reverse=True)


def test_similar_unknown_cell_404(client):
    assert client.get(f"/api/v1/aois/{AOI}/cells/deadbeef/similar").status_code == 404


def test_alerts_seeded_open_for_all_flagged(client):
    alerts = client.get(f"/api/v1/aois/{AOI}/alerts").json()
    assert len(alerts) == 13
    assert all(a["status"] == "open" for a in alerts)
    ds = [a["d"] for a in alerts]
    assert ds == sorted(ds, reverse=True)


def test_ack_lifecycle_idempotent(client):
    top = client.get(f"/api/v1/aois/{AOI}/alerts").json()[0]
    r1 = client.post(f"/api/v1/aois/{AOI}/alerts/{top['cell_id']}/ack", json={"note": "site visit booked"})
    assert r1.status_code == 200
    assert r1.json()["status"] == "acknowledged"
    assert r1.json()["ack_at"] is not None
    first_ack_at = r1.json()["ack_at"]

    r2 = client.post(f"/api/v1/aois/{AOI}/alerts/{top['cell_id']}/ack")
    assert r2.status_code == 200
    assert r2.json()["ack_at"] == first_ack_at  # idempotent, keeps original timestamp

    alerts = client.get(f"/api/v1/aois/{AOI}/alerts").json()
    assert sum(a["status"] == "acknowledged" for a in alerts) == 1


def test_ack_unknown_cell_404(client):
    assert client.post(f"/api/v1/aois/{AOI}/alerts/deadbeef/ack").status_code == 404
