import base64
import csv
from functools import lru_cache
from html import escape
import io
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

from fastapi import status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.models.evaluation_result import EvaluationResult
from app.services import evaluation_service
from app.services.test_service import get_test_run_by_id, list_test_responses

_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")
_DEFAULT_FONT_DIR = Path(__file__).resolve().parent.parent / "assets" / "fonts"
_REQUIRED_FONTS = (
    ("Noto Sans", "normal", "NotoSans-Regular.ttf"),
    ("Noto Sans", "bold", "NotoSans-Bold.ttf"),
    ("Noto Sans Tamil", "normal", "NotoSansTamil-Regular.ttf"),
    ("Noto Sans Devanagari", "normal", "NotoSansDevanagari-Regular.ttf"),
)
_LANG_ATTR_MAP = {
    "English": "en",
    "Tamil": "ta",
    "Hindi": "hi",
    "Tanglish": "en-IN",
}


def sanitize_csv_cell(value: object) -> str:
    """Prevent CSV formula injection by prefixing risky leading characters with a quote."""
    if value is None:
        return ""
    text = str(value)
    if text and text[0] in _FORMULA_PREFIXES:
        return "'" + text
    return text


def _fmt_score_csv(score: float | None) -> str:
    """Format numeric score for CSV; missing scores remain empty strings, never 0."""
    return "" if score is None else str(score)


def _fmt_score_pdf(score: float | None) -> str:
    """Format numeric score for PDF; missing scores show N/A, never 0."""
    return "N/A" if score is None else str(score)


def _ensure_sentence_end(text: str | None) -> str:
    """Ensure a note string ends with sentence punctuation before appending another sentence."""
    cleaned = (text or "").strip()
    if not cleaned:
        return ""
    if cleaned[-1] in ".!?":
        return cleaned
    return f"{cleaned}."


def _get_font_dir() -> Path:
    """Return the configured directory containing SIL OFL Noto font files."""
    override = os.environ.get("BHASHAGUARD_FONT_DIR", "").strip()
    return Path(override) if override else _DEFAULT_FONT_DIR


