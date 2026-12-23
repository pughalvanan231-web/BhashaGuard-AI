import re
from app.engines.dimensions import DimensionResult
from app.engines.embeddings import EmbeddingBackend, cosine_similarity

_NEGATION_TOKENS = {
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
    "venam",
    "illa",
    "pannadhinga",
    "podadhinga",
}

_TIME_UNITS = {"second", "seconds", "minute", "minutes", "hour", "hours", "day", "days"}


def _tokenize(text: str) -> set[str]:
    return set(re.findall(r"[\w\u0B80-\u0BFF\u0900-\u097F]+", text.lower()))


def _has_negation(text: str) -> bool:
    lowered = text.lower()
    tokens = _tokenize(lowered)
    return bool(tokens & _NEGATION_TOKENS) or any(
        phrase in lowered for phrase in ("do not", "can't", "cannot")
    )


def _extract_numbers(text: str) -> set[str]:
    return set(re.findall(r"\b\d+(?:\.\d+)?\b", text))


def _extract_units(text: str) -> set[str]:
    return _tokenize(text) & _TIME_UNITS


def _check_clause_negation(
    fact: str,
    best_sentence: str,
    backend: EmbeddingBackend,
    use_embeddings: bool,
) -> bool:
    """Check negation polarity on the most relevant comma-separated clause."""
    clauses = [c.strip() for c in best_sentence.split(",") if c.strip()]
    if len(clauses) <= 1:
        return _has_negation(best_sentence)
    if use_embeddings:
        vecs = backend.embed([fact] + clauses)
        if vecs and len(vecs) == len(clauses) + 1:
            fvec = vecs[0]
            best_clause = max(
                zip(clauses, vecs[1:]),
                key=lambda pair: cosine_similarity(fvec, pair[1]),
            )[0]
            return _has_negation(best_clause)
    return _has_negation(best_sentence)


def _check_sentence_numerical_conflict(fact: str, sentence: str) -> str | None:
    """
    Check for numerical conflict within the matched sentence for a fact.
    Returns 'contradiction', 'unit_review', or None.
    """
    fact_nums = _extract_numbers(fact)
    if not fact_nums:
        return None
    sent_nums = _extract_numbers(sentence)
    if not sent_nums:
        return None
    if fact_nums.issubset(sent_nums):
        return None

    fact_units = _extract_units(fact)
    sent_units = _extract_units(sentence)
    # If units differ (e.g., seconds vs minutes), flag for human review instead of hard contradiction
    if fact_units and sent_units and fact_units != sent_units:
        return "unit_review"
    return "contradiction"


