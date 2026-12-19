from fastapi import APIRouter, Depends, status
from app.core.config import Settings, get_settings
from app.core.exceptions import AppError
from app.database.session import check_database_connection
from app.schemas.common import APIResponse
from app.schemas.health import HealthResponse

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Service Health Check",
)
async def health_check(settings: Settings = Depends(get_settings)) -> HealthResponse:
    """Return service health and version metadata."""
    return HealthResponse(
        status="ok",
        app=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
    )


@router.get(
    "/health/db",
    response_model=APIResponse[dict[str, str]],
    status_code=status.HTTP_200_OK,
    summary="Database Health Check",
)
async def database_health_check() -> APIResponse[dict[str, str]]:
    """Verify PostgreSQL connectivity."""
    try:
        check_database_connection()
    except RuntimeError as exc:
        raise AppError(
            str(exc), status_code=status.HTTP_503_SERVICE_UNAVAILABLE
        ) from exc

    return APIResponse(
        success=True,
        message="PostgreSQL database connection is healthy.",
        data={"database": "connected"},
    )
