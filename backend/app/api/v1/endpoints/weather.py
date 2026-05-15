from datetime import datetime, timezone

from fastapi import APIRouter, Query

from app.models.schemas import ApiResult, WeatherSnapshot
from app.services.weather_service import weather_service

router = APIRouter()


@router.get("/api/v1/weather", response_model=ApiResult)
async def get_weather(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
):
    coords = type("Coords", (), {"lat": lat, "lon": lon})()
    weather = await weather_service.get_current_weather(coords)

    return ApiResult(
        data=weather.model_dump(),
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )


@router.get("/api/v1/weather/forecast", response_model=ApiResult)
async def get_weather_forecast(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    hours: int = Query(24, ge=1, le=168),
):
    coords = type("Coords", (), {"lat": lat, "lon": lon})()
    forecast = await weather_service.get_hourly_forecast(coords, hours)

    return ApiResult(
        data=[w.model_dump() for w in forecast],
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )
