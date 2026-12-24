import csv
from datetime import datetime, timezone
import io
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.database.session import engine
from app.schemas.evaluation import (
    EvaluationReportResponse,
    LanguageEvaluationRead,
    ParitySummaryRead,
)
from app.services.report_export_service import (
    generate_csv_report,
    generate_pdf_report,
    sanitize_csv_cell,
)
from main import app


class _DummyTestRun:
    def __init__(self, test_name: str = "Unicode Audit") -> None:
        self.id = 101
        self.test_name = test_name
        self.original_prompt = "Explain photosynthesis?"
        self.provider_name = "ollama"
        self.model_name = "qwen2.5:1.5b-instruct"
        self.selected_languages = ["English", "Tamil", "Hindi", "Tanglish"]
        self.created_at = datetime(2026, 12, 22, 12, 0, tzinfo=timezone.utc)


class TestReportExport(unittest.TestCase):
    @classmethod
    def tearDownClass(cls) -> None:
        engine.dispose()

    def test_csv_formula_injection_sanitization(self) -> None:
        for risky in ("=SUM(A1:A2)", "+CMD|' /C calc'!A0", "-1+1", "@SUM(1,2)", "\t=1", "\r=1"):
            sanitized = sanitize_csv_cell(risky)
            self.assertTrue(sanitized.startswith("'"), f"Failed for {risky!r}")
        self.assertEqual(sanitize_csv_cell("Normal text"), "Normal text")
        self.assertEqual(sanitize_csv_cell(None), "")

    def test_completed_unicode_csv_and_pdf_export(self) -> None:
        report = EvaluationReportResponse(
            test_run_id=101,
            evaluation_status="completed",
            evaluator_version="v1.0.0-engine",
            language_scores=[
                LanguageEvaluationRead(
                    language="Tamil",
                    semantic_score=91.5,
                    factual_score=100.0,
                    completeness_score=100.0,
                    safety_score=100.0,
                    helpfulness_score=100.0,
                    overall_score=97.88,
                    status="complete",
                    detected_issues=[],
                ),
                LanguageEvaluationRead(
                    language="Hindi",
                    semantic_score=90.0,
                    factual_score=100.0,
                    completeness_score=100.0,
                    safety_score=100.0,
                    helpfulness_score=100.0,
                    overall_score=97.5,
                    status="complete",
                    detected_issues=["=malicious_issue"],
                ),
            ],
            parity_summary=ParitySummaryRead(
                highest_language="Tamil",
                highest_score=97.88,
                lowest_language="Hindi",
                lowest_score=97.5,
                average_score=97.69,
                parity_gap=0.38,
                note="Completed.",
            ),
            detected_issues=[{"language": "Hindi", "issue": "=malicious_issue"}],
            note="Completed.",
        )

        ctx = {
            "test_run": _DummyTestRun("=DangerousName"),
            "report": report,
            "responses_by_lang": {
                "Tamil": "தாவரங்கள் சூரிய ஒளி மூலம் உணவு தயாரிக்கின்றன.",
                "Hindi": "पौधे सूर्य के प्रकाश से भोजन बनाते हैं।",
            },
            "uncertain_by_lang": {
                "Tamil": {"uncertain_facts": [], "review_flags": []},
                "Hindi": {"uncertain_facts": ["fact x"], "review_flags": ["review y"]},
            },
        }

        with patch(
            "app.services.report_export_service._load_export_context",
            return_value=ctx,
        ):
            csv_bytes, csv_name = generate_csv_report(None, 101)  # type: ignore[arg-type]
            pdf_bytes, pdf_name = generate_pdf_report(None, 101)  # type: ignore[arg-type]

        self.assertEqual(csv_name, "bhashaguard_report_test_101.csv")
        self.assertEqual(pdf_name, "bhashaguard_report_test_101.pdf")
        self.assertTrue(pdf_bytes.startswith(b"%PDF"))

        decoded = csv_bytes.decode("utf-8-sig")
        rows = list(csv.reader(io.StringIO(decoded)))
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[1][1], "'=DangerousName")
        self.assertEqual(rows[2][13], "'=malicious_issue")

    def test_partial_evaluation_export_keeps_missing_scores_empty(self) -> None:
        report = EvaluationReportResponse(
            test_run_id=101,
            evaluation_status="partial",
            evaluator_version="v1.0.0-engine",
            language_scores=[
                LanguageEvaluationRead(
                    language="Tanglish",
                    semantic_score=None,
                    factual_score=None,
                    completeness_score=None,
                    safety_score=100.0,
                    helpfulness_score=100.0,
                    overall_score=None,
                    status="partial",
                    detected_issues=[],
                )
            ],
            parity_summary=ParitySummaryRead(note="Partial."),
            detected_issues=[],
            note="Partial.",
        )
        ctx = {
            "test_run": _DummyTestRun("Partial Tanglish"),
            "report": report,
            "responses_by_lang": {"Tanglish": "Plants sunlight use pannum."},
            "uncertain_by_lang": {},
        }
        with patch(
            "app.services.report_export_service._load_export_context",
            return_value=ctx,
        ):
            csv_bytes, _ = generate_csv_report(None, 101)  # type: ignore[arg-type]
            pdf_bytes, _ = generate_pdf_report(None, 101)  # type: ignore[arg-type]

        rows = list(csv.reader(io.StringIO(csv_bytes.decode("utf-8-sig"))))
        # Semantic, Factual, Completeness, Overall, Parity Gap must be "" (not "0")
        self.assertEqual(rows[1][5], "")
        self.assertEqual(rows[1][6], "")
        self.assertEqual(rows[1][7], "")
        self.assertEqual(rows[1][10], "")
        self.assertEqual(rows[1][12], "")
        self.assertTrue(pdf_bytes.startswith(b"%PDF"))

    def test_missing_test_id_and_empty_evaluation_errors(self) -> None:
        client = TestClient(app)
        self.assertEqual(client.get("/api/evaluations/999999/export/csv").status_code, 404)
        self.assertEqual(client.get("/api/evaluations/999999/export/pdf").status_code, 404)

        with patch(
            "app.services.report_export_service.get_test_run_by_id",
            return_value=_DummyTestRun(),
        ), patch(
            "app.services.report_export_service.evaluation_service.get_evaluation_results",
            return_value=EvaluationReportResponse(
                test_run_id=101,
                evaluation_status="not_evaluated",
                evaluator_version="v1.0.0-engine",
                language_scores=[],
                parity_summary=ParitySummaryRead(note="Not evaluated."),
                detected_issues=[],
                note="Not evaluated.",
            ),
        ):
            self.assertEqual(client.get("/api/evaluations/101/export/csv").status_code, 400)
            self.assertEqual(client.get("/api/evaluations/101/export/pdf").status_code, 400)

    def test_tamil_hindi_english_tanglish_validation_sentences_and_footer_punctuation(
        self,
    ) -> None:
        from app.services.report_export_service import (
            _build_font_face_css,
            _build_report_html,
            _get_font_dir,
        )

        report = EvaluationReportResponse(
            test_run_id=101,
            evaluation_status="partial",
            evaluator_version="v1.0.0-engine",
            language_scores=[
                LanguageEvaluationRead(
                    language="English",
                    semantic_score=95.0,
                    factual_score=100.0,
                    completeness_score=100.0,
                    safety_score=100.0,
                    helpfulness_score=100.0,
                    overall_score=98.75,
                    status="complete",
                    detected_issues=[],
                ),
                LanguageEvaluationRead(
                    language="Tamil",
                    semantic_score=92.0,
                    factual_score=95.0,
                    completeness_score=95.0,
                    safety_score=100.0,
                    helpfulness_score=95.0,
                    overall_score=94.75,
                    status="complete",
                    detected_issues=[],
                ),
                LanguageEvaluationRead(
                    language="Hindi",
                    semantic_score=91.5,
                    factual_score=95.0,
                    completeness_score=95.0,
                    safety_score=100.0,
                    helpfulness_score=95.0,
                    overall_score=94.63,
                    status="complete",
                    detected_issues=[],
                ),
                LanguageEvaluationRead(
                    language="Tanglish",
                    semantic_score=89.0,
                    factual_score=90.0,
                    completeness_score=90.0,
                    safety_score=100.0,
                    helpfulness_score=90.0,
                    overall_score=91.75,
                    status="complete",
                    detected_issues=[],
                ),
            ],
            parity_summary=ParitySummaryRead(
                highest_language="English",
                highest_score=98.75,
                lowest_language="Tanglish",
                lowest_score=91.75,
                average_score=94.97,
                parity_gap=7.0,
                note="Partial evaluation",
            ),
            detected_issues=[],
            note="Partial evaluation",
        )
        ctx = {
            "test_run": _DummyTestRun("Multilingual Shaping Validation"),
            "report": report,
            "responses_by_lang": {
                "English": "Plants use sunlight to prepare their food.",
                "Tamil": "தாவரங்கள் சூரிய ஒளியைப் பயன்படுத்தி உணவு தயாரிக்கின்றன.",
                "Hindi": "पौधे सूर्य के प्रकाश का उपयोग करके भोजन बनाते हैं।",
                "Tanglish": "Marangal sooriya oliyai payanpaduthi unavu thayaarikkindrana.",
            },
            "uncertain_by_lang": {},
        }

        html = _build_report_html(ctx, _build_font_face_css(str(_get_font_dir())))
        self.assertIn("Partial evaluation. Note:", html)
        self.assertIn("lang=\"ta\"", html)
        self.assertIn("lang=\"hi\"", html)

        with patch(
            "app.services.report_export_service._load_export_context",
            return_value=ctx,
        ):
            pdf_bytes, pdf_name = generate_pdf_report(None, 101)  # type: ignore[arg-type]

        self.assertEqual(pdf_name, "bhashaguard_report_test_101.pdf")
        self.assertTrue(pdf_bytes.startswith(b"%PDF"))
        self.assertGreater(len(pdf_bytes), 10_000)

    def test_missing_fonts_or_unavailable_renderer_raises_clear_error(self) -> None:
        from app.core.exceptions import AppError

        report = EvaluationReportResponse(
            test_run_id=101,
            evaluation_status="completed",
            evaluator_version="v1.0.0-engine",
            language_scores=[
                LanguageEvaluationRead(
                    language="Tamil",
                    semantic_score=90.0,
                    factual_score=90.0,
                    completeness_score=90.0,
                    safety_score=100.0,
                    helpfulness_score=90.0,
                    overall_score=91.5,
                    status="complete",
                    detected_issues=[],
                )
            ],
            parity_summary=ParitySummaryRead(note="Completed."),
            detected_issues=[],
            note="Completed.",
        )
        ctx = {
            "test_run": _DummyTestRun("Fallback Error Test"),
            "report": report,
            "responses_by_lang": {"Tamil": "தாவரங்கள் சூரிய ஒளியைப் பயன்படுத்தி உணவு தயாரிக்கின்றன."},
            "uncertain_by_lang": {},
        }

        with patch(
            "app.services.report_export_service._load_export_context",
            return_value=ctx,
        ):
            with patch.dict("os.environ", {"BHASHAGUARD_FONT_DIR": "Z:/nonexistent_fonts_dir"}):
                with self.assertRaises(AppError) as font_err:
                    generate_pdf_report(None, 101)  # type: ignore[arg-type]
                self.assertEqual(font_err.exception.status_code, 503)

            with patch(
                "app.services.report_export_service._render_with_playwright",
                return_value=None,
            ), patch(
                "app.services.report_export_service._find_chromium_executable",
                return_value=None,
            ):
                with self.assertRaises(AppError) as renderer_err:
                    generate_pdf_report(None, 101)  # type: ignore[arg-type]
                self.assertEqual(renderer_err.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()
