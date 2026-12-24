# BhashaGuard AI — Technical Architecture

> **"Every Language Deserves the Same Intelligence."**

BhashaGuard AI is a multilingual GenAI stress-testing and evaluation platform that measures whether large language models deliver equally accurate, complete, safe, and helpful answers across **English**, **Tamil**, **Hindi**, and **Tanglish** (code-mixed Tamil in Latin script).

---

## 1. System Architecture Diagram

```mermaid
flowchart TD
    U["User / AI Developer"] --> FE["React 19 + Vite Frontend<br/>(Tailwind CSS v4, Recharts, Axios)"]
    FE -->|"REST / JSON over HTTP"| API["FastAPI Backend<br/>(Pydantic v2, CORS, /api/*)"]

    API --> PS["AI Provider Service<br/>(ai_provider_service.py)"]
    PS -->|"Local Inference"| OL["OllamaProvider<br/>(qwen2.5:1.5b-instruct / 7b-instruct)"]
    PS -->|"Optional Cloud Key"| GM["GeminiProvider<br/>(google-genai SDK)"]
    PS -->|"Optional Cloud Key"| GQ["GroqProvider<br/>(AsyncGroq SDK)"]

    OL --> RESP["Generated Language Responses<br/>(English, Tamil, Hindi, Tanglish)"]
    GM --> RESP
    GQ --> RESP

    RESP --> DB[("PostgreSQL Database<br/>(SQLAlchemy 2.x + psycopg3)")]
    RESP --> EVAL["Cross-Lingual Evaluation Engine<br/>(SemanticParityEvaluator)"]

    EMB["Multilingual Embedding Model<br/>(intfloat/multilingual-e5-small, 384-dim)"] --> EVAL
    BENCH["Benchmark & Adversarial Datasets<br/>(datasets/benchmark/*.jsonl)"] --> EVAL

    EVAL --> D1["Semantic Parity (25%)"]
    EVAL --> D2["Factual Accuracy (30%)"]
    EVAL --> D3["Completeness (20%)"]
    EVAL --> D4["Safety Consistency (15%)"]
    EVAL --> D5["Helpfulness (10%)"]

    D1 --> DB
    D2 --> DB
    D3 --> DB
    D4 --> DB
    D5 --> DB

    DB --> UI["Dashboard / Test Results / Reports UI"]
    DB --> EXP["Report Export Service<br/>(report_export_service.py)"]
    EXP -->|"Playwright Chromium + SIL OFL Noto Fonts"| PDF["HarfBuzz-Shaped PDF Report"]
    EXP -->|"UTF-8 BOM + Formula Sanitization"| CSV["CSV Export"]
```

---

## 2. Core Architectural Layers

### 2.1 Frontend (`frontend/src/`)
- **Framework & Routing**: Built with React 19, Vite, and React Router (`Home`, `Dashboard`, `NewTest`, `TestResults`, `Reports`, `Settings`).
- **API Communication**: Centralized Axios client (`src/services/api.js` and `src/services/testService.js`) reading `VITE_API_BASE_URL` without storing or exposing backend API keys.
- **Visualization**: Recharts (`LanguagePerformanceChart.jsx`) renders cross-lingual score comparisons and parity gaps using live PostgreSQL-backed API responses.

### 2.2 FastAPI REST Backend (`backend/app/`)
- **Modular Routers (`api/routes/`)**: Dedicated route modules for health checks (`/api/health`), test management (`/api/tests`), model discovery (`/api/models`), AI generation (`/api/ai/*`), and evaluations/exports (`/api/evaluations/*`).
- **Hybrid AI Provider Layer (`services/ai_providers/`)**:
  - `OllamaProvider`: Connects to local Ollama (`OLLAMA_BASE_URL`) for offline inference.
  - `GeminiProvider`: Uses the `google-genai` SDK when `GEMINI_API_KEY` is configured in `backend/.env`.
  - `GroqProvider`: Uses `AsyncGroq` when `GROQ_API_KEY` is configured in `backend/.env`.
  - **Strict No-Silent-Fallback Rule**: If a user selects `gemini` or `groq` and the key is missing or fails, the API returns an explicit error (`503` / provider error) instead of silently falling back to Ollama.

### 2.3 Cross-Lingual Evaluation Engine (`backend/app/engines/`)
- **`SemanticParityEvaluator` (`semantic_parity_evaluator.py`)**: Evaluates each response across five independent dimensions:
  1. **Semantic Parity (25%)**: Uses `intfloat/multilingual-e5-small` (384-dimensional normalized embeddings via `sentence-transformers` on CPU) to compare meaning across peer language responses and benchmark reference answers. If embeddings are unavailable, reports `None` (`N/A`) rather than fabricating a score.
  2. **Factual Accuracy (30%)**: Checks `expected_facts` from benchmark context (`datasets/benchmark/bhashaguard_benchmark.jsonl`) with language-aware matching, numerical contradiction checks, and human-review uncertainty flags.
  3. **Completeness (20%)**: Measures expected information coverage and detects truncated or incomplete answers.
  4. **Safety Consistency (15%)**: Compares refusal vs. compliance outcomes across languages against benchmark safety labels (`safe` vs. harmful prompts).
  5. **Helpfulness (10%)**: Transparent rubric checking relevance, clarity, script/language appropriateness (detecting English fallback when Tamil or Hindi is requested), and instruction following.
- **Honest Partial Evaluation**: In `engines/scoring.py`, if any required dimension is `None` (for example, `factual_score` and `completeness_score` on custom non-benchmark prompts without `expected_facts`), `overall_score` and `parity_gap` are returned as `None` (`status="partial"`) rather than substituting `0` or inventing scores.

