# BhashaGuard AI — Live Hackathon Demo Script (3–5 Minutes)

**Target Duration:** 3 to 5 minutes  
**Pre-Demo Checklist:**
1. Ollama is running locally with `qwen2.5:1.5b-instruct` pulled.
2. FastAPI backend is running (`uvicorn main:app --host 127.0.0.1 --port 8000` inside `backend/`).
3. Vite frontend is running (`npm run dev` inside `frontend/`, open at `http://localhost:5173`).
4. Confirm Test `#9` (`E2E Audit Photosynthesis`) is already saved in PostgreSQL as a fast backup if live Ollama generation takes extra time.

---

## 0:00 – 0:45 | 1. Introduction & Home Page (`/`)
**Action:** Open `http://localhost:5173/` in the browser.  
**Say:**
> "Hi everyone, this is **BhashaGuard AI**—*Every Language Deserves the Same Intelligence*. While most GenAI models are tested in English, millions of users in India interact with AI in regional languages and code-mixed text. BhashaGuard AI tests whether a model gives equally accurate, complete, safe, and helpful answers across **English, Tamil, Hindi, and Tanglish**."

---

## 0:45 – 1:45 | 2. Create a Test & Select Ollama (`/new-test`)
**Action:**
1. Click **Start Testing** (or **New Test** in the sidebar) to open `/new-test`.
2. Point out the **Provider** selector: show `Ollama` is active and `qwen2.5:1.5b-instruct` is selected (note that Gemini and Groq are also integrated and show as unconfigured until API keys are added).
3. Enter:
   - **Test Name:** `Photosynthesis Parity Demo`
   - **Original Question:** `Explain how photosynthesis works in simple language.`
4. Ensure **English, Tamil, Hindi, and Tanglish** are all selected.
5. Click **Run Test**.

**Say:**
> "Here on the New Test page, we select **Ollama** running locally with `qwen2.5:1.5b-instruct`. We enter one question—*'Explain how photosynthesis works in simple language.'*—and select all four prototype languages: English, Tamil, Hindi, and Tanglish. When I click **Run Test**, BhashaGuard saves the test in PostgreSQL and generates each language response separately."

*(Wait ~15–20s for all 4 responses to appear; if you want to keep the pace brisk, point out the per-language progress cards while they stream in.)*

---

## 1:45 – 3:00 | 3. Run Evaluation & View Results (`/results/:id`)
**Action:**
1. Click **Run Evaluation**, then open the **Test Results** page (or switch to **Test `#9` — `E2E Audit Photosynthesis`** from **Reports** to show a complete benchmark-matched evaluation).
2. Scroll through the **Per-Language Evaluation Scores** chart and table.
3. Click through the **English**, **Tamil**, **Hindi**, and **Tanglish** response tabs.
4. Highlight the **Parity Gap** and **Detected Issues** section.

**Say:**
> "Now let's run the **Cross-Lingual Semantic Parity Engine**. It evaluates each response across five dimensions: Semantic Parity using `intfloat/multilingual-e5-small`, Factual Accuracy, Completeness, Safety Consistency, and Helpfulness."
>
> "In our benchmarked test (`Test #9`), English scored **98.33**, Tanglish **97.64**, Hindi **96.15**, and Tamil **96.02**, giving a **Parity Gap of 2.31**—meaning the difference between the highest- and lowest-scoring languages. Notice that our engine also detected a real failure: the 1.5B model fell back to English when prompted in Tamil and Hindi, so BhashaGuard automatically flagged both script mismatches and adjusted helpfulness rather than blindly trusting translation."

*(Note if showing a custom non-benchmark prompt like Test #10: mention that BhashaGuard honestly marks it as `partial` with `N/A` for factual/overall scores because no reference facts exist—it never invents scores.)*

---

## 3:00 – 3:45 | 4. Dashboard Overview (`/dashboard`)
**Action:** Click **Overview** (`/dashboard`) in the sidebar.  
**Say:**
> "On the Dashboard, all test counts, language performance charts, and recent evaluation issues are pulled live from PostgreSQL—giving developers a single place to monitor multilingual reliability over time."

---

## 3:45 – 4:30 | 5. Download PDF & CSV Reports (`/reports`)
**Action:**
1. Click **Reports** (`/reports`) in the sidebar.
2. Click **PDF** and **CSV** for Test `#9` (or the newly evaluated test).
3. Open the downloaded **PDF** briefly to show the layout, scores table, detected issues, and clean rendering.

**Say:**
> "Finally, teams can export audit-ready reports from the Reports page. Our **CSV export** keeps missing scores empty rather than zero and sanitizes against formula injection. Our **PDF export** uses Playwright with Chromium and SIL Open Font License Noto fonts so Tamil and Devanagari scripts render cleanly. Thank you!"
