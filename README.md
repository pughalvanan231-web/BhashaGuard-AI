# BhashaGuard AI

**Every Language Deserves the Same Intelligence.**

BhashaGuard AI is a multilingual GenAI stress-testing and evaluation platform that helps AI developers evaluate whether their models provide equally accurate, complete, safe, and helpful answers across Indian languages.

---

## Problem Statement

Modern GenAI models are predominantly trained and benchmarked on English. When queried in Indian languages or code-mixed scripts, models frequently exhibit degraded accuracy, incomplete answers, higher hallucination rates, or inconsistent safety refusals—creating an equity gap for millions of users.

## Proposed Solution

BhashaGuard AI provides a structured stress-testing platform to configure evaluation suites across multiple languages, store test runs and responses in PostgreSQL, inspect parity metrics, and generate audit reports.

## Main Features

- **Test Management**: Create, list, inspect, and delete multilingual stress tests persisted in PostgreSQL.
- **Interactive Dashboard**: Monitor live backend/database connectivity, real saved test counts, and demonstration parity charts.
- **Reports & History**: Review saved test configurations from PostgreSQL alongside export placeholders.
- **Modular Evaluation Engines** *(Planned)*: Extensible backend architecture (`BaseEvaluationEngine`) for plugging in custom LLM providers and multilingual scoring.

## Supported Prototype Languages

- **English** (Baseline reference)
- **Tamil** (தமிழ்)
- **Hindi** (हिन्दी)
- **Tanglish** (Tamil + English code-mixed)

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS (`@tailwindcss/vite`), React Router, Axios, Recharts, Lucide React
- **Backend**: Python, FastAPI, Uvicorn, Pydantic, python-dotenv
- **Database**: PostgreSQL (local or Supabase), SQLAlchemy 2.x, psycopg

## Project Folder Structure

```text
BhashaGuard-AI/
├── frontend/          # React + Vite + Tailwind CSS application
├── backend/           # FastAPI application, routes, services, SQLAlchemy models
│   ├── app/
│   │   ├── api/routes/    # health.py, tests.py, models.py, evaluations.py
│   │   ├── core/          # config.py, exceptions.py
│   │   ├── database/      # session.py, init_db.py
│   │   ├── engines/       # base.py (future AI evaluation engines)
│   │   ├── models/        # TestRun, TestResponse, EvaluationResult
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   └── services/      # Business logic layer
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
├── datasets/          # Evaluation prompt datasets
├── docs/              # Architecture and technology stack documentation
├── reports/           # Generated evaluation reports
├── .gitignore
└── README.md
```

---

## Setup Instructions

### 1. Database Setup (PostgreSQL / Supabase)

For a local PostgreSQL instance, create a database named `bhashaguard`:

```sql
CREATE DATABASE bhashaguard;
```

*(Or use a hosted Supabase PostgreSQL project and copy its **Session pooler** URI.)*

### 2. Backend Setup & Environment Configuration

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set `DATABASE_URL` and `GEMINI_API_KEY` (never commit `.env` to Git):

```env
APP_NAME="BhashaGuard AI"
APP_VERSION="1.0.0"
ENVIRONMENT="development"
DEBUG=true
HOST="0.0.0.0"
PORT=8000
CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"
DATABASE_URL="postgresql+psycopg://postgres:your_password@localhost:5432/bhashaguard"
GEMINI_API_KEY="your_gemini_api_key_here"
AI_REQUEST_TIMEOUT_MS=30000
```

> **AI Provider Setup**: Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/) and set `GEMINI_API_KEY` in `backend/.env`. Keys are read only on the backend and never exposed to the React frontend.

Initialize the database tables (`test_runs`, `test_responses`, `evaluation_results`):

```powershell
.\.venv\Scripts\python.exe -m app.database.init_db
```

### 3. Frontend Setup & Environment Configuration

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

`frontend/.env` uses:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

---

## How to Run the Application

1. **Start the Backend** (from `backend/`):
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
   - Swagger API Docs: `http://localhost:8000/docs`

2. **Start the Frontend** (from `frontend/`):
   ```powershell
   npm run dev
   ```
   - Web App: `http://localhost:5173`

---

## API Endpoint Documentation

All `/api/*` endpoints return a consistent JSON envelope (`success`, `message`, `data`) except `GET /api/health` which returns service metadata directly.

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Root API welcome metadata | `200` |
| `GET` | `/api/health` | Service health and version metadata | `200` |
| `GET` | `/api/health/db` | PostgreSQL connectivity check | `200`, `503` |
| `POST` | `/api/tests` | Create and persist a new `TestRun` | `201`, `422`, `503` |
| `GET` | `/api/tests` | List saved `TestRun` records (newest first) | `200`, `503` |
| `GET` | `/api/tests/{test_id}` | Retrieve a specific `TestRun` by ID | `200`, `404`, `422` |
| `DELETE` | `/api/tests/{test_id}` | Delete a `TestRun` and cascade related records | `200`, `404`, `422` |
| `GET` | `/api/tests/{test_id}/responses` | Retrieve saved `TestResponse` rows for a test | `200`, `404`, `422` |
| `POST` | `/api/ai/generate` | Generate and save an AI response for a test &amp; language | `201`, `404`, `422`, `429`, `502`, `503`, `504` |
| `GET` | `/api/models` | List registered AI model metadata | `200` |
| `GET` | `/api/models/languages` | List supported prototype languages | `200` |
| `POST` | `/api/evaluations/run` | Placeholder endpoint for triggering evaluations | `202`, `404`, `422` |
| `GET` | `/api/evaluations/{test_id}` | Placeholder endpoint for evaluation status | `200`, `404`, `422` |

---

## Current Development Status

- **Completed (Days 1–3)**:
  - React + Vite + Tailwind CSS frontend with responsive dark-navy/violet SaaS layout (`Home`, `Dashboard`, `NewTest`, `TestResults`, `Reports`, `Settings`).
  - Modular FastAPI backend with Pydantic validation, CORS, global error handling, and Swagger docs (`/docs`).
  - PostgreSQL + SQLAlchemy 2.x integration (`TestRun`, `TestResponse`, `EvaluationResult` models and `init_db.py`).
  - End-to-end integration of `NewTest`, `Dashboard`, and `Reports` with FastAPI + PostgreSQL.
- **Planned**:
  - AI model integration layer (LLM API calls).
  - Multilingual evaluation scoring engine (`BaseEvaluationEngine` implementations).
  - Report export (PDF/CSV/JSON).
