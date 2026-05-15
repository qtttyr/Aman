import math
import uuid
from dataclasses import dataclass

from app.models.schemas import Coordinates, ShelterPoint


@dataclass
class RawPoi:
    name: str
    lat: float
    lon: float
    poi_type: str
    safety_score: float


RAW_POI_DB: list[RawPoi] = [
    RawPoi("Mountain Shelter Alpha", 43.250, 76.920, "shelter", 85),
    RawPoi("Forest Ranger Station", 43.230, 76.900, "shelter", 78),
    RawPoi("Big Almaty Lake Rescue", 43.050, 76.985, "shelter", 90),
    RawPoi("Kok Zhailau Camp", 43.145, 76.980, "shelter", 72),
    RawPoi("Mynzhylki Hut", 43.075, 77.080, "shelter", 65),
    RawPoi("Alpine Club Base", 43.120, 76.950, "shelter", 88),
    RawPoi("Kazakhstan Red Cross Med", 43.256, 76.928, "medical", 95),
    RawPoi("Almaty Emergency Hospital", 43.236, 76.945, "medical", 98),
    RawPoi("Mountain Rescue Service", 43.220, 76.910, "medical", 92),
    RawPoi("Kargaly Water Source", 43.180, 76.870, "water", 60),
    RawPoi("Bolshaya Almatinka River", 43.150, 76.920, "water", 55),
    RawPoi("Mountain Spring #1", 43.110, 76.980, "water", 70),
    RawPoi("Glacier Melt Stream", 43.060, 77.000, "water", 65),
    RawPoi("Lake Issyk Springs", 43.270, 76.870, "water", 75),
    RawPoi("Signal Peak North", 43.200, 76.950, "signal", 50),
    RawPoi("Observation Point East", 43.180, 77.010, "signal", 45),
    RawPoi("Comms Tower Ridge", 43.160, 76.930, "signal", 80),
    RawPoi("Helipad Zone A", 43.230, 76.980, "signal", 85),
    RawPoi("Emergency Beacon Post", 43.140, 76.960, "signal", 90),
]


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


class PoiService:
    def get_nearby_poi(
        self,
        coords: Coordinates,
        radius_m: int = 5000,
        poi_types: list[str] | None = None,
    ) -> list[ShelterPoint]:
        points: list[ShelterPoint] = []

        for raw in RAW_POI_DB:
            dist = _haversine_km(coords.lat, coords.lon, raw.lat, raw.lon)
            if dist * 1000 > radius_m:
                continue

            if poi_types and raw.poi_type not in poi_types:
                continue

            points.append(ShelterPoint(
                id=uuid.uuid4().hex[:12],
                name=raw.name,
                type=raw.poi_type,
                distanceKm=round(dist, 2),
                coordinates=Coordinates(
                    lat=raw.lat,
                    lon=raw.lon,
                    updatedAt="",
                ),
                safetyScore=raw.safety_score,
            ))

        points.sort(key=lambda p: p.distanceKm)
        return points


poi_service = PoiService()