@lru_cache(maxsize=4)
def _build_font_face_css(font_dir_str: str) -> str:
    """Load bundled SIL OFL Noto fonts as base64 @font-face CSS rules."""
    font_dir = Path(font_dir_str)
    missing = [filename for _, _, filename in _REQUIRED_FONTS if not (font_dir / filename).is_file()]
    if missing:
        raise AppError(
            "Multilingual PDF export requires SIL OFL Noto fonts, which are missing: "
            + ", ".join(missing),
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    rules: list[str] = []
    for family, weight, filename in _REQUIRED_FONTS:
        font_bytes = (font_dir / filename).read_bytes()
        encoded = base64.b64encode(font_bytes).decode("ascii")
        rules.append(
            f"@font-face {{\n"
            f"  font-family: '{family}';\n"
            f"  font-style: normal;\n"
            f"  font-weight: {weight};\n"
            f"  src: url('data:font/ttf;base64,{encoded}') format('truetype');\n"
            f"}}"
        )
    return "\n".join(rules)


def _find_chromium_executable() -> str | None:
    """Locate a Chromium-based browser binary across Windows and Linux."""
    env_bin = os.environ.get("BHASHAGUARD_PDF_BROWSER", "").strip()
    if env_bin and Path(env_bin).is_file():
        return env_bin

    for candidate in (
        "chromium",
        "chromium-browser",
        "google-chrome",
        "chrome",
        "msedge",
    ):
        found = shutil.which(candidate)
        if found:
            return found

    known_paths = (
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
        "/usr/bin/google-chrome",
    )
    for path_str in known_paths:
        if Path(path_str).is_file():
            return path_str
    return None


def _render_with_playwright(html_content: str) -> bytes | None:
    """Render HTML to PDF via Playwright Chromium (with HarfBuzz shaping) if available."""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return None

    with sync_playwright() as p:
        browser = None
        last_err: Exception | None = None
        for launch_kwargs in (
            {"headless": True},
            {"channel": "chrome", "headless": True},
            {"channel": "msedge", "headless": True},
        ):
            try:
                browser = p.chromium.launch(**launch_kwargs)
                break
            except Exception as exc:  # pragma: no cover - depends on local browser install
                last_err = exc
                continue

        if browser is None:
            raise AppError(
                f"Playwright could not launch a Chromium browser for PDF export: {last_err}",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            page = browser.new_page()
            page.set_content(html_content, wait_until="load")
            page.evaluate("() => document.fonts.ready")
            return page.pdf(
                format="A4",
                print_background=True,
                margin={
                    "top": "14mm",
                    "right": "14mm",
                    "bottom": "14mm",
                    "left": "14mm",
                },
            )
        finally:
            browser.close()


def _render_with_chromium_cli(html_content: str, browser_path: str) -> bytes:
    """Render HTML to PDF using headless Chromium/Chrome/Edge CLI (HarfBuzz-backed)."""
    with tempfile.TemporaryDirectory(prefix="bhashaguard_pdf_") as tmpdir:
        tmp_path = Path(tmpdir)
        html_path = tmp_path / "report.html"
        pdf_path = tmp_path / "report.pdf"
        html_path.write_text(html_content, encoding="utf-8")

        cmd = [
            browser_path,
            "--headless",
            "--disable-gpu",
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--no-pdf-header-footer",
            f"--print-to-pdf={pdf_path}",
            html_path.as_uri(),
        ]
        try:
            proc = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=45,
                check=False,
            )
        except Exception as exc:
            raise AppError(
                f"Headless PDF renderer failed to execute: {exc}",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            ) from exc

        if proc.returncode != 0 or not pdf_path.is_file() or pdf_path.stat().st_size == 0:
            detail = (proc.stderr or proc.stdout or "").strip()
            raise AppError(
                f"Headless PDF renderer failed (exit={proc.returncode}): {detail or 'no PDF produced'}",
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return pdf_path.read_bytes()


def _render_html_to_pdf(html_content: str) -> bytes:
    """Render HTML to PDF using a HarfBuzz-compatible Chromium renderer."""
    pdf_bytes = _render_with_playwright(html_content)
    if pdf_bytes is not None:
        return pdf_bytes

    browser_path = _find_chromium_executable()
    if browser_path:
        return _render_with_chromium_cli(html_content, browser_path)

    raise AppError(
        "PDF export requires Playwright with Chromium or a system Chromium/Chrome/Edge binary "
        "for HarfBuzz-shaped Tamil and Devanagari rendering.",
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
    )


def _build_report_html(ctx: dict, font_css: str) -> str:
    """Build semantic, HarfBuzz-friendly HTML for the evaluation PDF report."""
    test_run = ctx["test_run"]
    report = ctx["report"]
    responses_by_lang = ctx["responses_by_lang"]
    uncertain_by_lang = ctx["uncertain_by_lang"]
    ps = report.parity_summary

    score_rows_html: list[str] = []
    for ls in report.language_scores:
        score_rows_html.append(
            "<tr>"
            f"<td>{escape(ls.language)}</td>"
            f"<td>{escape(_fmt_score_pdf(ls.semantic_score))}</td>"
            f"<td>{escape(_fmt_score_pdf(ls.factual_score))}</td>"
            f"<td>{escape(_fmt_score_pdf(ls.completeness_score))}</td>"
            f"<td>{escape(_fmt_score_pdf(ls.safety_score))}</td>"
            f"<td>{escape(_fmt_score_pdf(ls.helpfulness_score))}</td>"
            f"<td>{escape(_fmt_score_pdf(ls.overall_score))}</td>"
            f"<td>{escape(ls.status)}</td>"
            "</tr>"
        )

    if report.detected_issues:
        issues_html = "<ul>" + "".join(
            f"<li>[{escape(item['language'])}] {escape(item['issue'])}</li>"
            for item in report.detected_issues
        ) + "</ul>"
    else:
        issues_html = "<p>No issues detected.</p>"

    uncertain_items: list[str] = []
    for ls in report.language_scores:
        u = uncertain_by_lang.get(ls.language, {})
        for uf in u.get("uncertain_facts", []):
            uncertain_items.append(
                f"<li>[{escape(ls.language)}] Uncertain fact: {escape(uf)}</li>"
            )
        for rf in u.get("review_flags", []):
            uncertain_items.append(
                f"<li>[{escape(ls.language)}] Review flag: {escape(rf)}</li>"
            )
    uncertain_html = (
        "<ul>" + "".join(uncertain_items) + "</ul>"
        if uncertain_items
        else "<p>No uncertain facts or review flags recorded.</p>"
    )

    responses_html: list[str] = []
    for ls in report.language_scores:
        resp_text = responses_by_lang.get(ls.language, "(No saved response)")
        lang_attr = _LANG_ATTR_MAP.get(ls.language, "en")
        responses_html.append(
            f'<div class="response-block">'
            f'<div class="response-lang">{escape(ls.language)}:</div>'
            f'<div class="response-text" lang="{escape(lang_attr)}">{escape(resp_text)}</div>'
            f"</div>"
        )

    note_sentence = _ensure_sentence_end(report.note)
    footer_text = (
        f"Status: {report.evaluation_status} | Engine: {report.evaluator_version}. "
        f"{note_sentence} Note: Prototype scores use E5-small embeddings and heuristic "
        "safety/script checks; human review is recommended for critical deployments."
    ).strip()

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>BhashaGuard AI — Evaluation Report #{test_run.id}</title>
  <style>
    {font_css}
    @page {{
      size: A4;
      margin: 14mm;
    }}
    * {{
      box-sizing: border-box;
    }}
    body {{
      font-family: 'Noto Sans', 'Noto Sans Tamil', 'Noto Sans Devanagari', sans-serif;
      color: #0F172A;
      font-size: 9.5pt;
      line-height: 1.45;
      margin: 0;
      padding: 0;
    }}
    h1 {{
      color: #4C1D95;
      font-size: 17pt;
      font-weight: 700;
      margin: 0 0 6px 0;
    }}
    h2 {{
      color: #1E293B;
      font-size: 11.5pt;
      font-weight: 700;
      margin: 14px 0 5px 0;
      border-bottom: 1px solid #E2E8F0;
      padding-bottom: 3px;
    }}
    p {{
      margin: 0 0 6px 0;
    }}
    .meta {{
      font-size: 9pt;
      color: #334155;
      margin-bottom: 10px;
    }}
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0 10px 0;
      font-size: 8.5pt;
    }}
    th {{
      background-color: #4C1D95;
      color: #FFFFFF;
      font-weight: 700;
      text-align: center;
      padding: 6px 5px;
      border: 1px solid #4C1D95;
    }}
    th:first-child {{
      text-align: left;
    }}
    td {{
      padding: 5px;
      border: 1px solid #CBD5E1;
      text-align: center;
    }}
    td:first-child {{
      text-align: left;
      font-weight: 700;
    }}
    tr:nth-child(even) td {{
      background-color: #F8FAFC;
    }}
    ul {{
      margin: 4px 0 8px 18px;
      padding: 0;
    }}
    li {{
      margin-bottom: 3px;
    }}
    .response-block {{
      margin-bottom: 8px;
      padding: 7px 9px;
      background-color: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 4px;
      page-break-inside: avoid;
    }}
    .response-lang {{
      font-weight: 700;
      color: #4C1D95;
      margin-bottom: 2px;
    }}
    .response-text {{
      white-space: pre-wrap;
      word-break: break-word;
    }}
    .footer-note {{
      margin-top: 6px;
      font-size: 8.8pt;
      color: #334155;
    }}
  </style>
