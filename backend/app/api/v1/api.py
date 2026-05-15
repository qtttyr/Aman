from fastapi import APIRouter

from app.api.v1.endpoints import ai, health, poi, sos, sync, weather

v1_router = APIRouter()

v1_router.include_router(health.router, tags=["health"])
v1_router.include_router(weather.router, tags=["weather"])
v1_router.include_router(ai.router, tags=["ai"])
v1_router.include_router(sos.router, tags=["sos"])
v1_router.include_router(sync.router, tags=["sync"])
v1_router.include_router(poi.router, tags=["poi"])
