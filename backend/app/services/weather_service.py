from datetime import datetime, timezone

import httpx

from app.core.config import settings
from app.models.schemas import Coordinates, WeatherSnapshot

OPEN_METEO_URL = f"{settings.open_meteo_base_url}/forecast"


def _build_summary(w: dict) -> str:
    temp = w.get("temperature", 20)
    precip = w.get("precipitation", 0)
    wind = w.get("windSpeed", 0)

    parts = [f"{temp:.1f}°C"]
    if precip > 0:
        parts.append(f"precipitation {precip:.1f}mm")
    if wind > 10:
        parts.append(f"windy {wind:.1f}m/s")
    elif wind > 5:
        parts.append(f"breezy")
    else:
        parts.append(f"calm")

    return ", ".join(parts)


class WeatherService:
    async def get_current_weather(self, coords: Coordinates) -> WeatherSnapshot:
        params = {
            "latitude": coords.lat,
            "longitude": coords.lon,
            "current": [
                "temperature_2m",
                "relative_humidity_2m",
                "precipitation",
                "surface_pressure",
                "wind_speed_10m",
            ],
            "timezone": "auto",
        }

        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(OPEN_METEO_URL, params=params)
            resp.raise_for_status()
            data = resp.json()

        current = data.get("current", {})

        weather = WeatherSnapshot(
            temperature=current.get("temperature_2m", 0),
            humidity=current.get("relative_humidity_2m", 0),
            windSpeed=current.get("wind_speed_10m", 0),
            pressure=current.get("surface_pressure", 1013),
            precipitation=current.get("precipitation", 0),
            summary=_build_summary({
                "temperature": current.get("temperature_2m", 0),
                "precipitation": current.get("precipitation", 0),
                "windSpeed": current.get("wind_speed_10m", 0),
            }),
        )

        return weather

    async def get_hourly_forecast(self, coords: Coordinates, hours: int = 24) -> list[WeatherSnapshot]:
        params = {
            "latitude": coords.lat,
            "longitude": coords.lon,
            "hourly": [
                "temperature_2m",
                "relative_humidity_2m",
                "precipitation",
                "surface_pressure",
                "wind_speed_10m",
            ],
            "forecast_hours": hours,
            "timezone": "auto",
        }

        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(OPEN_METEO_URL, params=params)
            resp.raise_for_status()
            data = resp.json()

        hourly = data.get("hourly", {})
        times = hourly.get("time", [])
        temps = hourly.get("temperature_2m", [])
        hums = hourly.get("relative_humidity_2m", [])
        precips = hourly.get("precipitation", [])
        pressures = hourly.get("surface_pressure", [])
        winds = hourly.get("wind_speed_10m", [])

        snapshots = []
        for i in range(min(hours, len(times))):
            snapshots.append(WeatherSnapshot(
                temperature=temps[i] if i < len(temps) else 0,
                humidity=hums[i] if i < len(hums) else 0,
                windSpeed=winds[i] if i < len(winds) else 0,
                pressure=pressures[i] if i < len(pressures) else 1013,
                precipitation=precips[i] if i < len(precips) else 0,
                summary=_build_summary({
                    "temperature": temps[i] if i < len(temps) else 0,
                    "precipitation": precips[i] if i < len(precips) else 0,
                    "windSpeed": winds[i] if i < len(winds) else 0,
                }),
            ))

        return snapshots


weather_service = WeatherService()
