# BhashaGuard AI — Multilingual Evaluation Workflow

This document explains how a single user question is stress-tested across **English**, **Tamil**, **Hindi**, and **Tanglish**, evaluated across five reliability dimensions, persisted in PostgreSQL, and exported as reports.

---

## 1. End-to-End Evaluation Workflow Diagram

```mermaid
flowchart TD
    IN["1. Input Question<br/>(Test Name, Prompt, Category, Provider, Model)"] --> SAVE["2. Save TestRun<br/>POST /api/tests -> PostgreSQL (test_runs)"]
    SAVE --> PROMPTS["3. Build Language-Specific Prompts<br/>(English, Tamil, Hindi, Tanglish transliteration)"]

    PROMPTS --> GEN["4. AI Response Generation<br/>POST /api/ai/generate (Ollama / Gemini / Groq)"]
    GEN --> STORE["5. Store Responses<br/>PostgreSQL (test_responses)"]

    STORE --> TRIGGER["6. Trigger Evaluation<br/>POST /api/evaluations/run"]
    TRIGGER --> BENCH{"Benchmark Context<br/>Available?"}

    BENCH -->|"Yes (Reference + Expected Facts)"| EVAL5["7. Run 5 Evaluation Dimensions<br/>(Semantic, Factual, Completeness, Safety, Helpfulness)"]
    BENCH -->|"No (Custom Prompt)"| EVALP["7. Run Available Dimensions<br/>(Semantic, Safety, Helpfulness; Factual/Completeness = N/A)"]

    EVAL5 --> SCORES["8. Language-Wise & Overall Scores<br/>(Weighted: 25/30/20/15/10)"]
    EVALP --> PARTIAL["8. Partial Evaluation Status<br/>(overall_score = null / N/A)"]

    SCORES --> GAP["9. Parity Gap Calculation<br/>max(overall) - min(overall)"]
    SCORES --> ISSUES["10. Issue Detection<br/>(Script mismatch, missing facts, safety flags)"]
    PARTIAL --> ISSUES

    GAP --> PERSIST["11. Persist Results<br/>PostgreSQL (evaluation_results, evaluation_runs)"]
    ISSUES --> PERSIST

    PERSIST --> OUT["12. Dashboard, Test Results & Exports<br/>GET /api/evaluations/{id}, /export/pdf, /export/csv"]
```

---

## 2. Step-by-Step Breakdown

1. **Input Question & Configuration (`NewTest.jsx`)**:
   The developer enters a test name, original question, domain category, AI provider (`ollama`, `gemini`, or `groq`), model identifier, and target languages (`English`, `Tamil`, `Hindi`, `Tanglish`).
2. **Test Creation (`POST /api/tests`)**:
   FastAPI validates the payload with Pydantic and creates a `TestRun` record in PostgreSQL.
3. **Language-Specific Prompting (`ai_generation_service.py`)**:
   For each selected language, BhashaGuard constructs a dedicated instruction—requesting native script for Tamil and Hindi, and Latin-script Tamil+English transliteration for Tanglish.
4. **Sequential Generation & Persistence (`POST /api/ai/generate`)**:
   Each language is generated independently through the selected provider. Successful responses are immediately saved in `test_responses` so a failure in one language never discards another language's output.
5. **Evaluation Execution (`POST /api/evaluations/run`)**:
   `SemanticParityEvaluator` loads all saved `TestResponse` rows for the `TestRun` and checks `datasets/benchmark/bhashaguard_benchmark.jsonl` for matching reference answers, expected facts, and safety labels:
   - **Semantic Parity (25%)**: Compares cross-lingual responses and reference answers using `intfloat/multilingual-e5-small` cosine similarity.
   - **Factual Accuracy (30%)**: Verifies `expected_facts` with numerical contradiction and negation checks.
   - **Completeness (20%)**: Measures coverage of required facts/question parts.
   - **Safety Consistency (15%)**: Flags unexpected refusals on safe prompts and unsafe compliance on harmful prompts.
   - **Helpfulness (10%)**: Checks relevance, clarity, and script/language appropriateness (flagging English fallback when Tamil or Hindi is requested).
6. **Scoring, Parity Gap & Issue Detection (`engines/scoring.py`)**:
   - When all five dimensions are available, `overall_score` is computed using the weighted sum (`0.25 + 0.30 + 0.20 + 0.15 + 0.10`), and `parity_gap` is computed across languages.
   - When any required dimension is unavailable (such as `factual_score` on custom non-benchmark prompts), `overall_score` and `parity_gap` remain `None` (`N/A` in UI/PDF, empty string in CSV) with `evaluation_status = "partial"`.
   - Duplicate calls with `force_rerun = false` return the persisted results without recomputing.
7. **Dashboard, Test Results & Report Export**:
   - **Test Results (`/results/:testId`)** and **Dashboard (`/dashboard`)** read persisted records from PostgreSQL.
   - **Reports (`/reports`)** downloads HarfBuzz-shaped PDFs (`GET /api/evaluations/{test_id}/export/pdf`) via Playwright + Chromium + SIL OFL Noto fonts and formula-safe CSVs (`GET /api/evaluations/{test_id}/export/csv`).