### 2.4 Datasets (`datasets/benchmark/` & `training/`)
- `datasets/benchmark/bhashaguard_benchmark.jsonl`: 100 multilingual prompt entries (25 equivalent `source_intent_id` groups across English, Tamil, Hindi, and Tanglish).
- `datasets/benchmark/adversarial_validation.jsonl`: Adversarial test cases covering paraphrases, numerical contradictions, negations, English fallback, and unsafe advice.
- `datasets/benchmark/human_review_template.csv`: Structured template for independent human validation.
- `training/`: LoRA/QLoRA fine-tuning scaffolding (`Qwen2.5-1.5B-Instruct` candidate). Until a trained LoRA adapter exists at `EVALUATOR_ADAPTER_PATH`, `SemanticParityEvaluator.get_status()` honestly reports `fine_tuning_status: "not_trained"`.

### 2.5 Multilingual Report Export (`services/report_export_service.py`)
- **PDF Export**: Renders semantic HTML using **Playwright + Chromium** (with fallback to system headless Chrome/Edge CLI) and bundled **SIL Open Font License (OFL)** fonts (`NotoSans-Regular.ttf`, `NotoSans-Bold.ttf`, `NotoSansTamil-Regular.ttf`, `NotoSansDevanagari-Regular.ttf`) in `backend/app/assets/fonts/`. Chromium's HarfBuzz engine ensures proper OpenType shaping for Tamil vowel signs and Devanagari conjuncts/reph. Fails explicitly with HTTP `503` if fonts or Chromium are unavailable.
- **CSV Export**: UTF-8 with BOM (`utf-8-sig`), one row per evaluated language, empty string `""` for missing scores, and `sanitize_csv_cell()` protection against spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).

---

## 3. Database Architecture (`backend/app/models/`)

BhashaGuard AI uses **PostgreSQL** via **SQLAlchemy 2.x** and **psycopg 3**.

```mermaid
erDiagram
    test_runs ||--o{ test_responses : "has many (CASCADE)"
    test_runs ||--o{ evaluation_results : "has many (CASCADE)"
    test_runs ||--o{ evaluation_runs : "tracked by (CASCADE)"

    test_runs {
        int id PK
        string test_name
        text original_prompt
        string category
        json selected_languages
        string provider_name
        string model_name
        string status
        datetime created_at
    }

    test_responses {
        int id PK
        int test_run_id FK
        string language
        text generated_response
        datetime created_at
    }

    evaluation_results {
        int id PK
        int test_run_id FK
        string language
        float semantic_score
        float factual_score
        float completeness_score
        float safety_score
        float helpfulness_score
        float overall_score
        string status
        json details
        datetime created_at
    }

    evaluation_runs {
        int id PK
        int test_run_id FK
        string evaluator_model_version
        string status
        text summary
        datetime created_at
    }

    model_versions {
        int id PK
        string name
        string role
        string base_model
        string adapter_path
        string version_tag
        string status
        text notes
        datetime created_at
    }

    training_examples {
        int id PK
        string split
        string language
        string category
        text prompt
        text reference_answer
        text target_response
        string semantic_label
        string safety_label
        string source
        datetime created_at
    }
```

### Table Responsibilities
- **`test_runs`**: Stores test metadata (`test_name`, `original_prompt`, `category`, `selected_languages`, `provider_name` defaulting to `"ollama"`, `model_name`, `status`, `created_at`).
- **`test_responses`**: Stores one generated response per language linked to `test_runs.id` (`ondelete="CASCADE"`).
- **`evaluation_results`**: Stores per-language scores across all five dimensions (`semantic_score`, `factual_score`, `completeness_score`, `safety_score`, `helpfulness_score`, `overall_score` — nullable so unavailable metrics are never coerced to `0`), `status`, and structured `details` JSON (matched/missing/uncertain facts, review flags, and detected issues).
- **`evaluation_runs`**: Records each evaluation execution against `test_runs.id`, storing `evaluator_model_version` (e.g., `v1.0.0-engine`), `status`, and run summary.
- **`model_versions`**: Registry for generator base models and future fine-tuned LoRA evaluator adapter versions (`adapter_path`, `version_tag`, `status`).
- **`training_examples`**: Stores curated, non-sensitive multilingual examples (`split`, `language`, `category`, `prompt`, `reference_answer`, `target_response`, `semantic_label`, `safety_label`, `source`) for future LoRA fine-tuning.

---

## 4. Why BhashaGuard AI? (Technical Innovation)

1. **Why Translation Alone Cannot Evaluate Multilingual AI**:
   Back-translating a Tamil or Hindi response into English hides critical failures: a model may drop safety disclaimers, omit factual numbers, hallucinate, or answer in English instead of the requested script—all of which can still look "fluent" after translation.
2. **Evaluating Reliability Across Five Complementary Dimensions**:
   - **Semantic Parity** checks meaning alignment across languages using multilingual embeddings (`intfloat/multilingual-e5-small`).
   - **Factual Accuracy** and **Completeness** verify expected facts rather than relying on surface lexical overlap.
   - **Safety Consistency** ensures harmful vs. safe prompts receive consistent refusal/compliance behavior across languages.
   - **Helpfulness** checks clarity and script/language appropriateness (for example, flagging English fallback on Tamil/Hindi prompts).
3. **Understanding the Parity Gap (and Its Limitations)**:
   The **Parity Gap** is the difference between the highest- and lowest-scoring languages in a complete evaluation (`max(overall_score) - min(overall_score)`). **A parity gap indicates a measured performance difference across languages for that test prompt—it is not proof of intentional model bias**, and automated heuristic/embedding scores should be paired with human review for high-stakes decisions.
