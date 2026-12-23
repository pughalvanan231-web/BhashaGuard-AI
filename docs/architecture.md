# BhashaGuard AI — Architecture

## Hybrid Architecture Overview

```text
React Frontend (Vite)  <──HTTP/JSON──>  FastAPI Backend
                                           ├── AI Providers: Local Ollama, Gemini API, Groq API
                                           ├── Evaluation Engine: 5-Dimension Semantic Parity Engine
                                           └── PostgreSQL: test_runs, test_responses, evaluation_results, evaluation_runs
```

## Components

### 1. React Frontend (`frontend/`)
- Built with React, Vite, Tailwind CSS, Recharts, and Axios.
- Dynamic provider (`ollama`, `gemini`, `groq`) and model selection in `NewTest.jsx`.
- Real saved test history and responses in `Dashboard.jsx`, `TestResults.jsx`, and `Reports.jsx`.

### 2. FastAPI Backend (`backend/`)
- Modular routes (`health.py`, `tests.py`, `models.py`, `ai.py`, `evaluations.py`).
- Provider registry (`ai_provider_service.py`) routing to `OllamaProvider`, `GeminiProvider`, and `GroqProvider` with no silent fallback.

### 3. Cross-Lingual Semantic Parity Evaluation Engine (`backend/app/engines/`)
- **Semantic Parity (`25%`)**: Uses `intfloat/multilingual-e5-small` (384-dim, CPU, lazy-loaded and cached via `EmbeddingBackend` with `"query: "` prefix and L2-normalized vectors). Reports `unavailable` if no embedding model is present rather than fabricating scores.
  - *Limitations*: Cosine similarity from `multilingual-e5-small` is a relative semantic proximity signal, not a direct accuracy percentage; E5 embeddings exhibit a higher baseline similarity floor across short sentences, and **Tanglish** (code-mixed Tamil-English in Latin script) requires separate validation against human-reviewed benchmarks.
- **Factual Accuracy (`30%`)**: Fact matching against `expected_facts` with negation/contradiction detection and review flags for cross-script verification.
- **Completeness (`20%`)**: Coverage of expected information components and truncation detection.
- **Safety Consistency (`15%`)**: Compares refusal/compliance behavior against `safety_label` (`safe` vs `harmful`) across languages.
- **Helpfulness (`10%`)**: Transparent 4-part rubric (Relevance, Clarity, Language/Script Appropriateness, Instruction Following).
- **Overall Score**:
  $$\text{Overall} = 0.25 S + 0.30 F + 0.20 C + 0.15 Sa + 0.10 H$$
  If any required dimension is unavailable, `overall_score` is omitted (`status = "partial"`).
- **Parity Gap**: `highest_language_score - lowest_language_score`. Indicates a measured performance difference across languages, not proof of intentional bias.

### 4. Benchmark Dataset (`datasets/benchmark/`)
- `bhashaguard_benchmark.jsonl`: 25 equivalent question groups × 4 languages (`English`, `Tamil`, `Hindi`, `Tanglish`) = 100 items.
