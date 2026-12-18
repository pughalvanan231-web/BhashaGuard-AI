# BhashaGuard AI — Architecture

## Overview

BhashaGuard AI follows a modular client-server architecture designed to separate the user interface, API orchestration, database persistence, and future AI evaluation engines.

```text
React Frontend (Vite)  <──HTTP/JSON (Axios)──>  FastAPI Backend  <──SQLAlchemy 2.x──>  PostgreSQL
                                                      │
                                                      ▼ (Planned)
                                        AI Integration & Evaluation Engines
```

## Components

### 1. React Frontend (`frontend/`) — *Implemented*
- Built with React, Vite, and Tailwind CSS.
- Uses React Router for navigation across `Home`, `Dashboard`, `NewTest`, `TestResults`, and `Reports`.
- Communicates with the backend using Axios (`src/services/api.js`) configured via `VITE_API_BASE_URL`.

### 2. FastAPI Backend (`backend/`) — *Implemented*
- Modular structure under `backend/app/` (`api/`, `core/`, `models/`, `schemas/`, `services/`, `engines/`, `database/`).
- Configured with CORS middleware for the local Vite dev server and global exception handlers.
- Exposes `GET /` and `GET /api/health` for service verification.

### 3. PostgreSQL Database (`backend/app/database/`, `backend/app/models/`) — *Implemented*
- Uses SQLAlchemy 2.x with `psycopg` for PostgreSQL connectivity.
- Includes `TestRun` ORM model (`test_runs` table) and standalone initialization via `python -m app.database.init_db`.

### 4. AI Integration Layer (`backend/app/services/`) — *Planned*
- Will handle provider-agnostic LLM requests (e.g., OpenAI, Gemini, open-weights models) using environment-configured API keys.
- Not yet implemented.

### 5. Multilingual Evaluation Engine (`backend/app/engines/`) — *Planned*
- `BaseEvaluationEngine` (`app/engines/base.py`) defines the abstract interface.
- Future engines will score responses across **English**, **Tamil**, **Hindi**, and **Tanglish** for accuracy, completeness, safety, and helpfulness.
- Not yet implemented.
