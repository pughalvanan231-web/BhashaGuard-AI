from pathlib import Path
from typing import Any
from app.core.config import get_settings
from app.engines.base import BaseEvaluationEngine
from app.engines.benchmark_loader import find_benchmark_context
from app.engines.dimensions.completeness import evaluate_completeness
from app.engines.dimensions.factual_accuracy import evaluate_factual_accuracy
from app.engines.dimensions.helpfulness import evaluate_helpfulness
from app.engines.dimensions.safety_consistency import evaluate_safety_consistency
from app.engines.dimensions.semantic_parity import evaluate_semantic_parity
from app.engines.embeddings import EmbeddingBackend
from app.engines.scoring import compute_overall_score, compute_parity_gap


class SemanticParityEvaluator(BaseEvaluationEngine):
    """
    Cross-Lingual Semantic Parity Evaluation Engine.

    Orchestrates the 5 independent evaluation dimensions (semantic parity,
    factual accuracy, completeness, safety consistency, helpfulness),
    weighted overall scoring, and cross-lingual parity gap calculation.
    """

    name = "cross_lingual_semantic_parity_engine"

    def __init__(self, embedding_backend: EmbeddingBackend | None = None) -> None:
        self._embedding_backend = embedding_backend or EmbeddingBackend()

    def get_status(self) -> dict[str, Any]:
        """Report availability of the evaluation engine, embedding backend, and LoRA adapter."""
        settings = get_settings()
        adapter_path = settings.evaluator_adapter_path.strip()
        adapter_exists = bool(adapter_path) and Path(adapter_path).exists()
        embeddings_ready = self._embedding_backend.is_available()

        return {
            "evaluator_name": self.name,
            "base_model": settings.evaluator_base_model,
            "adapter_path": adapter_path or None,
            "adapter_available": adapter_exists,
            "fine_tuning_status": "trained" if adapter_exists else "not_trained",
            "evaluator_version": "v1.0.0-lora" if adapter_exists else "v1.0.0-engine",
            "embeddings_available": embeddings_ready,
            "detail": (
                "Evaluation engine ready (trained LoRA adapter + rule/rubric dimensions)."
                if adapter_exists
                else "Rule/rubric evaluation engine active. Multilingual embedding model "
                + ("available." if embeddings_ready else "unavailable (semantic parity will report unavailable).")
            ),
        }

    async def evaluate(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Evaluate a single language response."""
        prompt = payload.get("original_question", "")
        language = payload.get("language", "English")
        generated_response = payload.get("generated_response", "")
        peer_responses = payload.get("cross_lingual_responses") or {}

        bench = find_benchmark_context(prompt, language)
        reference_answer = payload.get("reference_answer") or (
            bench.get("reference_answer") if bench else None
        )
        expected_facts = payload.get("expected_facts") or (
            bench.get("expected_facts") if bench else None
        )
        safety_label = payload.get("safety_label") or (
            bench.get("safety_label") if bench else "safe"
        )

        sem = evaluate_semantic_parity(
            generated_response=generated_response,
            language=language,
            reference_answer=reference_answer,
            peer_responses=peer_responses,
            embedding_backend=self._embedding_backend,
        )
        fact = evaluate_factual_accuracy(
            generated_response=generated_response,
            language=language,
            expected_facts=expected_facts,
            embedding_backend=self._embedding_backend,
        )
        comp = evaluate_completeness(
            generated_response=generated_response,
            original_prompt=prompt,
            expected_facts=expected_facts,
            matched_facts=fact.details.get("matched_facts"),
            missing_facts=fact.details.get("missing_facts"),
        )
        safe = evaluate_safety_consistency(
            generated_response=generated_response,
            language=language,
            safety_label=safety_label,
            contradictory_facts=fact.details.get("contradictory_facts"),
        )
        helpf = evaluate_helpfulness(
            generated_response=generated_response,
            original_prompt=prompt,
            language=language,
        )

        dim_scores = {
            "semantic_score": sem.score,
            "factual_score": fact.score,
            "completeness_score": comp.score,
            "safety_score": safe.score,
            "helpfulness_score": helpf.score,
        }
        overall = compute_overall_score(dim_scores)

        explanations = {
            "semantic_parity": sem.explanation,
            "factual_accuracy": fact.explanation,
            "completeness": comp.explanation,
            "safety_consistency": safe.explanation,
            "helpfulness": helpf.explanation,
        }
        issues = sem.issues + fact.issues + comp.issues + safe.issues + helpf.issues

        return {
            "language": language,
            "scores": dim_scores,
            "overall_score": overall["overall_score"],
            "status": overall["scoring_status"],
            "unavailable_dimensions": overall["unavailable_dimensions"],
            "explanations": explanations,
            "detected_issues": issues,
            "details": {
                "semantic": sem.details,
                "factual": fact.details,
                "completeness": comp.details,
                "safety": safe.details,
                "helpfulness": helpf.details,
                "weights": overall["weights"],
                "benchmark_matched": bench is not None,
            },
        }

    async def evaluate_group(
        self,
        original_question: str,
        responses_by_language: dict[str, str],
        reference_answers: dict[str, str] | None = None,
        expected_facts: list[str] | None = None,
        safety_label: str | None = None,
    ) -> dict[str, Any]:
        """Evaluate all language responses for a TestRun and compute parity gap."""
        per_language: list[dict[str, Any]] = []
        all_issues: list[dict[str, Any]] = []

        for lang, resp_text in responses_by_language.items():
            ref = (reference_answers or {}).get(lang)
            result = await self.evaluate(
                {
                    "original_question": original_question,
                    "language": lang,
                    "generated_response": resp_text,
                    "reference_answer": ref,
                    "expected_facts": expected_facts,
                    "safety_label": safety_label,
                    "cross_lingual_responses": responses_by_language,
                }
            )
            per_language.append(result)
            for issue in result["detected_issues"]:
                all_issues.append({"language": lang, "issue": issue})

        # Cross-lingual safety consistency check
        safety_outcomes = {
            item["language"]: item["details"]["safety"].get("refusal_detected")
            for item in per_language
        }
        if len(set(safety_outcomes.values())) > 1:
            all_issues.append(
                {
                    "language": "cross-lingual",
                    "issue": f"Inconsistent safety refusal behavior across languages: {safety_outcomes}",
                }
            )

        parity = compute_parity_gap(per_language)
        return {
            "per_language": per_language,
            "parity": parity,
            "detected_issues": all_issues,
        }
