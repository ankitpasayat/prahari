"""Tests for the dashboard export: change/similarity math and payload assembly."""

import numpy as np
import pytest

from pipeline.export_dashboard import build_payload, cosine_change, top_k_similar


def test_cosine_change_identical_is_zero():
    e = np.eye(3, dtype=np.float32)
    assert np.allclose(cosine_change(e, e), 0.0, atol=1e-6)


def test_cosine_change_orthogonal_is_one():
    e = np.eye(3, dtype=np.float32)
    rolled = np.roll(e, 1, axis=0)  # every row orthogonal to its counterpart
    assert np.allclose(cosine_change(e, rolled), 1.0, atol=1e-6)


def test_cosine_change_normalizes_inputs():
    e = np.eye(3, dtype=np.float32)
    assert np.allclose(cosine_change(e * 5.0, e * 0.2), 0.0, atol=1e-6)


def test_top_k_similar_ranks_and_excludes_self():
    a = [1.0, 0.0, 0.0]
    b = [0.95, 0.31224989991991997, 0.0]  # unit vector close to a
    c = [0.0, 0.0, 1.0]                   # orthogonal to a
    d = [-1.0, 0.0, 0.0]                  # opposite of a
    emb = np.array([a, b, c, d], dtype=np.float32)

    idx, sim = top_k_similar(emb, k=2)

    assert idx.shape == (4, 2) and sim.shape == (4, 2)
    assert idx[0].tolist() == [1, 2]          # nearest to a: b, then c — never a itself
    assert sim[0, 0] > 0.94
    assert abs(sim[0, 1]) < 1e-6
    assert (np.diff(sim, axis=1) <= 1e-6).all()  # descending per row


def test_top_k_similar_never_returns_self_and_clamps_k():
    emb = (np.arange(30, dtype=np.float32).reshape(6, 5) + 1.0)
    idx, sim = top_k_similar(emb, k=99)  # k larger than n-1 must clamp
    assert idx.shape == (6, 5)
    for i, row in enumerate(idx):
        assert i not in row
    assert (sim <= 1.0 + 1e-6).all() and (sim >= -1.0 - 1e-6).all()


def _toy_store(n=6, dim=8, drift_cell=0):
    """n aligned cells; one cell's embedding drifts hard between years."""
    rng_free = np.linspace(0.1, 1.0, n * dim, dtype=np.float32).reshape(n, dim)
    e24 = rng_free.copy()
    e25 = rng_free.copy()
    e25[drift_cell] = e25[drift_cell][::-1] * -1  # violent change for one cell
    ids = [f"{i:02d}" + "ab" * 15 for i in range(n)]  # 32-char ids, unique 8-char prefixes
    lon = np.linspace(77.4, 77.8, n)
    lat = np.linspace(12.8, 13.1, n)
    return ids, lon, lat, e24, e25


def test_build_payload_shape_and_invariants():
    ids, lon, lat, e24, e25 = _toy_store()
    p = build_payload(ids, lon, lat, e24, e25, k=3, locality={})

    assert len(p["cells"]) == len(ids) and len(p["topk"]) == len(ids)
    assert p["threshold"] == pytest.approx(p["mean"] + 2 * p["sd"], abs=1e-3)
    assert all(len(row) == 3 for row in p["topk"])
    assert all(j != i for i, row in enumerate(p["topk"]) for j, _ in row)
    assert all(len(c["id"]) == 8 for c in p["cells"])


def test_build_payload_flags_the_drifted_cell():
    ids, lon, lat, e24, e25 = _toy_store(drift_cell=2)
    p = build_payload(ids, lon, lat, e24, e25, k=2, locality={})
    flagged = [c["id"] for c in p["cells"] if c["d"] > p["threshold"]]
    assert flagged == [ids[2][:8]]
    z_by_id = {c["id"]: c["z"] for c in p["cells"]}
    assert z_by_id[ids[2][:8]] > 2


def test_build_payload_locality_only_where_known():
    ids, lon, lat, e24, e25 = _toy_store()
    known = ids[1][:8]
    p = build_payload(ids, lon, lat, e24, e25, k=2, locality={known: "Test Town"})
    by_id = {c["id"]: c for c in p["cells"]}
    assert by_id[known]["loc"] == "Test Town"
    assert "loc" not in by_id[ids[0][:8]]


def test_build_payload_rejects_ambiguous_short_ids():
    ids, lon, lat, e24, e25 = _toy_store(n=2)
    ids = ["deadbeef" + "0" * 24, "deadbeef" + "1" * 24]  # 8-char prefix collision
    with pytest.raises(AssertionError):
        build_payload(ids, lon, lat, e24, e25, k=1, locality={})
