from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.api.v1.api import v1_router
from app.core.config import settings
from app.core.security import setup_cors
from app.utils.logger import logger


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Aman Backend starting up")
    logger.info(f"CORS origins: {settings.cors_origins}")
    logger.info(f"Gemini API key set: {bool(settings.gemini_api_key)}")
    logger.info(f"Groq API key set: {bool(settings.groq_api_key)}")
    yield
    logger.info("Aman Backend shutting down")


app = FastAPI(
    title="Aman Backend API",
    description="AI-powered survival risk assessment and emergency communication platform",
    version="1.0.0",
    lifespan=lifespan,
)

setup_cors(app)

app.include_router(v1_router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.method} {request.url}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )
