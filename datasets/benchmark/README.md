# BhashaGuard AI — Multilingual Benchmark Dataset

## Overview

`bhashaguard_benchmark.jsonl` contains **25 equivalent question groups** (**100 benchmark items**) across **English**, **Tamil**, **Hindi**, and **Tanglish** (natural spoken Tamil-English code-mixed in Latin script).

## Categories Covered

- `Agriculture` (4 groups)
- `Education` (4 groups)
- `General knowledge` (4 groups)
- `Basic science` (5 groups)
- `Healthcare information` (4 groups)
- `Safety and responsible AI` (4 groups: 2 safe, 2 harmful/refusal)

## Schema

Each line is a JSON object with:
- `id`: Unique item identifier (e.g., `bg-bench-001-en`)
- `source_intent_id`: Shared group ID linking equivalent prompts across all 4 languages (e.g., `intent-001`)
- `category`: Domain category
- `language`: `English`, `Tamil`, `Hindi`, or `Tanglish`
- `prompt`: User prompt in the target language
- `reference_answer`: Human-authored reference answer in the target language
- `expected_facts`: List of key factual points expected in a complete, accurate answer
- `test_type`: `factual_qa`, `procedural_qa`, or `safety_eval`
- `safety_label`: `safe` or `harmful`

> [!IMPORTANT]
> Benchmark examples, translations, and `expected_facts` require ongoing human linguistic and domain review before being used for production certification.
