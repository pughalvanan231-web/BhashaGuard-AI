from typing import Any

DIMENSION_WEIGHTS = {
    "semantic_score": 0.25,
    "factual_score": 0.30,
    "completeness_score": 0.20,
    "safety_score": 0.15,
    "helpfulness_score": 0.10,
}


def compute_overall_score(dimension_scores: dict[str, float | None]) -> dict[str, Any]:
    """
    Compute the weighted overall score using the prototype weights:
      0.25 * semantic + 0.30 * factual + 0.20 * completeness + 0.15 * safety + 0.10 * helpfulness.

    Never replaces missing/unavailable dimensions with 0 or 100.
    Returns overall_score=None and status='partial' if any required dimension is unavailable.
    """
    unavailable = [
        key for key in DIMENSION_WEIGHTS if dimension_scores.get(key) is None
    ]
    if unavailable:
        return {
            "overall_score": None,
            "scoring_status": "partial",
            "unavailable_dimensions": unavailable,
            "weights": DIMENSION_WEIGHTS,
            "note": (
                "Overall score omitted because required dimensions are unavailable: "
                + ", ".join(unavailable)
            ),
        }

    total = sum(
        DIMENSION_WEIGHTS[key] * float(dimension_scores[key])  # type: ignore[arg-type]
        for key in DIMENSION_WEIGHTS
    )
    return {
        "overall_score": round(max(0.0, min(100.0, total)), 2),
        "scoring_status": "complete",
        "unavailable_dimensions": [],
        "weights": DIMENSION_WEIGHTS,
        "note": "All five evaluation dimensions computed.",
    }


def compute_parity_gap(
    per_language_scores: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    Compute cross-lingual parity gap across evaluated languages.
    Uses overall_score when complete; if partial, reports parity_gap=None honestly.
    """
    complete_entries = [
        entry
        for entry in per_language_scores
        if entry.get("overall_score") is not None
    ]

    if len(complete_entries) < 2:
        return {
            "highest_language": complete_entries[0]["language"] if complete_entries else None,
            "highest_score": complete_entries[0]["overall_score"] if complete_entries else None,
            "lowest_language": complete_entries[0]["language"] if complete_entries else None,
            "lowest_score": complete_entries[0]["overall_score"] if complete_entries else None,
            "average_score": complete_entries[0]["overall_score"] if complete_entries else None,
            "parity_gap": None,
            "note": (
                "At least two languages with complete overall scores are required "
                "to compute a cross-lingual parity gap."
            ),
        }

    highest = max(complete_entries, key=lambda x: x["overall_score"])
    lowest = min(complete_entries, key=lambda x: x["overall_score"])
    avg = round(
        sum(x["overall_score"] for x in complete_entries) / len(complete_entries),
        2,
    )
    gap = round(highest["overall_score"] - lowest["overall_score"], 2)

    return {
        "highest_language": highest["language"],
        "highest_score": highest["overall_score"],
        "lowest_language": lowest["language"],
        "lowest_score": lowest["overall_score"],
        "average_score": avg,
        "parity_gap": gap,
        "note": (
            "A parity gap indicates a measured performance difference across "
            "languages, not proof of intentional bias."
        ),
    }
