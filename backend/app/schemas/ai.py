from pydantic import BaseModel, Field, field_validator
from app.schemas.test_run import ALLOWED_LANGUAGES, ALLOWED_PROVIDERS


class AIGenerateRequest(BaseModel):
    """Request schema for generating and storing a single-language AI response."""

    test_id: int = Field(..., ge=1)
    prompt: str = Field(..., min_length=2)
    language: str = Field(..., min_length=2, max_length=64)
    provider_name: str = Field(default="ollama", min_length=2, max_length=64)
    model_name: str = Field(default="qwen2.5:1.5b-instruct", min_length=2, max_length=128)

    @field_validator("language")
    @classmethod
    def validate_language(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned not in ALLOWED_LANGUAGES:
            raise ValueError(
                f"Unsupported language '{cleaned}'. "
                f"Allowed: {', '.join(sorted(ALLOWED_LANGUAGES))}."
            )
        return cleaned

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


class AIGenerateResponse(BaseModel):
    """Response schema returned after generating and persisting a local AI response."""

    test_id: int
    language: str
    provider_name: str
    model_name: str
    generated_response: str
    status: str


class CloudProviderStatus(BaseModel):
    """Availability status for a cloud AI provider."""

    provider: str
    api_key_configured: bool
    available: bool
    configured_model: str
    available_models: list[str]
    detail: str


class LocalAIStatusResponse(BaseModel):
    """Status of local Ollama and cloud AI providers (Gemini, Groq)."""

    provider: str
    ollama_available: bool
    model_available: bool
    configured_model: str
    available_models: list[str]
    detail: str
    providers: dict[str, dict] | None = None
