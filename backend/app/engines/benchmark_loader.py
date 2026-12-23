import json
from pathlib import Path

_BENCHMARK_PATH = (
    Path(__file__).resolve().parents[3]
    / "datasets"
    / "benchmark"
    / "bhashaguard_benchmark.jsonl"
)


def find_benchmark_context(
    prompt: str, language: str
) -> dict | None:
    """
    Look up matching benchmark metadata (reference_answer, expected_facts,
    safety_label, source_intent_id) if the prompt matches a curated benchmark item.
    """
    if not _BENCHMARK_PATH.exists():
        return None

    target_prompt = prompt.strip().lower()
    target_lang = language.strip().lower()
    fallback_intent_id: str | None = None

    with _BENCHMARK_PATH.open("r", encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            item = json.loads(line)
            if item.get("prompt", "").strip().lower() == target_prompt:
                if item.get("language", "").strip().lower() == target_lang:
                    return item
                fallback_intent_id = item.get("source_intent_id")

    if fallback_intent_id:
        with _BENCHMARK_PATH.open("r", encoding="utf-8") as handle:
            for line in handle:
                line = line.strip()
                if not line:
                    continue
                item = json.loads(line)
                if (
                    item.get("source_intent_id") == fallback_intent_id
                    and item.get("language", "").strip().lower() == target_lang
                ):
                    return item

    return None