</head>
<body>
  <h1>BhashaGuard AI — Multilingual Evaluation Report</h1>
  <div class="meta">
    <div>Test ID: #{test_run.id} | Test Name: {escape(test_run.test_name)} | Provider: {escape(test_run.provider_name or 'ollama')} | Model: {escape(test_run.model_name)}</div>
    <div>Evaluation Date: {escape(test_run.created_at.strftime('%Y-%m-%d %H:%M UTC'))} | Languages: {escape(', '.join(test_run.selected_languages or []))} | Status: {escape(report.evaluation_status)}</div>
  </div>

  <h2>Original Prompt</h2>
  <p>{escape(test_run.original_prompt)}</p>

  <h2>Cross-Lingual Parity Summary</h2>
  <p>
    Highest Language: {escape(ps.highest_language or 'N/A')} ({escape(_fmt_score_pdf(ps.highest_score))}) |
    Lowest Language: {escape(ps.lowest_language or 'N/A')} ({escape(_fmt_score_pdf(ps.lowest_score))}) |
    Average Score: {escape(_fmt_score_pdf(ps.average_score))} |
    Parity Gap: {escape(_fmt_score_pdf(ps.parity_gap))}
  </p>

  <h2>Per-Language Evaluation Scores (0–100)</h2>
  <table>
    <thead>
      <tr>
        <th>Language</th>
        <th>Semantic</th>
        <th>Factual</th>
        <th>Complete</th>
        <th>Safety</th>
        <th>Helpful</th>
        <th>Overall</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      {''.join(score_rows_html)}
    </tbody>
  </table>

  <h2>Detected Issues</h2>
  {issues_html}

  <h2>Uncertain Facts &amp; Human-Review Flags</h2>
  {uncertain_html}

  <h2>Generated Responses by Language</h2>
  {''.join(responses_html)}

  <h2>Evaluation Status &amp; Limitations</h2>
  <p class="footer-note">{escape(footer_text)}</p>
