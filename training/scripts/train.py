"""
LoRA / QLoRA fine-tuning script for BhashaGuard AI's multilingual evaluator
using Qwen/Qwen2.5-1.5B-Instruct, Transformers, PEFT, and TRL.

This script is NOT executed automatically. Run manually after validating
and preparing your dataset and installing GPU/training dependencies.
"""

from pathlib import Path
import yaml


def main() -> None:
    import torch
    from datasets import load_dataset
    from peft import LoraConfig
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
    from trl import SFTConfig, SFTTrainer

    base_dir = Path(__file__).resolve().parent.parent
    config_path = base_dir / "config" / "lora_config.yaml"
    with config_path.open("r", encoding="utf-8") as handle:
        cfg = yaml.safe_load(handle)

    prepared_dir = base_dir / "dataset" / "prepared"
    dataset = load_dataset(
        "json",
        data_files={
            "train": str(prepared_dir / "train.jsonl"),
            "validation": str(prepared_dir / "validation.jsonl"),
        },
    )

    model_name = cfg["model"]["base_model_name"]
    bnb_config = None
    if cfg["quantization"].get("use_4bit", True):
        bnb_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type=cfg["quantization"]["bnb_4bit_quant_type"],
            bnb_4bit_compute_dtype=getattr(
                torch, cfg["quantization"]["bnb_4bit_compute_dtype"]
            ),
            bnb_4bit_use_double_quant=cfg["quantization"]["bnb_4bit_use_double_quant"],
        )

    tokenizer = AutoTokenizer.from_pretrained(model_name, trust_remote_code=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    model = AutoModelForCausalLM.from_pretrained(
        model_name,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
    )

    peft_config = LoraConfig(
        r=cfg["lora"]["r"],
        lora_alpha=cfg["lora"]["lora_alpha"],
        lora_dropout=cfg["lora"]["lora_dropout"],
        bias=cfg["lora"]["bias"],
        task_type=cfg["lora"]["task_type"],
        target_modules=cfg["lora"]["target_modules"],
    )

    train_cfg = cfg["training"]
    sft_config = SFTConfig(
        output_dir=str(base_dir / cfg["model"]["output_dir"]),
        num_train_epochs=train_cfg["num_train_epochs"],
        per_device_train_batch_size=train_cfg["per_device_train_batch_size"],
        gradient_accumulation_steps=train_cfg["gradient_accumulation_steps"],
        learning_rate=train_cfg["learning_rate"],
        warmup_ratio=train_cfg["warmup_ratio"],
        logging_steps=train_cfg["logging_steps"],
        save_strategy=train_cfg["save_strategy"],
        eval_strategy=train_cfg["eval_strategy"],
        max_length=cfg["model"]["max_seq_length"],
    )

    def formatting_func(example: dict) -> str:
        return f"{example['prompt']}\n\n### Evaluation:\n{example['completion']}"

    trainer = SFTTrainer(
        model=model,
        args=sft_config,
        train_dataset=dataset["train"],
        eval_dataset=dataset["validation"],
        peft_config=peft_config,
        processing_class=tokenizer,
        formatting_func=formatting_func,
    )

    trainer.train()
    trainer.save_model(str(base_dir / cfg["model"]["output_dir"]))
    print("LoRA training complete. Adapter saved.")


if __name__ == "__main__":
    main()
