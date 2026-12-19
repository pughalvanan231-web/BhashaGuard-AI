from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.ai import AIGenerateRequest, AIGenerateResponse
from app.schemas.common import APIResponse
from app.services import ai_generation_service

router = APIRouter(prefix="/ai", tags=["AI Generation"])


@router.post(
    "/generate",
    response_model=APIResponse[AIGenerateResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate and Save AI Response",
)
def generate_ai_response_endpoint(
    payload: AIGenerateRequest,
    db: Session = Depends(get_db),
) -> APIResponse[AIGenerateResponse]:
    """
    Generate an AI response in the requested language for an existing TestRun
    and save successful responses to PostgreSQL.
    """
    result = ai_generation_service.generate_and_save_response(db, payload)
    return APIResponse(
        success=True,
        message="AI response generated and saved successfully.",
        data=result,
    )
