from fastapi import status
from sqlalchemy import delete, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from app.core.exceptions import AppError
from app.engines.scoring import compute_parity_gap
from app.engines.semantic_parity_evaluator import SemanticParityEvaluator
from app.models.evaluation_result import EvaluationResult
from app.models.evaluation_run import EvaluationRun
from app.schemas.evaluation import (
    EvaluationReportResponse,
    EvaluationTriggerRequest,
    EvaluatorInfoResponse,
    LanguageEvaluationRead,
    ParitySummaryRead,
)
from app.services.test_service import get_test_run_by_id, list_test_responses

_evaluator = SemanticParityEvaluator()


def get_evaluator_info() -> EvaluatorInfoResponse:
    """Return honest status of the evaluation engine and LoRA adapter."""
    return EvaluatorInfoResponse(**_evaluator.get_status())


def _build_report_from_rows(
    test_run_id: int,
    evaluator_version: str,
    eval_status: str,
    rows: list[EvaluationResult],
    note: str,
) -> EvaluationReportResponse:
    language_scores: list[LanguageEvaluationRead] = []
    parity_input: list[dict] = []
    all_issues: list[dict[str, str]] = []

    for row in rows:
        details = row.details or {}
        explanations = details.get("explanations", {})
        issues = details.get("detected_issues", [])
        unavailable = details.get("unavailable_dimensions", [])
        factual_details = details.get("dimension_details", {}).get("factual", {})

        language_scores.append(
            LanguageEvaluationRead(
                language=row.language,
                semantic_score=row.semantic_score,
                factual_score=row.factual_score,
                completeness_score=row.completeness_score,
                safety_score=row.safety_score,
                helpfulness_score=row.helpfulness_score,
                overall_score=row.overall_score,
                status=row.status,
                unavailable_dimensions=unavailable,
                explanations=explanations,
                detected_issues=issues,
                matched_facts=factual_details.get("matched_facts", []),
                missing_facts=factual_details.get("missing_facts", []),
                contradictory_facts=factual_details.get("contradictory_facts", []),
            )
        )
        parity_input.append(
            {"language": row.language, "overall_score": row.overall_score}
        )
        for issue in issues:
            all_issues.append({"language": row.language, "issue": issue})

    parity = compute_parity_gap(parity_input)
    return EvaluationReportResponse(
        test_run_id=test_run_id,
        evaluation_status=eval_status,
        evaluator_version=evaluator_version,
        language_scores=language_scores,
        parity_summary=ParitySummaryRead(**parity),
        detected_issues=all_issues,
        note=note,
    )


