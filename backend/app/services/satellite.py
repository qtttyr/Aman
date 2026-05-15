"""Satellite integration service (future-ready).

Currently a placeholder for NASA API / Direct-to-Cell / Starlink integration.
Will provide:
- Satellite imagery / thermal data from NASA EarthData
- Direct-to-Cell emergency message formatting
- Starlink API readiness checks
"""

from app.models.schemas import Coordinates, WeatherSnapshot


class SatelliteService:
    async def get_satellite_weather(self, coords: Coordinates) -> WeatherSnapshot | None:
        return None

    async def is_satellite_available(self) -> bool:
        return False

    async def format_sos_for_satellite(self, data: dict) -> dict:
        return {
            "protocol": "aman-satellite-v1",
            "payload": data,
            "compressed": True,
        }


satellite_service = SatelliteService()
