from datetime import datetime, timezone

from fastapi import APIRouter, Query

from app.models.schemas import ApiResult, Coordinates
from app.services.poi_service import poi_service

router = APIRouter()


@router.get("/api/v1/poi", response_model=ApiResult)
async def get_poi(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    radius: int = Query(5000, ge=100, le=50000),
    types: str | None = Query(None),
):
    coords = Coordinates(lat=lat, lon=lon, updatedAt=datetime.now(timezone.utc).isoformat())

    poi_types = [t.strip() for t in types.split(",")] if types else None

    points = poi_service.get_nearby_poi(coords, radius, poi_types)

    return ApiResult(
        data=[p.model_dump() for p in points],
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )
