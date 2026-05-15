from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_analyze_location_no_api_keys():
    resp = client.post("/api/v1/analyze-location", json={
        "coordinates": {"lat": 43.25, "lon": 76.92, "altitude": 1800},
        "environment": "mountain",
        "weather": {
            "temperature": -5,
            "humidity": 85,
            "windSpeed": 12,
            "pressure": 995,
            "precipitation": 8,
            "summary": "cold and windy",
        },
    })

    assert resp.status_code == 200
    data = resp.json()
    assert data["source"] == "backend"
    risk = data["data"]
    assert risk["level"] in ("low", "medium", "high", "critical")
    assert 0 <= risk["score"] <= 100
    assert len(risk["recommendations"]) > 0


def test_analyze_location_safe():
    resp = client.post("/api/v1/analyze-location", json={
        "coordinates": {"lat": 43.25, "lon": 76.92},
        "environment": "urban",
        "weather": {
            "temperature": 22,
            "humidity": 40,
            "windSpeed": 3,
            "pressure": 1015,
            "precipitation": 0,
            "summary": "pleasant",
        },
    })

    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["level"] == "low"


def test_ai_risk_endpoint():
    resp = client.post("/api/v1/ai/risk", json={
        "coordinates": {"lat": 43.25, "lon": 76.92},
        "environment": "mountain",
        "weather": {
            "temperature": 10,
            "humidity": 60,
            "windSpeed": 5,
            "pressure": 1010,
            "precipitation": 0,
            "summary": "cool",
        },
    })

    assert resp.status_code == 200
    assert resp.json()["source"] == "backend"
