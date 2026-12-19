import os
from functools import lru_cache
from dotenv import load_dotenv
from pydantic import BaseModel, Field

load_dotenv()


class Settings(BaseModel):
    """Application configuration loaded from environment variables."""

    app_name: str = os.getenv("APP_NAME", "BhashaGuard AI")
    app_version: str = os.getenv("APP_VERSION", "1.0.0")
    environment: str = os.getenv("ENVIRONMENT", "development")
    debug: bool = os.getenv("DEBUG", "true").lower() == "true"
    database_url: str = Field(default_factory=lambda: os.getenv("DATABASE_URL", ""))
    gemini_api_key: str = Field(default_factory=lambda: os.getenv("GEMINI_API_KEY", ""))
    ai_request_timeout_ms: int = Field(
        default_factory=lambda: int(os.getenv("AI_REQUEST_TIMEOUT_MS", "30000"))
    )
    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
