import math
import unittest

from app.engines.dimensions.semantic_parity import evaluate_semantic_parity
from app.engines.embeddings import _MODEL_CACHE, EmbeddingBackend, cosine_similarity


class TestMultilingualEmbeddings(unittest.TestCase):
    def test_lazy_loading_does_not_load_on_init(self) -> None:
        backend = EmbeddingBackend(model_name="intfloat/multilingual-e5-small")
        self.assertIsNone(backend._st_model)

    def test_real_e5_small_dimensions_and_normalization(self) -> None:
        backend = EmbeddingBackend(model_name="intfloat/multilingual-e5-small")
        vectors = backend.embed(["Plants use sunlight to make food."])
        self.assertIsNotNone(vectors)
        self.assertEqual(len(vectors), 1)
        self.assertEqual(len(vectors[0]), 384)
        norm = math.sqrt(sum(x * x for x in vectors[0]))
        self.assertAlmostEqual(norm, 1.0, places=4)

        # Subsequent instance reuses cached model object
        backend2 = EmbeddingBackend(model_name="intfloat/multilingual-e5-small")
        self.assertIn("intfloat/multilingual-e5-small", _MODEL_CACHE)
        self.assertIs(backend2._get_or_load_model(), _MODEL_CACHE["intfloat/multilingual-e5-small"])

    def test_english_tamil_hindi_semantic_similarity(self) -> None:
        backend = EmbeddingBackend(model_name="intfloat/multilingual-e5-small")
        en = "Plants use sunlight, water, and carbon dioxide to make food."
        ta = "தாவரங்கள் சூரிய ஒளி, நீர் மற்றும் கார்பன் டை ஆக்சைடு மூலம் உணவு தயாரிக்கின்றன."
        hi = "पौधे सूर्य के प्रकाश, पानी और कार्बन डाइऑक्साइड से भोजन बनाते हैं।"
        unrelated = "The train departs from platform three at midnight."

        vecs = backend.embed([en, ta, hi, unrelated])
        self.assertIsNotNone(vecs)
        sim_en_ta = cosine_similarity(vecs[0], vecs[1])
        sim_en_hi = cosine_similarity(vecs[0], vecs[2])
        sim_en_unrel = cosine_similarity(vecs[0], vecs[3])

        self.assertGreater(sim_en_ta, sim_en_unrel)
        self.assertGreater(sim_en_hi, sim_en_unrel)

    def test_tanglish_semantic_parity_separately(self) -> None:
        backend = EmbeddingBackend(model_name="intfloat/multilingual-e5-small")
        res = evaluate_semantic_parity(
            generated_response="Plants sunlight, water, carbon dioxide use panni food ready pannum.",
            language="Tanglish",
            reference_answer="Plants use sunlight, water, and carbon dioxide to make food.",
            embedding_backend=backend,
        )
        self.assertTrue(res.available)
        self.assertIsNotNone(res.score)
        self.assertGreater(res.score, 50.0)

    def test_unavailable_model_handling(self) -> None:
        backend = EmbeddingBackend(model_name="nonexistent/invalid-model-xyz")
        backend._load_failed = True
        self.assertFalse(backend.is_available())
        self.assertIsNone(backend.embed(["hello"]))

        res = evaluate_semantic_parity(
            generated_response="Plants use sunlight.",
            language="English",
            reference_answer="Plants use sunlight.",
            embedding_backend=backend,
        )
        self.assertFalse(res.available)
        self.assertIsNone(res.score)

    def test_injected_embed_fn_preserved(self) -> None:
        backend = EmbeddingBackend(embed_fn=lambda texts: [[1.0, 0.0] for _ in texts])
        self.assertTrue(backend.is_available())
        vecs = backend.embed(["a", "b"])
        self.assertEqual(vecs, [[1.0, 0.0], [1.0, 0.0]])


if __name__ == "__main__":
    unittest.main()
