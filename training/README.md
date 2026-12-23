# BhashaGuard AI — Fine-Tuning Infrastructure

This directory contains the dataset schema, validation scripts, and LoRA/QLoRA training pipeline for **BhashaGuard AI**'s custom multilingual evaluator (`Qwen/Qwen2.5-1.5B-Instruct`).

## Structure

- `dataset/train.jsonl`, `dataset/validation.jsonl`, `dataset/test.jsonl`: Human-reviewed, non-sensitive multilingual examples covering **English**, **Tamil**, **Hindi**, and **Tanglish**.
- `config/lora_config.yaml`: QLoRA (4-bit NF4) and LoRA hyperparameters.
- `scripts/validate_dataset.py`: Validates JSONL schema, score ranges `[0.0, 1.0]`, and checks for prompt leakage across splits.
- `scripts/prepare_dataset.py`: Formats splits into `dataset/prepared/*.jsonl` for `TRL` `SFTTrainer`.
- `scripts/train.py`: LoRA/QLoRA training script using PyTorch, Transformers, Datasets, PEFT, and TRL.
- `scripts/evaluate.py`: Verifies trained adapter existence and evaluates against `dataset/test.jsonl`.

## Commands

1. **Validate dataset**:
   ```powershell
   python training/scripts/validate_dataset.py
   ```
2. **Prepare training splits**:
   ```powershell
   python training/scripts/prepare_dataset.py
   ```
3. **Install training dependencies & run LoRA fine-tuning** (requires GPU + `torch`, `transformers`, `datasets`, `peft`, `trl`, `bitsandbytes`, `pyyaml`):
   ```powershell
   python training/scripts/train.py
   ```
4. **Point the backend to your trained adapter** in `backend/.env`:
   ```env
   EVALUATOR_ADAPTER_PATH="../training/outputs/bhashaguard-qwen2.5-1.5b-lora"
   ```
