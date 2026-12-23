import csv
import io
from pathlib import Path
from xml.sax.saxutils import escape

from fastapi import status
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.models.evaluation_result import EvaluationResult
from app.services import evaluation_service
from app.services.test_service import get_test_run_by_id, list_test_responses

_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")
_UNICODE_FONT_REGISTERED = False
_UNICODE_FONT_NAME = "Helvetica"


def _ensure_pdf_font() -> str:
    """Register a Unicode TTF/TTC font supporting Latin, Tamil, and Devanagari if available."""
    global _UNICODE_FONT_REGISTERED, _UNICODE_FONT_NAME
    if _UNICODE_FONT_REGISTERED:
        return _UNICODE_FONT_NAME

    _UNICODE_FONT_REGISTERED = True
    nirmala = Path(r"C:\Windows\Fonts\Nirmala.ttc")
    if nirmala.exists():
        try:
            pdfmetrics.registerFont(
                TTFont("BhashaUnicode", str(nirmala), subfontIndex=0)
            )
            _UNICODE_FONT_NAME = "BhashaUnicode"
        except Exception:
            _UNICODE_FONT_NAME = "Helvetica"
    return _UNICODE_FONT_NAME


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
    """Generate a professional PDF evaluation report from PostgreSQL records."""
    ctx = _load_export_context(db, test_id)
    test_run = ctx["test_run"]
    report = ctx["report"]
    responses_by_lang = ctx["responses_by_lang"]
    uncertain_by_lang = ctx["uncertain_by_lang"]

    font_name = _ensure_pdf_font()
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "BGTitle",
        parent=styles["Heading1"],
        fontName=font_name,
        fontSize=18,
        textColor=colors.HexColor("#4C1D95"),
        spaceAfter=6,
    )
    h2_style = ParagraphStyle(
        "BGH2",
        parent=styles["Heading2"],
        fontName=font_name,
        fontSize=12,
        textColor=colors.HexColor("#1E293B"),
        spaceBefore=10,
        spaceAfter=4,
    )
    body_style = ParagraphStyle(
        "BGBody",
        parent=styles["Normal"],
        fontName=font_name,
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor("#0F172A"),
    )

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36,
    )
    story: list = []

    # Branding & Header
    story.append(Paragraph("BhashaGuard AI — Multilingual Evaluation Report", title_style))
    story.append(
        Paragraph(
            escape(
                f"Test ID: #{test_run.id} | Test Name: {test_run.test_name} | "
                f"Provider: {test_run.provider_name or 'ollama'} | Model: {test_run.model_name}"
            ),
            body_style,
        )
    )
    story.append(
        Paragraph(
            escape(
                f"Evaluation Date: {test_run.created_at.strftime('%Y-%m-%d %H:%M UTC')} | "
                f"Languages: {', '.join(test_run.selected_languages or [])} | "
                f"Status: {report.evaluation_status}"
            ),
            body_style,
        )
    )
    story.append(Spacer(1, 10))

    # Original Prompt
    story.append(Paragraph("Original Prompt", h2_style))
    story.append(Paragraph(escape(test_run.original_prompt), body_style))
    story.append(Spacer(1, 8))

    # Parity Summary
    ps = report.parity_summary
    story.append(Paragraph("Cross-Lingual Parity Summary", h2_style))
    story.append(
        Paragraph(
            escape(
                f"Highest Language: {ps.highest_language or 'N/A'} ({_fmt_score_pdf(ps.highest_score)}) | "
                f"Lowest Language: {ps.lowest_language or 'N/A'} ({_fmt_score_pdf(ps.lowest_score)}) | "
                f"Average Score: {_fmt_score_pdf(ps.average_score)} | "
                f"Parity Gap: {_fmt_score_pdf(ps.parity_gap)}"
            ),
            body_style,
        )
    )
    story.append(Spacer(1, 8))

    # Dimension Scores Table
    story.append(Paragraph("Per-Language Evaluation Scores (0–100)", h2_style))
    table_data = [
        [
            "Language",
            "Semantic",
            "Factual",
            "Complete",
            "Safety",
            "Helpful",
            "Overall",
            "Status",
        ]
    ]
    for ls in report.language_scores:
        table_data.append(
            [
                ls.language,
                _fmt_score_pdf(ls.semantic_score),
                _fmt_score_pdf(ls.factual_score),
                _fmt_score_pdf(ls.completeness_score),
                _fmt_score_pdf(ls.safety_score),
                _fmt_score_pdf(ls.helpfulness_score),
                _fmt_score_pdf(ls.overall_score),
                ls.status,
            ]
        )

    table = Table(table_data, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, -1), font_name),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4C1D95")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
                ("ALIGN", (1, 0), (-1, -1), "CENTER"),
            ]
        )
    )
    story.append(table)
    story.append(Spacer(1, 8))

    # Detected Issues
    story.append(Paragraph("Detected Issues", h2_style))
    if report.detected_issues:
        for item in report.detected_issues:
            story.append(
                Paragraph(
                    escape(f"• [{item['language']}] {item['issue']}"),
                    body_style,
                )
            )
    else:
        story.append(Paragraph("No issues detected.", body_style))

    # Uncertain Facts & Human-Review Flags
    story.append(Paragraph("Uncertain Facts & Human-Review Flags", h2_style))
    has_uncertain = False
    for ls in report.language_scores:
        u = uncertain_by_lang.get(ls.language, {})
        for uf in u.get("uncertain_facts", []):
            has_uncertain = True
            story.append(
                Paragraph(escape(f"• [{ls.language}] Uncertain fact: {uf}"), body_style)
            )
        for rf in u.get("review_flags", []):
            has_uncertain = True
            story.append(
                Paragraph(escape(f"• [{ls.language}] Review flag: {rf}"), body_style)
            )
    if not has_uncertain:
        story.append(Paragraph("No uncertain facts or review flags recorded.", body_style))

    # Generated Responses
    story.append(Paragraph("Generated Responses by Language", h2_style))
    for ls in report.language_scores:
        resp_text = responses_by_lang.get(ls.language, "(No saved response)")
        story.append(
            Paragraph(escape(f"{ls.language}: {resp_text}"), body_style)
        )
        story.append(Spacer(1, 4))

    # Limitations
    story.append(Paragraph("Evaluation Status & Limitations", h2_style))
    story.append(
        Paragraph(
            escape(
                f"Status: {report.evaluation_status} | Engine: {report.evaluator_version}. "
                f"{report.note} Note: Prototype scores use E5-small embeddings and heuristic "
                "safety/script checks; human review is recommended for critical deployments."
            ),
            body_style,
        )
    )

    doc.build(story)
    pdf_bytes = buffer.getvalue()
    filename = f"bhashaguard_report_test_{test_run.id}.pdf"
    return pdf_bytes, filename
