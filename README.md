# BhashaGuard AI

**Multilingual GenAI Stress-Testing Platform for Indian Languages**

BhashaGuard AI evaluates whether generative AI models provide equally accurate, complete, safe, and helpful answers across Indian languages.

---

## Problem Statement

Modern GenAI models are predominantly trained and benchmarked on English. When queried in Indian languages or code-mixed scripts, models frequently exhibit degraded accuracy, incomplete answers, higher hallucination rates, or inconsistent safety refusals—creating an equity gap for millions of users.

## Proposed Solution

BhashaGuard AI provides a structured stress-testing platform to run identical evaluation suites across multiple languages, compare response quality side by side, and generate parity audit reports.

## Main Features

- **Multilingual Parity Evaluation** *(Planned)*: Compare accuracy, completeness, safety, and helpfulness across languages.
- **Interactive Dashboard**: Monitor backend connectivity, evaluation metrics, and recent stress-test runs.
- **Modular Evaluation Engines** *(Planned)*: Extensible backend architecture (`BaseEvaluationEngine`) for plugging in custom LLM judges and benchmarks.
- **Audit Reports** *(Planned)*: Exportable summaries highlighting language-level disparities.

## Supported Prototype Languages

- **English**
- **Tamil**
- **Hindi**
- **Tanglish** (Tamil-English code-mixed)

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend**: Python, FastAPI, Uvicorn, Pydantic, python-dotenv
- **Database**: PostgreSQL, SQLAlchemy 2.x, psycopg

## Project Folder Structure

```text
BhashaGuard-AI/
├── frontend/          # React + Vite + Tailwind CSS application
├── backend/           # FastAPI application, SQLAlchemy models, database setup
├── datasets/          # Evaluation prompt datasets
├── docs/              # Architecture and technology stack documentation
├── reports/           # Generated evaluation reports
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Database Setup (PostgreSQL)

Create a local PostgreSQL database:

```sql
CREATE DATABASE bhashaguard_db;
```

### 2. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Update `backend/.env` with your local PostgreSQL password in `DATABASE_URL`, then initialize the database tables:

```powershell
python -m app.database.init_db
```

### 3. Frontend Setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

## How to Run the Application

1. **Start the Backend** (from `backend/`):
   ```powershell
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
   Swagger API docs are available at `http://localhost:8000/docs`.

2. **Start the Frontend** (from `frontend/`):
   ```powershell
   npm run dev
   ```
   Open `http://localhost:5173` in your browser and check `/dashboard` to verify the backend connection status.

## Current Development Status

- **Completed**:
  - React + Vite + Tailwind CSS frontend with routing (`Home`, `Dashboard`, `NewTest`, `TestResults`, `Reports`).
  - FastAPI backend with `/`, `/api/health`, CORS, and global error handling.
  - Frontend-to-backend health check integration via Axios.
  - PostgreSQL + SQLAlchemy 2.x foundation (`TestRun` model and `init_db.py`).
- **Planned**:
  - AI model integration layer.
  - Multilingual evaluation engine and scoring pipeline.
  - End-to-end test execution and report generation.
