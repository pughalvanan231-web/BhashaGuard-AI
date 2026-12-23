from fastapi import APIRouter, Depends, Path, Response, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.common import APIResponse
from app.schemas.evaluation import (
    EvaluationReportResponse,
    EvaluationTriggerRequest,
    EvaluatorInfoResponse,
)
from app.services import evaluation_service, report_export_service

router = APIRouter(prefix="/evaluations", tags=["Evaluations"])


@router.get(
    "/status",
    response_model=APIResponse[EvaluatorInfoResponse],
    status_code=status.HTTP_200_OK,
    summary="Get Evaluation Engine & Fine-Tuning Status",
)
async def get_evaluator_status() -> APIResponse[EvaluatorInfoResponse]:
    """Return availability and version of the evaluation engine."""
    info = evaluation_service.get_evaluator_info()
    return APIResponse(
        success=True,
        message=info.detail,
        data=info,
    )


@router.post(
    "/run",
    response_model=APIResponse[EvaluationReportResponse],
    status_code=status.HTTP_200_OK,
    summary="Run Cross-Lingual Semantic Parity Evaluation",
)
async def trigger_evaluation(
    payload: EvaluationTriggerRequest,
    db: Session = Depends(get_db),
) -> APIResponse[EvaluationReportResponse]:
    """Evaluate saved responses for a TestRun and persist results to PostgreSQL."""
    result = await evaluation_service.run_evaluation(db, payload)
    return APIResponse(
        success=True,
        message=result.note,
        data=result,
    )


@router.get(
    "/{test_id}",
    response_model=APIResponse[EvaluationReportResponse],
    status_code=status.HTTP_200_OK,
    summary="Get Evaluation Results for a TestRun",
)
def get_evaluation_status(
    test_id: int = Path(..., ge=1, description="ID of the test run"),
    db: Session = Depends(get_db),
) -> APIResponse[EvaluationReportResponse]:
    """Retrieve persisted evaluation results, parity gap, and detected issues."""
    result = evaluation_service.get_evaluation_results(db, test_id)
    return APIResponse(
        success=True,
        message=result.note,
        data=result,
    )


@router.get(
    "/{test_id}/export/csv",
    status_code=status.HTTP_200_OK,
    summary="Export Evaluation Report as CSV",
)
def export_evaluation_csv(
    test_id: int = Path(..., ge=1, description="ID of the test run"),
    db: Session = Depends(get_db),
) -> Response:
    """Download evaluation results for a TestRun as a UTF-8 CSV file."""
    csv_bytes, filename = report_export_service.generate_csv_report(db, test_id)
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get(
    "/{test_id}/export/pdf",
    status_code=status.HTTP_200_OK,
    summary="Export Evaluation Report as PDF",
)
def export_evaluation_pdf(
    test_id: int = Path(..., ge=1, description="ID of the test run"),
    db: Session = Depends(get_db),
) -> Response:
    """Download a formatted BhashaGuard AI PDF evaluation report."""
    pdf_bytes, filename = report_export_service.generate_pdf_report(db, test_id)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
