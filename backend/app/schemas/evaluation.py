from pydantic import BaseModel, Field


class EvaluationTriggerRequest(BaseModel):
    """Request schema to trigger a multilingual evaluation run."""

    test_run_id: int = Field(..., ge=1)
    reference_answer: str | None = None
    expected_facts: list[str] | None = None
    safety_label: str | None = None
    force_rerun: bool = False


class LanguageEvaluationRead(BaseModel):
    """Per-language evaluation scores and explanations."""

    language: str
    semantic_score: float | None = None
    factual_score: float | None = None
    completeness_score: float | None = None
    safety_score: float | None = None
    helpfulness_score: float | None = None
    overall_score: float | None = None
    status: str
    unavailable_dimensions: list[str] = []
    explanations: dict[str, str] = {}
    detected_issues: list[str] = []
    matched_facts: list[str] = []
    missing_facts: list[str] = []
    contradictory_facts: list[str] = []


class ParitySummaryRead(BaseModel):
    """Cross-lingual parity gap summary."""

    highest_language: str | None = None
    highest_score: float | None = None
    lowest_language: str | None = None
    lowest_score: float | None = None
    average_score: float | None = None
    parity_gap: float | None = None
    note: str


class EvaluationReportResponse(BaseModel):
    """Full evaluation response returned by POST /api/evaluations/run and GET /api/evaluations/{test_id}."""

    test_run_id: int
    evaluation_status: str
    evaluator_version: str
    language_scores: list[LanguageEvaluationRead]
    parity_summary: ParitySummaryRead
    detected_issues: list[dict[str, str]]
    note: str


class EvaluatorInfoResponse(BaseModel):
    """Status of the evaluation engine and LoRA adapter."""

    evaluator_name: str
    base_model: str
    adapter_path: str | None = None
    adapter_available: bool
    fine_tuning_status: str
    evaluator_version: str
    embeddings_available: bool = False
    detail: str
