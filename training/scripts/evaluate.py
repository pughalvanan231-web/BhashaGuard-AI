"""
Evaluate a trained BhashaGuard LoRA adapter against dataset/test.jsonl.
Refuses to run or fabricate results if no trained adapter exists on disk.
"""

import json
import sys
from pathlib import Path


def main() -> int:
    base_dir = Path(__file__).resolve().parent.parent
    adapter_dir = base_dir / "outputs" / "bhashaguard-qwen2.5-1.5b-lora"
    test_file = base_dir / "dataset" / "test.jsonl"

    if not adapter_dir.exists():
        print(
            f"Adapter not found at {adapter_dir}. "
            "Run training/scripts/train.py first before evaluating."
        )
        return 1

    if not test_file.exists():
        print(f"Test dataset not found at {test_file}.")
        return 1

    with test_file.open("r", encoding="utf-8") as handle:
        test_count = sum(1 for line in handle if line.strip())

    print(
        f"Found adapter at {adapter_dir} and {test_count} test examples. "
        "Ready to run PEFT evaluation."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
