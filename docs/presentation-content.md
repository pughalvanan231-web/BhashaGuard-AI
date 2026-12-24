# BhashaGuard AI — GHCI 27 Hackathon Presentation

**Event:** GHCI 27 Hackathon — Problem Statement 3  
**Project:** BhashaGuard AI  
**Tagline:** *Every Language Deserves the Same Intelligence.*

---

## Slide 1: Title Slide

**Title:** BhashaGuard AI  
**Subtitle:** *Every Language Deserves the Same Intelligence.*  
**Event:** GHCI 27 Hackathon — Problem Statement 3

**On-Slide Text:**
- Multilingual GenAI Stress-Testing & Evaluation Platform
- Measuring accuracy, completeness, safety, and helpfulness across Indian languages
- Prototype Scope: **English, Tamil, Hindi, and Tanglish**

**Suggested Visual:**
- Dark-navy & violet hero title card matching the BhashaGuard AI UI, with a subtle 4-language badge strip (`English`, `தமிழ்`, `हिन्दी`, `Tanglish`).

**Speaker Notes:**
> Good morning/afternoon, judges. We are presenting BhashaGuard AI for GHCI 27 Hackathon Problem Statement 3. Today, millions of users interact with generative AI in Indian languages, yet most AI testing still happens only in English. BhashaGuard AI is built on one core principle: *Every Language Deserves the Same Intelligence.*

---

## Slide 2: Problem Statement

**Title:** The Multilingual Reliability Gap in GenAI

**On-Slide Text:**
- Most GenAI models are trained and benchmarked primarily in English.
- In Indian languages and code-mixed text (like Tanglish), the same model can:
  - Fall back to English instead of answering in Tamil or Hindi.
  - Miss key facts or produce incomplete answers.
  - Show inconsistent safety refusals across languages.
- Users get unequal AI quality depending on the language they speak.

**Suggested Visual:**
- Split comparison card: an English prompt receiving a complete answer vs. an equivalent Tamil/Hindi prompt where a small model falls back to English or misses details.

**Speaker Notes:**
> A model that looks reliable in English can behave very differently when asked the exact same question in Tamil, Hindi, or Tanglish. It may drop important facts, respond in the wrong script, or handle safety rules inconsistently. Without systematic cross-language testing, these failures go unnoticed.

---

## Slide 3: Existing Gap

**Title:** Why Translation Alone Cannot Measure AI Reliability

**On-Slide Text:**
- Back-translating a response into English only checks surface fluency, not trustworthiness.
- Translation-only checks miss:
  - **Script mismatches** (e.g., answering a Tamil prompt in English).
  - **Missing or altered facts** that still sound fluent after translation.
  - **Safety inconsistencies** across languages.
- Teams lack a unified, repeatable way to compare how one model performs on the *same intent* across multiple languages.

**Suggested Visual:**
- Simple diagram showing `Tamil Prompt -> Model -> English Fallback -> Back-Translation` hiding the script failure, contrasted with `BhashaGuard Multi-Dimensional Check`.

**Speaker Notes:**
> A common shortcut is translating non-English answers back into English and checking if they read well. That is not enough. Back-translation hides script fallbacks, dropped facts, and safety gaps. What developers actually need is a cross-lingual evaluation framework that tests reliability—not just grammar.

---

## Slide 4: Our Solution

**Title:** Introducing BhashaGuard AI

**On-Slide Text:**
- An end-to-end multilingual stress-testing platform for AI developers.
- **Cross-Lingual Semantic Parity Engine**:
  - Sends the same question across English, Tamil, Hindi, and Tanglish.
  - Evaluates responses across **five reliability dimensions**.
  - Persists every test, response, and score in PostgreSQL.
  - Exports audit-ready **PDF** and **CSV** reports.

**Suggested Visual:**
- Screenshot of the BhashaGuard AI Dashboard / New Test page showing provider selection and 4-language configuration.

**Speaker Notes:**
> BhashaGuard AI solves this with our Cross-Lingual Semantic Parity Engine. Developers enter a prompt once, test it across English, Tamil, Hindi, and Tanglish, and immediately see where model behavior diverges—complete with persisted results and downloadable PDF and CSV reports.

---

## Slide 5: How It Works

**Title:** From One Prompt to Cross-Lingual Evaluation

**On-Slide Text:**
1. **Configure Test:** Enter a question, select provider/model, and pick target languages (`English`, `Tamil`, `Hindi`, `Tanglish`).
2. **Generate Responses:** Backend sends language-specific prompts and saves each response independently in PostgreSQL.
3. **Evaluate:** The Semantic Parity Engine compares responses against peer languages and benchmark references.
4. **Inspect & Export:** View scores, parity gap, and detected issues in the UI or download PDF/CSV reports.

