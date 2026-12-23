from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator

ALLOWED_LANGUAGES = {"English", "Tamil", "Hindi", "Tanglish"}
ALLOWED_PROVIDERS = {"ollama", "gemini", "groq"}


class TestRunCreate(BaseModel):
    """Request schema for creating a new multilingual stress test."""

    test_name: str = Field(..., min_length=2, max_length=255)
    original_prompt: str = Field(..., min_length=5)
    category: str = Field(default="General Knowledge", min_length=2, max_length=128)
    selected_languages: list[str] = Field(..., min_length=1)
    provider_name: str = Field(default="ollama", min_length=2, max_length=64)
    model_name: str = Field(..., min_length=2, max_length=128)

    @field_validator("selected_languages")
    @classmethod
    def validate_languages(cls, value: list[str]) -> list[str]:
        invalid = [lang for lang in value if lang not in ALLOWED_LANGUAGES]
        if invalid:
            raise ValueError(
                f"Unsupported languages: {', '.join(invalid)}. "
                f"Allowed: {', '.join(sorted(ALLOWED_LANGUAGES))}."
            )
        return list(dict.fromkeys(value))

    @field_validator("provider_name")
    @classmethod
    def validate_provider(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in ALLOWED_PROVIDERS:
            raise ValueError(
                f"Unsupported provider '{value}'. "
                f"Allowed: {', '.join(sorted(ALLOWED_PROVIDERS))}."
            )
        return normalized


class TestRunRead(BaseModel):
    """Response schema for a persisted TestRun record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    test_name: str
    original_prompt: str
    category: str
    selected_languages: list[str]
    provider_name: str
    model_name: str
    status: str
    created_at: datetime