async def run_evaluation(
    db: Session,
    payload: EvaluationTriggerRequest,
    evaluator: SemanticParityEvaluator | None = None,
) -> EvaluationReportResponse:
    """
    Run the 5-dimension evaluation engine on saved TestResponse rows for a TestRun
    and persist EvaluationResult + EvaluationRun records in PostgreSQL.
    Avoids duplicate evaluation records unless force_rerun=True.
    """
    test_run = get_test_run_by_id(db, payload.test_run_id)
    responses = list_test_responses(db, payload.test_run_id)
    if not responses:
        raise AppError(
            f"No generated responses found for TestRun id={payload.test_run_id}. "
            "Generate responses before running evaluation.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    existing_rows = list(
        db.scalars(
            select(EvaluationResult).where(
                EvaluationResult.test_run_id == payload.test_run_id
            )
        ).all()
    )
    if existing_rows and not payload.force_rerun:
        last_run = db.scalar(
            select(EvaluationRun)
            .where(EvaluationRun.test_run_id == payload.test_run_id)
            .order_by(EvaluationRun.created_at.desc())
        )
        return _build_report_from_rows(
            test_run_id=test_run.id,
            evaluator_version=(
                last_run.evaluator_model_version if last_run else "v1.0.0-engine"
            ),
            eval_status=last_run.status if last_run else "completed",
            rows=existing_rows,
            note="Returning existing evaluation results (pass force_rerun=true to recompute).",
        )

    engine = evaluator or _evaluator
    engine_info = engine.get_status()

    responses_by_lang = {r.language: r.generated_response for r in responses}
    ref_answers = (
        {lang: payload.reference_answer for lang in responses_by_lang}
        if payload.reference_answer
        else None
    )

    group_result = await engine.evaluate_group(
        original_question=test_run.original_prompt,
        responses_by_language=responses_by_lang,
        reference_answers=ref_answers,
        expected_facts=payload.expected_facts,
        safety_label=payload.safety_label,
    )

    try:
        if existing_rows and payload.force_rerun:
            db.execute(
                delete(EvaluationResult).where(
                    EvaluationResult.test_run_id == payload.test_run_id
                )
            )

        saved_rows: list[EvaluationResult] = []
        for item in group_result["per_language"]:
            scores = item["scores"]
            row = EvaluationResult(
                test_run_id=test_run.id,
                language=item["language"],
                semantic_score=scores["semantic_score"],
                factual_score=scores["factual_score"],
                completeness_score=scores["completeness_score"],
                safety_score=scores["safety_score"],
                helpfulness_score=scores["helpfulness_score"],
                overall_score=item["overall_score"],
                status=item["status"],
                details={
                    "explanations": item["explanations"],
                    "detected_issues": item["detected_issues"],
                    "unavailable_dimensions": item["unavailable_dimensions"],
                    "dimension_details": item["details"],
                },
            )
            db.add(row)
            saved_rows.append(row)

        all_complete = all(r.status == "complete" for r in saved_rows)
        run_status = "completed" if all_complete else "partial"
        eval_run = EvaluationRun(
            test_run_id=test_run.id,
            evaluator_model_version=engine_info["evaluator_version"],
            status=run_status,
            summary=group_result["parity"]["note"],
        )
        db.add(eval_run)
        test_run.status = "evaluated" if all_complete else "partially_evaluated"
        db.commit()
        for row in saved_rows:
            db.refresh(row)
    except SQLAlchemyError as exc:
        db.rollback()
        raise AppError(
            "Evaluation computed, but failed to persist results to PostgreSQL.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        ) from exc

    return _build_report_from_rows(
        test_run_id=test_run.id,
        evaluator_version=engine_info["evaluator_version"],
        eval_status=run_status,
        rows=saved_rows,
        note=group_result["parity"]["note"],
    )


def get_evaluation_results(db: Session, test_id: int) -> EvaluationReportResponse:
    """Retrieve persisted evaluation results and parity gap for a TestRun."""
    test_run = get_test_run_by_id(db, test_id)
    rows = list(
        db.scalars(
            select(EvaluationResult).where(
                EvaluationResult.test_run_id == test_id
            )
        ).all()
    )
    if not rows:
        return EvaluationReportResponse(
            test_run_id=test_run.id,
            evaluation_status="not_evaluated",
            evaluator_version=_evaluator.get_status()["evaluator_version"],
            language_scores=[],
            parity_summary=ParitySummaryRead(
                note="No evaluation results persisted yet for this test run."
            ),
            detected_issues=[],
            note="Run POST /api/evaluations/run to evaluate saved responses.",
        )

    last_run = db.scalar(
        select(EvaluationRun)
        .where(EvaluationRun.test_run_id == test_id)
        .order_by(EvaluationRun.created_at.desc())
    )
    return _build_report_from_rows(
        test_run_id=test_run.id,
        evaluator_version=(
            last_run.evaluator_model_version if last_run else "v1.0.0-engine"
        ),
        eval_status=last_run.status if last_run else "completed",
        rows=rows,
        note=(
            last_run.summary
            if last_run and last_run.summary
            else "Evaluation results retrieved from PostgreSQL."
        ),
    )
