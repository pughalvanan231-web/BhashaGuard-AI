from fastapi import APIRouter, status
from app.schemas.common import APIResponse
from app.schemas.model_info import LanguageInfo, ModelInfo
from app.services import model_service

router = APIRouter(prefix="/models", tags=["Models"])


@router.get(
    "",
    response_model=APIResponse[list[ModelInfo]],
    status_code=status.HTTP_200_OK,
    summary="List Registered AI Models",
)
async def list_models() -> APIResponse[list[ModelInfo]]:
    """Return available AI models across Ollama, Gemini, and Groq."""
    return APIResponse(
        success=True,
        message="Registered AI models retrieved successfully.",
        data=await model_service.get_available_models(),
    )


@router.get(
    "/languages",
    response_model=APIResponse[list[LanguageInfo]],
    status_code=status.HTTP_200_OK,
    summary="List Supported Prototype Languages",
)
async def list_supported_languages() -> APIResponse[list[LanguageInfo]]:
    """Return the prototype languages supported by BhashaGuard AI."""
    return APIResponse(
        success=True,
        message="Supported prototype languages retrieved successfully.",
        data=model_service.get_supported_languages(),
    )
