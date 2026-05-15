from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_get_poi():
    resp = client.get("/api/v1/poi", params={"lat": 43.25, "lon": 76.92, "radius": 10000})
    assert resp.status_code == 200
    data = resp.json()
    assert data["source"] == "backend"
    assert len(data["data"]) > 0
    assert all(k in data["data"][0] for k in ("id", "name", "type", "distanceKm", "coordinates", "safetyScore"))


def test_get_poi_filtered():
    resp = client.get("/api/v1/poi", params={"lat": 43.25, "lon": 76.92, "types": "shelter"})
    assert resp.status_code == 200
    data = resp.json()
    assert all(p["type"] == "shelter" for p in data["data"])
