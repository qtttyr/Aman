from datetime import datetime, timezone

from fastapi import APIRouter

from app.models.schemas import (
    ApiResult,
    AnalyzeLocationRequest,
    GuideRequest,
    GuideResponse,
    RiskRequest,
)
from app.services.ai_engine import ai_engine
from app.services.weather_service import weather_service

router = APIRouter()


@router.post("/api/v1/ai/risk", response_model=ApiResult)
async def analyze_risk(request: RiskRequest):
    risk = await ai_engine.analyze(request)

    return ApiResult(
        data=risk.model_dump(),
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )


@router.post("/api/v1/analyze-location", response_model=ApiResult)
async def analyze_location(request: AnalyzeLocationRequest):
    if request.weather is None:
        weather = await weather_service.get_current_weather(request.coordinates)
    else:
        weather = request.weather

    risk_request = RiskRequest(
        coordinates=request.coordinates,
        environment=request.environment,
        weather=weather,
    )

    risk = await ai_engine.analyze(risk_request)

    return ApiResult(
        data=risk.model_dump(),
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )


@router.post("/api/v1/ai/guide", response_model=ApiResult)
async def get_guide(request: GuideRequest):
    guide = await ai_engine.generate_guide(request)

    return ApiResult(
        data=GuideResponse(**guide).model_dump(),
        source="backend",
        cachedAt=datetime.now(timezone.utc).isoformat(),
    )
