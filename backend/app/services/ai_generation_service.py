from fastapi import status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from app.core.exceptions import AppError
from app.models.test_response import TestResponse
from app.schemas.ai import AIGenerateRequest, AIGenerateResponse
from app.services.ai_provider_service import generate_ai_response
from app.services.test_service import get_test_run_by_id

_ERROR_STATUS_CODES = {
    "configuration_error": status.HTTP_503_SERVICE_UNAVAILABLE,
    "invalid_api_key": status.HTTP_503_SERVICE_UNAVAILABLE,
    "connection_error": status.HTTP_503_SERVICE_UNAVAILABLE,
    "model_not_found": status.HTTP_404_NOT_FOUND,
    "quota_exceeded": status.HTTP_429_TOO_MANY_REQUESTS,
    "timeout": status.HTTP_504_GATEWAY_TIMEOUT,
    "unsupported_provider": status.HTTP_400_BAD_REQUEST,
}


async def generate_and_save_response(
    db: Session,
    payload: AIGenerateRequest,
) -> AIGenerateResponse:
    """
    Retrieve TestRun, call the requested AI provider (ollama, gemini, or groq),
    and save only successful responses to TestResponse.
    """
    test_run = get_test_run_by_id(db, payload.test_id)

    provider_result = await generate_ai_response(
        prompt=payload.prompt.strip(),
        language=payload.language,
        model_name=payload.model_name.strip(),
        provider_name=payload.provider_name,
    )

    if (
        provider_result.response_status != "success"
        or not provider_result.generated_response
    ):
        http_status = _ERROR_STATUS_CODES.get(
            provider_result.response_status,
            status.HTTP_502_BAD_GATEWAY,
        )
        raise AppError(
            provider_result.error_message
            or "AI provider failed to generate a response.",
            status_code=http_status,
        )

    try:
        record = TestResponse(
            test_run_id=test_run.id,
            language=payload.language,
            generated_response=provider_result.generated_response,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppError(
            "AI response generated, but failed to save to the database.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        ) from exc

    return AIGenerateResponse(
        test_id=test_run.id,
        language=payload.language,
        provider_name=provider_result.provider_name,
        model_name=provider_result.model_name,
        generated_response=record.generated_response,
        status="success",
    )