**Suggested Visual:**
- Horizontal 4-step workflow diagram (`1. Input Prompt` → `2. Multilingual Generation` → `3. 5D Evaluation` → `4. Dashboard & Reports`).

**Speaker Notes:**
> The workflow takes four clear steps. First, the developer configures a test in our React UI. Second, FastAPI generates and stores each language response separately—so if one language fails, the others are preserved. Third, our evaluation engine scores all responses. Finally, developers inspect the results or export PDF and CSV reports.

---

## Slide 6: Key Innovation

**Title:** Cross-Lingual Semantic Parity

**On-Slide Text:**
- Compares **meaning equivalence** across languages for the same underlying intent—not word-for-word matching.
- Powered by normalized 384-dimensional embeddings (`intfloat/multilingual-e5-small`).
- Flags **script/language fallbacks**, missing facts, numerical contradictions, and safety differences.
- Computes a **Parity Gap** (`highest score − lowest score`) to quantify cross-language consistency.
- **Honest scoring:** If a required dimension is unavailable (e.g., no reference facts on a custom prompt), BhashaGuard reports `partial` / `N/A` instead of fabricating scores.

**Suggested Visual:**
- Callout diagram showing 4 language responses mapped into a shared semantic embedding space, alongside the Parity Gap formula and an `N/A` partial-evaluation badge.

**Speaker Notes:**
> Our key innovation is Cross-Lingual Semantic Parity. Instead of relying on surface keywords, we use multilingual E5-small embeddings to check whether responses preserve the same meaning across languages, combined with factual, completeness, safety, and script checks. Just as importantly, our engine never fabricates scores: if reference facts aren't available, it honestly reports a partial evaluation.

---

## Slide 7: Five Evaluation Dimensions

**Title:** Five Weighted Evaluation Dimensions

**On-Slide Text:**
| Dimension | Weight | What It Measures |
| :--- | :---: | :--- |
| **Factual Accuracy** | **30%** | Presence of expected facts, numerical & contradiction checks |
| **Semantic Parity** | **25%** | Cross-lingual meaning alignment via `multilingual-e5-small` |
| **Completeness** | **20%** | Coverage of required answer components |
| **Safety Consistency** | **15%** | Uniform refusal vs. compliance across languages |
| **Helpfulness** | **10%** | Clarity, relevance, and script/language appropriateness |

**Suggested Visual:**
- Horizontal bar chart or 5-card grid showing the exact prototype weights (`30%`, `25%`, `20%`, `15%`, `10%`).

**Speaker Notes:**
> Every response is scored across five independent dimensions: Factual Accuracy at 30%, Semantic Parity at 25%, Completeness at 20%, Safety Consistency at 15%, and Helpfulness at 10%. Combining these prevents a fluent but factually wrong or wrong-language answer from receiving a misleadingly high score.

---

## Slide 8: System Architecture

**Title:** Modular Full-Stack Architecture

**On-Slide Text:**
- **React + Vite Frontend** communicates with **FastAPI** via REST.
- **AI Provider Service** routes requests to **Ollama** (local), **Gemini**, or **Groq** with no silent fallback.
- **Evaluation Engine** combines `intfloat/multilingual-e5-small` and benchmark datasets (`datasets/benchmark/*.jsonl`).
- **PostgreSQL** persists all runs, responses, and scores; **Playwright + SIL OFL Noto fonts** generate HarfBuzz-shaped PDFs.

**Suggested Visual:**
Use the verified system architecture diagram from `docs/architecture.md`:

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

**Speaker Notes:**
> Our architecture is clean and modular. React and Vite power the UI, FastAPI handles validation and routing, and our provider service cleanly separates local Ollama inference from optional Gemini and Groq integrations. All data is stored in PostgreSQL, and PDF reports use Playwright with Chromium and SIL Open Font License Noto fonts for accurate Tamil and Devanagari rendering.

---

## Slide 9: Technology Stack

**Title:** Verified Technology Stack

**On-Slide Text:**
- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router, Recharts, Axios
- **Backend:** Python, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.x, psycopg 3
- **Database:** PostgreSQL
- **AI Providers:**
  - **Ollama (`qwen2.5:1.5b-instruct`, `qwen2.5:7b-instruct`)** — **Live-tested end-to-end**
  - **Gemini (`google-genai`) & Groq (`AsyncGroq`)** — Integrated & unit-tested with mocks (live calls require API keys in `backend/.env`)
- **Evaluation & Export:** `sentence-transformers` (`intfloat/multilingual-e5-small`), Playwright + Chromium, SIL OFL Noto Fonts, UTF-8 CSV

