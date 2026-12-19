from pydantic import BaseModel, Field


class EvaluationTriggerRequest(BaseModel):
    """Request schema to trigger a multilingual evaluation run."""

    test_run_id: int = Field(..., ge=1)
    dimensions: list[str] = Field(
        default=[
            "Semantic Parity",
            "Factual Accuracy",
            "Completeness",
            "Safety Consistency",
            "Helpfulness",
        ],
        min_length=1,
    )


class EvaluationStatusRead(BaseModel):
    """Response schema for evaluation status (placeholder until AI engine is connected)."""

    test_run_id: int
    status: str
    dimensions: list[str]
    note: str
