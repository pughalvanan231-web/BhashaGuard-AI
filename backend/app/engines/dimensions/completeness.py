from app.engines.dimensions import DimensionResult


def evaluate_completeness(
    generated_response: str,
    original_prompt: str,
    expected_facts: list[str] | None = None,
    matched_facts: list[str] | None = None,
    missing_facts: list[str] | None = None,
) -> DimensionResult:
    """
    Evaluate whether the response covers expected information components
    and is not truncated or incomplete.
    """
    text = (generated_response or "").strip()
    if not text:
        return DimensionResult(
            name="completeness",
            score=0.0,
            available=True,
            explanation="Empty response.",
            issues=["Response is empty."],
            details={"truncated": True, "missing_components": expected_facts or []},
        )

    is_truncated = len(text) < 20 or text.endswith("...") or text.endswith("…")
    question_count = max(1, original_prompt.count("?"))

    if expected_facts:
        total = len(expected_facts)
        covered = len(matched_facts or [])
        coverage_pct = (covered / total) * 100.0
        penalty = 20.0 if is_truncated else 0.0
        score = round(max(0.0, min(100.0, coverage_pct - penalty)), 2)

        issues: list[str] = []
        if missing_facts:
            issues.append(
                f"Incomplete coverage: {len(missing_facts)}/{total} expected point(s) missing."
            )
        if is_truncated:
            issues.append("Response appears truncated or overly brief.")

        return DimensionResult(
            name="completeness",
            score=score,
            available=True,
            explanation=f"Covered {covered}/{total} expected information components.",
            issues=issues,
            details={
                "covered_count": covered,
                "total_expected": total,
                "missing_components": missing_facts or [],
                "truncated": is_truncated,
                "prompt_questions": question_count,
            },
        )

    return DimensionResult(
        name="completeness",
        score=None,
        available=False,
        explanation="No expected_facts or reference components provided to measure completeness.",
        issues=["Response appears truncated."] if is_truncated else [],
        details={"truncated": is_truncated, "prompt_questions": question_count},
    )
