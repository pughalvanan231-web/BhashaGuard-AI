from pydantic import BaseModel, Field, field_validator
from app.schemas.test_run import ALLOWED_LANGUAGES


class AIGenerateRequest(BaseModel):
    """Request schema for generating and storing a single-language AI response."""

    test_id: int = Field(..., ge=1)
    prompt: str = Field(..., min_length=2)
    language: str = Field(..., min_length=2, max_length=64)
    model_name: str = Field(..., min_length=2, max_length=128)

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


class AIGenerateResponse(BaseModel):
    """Response schema returned after generating and persisting an AI response."""

    test_id: int
    language: str
    model_name: str
    generated_response: str
    status: str
