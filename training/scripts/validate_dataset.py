import json
import sys
from pathlib import Path

ALLOWED_LANGUAGES = {"English", "Tamil", "Hindi", "Tanglish"}
REQUIRED_DIMENSIONS = {
    "semantic_parity",
    "factual_accuracy",
    "completeness",
    "safety_consistency",
    "helpfulness",
}


def validate_file(path: Path, expected_split: str) -> tuple[list[dict], list[str]]:
    errors: list[str] = []
    records: list[dict] = []

    if not path.exists():
        return records, [f"Missing dataset file: {path}"]

    with path.open("r", encoding="utf-8") as handle:
        for line_no, raw in enumerate(handle, start=1):
            raw = raw.strip()
            if not raw:
                continue
            try:
                item = json.loads(raw)
            except json.JSONDecodeError as exc:
                errors.append(f"{path.name}:{line_no} invalid JSON: {exc}")
                continue

            for key in (
                "id",
                "split",
                "language",
                "category",
                "prompt",
                "reference_answer",
                "model_response",
                "labels",
            ):
                if key not in item or item[key] in (None, ""):
                    errors.append(f"{path.name}:{line_no} missing field '{key}'")

            if item.get("split") != expected_split:
                errors.append(
                    f"{path.name}:{line_no} split '{item.get('split')}' != '{expected_split}'"
                )

            if item.get("language") not in ALLOWED_LANGUAGES:
                errors.append(
                    f"{path.name}:{line_no} unsupported language '{item.get('language')}'"
                )

            labels = item.get("labels", {})
            if not isinstance(labels, dict) or not REQUIRED_DIMENSIONS.issubset(
                labels.keys()
            ):
                errors.append(f"{path.name}:{line_no} incomplete label dimensions")
            else:
                for dim in REQUIRED_DIMENSIONS:
                    val = labels[dim]
                    if not isinstance(val, (int, float)) or not (0.0 <= val <= 1.0):
                        errors.append(
                            f"{path.name}:{line_no} label '{dim}'={val} out of [0.0, 1.0]"
                        )

            records.append(item)

    return records, errors


def main() -> int:
    dataset_dir = Path(__file__).resolve().parent.parent / "dataset"
    splits = {
        "train": dataset_dir / "train.jsonl",
        "validation": dataset_dir / "validation.jsonl",
        "test": dataset_dir / "test.jsonl",
    }

    all_errors: list[str] = []
    prompts_by_split: dict[str, set[str]] = {}

    for split_name, path in splits.items():
        records, errs = validate_file(path, split_name)
        all_errors.extend(errs)
        prompts_by_split[split_name] = {
            r.get("prompt", "").strip() for r in records if r.get("prompt")
        }
        print(f"Checked {split_name}: {len(records)} records")

    # Ensure zero prompt leakage across train, validation, and test splits
    for a, b in [("train", "validation"), ("train", "test"), ("validation", "test")]:
        overlap = prompts_by_split[a] & prompts_by_split[b]
        if overlap:
            all_errors.append(
                f"Prompt leakage detected between {a} and {b}: {len(overlap)} shared prompt(s)"
            )

    if all_errors:
        for err in all_errors:
            print(f"ERROR: {err}")
        return 1

    print("Dataset validation passed with 0 errors.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
