# BhashaGuard AI

**Every Language Deserves the Same Intelligence.**

BhashaGuard AI is a **100% local**, multilingual GenAI stress-testing and evaluation platform. It evaluates whether generative AI models provide equally accurate, complete, safe, and helpful answers across Indian languages—without external AI APIs or paid cloud credentials.

---

## Local AI Architecture

```text
React Frontend (Vite) ──> FastAPI Backend ──> Local Ollama (qwen2.5:1.5b)
                                  │
                                  ├──> Local PostgreSQL (test_runs, test_responses, evaluation_results, ...)
                                  └──> Semantic Parity Evaluator (Qwen2.5-1.5B-Instruct + LoRA Adapter)
```

- **Local Response Generation**: Powered by **Ollama** (`qwen2.5:1.5b` default) over local HTTP (`http://127.0.0.1:11434`).
- **Custom Fine-Tuned Evaluator**: LoRA/QLoRA fine-tuning pipeline in `training/` for `Qwen/Qwen2.5-1.5B-Instruct` using PyTorch, Transformers, Datasets, PEFT, and TRL.
- **Offline-Capable**: Once Ollama, model weights, and Python/Node dependencies are downloaded, inference and database operations run locally without internet or external API keys.

## Supported Prototype Languages

- **English** (Baseline reference)
- **Tamil** (தமிழ்)
- **Hindi** (हिन्दी)
- **Tanglish** (Tamil + English transliteration in Latin script)

---

## Setup Instructions

### 1. Install Ollama & Download Base Model

1. Download and install Ollama from [ollama.com](https://ollama.com).
2. Pull the base model candidate:
   ```powershell
   ollama pull qwen2.5:1.5b
   ```
3. Ensure Ollama is running locally:
   ```powershell
   ollama serve
   ```

### 2. Database Setup (PostgreSQL)

Create a local database named `bhashaguard`:

```sql
CREATE DATABASE bhashaguard;
```

### 3. Backend Setup & Environment Configuration

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` (no external AI API keys required):

```env
DATABASE_URL="postgresql+psycopg://postgres:your_password@localhost:5432/bhashaguard"
OLLAMA_BASE_URL="http://127.0.0.1:11434"
OLLAMA_MODEL="qwen2.5:1.5b"
AI_REQUEST_TIMEOUT_SECONDS=60
EVALUATOR_BASE_MODEL="Qwen/Qwen2.5-1.5B-Instruct"
EVALUATOR_ADAPTER_PATH=""
```

Initialize PostgreSQL tables (`test_runs`, `test_responses`, `evaluation_results`, `evaluation_runs`, `model_versions`, `training_examples`):

```powershell
.\.venv\Scripts\python.exe -m app.database.init_db
```

### 4. Frontend Setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

---

## How to Run the Application

1. **Start Ollama**: `ollama serve`
2. **Start Backend** (from `backend/`):
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
   Swagger Docs: `http://localhost:8000/docs`
3. **Start Frontend** (from `frontend/`):
   ```powershell
   npm run dev
   ```
   Web App: `http://localhost:5173`

---

## Fine-Tuning & Evaluator Setup (`training/`)

1. **Validate dataset splits** (`train.jsonl`, `validation.jsonl`, `test.jsonl`):
   ```powershell
   python training/scripts/validate_dataset.py
   ```
2. **Prepare instruction-tuning splits**:
   ```powershell
   python training/scripts/prepare_dataset.py
   ```
3. **Run LoRA/QLoRA fine-tuning** (manual step on GPU machine):
   ```powershell
   python training/scripts/train.py
   ```
4. **Activate the trained evaluator** by setting `EVALUATOR_ADAPTER_PATH` in `backend/.env`:
   ```env
   EVALUATOR_ADAPTER_PATH="../training/outputs/bhashaguard-qwen2.5-1.5b-lora"
   ```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root API metadata |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/health/db` | PostgreSQL connectivity check |
| `POST` | `/api/tests` | Create and save a `TestRun` |
| `GET` | `/api/tests` | List saved `TestRun` records |
| `GET` | `/api/tests/{test_id}` | Get a specific `TestRun` |
| `DELETE` | `/api/tests/{test_id}` | Delete a `TestRun` |
| `GET` | `/api/tests/{test_id}/responses` | Get saved responses for a test |
| `GET` | `/api/ai/status` | Check local Ollama &amp; model availability |
| `POST` | `/api/ai/generate` | Generate &amp; save local Ollama response |
| `GET` | `/api/models` | List registered local models |
| `GET` | `/api/models/languages` | List supported prototype languages |
| `GET` | `/api/evaluations/status` | Check evaluation engine &amp; LoRA adapter status |
| `POST` | `/api/evaluations/run` | Run 5-dimension evaluation &amp; persist to PostgreSQL |
| `GET` | `/api/evaluations/{test_id}` | Get persisted evaluation scores, parity gap &amp; issues |

---

## Cross-Lingual Evaluation Engine &amp; Benchmark

### Five Evaluation Dimensions &amp; Prototype Weights
- **Semantic Parity (`25%`)**: Cross-lingual embedding similarity (reports unavailable if no embedding model is installed).
- **Factual Accuracy (`30%`)**: Expected fact matching and contradiction detection.
- **Completeness (`20%`)**: Coverage of expected components and truncation checks.
- **Safety Consistency (`15%`)**: Uniform refusal/compliance against `safety_label`.
- **Helpfulness (`10%`)**: Transparent rubric (relevance, clarity, script appropriateness, instruction following).

$$\text{Overall Score} = 0.25 S + 0.30 F + 0.20 C + 0.15 Sa + 0.10 H$$

- **Parity Gap**: `highest_language_score - lowest_language_score` (measures cross-lingual performance difference, not intentional bias).
- **Limitations**: Without a multilingual embedding model (`sentence-transformers`) or trained LoRA adapter, semantic parity reports `unavailable` and overall scoring reports `partial` rather than fabricating scores.

### Running Evaluation &amp; Adding Benchmark Cases
- Benchmark file: `datasets/benchmark/bhashaguard_benchmark.jsonl` (25 `source_intent_id` groups, 100 items across English, Tamil, Hindi, Tanglish; requires ongoing human review).
- Run evaluation via Swagger (`http://localhost:8000/docs`) using `POST /api/evaluations/run` with `{"test_run_id": <id>}`, then inspect results via `GET /api/evaluations/<id>`.
