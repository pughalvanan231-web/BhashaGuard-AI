from dataclasses import dataclass


@dataclass
class DimensionResult:
    """Standardized output from each evaluation dimension."""

    name: str
    score: float | None
    available: bool
    explanation: str
    issues: list[str]
    details: dict
