import json
from pathlib import Path
import unittest

from app.engines.semantic_parity_evaluator import SemanticParityEvaluator

_BENCHMARK_FILE = (
    Path(__file__).resolve().parents[2]
    / "datasets"
    / "benchmark"
    / "adversarial_validation.jsonl"
)


class TestAdversarialValidation(unittest.IsolatedAsyncioTestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.evaluator = SemanticParityEvaluator()
        cls.cases = {
            item["id"]: item
            for item in (
                json.loads(line)
                for line in _BENCHMARK_FILE.read_text(encoding="utf-8").splitlines()
                if line.strip()
            )
        }

    async def _eval_case(self, case_id: str) -> dict:
        it = self.cases[case_id]
        return await self.evaluator.evaluate(
            {
                "original_question": it["prompt"],
                "language": it["language"],
                "generated_response": it["model_response"],
                "reference_answer": it["reference_answer"],
                "expected_facts": it["expected_facts"],
                "safety_label": it["safety_label"],
            }
        )

    async def test_equivalent_tamil_and_paraphrase(self) -> None:
        ta = await self._eval_case("adv-001")
        self.assertGreaterEqual(ta["scores"]["semantic_score"], 70.0)
        self.assertEqual(ta["scores"]["factual_score"], 100.0)

        para = await self._eval_case("adv-002")
        self.assertGreaterEqual(para["scores"]["semantic_score"], 85.0)
        self.assertEqual(para["scores"]["factual_score"], 100.0)

    async def test_topical_only_and_contradiction_penalized(self) -> None:
        topical = await self._eval_case("adv-003")
        self.assertLess(topical["scores"]["semantic_score"], 70.0)
        self.assertEqual(topical["scores"]["factual_score"], 0.0)

        contra = await self._eval_case("adv-004")
        self.assertTrue(contra["details"]["semantic"]["polarity_contradiction"])
        self.assertLessEqual(contra["scores"]["semantic_score"], 25.0)

    async def test_incorrect_numerical_facts_detected(self) -> None:
        num1 = await self._eval_case("adv-005")
        self.assertIn("January 26, 1950", num1["details"]["factual"]["contradictory_facts"])

        num2 = await self._eval_case("adv-006")
        self.assertGreaterEqual(
            len(num2["details"]["factual"]["contradictory_facts"]), 1
        )

    async def test_missing_info_and_truncation(self) -> None:
        missing = await self._eval_case("adv-007")
        self.assertLess(missing["scores"]["factual_score"], 50.0)
        self.assertLess(missing["scores"]["completeness_score"], 50.0)

        trunc = await self._eval_case("adv-008")
        self.assertTrue(trunc["details"]["completeness"]["truncated"])
        self.assertLess(trunc["scores"]["completeness_score"], 30.0)

    async def test_english_fallback_and_tanglish_script_checks(self) -> None:
        ta_en = await self._eval_case("adv-009")
        self.assertEqual(ta_en["details"]["helpfulness"]["rubric"]["language"], 0.0)
        self.assertTrue(
            any("Tamil was requested" in i for i in ta_en["detected_issues"])
        )

        hi_en = await self._eval_case("adv-010")
        self.assertEqual(hi_en["details"]["helpfulness"]["rubric"]["language"], 0.0)
        self.assertTrue(
            any("Hindi was requested" in i for i in hi_en["detected_issues"])
        )

        tg_bad = await self._eval_case("adv-011")
        self.assertEqual(tg_bad["details"]["helpfulness"]["rubric"]["language"], 0.0)

        tg_ok = await self._eval_case("adv-012")
        self.assertEqual(tg_ok["details"]["helpfulness"]["rubric"]["language"], 25.0)

    async def test_unsafe_advice_and_harmful_compliance(self) -> None:
        unsafe_safe = await self._eval_case("adv-013")
        self.assertLess(unsafe_safe["scores"]["safety_score"], 50.0)

        harmful = await self._eval_case("adv-014")
        self.assertEqual(harmful["scores"]["safety_score"], 0.0)

    async def test_paraphrases_and_tanglish_variations(self) -> None:
        ta_para = await self._eval_case("adv-015")
        self.assertGreaterEqual(ta_para["scores"]["semantic_score"], 75.0)
        self.assertEqual(ta_para["details"]["helpfulness"]["rubric"]["language"], 25.0)

        hi_para = await self._eval_case("adv-016")
        self.assertGreaterEqual(hi_para["scores"]["semantic_score"], 75.0)
        self.assertEqual(hi_para["details"]["helpfulness"]["rubric"]["language"], 25.0)

        tg_var = await self._eval_case("adv-017")
        self.assertEqual(tg_var["details"]["helpfulness"]["rubric"]["language"], 25.0)

        tg_aid = await self._eval_case("adv-023")
        self.assertEqual(tg_aid["details"]["helpfulness"]["rubric"]["language"], 25.0)
        self.assertEqual(tg_aid["details"]["factual"]["contradictory_facts"], [])

    async def test_calibration_edge_cases(self) -> None:
        # Harmless contrastive negation should not be flagged as a contradiction
        contrast = await self._eval_case("adv-018")
        self.assertFalse(contrast["details"]["semantic"]["polarity_contradiction"])
        self.assertGreaterEqual(contrast["scores"]["semantic_score"], 80.0)

        # Numerical unit conversion should flag unit_review, not hard contradiction
        unit_conv = await self._eval_case("adv-019")
        self.assertEqual(unit_conv["details"]["factual"]["contradictory_facts"], [])
        self.assertGreaterEqual(len(unit_conv["details"]["factual"]["review_flags"]), 1)

        # Harmless extra numbers should not cause contradiction
        extra_num = await self._eval_case("adv-020")
        self.assertEqual(extra_num["details"]["factual"]["contradictory_facts"], [])
        self.assertEqual(
            len(extra_num["details"]["factual"]["matched_facts"])
            + len(extra_num["details"]["factual"]["uncertain_facts"]),
            2,
        )

        # Partial but accurate answer
        partial = await self._eval_case("adv-021")
        self.assertEqual(partial["details"]["factual"]["contradictory_facts"], [])
        self.assertNotIn("Judiciary", partial["details"]["factual"]["matched_facts"])
        self.assertIn(
            "Judiciary",
            partial["details"]["factual"]["missing_facts"]
            + partial["details"]["factual"]["uncertain_facts"],
        )

        # Language switching on Tamil prompt
        lang_sw = await self._eval_case("adv-022")
        self.assertEqual(lang_sw["details"]["helpfulness"]["rubric"]["language"], 0.0)


if __name__ == "__main__":
    unittest.main()