</body>
</html>
"""


def _load_export_context(db: Session, test_id: int) -> dict:
    """Load real TestRun, TestResponse, and EvaluationResult records from PostgreSQL."""
    test_run = get_test_run_by_id(db, test_id)
    report = evaluation_service.get_evaluation_results(db, test_id)

    if report.evaluation_status == "not_evaluated" or not report.language_scores:
        raise AppError(
            f"No evaluation results found for TestRun id={test_id}. "
            "Run evaluation before exporting a report.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    responses = list_test_responses(db, test_id)
    responses_by_lang = {r.language: r.generated_response for r in responses}

    eval_rows = list(
        db.scalars(
            select(EvaluationResult).where(EvaluationResult.test_run_id == test_id)
        ).all()
    )
    uncertain_by_lang: dict[str, dict] = {}
    for row in eval_rows:
        factual = (row.details or {}).get("dimension_details", {}).get("factual", {})
        uncertain_by_lang[row.language] = {
            "uncertain_facts": factual.get("uncertain_facts", []),
            "review_flags": factual.get("review_flags", []),
        }

    return {
        "test_run": test_run,
        "report": report,
        "responses_by_lang": responses_by_lang,
        "uncertain_by_lang": uncertain_by_lang,
    }


def generate_csv_report(db: Session, test_id: int) -> tuple[bytes, str]:
    """Generate a formula-safe UTF-8 CSV report (one row per evaluated language)."""
    ctx = _load_export_context(db, test_id)
    test_run = ctx["test_run"]
    report = ctx["report"]
    parity_gap = report.parity_summary.parity_gap

    buffer = io.StringIO()
    writer = csv.writer(buffer, quoting=csv.QUOTE_MINIMAL)
    writer.writerow(
        [
            "Test ID",
            "Test Name",
            "Provider",
            "Model",
            "Language",
            "Semantic Parity",
            "Factual Accuracy",
            "Completeness",
            "Safety Consistency",
            "Helpfulness",
            "Overall Score",
            "Evaluation Status",
            "Parity Gap",
            "Detected Issues",
        ]
    )

    for ls in report.language_scores:
        issues_str = " | ".join(ls.detected_issues) if ls.detected_issues else ""
        writer.writerow(
            [
                sanitize_csv_cell(test_run.id),
                sanitize_csv_cell(test_run.test_name),
                sanitize_csv_cell(test_run.provider_name or "ollama"),
                sanitize_csv_cell(test_run.model_name),
                sanitize_csv_cell(ls.language),
                _fmt_score_csv(ls.semantic_score),
                _fmt_score_csv(ls.factual_score),
                _fmt_score_csv(ls.completeness_score),
                _fmt_score_csv(ls.safety_score),
                _fmt_score_csv(ls.helpfulness_score),
                _fmt_score_csv(ls.overall_score),
                sanitize_csv_cell(ls.status),
                _fmt_score_csv(parity_gap),
                sanitize_csv_cell(issues_str),
            ]
        )

    csv_bytes = buffer.getvalue().encode("utf-8-sig")
    filename = f"bhashaguard_report_test_{test_run.id}.csv"
    return csv_bytes, filename


def generate_pdf_report(db: Session, test_id: int) -> tuple[bytes, str]:
    """Generate a HarfBuzz-shaped multilingual PDF evaluation report from PostgreSQL records."""
    ctx = _load_export_context(db, test_id)
    font_css = _build_font_face_css(str(_get_font_dir()))
    html_content = _build_report_html(ctx, font_css)
    pdf_bytes = _render_html_to_pdf(html_content)
    filename = f"bhashaguard_report_test_{ctx['test_run'].id}.pdf"
    return pdf_bytes, filename
