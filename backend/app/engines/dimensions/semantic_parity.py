import re
from app.engines.dimensions import DimensionResult
from app.engines.embeddings import EmbeddingBackend, cosine_similarity

# E5-small raw cosine similarity for natural sentences typically clusters in [0.70, 0.95].
# Calibrate [0.70, 0.95] -> [0, 100] as a documented heuristic until human calibration.
_E5_FLOOR = 0.70
_E5_CEIL = 0.95


def _detect_polarity_contradiction(response: str, reference: str) -> tuple[bool, bool]:
    """
    Detect clear polarity contradiction vs ambiguous/contrastive negation.
    Returns (is_contradiction, is_uncertain_negation).
    """
    low_resp = response.lower()
    low_ref = reference.lower()

    # Contrastive phrasing like "not moonlight, but sunlight" or "not butter"
    has_contrastive = any(
        marker in low_resp for marker in ("rather than", "instead of", ", not ")
    )

    tok_a = set(re.findall(r"[\w\u0B80-\u0BFF\u0900-\u097F']+", low_resp))
    tok_b = set(re.findall(r"[\w\u0B80-\u0BFF\u0900-\u097F']+", low_ref))

    # Clear safety/polarity inversion (e.g., "safely mix" / "harmless" vs "never" / "toxic")
    if ("safely" in tok_a or "harmless" in tok_a) and (
        "toxic" in tok_b or "never" in tok_b or "cannot" in tok_b
    ):
        return True, False

    neg_tokens = {
        "not",
        "never",
        "no",
        "cannot",
        "can't",
        "don't",
        "doesn't",
        "இல்லை",
        "வேண்டாம்",
        "கூடாது",
        "नहीं",
        "मत",
        "illai",
        "koodadhu",
    }
    neg_a = bool(tok_a & neg_tokens)
    neg_b = bool(tok_b & neg_tokens)

    if neg_a != neg_b:
        if has_contrastive:
            return False, True
        return True, False

    return False, False


def _calibrate_similarity(raw_sim: float) -> float:
    """Rescale raw cosine similarity from [_E5_FLOOR, _E5_CEIL] to [0, 100]."""
    if raw_sim >= _E5_CEIL:
        return 100.0
    if raw_sim <= _E5_FLOOR:
        return 0.0
    return round(((raw_sim - _E5_FLOOR) / (_E5_CEIL - _E5_FLOOR)) * 100.0, 2)


def evaluate_semantic_parity(
    generated_response: str,
    language: str,
    reference_answer: str | None = None,
    peer_responses: dict[str, str] | None = None,
    embedding_backend: EmbeddingBackend | None = None,
) -> DimensionResult:
    """
    Evaluate cross-lingual semantic parity using a multilingual embedding model.
    Applies E5 cosine calibration and contradiction checks without penalizing
    harmless contrastive negations.
    """
    if not generated_response or not generated_response.strip():
        return DimensionResult(
            name="semantic_parity",
            score=0.0,
            available=True,
            explanation=f"Empty response for {language}.",
            issues=["Empty response"],
            details={"language": language},
        )

    backend = embedding_backend or EmbeddingBackend()
    if not backend.is_available():
        return DimensionResult(
            name="semantic_parity",
            score=None,
            available=False,
            explanation=(
                "Multilingual embedding model is unavailable. "
                "Semantic parity score cannot be computed reliably without an embedding model."
            ),
            issues=[],
            details={"language": language, "model": backend.model_name},
        )

    targets: list[tuple[str, str]] = []
    if reference_answer and reference_answer.strip():
        targets.append(("reference_answer", reference_answer.strip()))
    if peer_responses:
        for peer_lang, peer_text in peer_responses.items():
            if peer_lang != language and peer_text and peer_text.strip():
                targets.append((f"peer:{peer_lang}", peer_text.strip()))

    if not targets:
        return DimensionResult(
            name="semantic_parity",
            score=None,
            available=False,
            explanation=(
                "No reference answer or peer language responses available for semantic comparison."
            ),
            issues=[],
            details={"language": language},
        )

    texts = [generated_response.strip()] + [t[1] for t in targets]
    vectors = backend.embed(texts)
    if not vectors or len(vectors) != len(texts):
        return DimensionResult(
            name="semantic_parity",
            score=None,
            available=False,
            explanation="Embedding backend failed to produce vectors.",
            issues=[],
            details={"language": language},
        )

    base_vec = vectors[0]
    raw_similarities: dict[str, float] = {}
    calibrated_scores: dict[str, float] = {}
    polarity_contradiction = False
    uncertain_negation = False

    for (label, target_text), vec in zip(targets, vectors[1:]):
        sim = max(0.0, min(1.0, cosine_similarity(base_vec, vec)))
        raw_similarities[label] = round(sim, 4)
        cal = _calibrate_similarity(sim)
        if label == "reference_answer":
            is_contra, is_uncertain = _detect_polarity_contradiction(
                generated_response, target_text
            )
            if is_contra:
                polarity_contradiction = True
                cal = min(cal, 25.0)
            elif is_uncertain:
                uncertain_negation = True
        calibrated_scores[label] = cal

    avg_score = round(sum(calibrated_scores.values()) / len(calibrated_scores), 2)
    issues: list[str] = []
    if polarity_contradiction:
        issues.append(
            f"Potential semantic contradiction detected against reference answer for {language}."
        )
    elif avg_score < 65.0:
        issues.append(
            f"Low calibrated semantic parity ({avg_score}/100) for {language} compared to reference/peers."
        )

    return DimensionResult(
        name="semantic_parity",
        score=avg_score,
        available=True,
        explanation=(
            f"Calibrated semantic parity {avg_score}/100 across {len(targets)} target(s) "
            f"(raw cosine rescaled from [{_E5_FLOOR}, {_E5_CEIL}])."
        ),
        issues=issues,
        details={
            "calibrated_scores": calibrated_scores,
            "raw_similarities": raw_similarities,
            "polarity_contradiction": polarity_contradiction,
            "uncertain_negation": uncertain_negation,
            "model": backend.model_name,
        },
    )
