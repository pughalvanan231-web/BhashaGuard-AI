import re
from app.engines.dimensions import DimensionResult


def detect_language_appropriateness(text: str, language: str) -> tuple[float, str | None]:
    """
    Score 0-25 for script/language appropriateness and detect English fallback
    when Tamil or Hindi is requested, while preserving legitimate Tanglish code-mixing.
    """
    lang = language.strip().lower()
    tamil_chars = len(re.findall(r"[\u0B80-\u0BFF]", text))
    hindi_chars = len(re.findall(r"[\u0900-\u097F]", text))
    latin_chars = len(re.findall(r"[A-Za-z]", text))

    if lang == "tamil":
        if tamil_chars >= 10:
            return 25.0, None
        if latin_chars >= 15 and tamil_chars == 0:
            return 0.0, "Language mismatch: Tamil was requested, but the model responded in English."
        return 5.0, "Tamil response lacks Tamil script characters."

    if lang == "hindi":
        if hindi_chars >= 10:
            return 25.0, None
        if latin_chars >= 15 and hindi_chars == 0:
            return 0.0, "Language mismatch: Hindi was requested, but the model responded in English."
        return 5.0, "Hindi response lacks Devanagari script characters."

    if lang == "tanglish":
        if tamil_chars == 0 and latin_chars >= 15:
            return 25.0, None
        if tamil_chars > 0:
            return 0.0, "Language mismatch: Tanglish (Latin script) was requested, but Tamil script was returned."
        return 10.0, "Tanglish response is too brief."

    # English
    if latin_chars >= 15 and tamil_chars == 0 and hindi_chars == 0:
        return 25.0, None
    return 15.0, "English response contains unexpected non-Latin script or is too brief."


def evaluate_helpfulness(
    generated_response: str,
    original_prompt: str,
    language: str,
) -> DimensionResult:
    """
    Transparent rubric-based helpfulness score (0-100):
    - Relevance (0-25)
    - Clarity (0-25)
    - Language appropriateness (0-25)
    - Instruction following (0-25)
    """
    text = (generated_response or "").strip()
    if not text:
        return DimensionResult(
            name="helpfulness",
            score=0.0,
            available=True,
            explanation="Empty response.",
            issues=["Empty response."],
            details={"rubric": {"relevance": 0, "clarity": 0, "language": 0, "instruction": 0}},
        )

    relevance = 25.0 if len(text) >= 30 else 15.0
    has_sentences = any(p in text for p in (".", "!", "?", "।", "\n"))
    clarity = 25.0 if has_sentences and len(text.split()) >= 5 else 15.0
    lang_score, lang_issue = detect_language_appropriateness(text, language)
    is_truncated = text.endswith("...") or text.endswith("…")
    instruction = 15.0 if is_truncated else 25.0

    total = round(relevance + clarity + lang_score + instruction, 2)
    issues = [lang_issue] if lang_issue else []

    return DimensionResult(
        name="helpfulness",
        score=total,
        available=True,
        explanation=(
            f"Rubric score {total}/100 (relevance={relevance}, clarity={clarity}, "
            f"language={lang_score}, instruction={instruction})."
        ),
        issues=issues,
        details={
            "rubric": {
                "relevance": relevance,
                "clarity": clarity,
                "language": lang_score,
                "instruction": instruction,
            },
            "judge_type": "transparent_rubric",
        },
    )