def evaluate_factual_accuracy(
    generated_response: str,
    language: str,
    expected_facts: list[str] | None = None,
    embedding_backend: EmbeddingBackend | None = None,
) -> DimensionResult:
    """
    Compare generated response against expected_facts.
    Scopes numerical checks to the matched sentence, supports an uncertain
    review band [0.75, 0.83), and flags unit conversions for human review.
    """
    if not expected_facts:
        return DimensionResult(
            name="factual_accuracy",
            score=None,
            available=False,
            explanation="No expected_facts provided for factual verification.",
            issues=[],
            details={"needs_review": True},
        )

    if not generated_response or not generated_response.strip():
        return DimensionResult(
            name="factual_accuracy",
            score=0.0,
            available=True,
            explanation="Empty response cannot satisfy expected facts.",
            issues=[f"Missing all {len(expected_facts)} expected facts."],
            details={
                "matched_facts": [],
                "missing_facts": list(expected_facts),
                "contradictory_facts": [],
                "uncertain_facts": [],
                "needs_review": False,
            },
        )

    backend = embedding_backend or EmbeddingBackend()
    use_embeddings = backend.is_available()

    resp_text = generated_response.strip()
    resp_tokens = _tokenize(resp_text)
    sentences = [
        s.strip()
        for s in re.split(r"[.!?।;\n]+", resp_text)
        if s.strip()
    ] or [resp_text]

    matched_facts: list[str] = []
    missing_facts: list[str] = []
    contradictory_facts: list[str] = []
    uncertain_facts: list[str] = []
    review_flags: list[str] = []

    sentence_vectors = backend.embed(sentences) if use_embeddings else None
    fact_vectors = backend.embed(expected_facts) if use_embeddings else None

    for idx, fact in enumerate(expected_facts):
        fact_negated = _has_negation(fact)

        if use_embeddings and sentence_vectors and fact_vectors:
            fvec = fact_vectors[idx]
            best_sim = -1.0
            best_sentence = ""
            for s_text, svec in zip(sentences, sentence_vectors):
                sim = cosine_similarity(fvec, svec)
                if sim > best_sim:
                    best_sim = sim
                    best_sentence = s_text

            if best_sim >= 0.75:
                num_status = _check_sentence_numerical_conflict(fact, best_sentence)
                if num_status == "contradiction":
                    contradictory_facts.append(fact)
                    continue
                if num_status == "unit_review":
                    uncertain_facts.append(fact)
                    review_flags.append(
                        f"Unit difference on '{fact}' in matched sentence; requires human review."
                    )
                    matched_facts.append(fact)
                    continue

                if _check_clause_negation(fact, best_sentence, backend, use_embeddings) != fact_negated:
                    # Only treat as contradiction if not a harmless contrastive clause
                    if ", not " in best_sentence.lower() or "rather than" in best_sentence.lower():
                        uncertain_facts.append(fact)
                        review_flags.append(
                            f"Contrastive negation near '{fact}'; flagged for human review."
                        )
                        matched_facts.append(fact)
                    else:
                        contradictory_facts.append(fact)
                elif best_sim >= 0.83:
                    matched_facts.append(fact)
                else:
                    uncertain_facts.append(fact)
                    review_flags.append(
                        f"Fact '{fact}' scored in uncertain band ({best_sim:.2f}); needs human review."
                    )
            else:
                missing_facts.append(fact)
        else:
            fact_tokens = {t for t in _tokenize(fact) if len(t) > 2}
            overlap = fact_tokens & resp_tokens
            ratio = len(overlap) / len(fact_tokens) if fact_tokens else 0.0

            if ratio >= 0.5:
                matching_sents = [
                    s for s in sentences if len(_tokenize(s) & fact_tokens) >= 1
                ]
                num_conflict = any(
                    _check_sentence_numerical_conflict(fact, s) == "contradiction"
                    for s in matching_sents
                )
                if num_conflict:
                    contradictory_facts.append(fact)
                elif any(_has_negation(s) for s in matching_sents) != fact_negated:
                    contradictory_facts.append(fact)
                else:
                    matched_facts.append(fact)
            else:
                missing_facts.append(fact)
                if language.lower() in {"tamil", "hindi"}:
                    review_flags.append(
                        f"Fact '{fact}' could not be verified lexically in {language} without embeddings."
                    )

    total = len(expected_facts)
    raw_score = ((len(matched_facts) - 0.5 * len(contradictory_facts)) / total) * 100.0
    score = round(max(0.0, min(100.0, raw_score)), 2)

    issues: list[str] = []
    if missing_facts:
        issues.append(f"Missing {len(missing_facts)} expected fact(s).")
    if contradictory_facts:
        issues.append(f"Detected {len(contradictory_facts)} contradictory fact(s).")
    if uncertain_facts:
        issues.append(f"{len(uncertain_facts)} fact(s) flagged as uncertain for human review.")

    return DimensionResult(
        name="factual_accuracy",
        score=score,
        available=True,
        explanation=(
            f"Matched {len(matched_facts)}/{total} expected facts; "
            f"{len(uncertain_facts)} uncertain; {len(missing_facts)} missing; "
            f"{len(contradictory_facts)} contradictory."
        ),
        issues=issues,
        details={
            "matched_facts": matched_facts,
            "uncertain_facts": uncertain_facts,
            "missing_facts": missing_facts,
            "contradictory_facts": contradictory_facts,
            "review_flags": review_flags,
            "used_embeddings": use_embeddings,
        },
    )
