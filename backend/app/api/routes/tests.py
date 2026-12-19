from fastapi import APIRouter, Depends, Path, Query, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.common import APIResponse
from app.schemas.test_response import TestResponseRead
from app.schemas.test_run import TestRunCreate, TestRunRead
from app.services import test_service

router = APIRouter(prefix="/tests", tags=["Tests"])


@router.post(
    "",
    response_model=APIResponse[TestRunRead],
    status_code=status.HTTP_201_CREATED,
    summary="Create a New Stress Test",
)
def create_test(
    payload: TestRunCreate,
    db: Session = Depends(get_db),
) -> APIResponse[TestRunRead]:
    """Validate and persist a new multilingual stress test configuration."""
    created = test_service.create_test_run(db, payload)
    return APIResponse(
        success=True,
        message="Test run created successfully.",
        data=TestRunRead.model_validate(created),
    )


@router.get(
    "",
    response_model=APIResponse[list[TestRunRead]],
    status_code=status.HTTP_200_OK,
    summary="List Stress Tests",
)
def list_tests(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> APIResponse[list[TestRunRead]]:
    """Return all persisted stress test runs ordered newest-first."""
    runs = test_service.list_test_runs(db, limit=limit, offset=offset)
    return APIResponse(
        success=True,
        message="Test runs retrieved successfully.",
        data=[TestRunRead.model_validate(run) for run in runs],
    )


@router.get(
    "/{test_id}",
    response_model=APIResponse[TestRunRead],
    status_code=status.HTTP_200_OK,
    summary="Get Stress Test by ID",
)
def get_test(
    test_id: int = Path(..., ge=1, description="ID of the test run"),
    db: Session = Depends(get_db),
) -> APIResponse[TestRunRead]:
    """Retrieve a single stress test by its ID."""
    test_run = test_service.get_test_run_by_id(db, test_id)
    return APIResponse(
        success=True,
        message="Test run retrieved successfully.",
        data=TestRunRead.model_validate(test_run),
    )


@router.delete(
    "/{test_id}",
    response_model=APIResponse[None],
    status_code=status.HTTP_200_OK,
    summary="Delete Stress Test",
)
def delete_test(
    test_id: int = Path(..., ge=1, description="ID of the test run"),
    db: Session = Depends(get_db),
) -> APIResponse[None]:
    """Delete a stress test record and its related records safely."""
    test_service.delete_test_run(db, test_id)
    return APIResponse(
        success=True,
        message=f"Test run {test_id} deleted successfully.",
        data=None,
    )


@router.get(
    "/{test_id}/responses",
    response_model=APIResponse[list[TestResponseRead]],
    status_code=status.HTTP_200_OK,
    summary="Get Responses for a Stress Test",
)
def get_test_responses(
    test_id: int = Path(..., ge=1, description="ID of the test run"),
    db: Session = Depends(get_db),
) -> APIResponse[list[TestResponseRead]]:
    """Retrieve saved model responses for a specific stress test."""
    responses = test_service.list_test_responses(db, test_id)
    return APIResponse(
        success=True,
        message="Test responses retrieved successfully.",
        data=[TestResponseRead.model_validate(resp) for resp in responses],
    )
