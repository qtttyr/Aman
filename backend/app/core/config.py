import os

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    host: str = "0.0.0.0"
    port: int = 8000
    log_level: str = "INFO"
    cors_origins: str = "http://localhost:5173,http://localhost:4173"

    gemini_api_key: str = ""
    groq_api_key: str = ""

    rate_limit_per_minute: int = 30

    open_meteo_base_url: str = "https://api.open-meteo.com/v1"

    model_config = {"env_file": ".env" if os.path.isfile(".env") else None, "env_file_encoding": "utf-8", "extra": "ignore"}


settings = Settings()

env_port = os.environ.get("PORT")
if env_port:
    settings.port = int(env_port)
