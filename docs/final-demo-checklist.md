# BhashaGuard AI — Final Demo & Screen-Recording Checklist

Use this checklist before recording your **GHCI 27 Hackathon (Problem Statement 3)** submission video or running a live demonstration.

---

## 1. Startup Checklist (Backend, Frontend, PostgreSQL & Ollama)

### A. PostgreSQL
- [ ] Confirm `DATABASE_URL` is configured in `backend/.env` (never commit `.env` to Git).
- [ ] If using remote Supabase PostgreSQL, verify internet connectivity before starting.
- [ ] Confirm existing persisted benchmark test **Test `#9` (`E2E Audit Photosynthesis`)** is present in the database as your instant demo backup.

### B. Ollama (Local AI Runtime)
- [ ] Start Ollama (if not already running in the background):
  ```powershell
  ollama serve
  ```
- [ ] Verify the required model is pulled locally:
  ```powershell
  ollama list
  ```
  Confirm `qwen2.5:1.5b-instruct` appears in the output. (Optional warm-up: `ollama run qwen2.5:1.5b-instruct "Hello"` so it is already loaded in memory.)

### C. FastAPI Backend
- [ ] Open a terminal in `backend/` and start the server:
  ```powershell
  .\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
  ```
- [ ] Verify in browser or terminal:
  - `http://127.0.0.1:8000/api/health` → `{"status": "ok", ...}`
  - `http://127.0.0.1:8000/api/ai/status` → `"ollama_available": true`, `"model_available": true`

### D. React + Vite Frontend
- [ ] Open a second terminal in `frontend/` and start the dev server:
  ```powershell
  npm run dev
  ```
- [ ] Open `http://localhost:5173/` in Chrome/Edge (100% browser zoom, close unrelated tabs and notifications).

---

## 2. 4-Minute Screen-Recording Timeline (Pages, Actions & Narration)

| Time | Page | Exact Actions | Simple English Narration |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:35** | **Home** (`/`) | Show the landing page title, tagline, and 4 prototype languages. Click **Start Testing**. | *"Hi everyone, this is BhashaGuard AI — Every Language Deserves the Same Intelligence. Most GenAI models are tested in English, but Indian users interact in regional languages and code-mixed text. BhashaGuard AI tests whether a model gives equally accurate, complete, safe, and helpful answers across English, Tamil, Hindi, and Tanglish."* |
| **0:35 – 1:45** | **New Test** (`/new-test`) | 1. Confirm **Ollama** and **`qwen2.5:1.5b-instruct`** are selected (point out Gemini & Groq are integrated as optional cloud providers).<br>2. Enter Test Name: `Photosynthesis Parity Demo`.<br>3. Enter Question: `Explain how photosynthesis works in simple language.`<br>4. Select **English, Tamil, Hindi, Tanglish**.<br>5. Click **Run Test** and wait ~15–20s for responses to appear. | *"On the New Test page, we select local Ollama with qwen2.5:1.5b-instruct. We enter one question and select all four prototype languages: English, Tamil, Hindi, and Tanglish. When we click Run Test, BhashaGuard saves the test in PostgreSQL and generates each language response independently so one failure never erases the rest."* |
| **1:45 – 2:45** | **Test Results** (`/results/9`) | 1. Click **Run Evaluation** (or open **Test `#9` — `E2E Audit Photosynthesis`** from Reports to show a complete benchmarked run).<br>2. Show the 5-dimension chart (`Semantic 25%`, `Factual 30%`, `Completeness 20%`, `Safety 15%`, `Helpfulness 10%`).<br>3. Highlight the **Parity Gap (`2.31`)** and **Detected Issues**.<br>4. Click through the **English, Tamil, Hindi, Tanglish** tabs. | *"Our Cross-Lingual Semantic Parity Engine uses multilingual E5-small embeddings alongside factual, completeness, safety, and script checks. In Test #9, English scored 98.33, Tanglish 97.64, Hindi 96.15, and Tamil 96.02 — a Parity Gap of 2.31. Notice BhashaGuard also caught that the 1.5B model fell back to English for Tamil and Hindi, flagging both script mismatches instead of trusting translation alone."* |
| **2:45 – 3:15** | **Dashboard** (`/dashboard`) | Click **Overview** in the sidebar. Scroll briefly over total tests, language performance chart, and recent issues. | *"On the Dashboard, all test counts, language performance charts, and detected issues are loaded live from PostgreSQL, giving developers a clear view of multilingual reliability."* |
| **3:15 – 4:00** | **Reports** (`/reports`) | 1. Click **Reports** in the sidebar.<br>2. Click **PDF** and **CSV** for Test `#9`.<br>3. Open the downloaded PDF briefly to show the scores table, issues, and clean layout. | *"Finally, on the Reports page, teams can export formula-safe CSVs and HarfBuzz-shaped PDFs rendered with Playwright, Chromium, and SIL Open Font License Noto fonts so Tamil and Devanagari scripts display cleanly. Thank you — Every Language Deserves the Same Intelligence."* |

