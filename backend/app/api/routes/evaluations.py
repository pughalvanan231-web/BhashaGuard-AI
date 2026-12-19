from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.common import APIResponse
from app.schemas.evaluation import EvaluationStatusRead, EvaluationTriggerRequest
from app.services import evaluation_service

router = APIRouter(prefix="/evaluations", tags=["Evaluations"])


@router.post(
    "/run",
    response_model=APIResponse[EvaluationStatusRead],
    status_code=status.HTTP_202_ACCEPTED,
    summary="Trigger Multilingual Evaluation (Placeholder)",
)
def trigger_evaluation(
    payload: EvaluationTriggerRequest,
    db: Session = Depends(get_db),
) -> APIResponse[EvaluationStatusRead]:
    """Accept an evaluation request and return a placeholder status."""
    result = evaluation_service.trigger_evaluation_placeholder(db, payload)
    return APIResponse(
        success=True,
        message="Evaluation request accepted (placeholder).",
        data=result,
    )


@router.get(
    "/{test_id}",
    response_model=APIResponse[EvaluationStatusRead],
    status_code=status.HTTP_200_OK,
    summary="Get Evaluation Status (Placeholder)",
)
def get_evaluation_status(
    test_id: int,
    db: Session = Depends(get_db),
) -> APIResponse[EvaluationStatusRead]:
    """Retrieve placeholder evaluation status for a given TestRun."""
    result = evaluation_service.get_evaluation_status_placeholder(db, test_id)
    return APIResponse(
        success=True,
        message="Evaluation status retrieved.",
        data=result,
    )
