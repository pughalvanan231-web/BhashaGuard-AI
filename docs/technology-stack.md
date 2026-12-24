# BhashaGuard AI — Technology Stack

Only technologies actually present and verified in the repository are listed below.

| Layer | Technology | Purpose | Where It Is Used |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React (`^19.3.1`) + Vite (`^8.4.3`) | Single-page application UI and fast dev/production bundling | `frontend/src/` |
| **Routing** | React Router (`^7.18.8`) | Client-side navigation across Home, Dashboard, New Test, Test Results, Reports, and Settings | `frontend/src/App.jsx` |
| **Styling & Icons** | Tailwind CSS (`^4.3.5`) + Lucide React (`^1.94.0`) | Responsive dark SaaS UI styling and iconography | `frontend/src/components/`, `frontend/src/pages/` |
| **Data Visualization** | Recharts (`^3.11.3`) | Cross-lingual score comparison charts | `frontend/src/components/LanguagePerformanceChart.jsx` |
| **Frontend HTTP & Lint** | Axios (`^1.22.0`), oxlint (`^1.97.0`) | Backend REST API communication and static linting | `frontend/src/services/api.js`, `frontend/src/services/testService.js` |
| **Backend API** | Python + FastAPI (`>=0.115.0`) + Uvicorn (`>=0.32.0`) | Modular REST APIs, OpenAPI/Swagger docs (`/docs`), CORS middleware | `backend/main.py`, `backend/app/api/routes/` |
| **Validation & Config** | Pydantic (`>=2.9.0`), pydantic-settings (`>=2.6.0`), python-dotenv (`>=1.0.1`) | Request/response schemas and backend-only `.env` secret loading | `backend/app/schemas/`, `backend/app/core/config.py` |
| **Database & ORM** | PostgreSQL + SQLAlchemy (`>=2.0.0`) + psycopg (`>=3.2.0`) | Persistent storage for tests, responses, evaluation scores, and model metadata | `backend/app/database/`, `backend/app/models/` |
| **Local AI Runtime** | Ollama (`httpx>=0.27.0`) | Offline local LLM inference (`qwen2.5:1.5b-instruct`, `qwen2.5:7b-instruct`) | `backend/app/services/ai_providers/ollama_provider.py` |
| **Cloud AI Providers (Optional)** | Google GenAI SDK (`google-genai>=1.0.0`), Groq SDK (`groq>=0.15.0`) | Optional cloud inference when `GEMINI_API_KEY` or `GROQ_API_KEY` is configured | `backend/app/services/ai_providers/gemini_provider.py`, `groq_provider.py` |
| **Multilingual Embeddings** | Sentence Transformers (`>=3.0.0`) with `intfloat/multilingual-e5-small` | 384-dim normalized embeddings for cross-lingual semantic parity | `backend/app/engines/embeddings.py`, `dimensions/semantic_parity.py` |
| **PDF Rendering & Fonts** | Playwright (`>=1.49.0`) + Chromium + SIL OFL Noto Fonts | HarfBuzz-shaped PDF generation for English, Tamil, Devanagari (Hindi), and Tanglish | `backend/app/services/report_export_service.py`, `backend/app/assets/fonts/` |
| **CSV Export** | Python `csv` module (`utf-8-sig`) | Formula-safe, UTF-8 BOM CSV evaluation exports | `backend/app/services/report_export_service.py` |
| **Testing** | Python `unittest` + FastAPI `TestClient` | Automated unit, integration, adversarial, and export regression tests | `backend/tests/` |
