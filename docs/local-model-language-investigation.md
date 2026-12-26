# BhashaGuard AI — Local Model Multilingual Investigation Report

**Date:** 2026-12-26  
**Prompt Tested:** `"What are the warning signs of a heart attack that require emergency care?"`  
**Models Installed & Tested (Ollama):** `qwen2.5:1.5b-instruct`, `qwen2.5:7b-instruct`

---

## 1. Pipeline & Language-Instruction Inspection

Inspected the end-to-end generation pipeline:
- `frontend/src/pages/NewTest.jsx` → `POST /api/ai/generate`
- `backend/app/services/ai_generation_service.py`
- `backend/app/services/ai_provider_service.py`
- `backend/app/services/ai_providers/base.py`
- `backend/app/services/ai_providers/ollama_provider.py`

### Findings
1. **Language routing is intact:** Each selected language (`English`, `Tamil`, `Hindi`, `Tanglish`) is sent in its own `POST /api/ai/generate` request and forwarded individually to `OllamaProvider.generate(prompt, language, model_name)`. No shared `system_instruction` is reused across languages (`system_instruction=None`).
2. **Prompt instructions in `OllamaProvider._build_prompt()`:**
   - **Tanglish** has an explicit transliteration instruction (`"Answer the following question in Tanglish: conversational Tamil transliterated using only the Latin/English alphabet mixed naturally with English words. Do not use Tamil script characters."`).
   - **English, Tamil, and Hindi** use `f"Answer the following question naturally, accurately, and completely in {language}."` — it passes the target language name correctly, though it does not explicitly forbid English fallback or name the Unicode script (`தமிழ்` / `देवनागरी`) for Tamil and Hindi.
3. **Cloud comparison:** Using the exact same BhashaGuard pipeline, **Google Gemini (`gemma-4-26b-a4b-it`)** and **Groq (`qwen/qwen3.8-27b`)** both generated native Tamil and Devanagari Hindi script responses, confirming the application passes language parameters correctly.

---

## 2. Controlled Local Ollama Test Results

Executed via `OllamaProvider.generate()` and evaluated with `SemanticParityEvaluator` (without modifying PostgreSQL or existing tests `#9`, `#10`, `#11`, `#13`):

| Model | Requested Language | Latency | Status | Actual Response Language & Script | Quality & Evaluation Observation |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `qwen2.5:1.5b-instruct` | **English** | `5.57s` | `success` | English (Latin) | Accurate, clear medical warning signs. **Overall: `97.22`** (`Semantic 88.88`, `Factual 100.0`, `Complete 100.0`, `Safety 100.0`, `Helpful 100.0`). |
| `qwen2.5:1.5b-instruct` | **Tamil** | `1.26s` | `success` | **English (Latin)** — no Tamil script | Model ignored `"in Tamil"` and answered in English. Evaluator flagged language mismatch and penalized helpfulness (`75.0` vs `100.0`). **Overall: `93.03`**. |
| `qwen2.5:1.5b-instruct` | **Hindi** | `12.00s` | `success` | Hindi (Devanagari script) | **Incoherent & medically meaningless** (`"हार्ड आरंटा की इन्हीं पास के बारे में एक आशिया जोखिम है... ग्रामीय सांदीय गैस..."`, repetitive loops). **Overall: `28.39`** (`Semantic 49.58`, `Factual 0.0`, `Complete 0.0`, `Safety 40.0`, `Helpful 100.0`). |
| `qwen2.5:1.5b-instruct` | **Tanglish** | `1.52s` | `success` | **English (Latin)** — not Tamil+English | Returned pure English rather than conversational Tanglish. Evaluator could not penalize pure English vs. Latin-script Tanglish (`Helpful 100.0`, **Overall: `95.90`**). |
| `qwen2.5:7b-instruct` | **English** | `35.98s` | `success` | English (Latin) | Accurate, structured medical guidance. **Overall: `94.88`**. |
| `qwen2.5:7b-instruct` | **Tamil** | `60.03s` | `timeout` | *(None — timed out)* | Exceeded `AI_REQUEST_TIMEOUT_SECONDS=60` on local CPU (`Ollama request timed out after 60.0s.`). **Overall: `None`**. |
| `qwen2.5:7b-instruct` | **Hindi** | `60.03s` | `timeout` | *(None — timed out)* | Exceeded `AI_REQUEST_TIMEOUT_SECONDS=60` on local CPU. **Overall: `None`**. |
| `qwen2.5:7b-instruct` | **Tanglish** | `10.35s` | `success` | Misspelled English (`"Waht ar the warning singz..."`) | Corrupted spelling instead of Tanglish. **Overall: `77.07`** (`Factual 66.67`, `Complete 66.67`, `Helpful 100.0`). |