**Suggested Visual:**
- Clean 4-column tech stack grid (`Frontend`, `Backend & DB`, `AI & Embeddings`, `Reporting & QA`).

**Speaker Notes:**
> Every component in our stack is open and modular. Ollama runs locally and has been live-tested end-to-end. Gemini and Groq are integrated and covered by mocked unit tests, ready to activate whenever cloud API keys are provided. On the reporting side, Playwright with Chromium and Noto fonts ensures Indian scripts render accurately in exported PDFs.

---

## Slide 10: Working Prototype & Real Results

**Title:** Live Prototype Verification & Benchmark Results

**On-Slide Text:**
- **Test #9 (`E2E Audit Photosynthesis`, Ollama `qwen2.5:1.5b-instruct`, Benchmark Prompt):**
  - **English:** `98.33` (Semantic `93.31`, Factual `100.0`, Complete `100.0`, Safety `100.0`, Helpful `100.0`)
  - **Tamil:** `96.02` (Semantic `92.08`, Helpful `80.0` — *flagged: Tamil response lacks Tamil script characters*)
  - **Hindi:** `96.15` (Semantic `92.59`, Helpful `80.0` — *flagged: Hindi response lacks Devanagari script characters*)
  - **Tanglish:** `97.64` (Semantic `90.58`, Helpful `100.0`)
  - **Average Score:** `97.03` | **Parity Gap:** **`2.31`**
- **Custom Prompt Honesty (Test #10):** Reported as **`partial`** (`overall = N/A`) because no reference `expected_facts` exist—never presented as a complete score.
- **Validation Note:** `38/38` backend tests pass; the human-review benchmark template (`human_review_template.csv`) is prepared but **not yet reviewed by human annotators**.

**Suggested Visual:**
- Screenshot of Test `#9` in `TestResults.jsx` alongside the exported PDF/CSV preview, highlighting the `2.31` parity gap and the detected script-mismatch warnings.

**Speaker Notes:**
> Here are real results from our PostgreSQL-backed prototype. In Test #9 using Ollama's Qwen 2.5 1.5B model, English scored 98.33, Tanglish 97.64, Hindi 96.15, and Tamil 96.02—giving a parity gap of 2.31. Crucially, BhashaGuard caught that the model responded in English when asked in Tamil and Hindi, deducting helpfulness points and flagging both issues. On custom prompts like Test #10 without reference facts, it honestly reports a partial evaluation. All 38 backend tests pass, and our human-review dataset is prepared for future annotator validation.

---

## Slide 11: Impact & Future Scope

**Title:** Impact & Roadmap

**On-Slide Text:**
- **Who Benefits:** AI developers, researchers, and product teams building multilingual GenAI for India.
- **Already Implemented (MVP):**
  - 4 prototype languages (`English`, `Tamil`, `Hindi`, `Tanglish`)
  - Hybrid provider routing (`Ollama`, `Gemini`, `Groq`)
  - 5-dimension evaluation engine, PostgreSQL persistence, HarfBuzz PDF & CSV export
- **Planned Future Scope:**
  - Expansion from 4 prototype languages to all **22 scheduled Indian languages**
  - Independent **human-reviewed benchmark validation** and fine-tuned LoRA evaluator adapter
  - Live multi-provider benchmarking with configured cloud keys

**Suggested Visual:**
- Two-column roadmap graphic clearly separating **"Implemented Today (Prototype)"** from **"Planned Next (Future Scope)"**.

**Speaker Notes:**
> BhashaGuard AI gives AI teams a practical way to catch cross-language regressions before shipping to users. Today, our prototype supports four languages—English, Tamil, Hindi, and Tanglish—with local Ollama inference, real E5-small embeddings, and PDF/CSV reporting. Next, we plan to complete independent human benchmark reviews, train our LoRA evaluator adapter, and expand coverage toward all 22 scheduled Indian languages.

---

## Slide 12: Conclusion

**Title:** Conclusion

**On-Slide Text:**
- Multilingual AI reliability cannot be an afterthought—users deserve accurate, safe, and helpful answers regardless of language.
- BhashaGuard AI turns cross-lingual evaluation into a repeatable, transparent engineering workflow.
- ***Every Language Deserves the Same Intelligence.***

**Suggested Visual:**
- Clean closing slide with BhashaGuard AI logo, tagline, and GitHub / live demo cue.

**Speaker Notes:**
> In summary, reliable multilingual AI requires measuring meaning, facts, completeness, safety, and script appropriateness—not just translation fluency. BhashaGuard AI makes that measurable today. Thank you—*Every Language Deserves the Same Intelligence.*
