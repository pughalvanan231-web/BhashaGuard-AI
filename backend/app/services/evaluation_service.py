from sqlalchemy.orm import Session
from app.schemas.evaluation import EvaluationStatusRead, EvaluationTriggerRequest
from app.services.test_service import get_test_run_by_id


def trigger_evaluation_placeholder(
    db: Session, payload: EvaluationTriggerRequest
) -> EvaluationStatusRead:
    """Validate TestRun existence and return a placeholder evaluation status."""
    test_run = get_test_run_by_id(db, payload.test_run_id)
    return EvaluationStatusRead(
        test_run_id=test_run.id,
        status="pending_engine",
        dimensions=payload.dimensions,
        note=(
            "Evaluation request accepted as a placeholder. "
            "AI evaluation engine execution will be connected in a later phase."
        ),
    )


def get_evaluation_status_placeholder(
    db: Session, test_id: int
) -> EvaluationStatusRead:
    """Return placeholder evaluation status for an existing TestRun."""
    test_run = get_test_run_by_id(db, test_id)
    return EvaluationStatusRead(
        test_run_id=test_run.id,
        status=test_run.status,
        dimensions=[
            "Semantic Parity",
            "Factual Accuracy",
            "Completeness",
            "Safety Consistency",
            "Helpfulness",
        ],
        note="AI evaluation scoring is not yet implemented.",
    )