---

## 3. Backup Plan (If Ollama Is Slow or Internet Disconnects)

- **If Ollama generation takes longer than 25 seconds:**
  - Do not wait silently on screen. Immediately click **Reports** (`/reports`) and open **Test `#9` (`E2E Audit Photosynthesis`)** (which is already saved and evaluated in PostgreSQL) to walk through the complete 5-dimension scores, `2.31` parity gap, script-mismatch flags, and PDF/CSV downloads.
- **If internet disconnects during the demo:**
  - Local **Ollama** inference and local **E5-small** embeddings work offline once cached, and the **Playwright + Noto OFL PDF** export works 100% offline.
  - Only remote **Supabase PostgreSQL** requires internet; if internet drops completely, switch to pre-recorded screenshots/slides in `presentation/BhashaGuard_AI_GHCI27.pptx` and your already-downloaded Test `#9` PDF/CSV files.
- **If Gemini or Groq is mentioned:**
  - State clearly: *"Gemini and Groq are integrated and unit-tested with mocks; Ollama is our live-tested local provider for this demo."*

---

## 4. OBS Studio Recording Settings

Recommended settings to keep a **4-minute recording crisp and well below 100 MB**:

- **Canvas & Output Resolution:** `1920x1080` (or `1280x720` if your laptop CPU is busy running Ollama)
- **Frame Rate (FPS):** `30 fps`
- **Recording Format:** `MPEG-4 (.mp4)`
- **Video Encoder:** `x264` (or hardware `NVENC` / `QuickSync` if available)
- **Rate Control:** `CBR` (Constant Bitrate)
- **Video Bitrate:** `2000 Kbps` (`2.0 Mbps`) — at `2000 Kbps` video + `128 Kbps` audio, a **4-minute** video is roughly **`~64 MB`** (safely under the 100 MB limit).
- **Audio Track:** `AAC`, `48 kHz`, `128 Kbps` (use a quiet room; do a 10-second mic check first).

---

## 5. MP4 Submission Requirements

- [ ] **Duration:** Between **3:00 and 5:00 minutes** (aim for ~4:00).
- [ ] **File Size:** Strictly **below 100 MB** (check file properties after stopping OBS).
- [ ] **Format:** `.mp4` playable in standard media players / browser without extra codecs.
- [ ] **Audio & Video Clarity:** Voice is clear over background silence; UI text and numbers (`98.33`, `96.02`, `2.31` parity gap) are legible.

---

## 6. Final Submission Review Checklist

- [ ] **Code & Docs Synced:** `README.md`, `docs/architecture.md`, `docs/technology-stack.md`, `docs/evaluation-workflow.md`, `docs/presentation-content.md`, `docs/demo-script.md`, and `docs/final-demo-checklist.md` are up to date.
- [ ] **Presentation Ready:** `presentation/BhashaGuard_AI_GHCI27.pptx` (12 slides) opens cleanly.
- [ ] **No Secrets Committed:** Confirm `backend/.env`, `frontend/.env`, API keys, and database passwords are **not** tracked in Git (`git status`).
- [ ] **Honest Claims Only:**
  - Prototype supports **4 languages** (`English`, `Tamil`, `Hindi`, `Tanglish`); 22 Indian languages is future scope.
  - **Ollama** is live-tested; **Gemini & Groq** are integrated/mock-tested pending API keys.
  - **Human validation** template (`human_review_template.csv`) is prepared, not yet human-reviewed.
  - **Test `#9`** is a complete benchmark run (`2.31` parity gap); **Test `#10`** is a `partial` (`N/A`) custom prompt run.
- [ ] **Tests & Build Passing:** `python -m unittest discover -s tests -v` (38/38 passing), `npm run lint` (0 errors), `npm run build` (passing).
