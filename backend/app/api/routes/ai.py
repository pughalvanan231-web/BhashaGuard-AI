from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    LocalAIStatusResponse,
)
from app.schemas.common import APIResponse
from app.services import ai_generation_service
from app.services.ai_provider_service import check_all_providers_status

router = APIRouter(prefix="/ai", tags=["Hybrid AI Providers"])


@router.get(
    "/status",
    response_model=APIResponse[LocalAIStatusResponse],
    status_code=status.HTTP_200_OK,
    summary="Check Hybrid AI Providers Status",
)
async def get_local_ai_status(
    model_name: str | None = Query(default=None),
) -> APIResponse[LocalAIStatusResponse]:
    """Check availability for local Ollama, Gemini, and Groq without exposing secrets."""
    providers = await check_all_providers_status(model_name=model_name)
    ollama = providers["ollama"]
    return APIResponse(
        success=True,
        message=ollama["detail"],
        data=LocalAIStatusResponse(
            provider="Hybrid (Ollama / Gemini / Groq)",
            ollama_available=ollama["ollama_available"],
            model_available=ollama["model_available"],
            configured_model=ollama["configured_model"],
            available_models=ollama["available_models"],
            detail=ollama["detail"],
            providers=providers,
        ),
    )


@router.post(
    "/generate",
    response_model=APIResponse[AIGenerateResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate and Save AI Response",
)
async def generate_ai_response_endpoint(
    payload: AIGenerateRequest,
    db: Session = Depends(get_db),
) -> APIResponse[AIGenerateResponse]:
    """
    Generate an AI response via the selected provider (ollama, gemini, or groq)
    in the requested language for an existing TestRun and save to PostgreSQL.
    """
    result = await ai_generation_service.generate_and_save_response(db, payload)
    return APIResponse(
        success=True,
        message="AI response generated and saved successfully.",
        data=result,
    )
