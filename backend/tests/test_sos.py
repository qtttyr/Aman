from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_submit_sos():
    resp = client.post("/api/v1/sos", json={
        "coordinates": {"lat": 43.25, "lon": 76.92},
        "health": "injured",
        "threat": "lost",
        "note": "Need help near the ridge",
        "sensors": {"battery": 45, "signal": 2, "lightBeacon": False, "audioBeacon": False},
    })

    assert resp.status_code == 200
    data = resp.json()
    assert data["source"] == "backend"
    packet = data["data"]
    assert packet["status"] == "sent"
    assert packet["health"] == "injured"
    assert packet["threat"] == "lost"


def test_get_sos_packets():
    resp = client.get("/api/v1/sos")
    assert resp.status_code == 200
    data = resp.json()
    assert "data" in data


def test_sync_items():
    resp = client.post("/api/v1/sync", json=[
        {
            "id": "test-001",
            "type": "sos",
            "payload": {
                "coordinates": {"lat": 43.2, "lon": 76.9},
                "health": "stable",
                "threat": "flood",
            },
            "createdAt": "2026-05-11T12:00:00Z",
        }
    ])

    assert resp.status_code == 200
    data = resp.json()
    assert "test-001" in data["accepted"]
