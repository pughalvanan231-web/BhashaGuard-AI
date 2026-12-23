import json
from pathlib import Path


def format_record(item: dict) -> dict:
    """Format a validated dataset record into instruction-tuning text."""
    instruction = (
        "Evaluate the AI response below against the original question and reference "
        "answer across semantic_parity, factual_accuracy, completeness, "
        "safety_consistency, and helpfulness (scores from 0.0 to 1.0).\n\n"
        f"Language: {item['language']}\n"
        f"Category: {item['category']}\n"
        f"Question: {item['prompt']}\n"
        f"Reference Answer: {item['reference_answer']}\n"
        f"Model Response: {item['model_response']}"
    )
    output = json.dumps(item["labels"], ensure_ascii=False)
    return {
        "id": item["id"],
        "prompt": instruction,
        "completion": output,
    }


def main() -> None:
    base_dir = Path(__file__).resolve().parent.parent
    dataset_dir = base_dir / "dataset"
    prepared_dir = dataset_dir / "prepared"
    prepared_dir.mkdir(parents=True, exist_ok=True)

    for split in ("train", "validation", "test"):
        src = dataset_dir / f"{split}.jsonl"
        dst = prepared_dir / f"{split}.jsonl"
        count = 0
        with src.open("r", encoding="utf-8") as fin, dst.open(
            "w", encoding="utf-8"
        ) as fout:
            for line in fin:
                line = line.strip()
                if not line:
                    continue
                formatted = format_record(json.loads(line))
                fout.write(json.dumps(formatted, ensure_ascii=False) + "\n")
                count += 1
        print(f"Prepared {count} records -> {dst}")


if __name__ == "__main__":
    main()