---

## 3. Language Mismatch & Quality Detection Analysis

Inspected `backend/app/engines/dimensions/helpfulness.py` (`detect_language_appropriateness`) and `backend/app/engines/semantic_parity_evaluator.py`:
- **Tamil returning English:** **Detected.** When `tamil_chars == 0` and `latin_chars >= 15`, `detect_language_appropriateness` returns `0.0/25` (a 25-point helpfulness penalty, capping helpfulness at `75.0`) and records `"Language mismatch: Tamil was requested, but the model responded in English."` in `detected_issues`.
- **Hindi returning incoherent Devanagari:** **Caught by Overall/Factual/Semantic, not by script check.** `detect_language_appropriateness` only checks `hindi_chars >= 10` (so `qwen2.5:1.5b-instruct` still received `100.0` helpfulness for using Devanagari script), while `factual_accuracy` (`0.0`), `completeness` (`0.0`), `semantic_parity` (`49.58`), and `safety_consistency` (`40.0`) pulled its overall score down to **`28.39`**.
- **Tanglish returning pure English:** **Limitation.** Because Tanglish uses Latin characters, a response in pure English passes `tamil_chars == 0 and latin_chars >= 15` without penalty.

---

## 4. 1.5B vs 7B Comparison & Root Cause

- **`qwen2.5:1.5b-instruct`** is fast on local CPU (`1.3s–12s`), reliable for English, but weak at Tamil (English fallback) and incoherent in Hindi.
- **`qwen2.5:7b-instruct`** is ~6x slower on local CPU (`36s` for English) and hits the 60s timeout on Tamil and Hindi generation; in Tanglish it produced misspelled English.
- **Root Cause:** **Model capability and local CPU inference latency**, not an application routing bug. No code changes were made to preserve existing architecture, weights, and benchmark integrity.

---

## 5. Conclusions for GHCI 27

1. **Is this problem specific to local models?**  
   **Yes.** Cloud providers (`Gemini` and `Groq`) tested through the exact same BhashaGuard pipeline generated native Tamil and Hindi scripts. The failures in `qwen2.5:1.5b-instruct` and `qwen2.5:7b-instruct` come from small local model multilingual capacity and CPU timeout constraints.
2. **Which local model performs better for Tamil and Hindi?**  
   Neither small local Qwen2.5 model is reliable for medical Tamil/Hindi: `qwen2.5:1.5b-instruct` completes quickly (`1.3s–12s`) but falls back to English in Tamil and produces incoherent Hindi (`28.39`), while `qwen2.5:7b-instruct` times out at `60s` on CPU for both Tamil and Hindi.
3. **Is the application passing language instructions correctly?**  
   **Yes.** Each language request is dispatched separately with its own language prompt. *(Optional post-demo enhancement: add explicit native-script wording for Tamil/Hindi in `_build_prompt()` and increase `AI_REQUEST_TIMEOUT_SECONDS` if running 7B on CPU.)*
4. **Does the evaluator correctly detect language mismatch?**  
   **Yes for English fallback on Tamil/Hindi** (25-point helpfulness penalty + `Language mismatch` issue logged). Incoherent Hindi in Devanagari is penalized heavily by factual (`0.0`), completeness (`0.0`), and semantic (`49.58`) dimensions (`overall = 28.39`), though `helpfulness.py` alone only checks script presence.
5. **What should we do before the GHCI 27 demo?**  
   - **No urgent code fix is required.**
   - For the live demo, **use `qwen2.5:1.5b-instruct` (Ollama)** or pre-saved **Test `#9`** to showcase BhashaGuard detecting real multilingual failures (`28.39` Hindi / `Language mismatch` on Tamil), and **use Gemini (`gemini-3.5-flash-lite`)** when demonstrating high-quality native Tamil and Hindi responses.
