from collections.abc import Callable
import importlib.util
import math
from typing import Any
from app.core.config import get_settings

# Module-level cache so the embedding model is loaded lazily once and reused.
_MODEL_CACHE: dict[str, Any] = {}


def cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    """Compute cosine similarity between two equal-length vectors in [-1, 1]."""
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)


class EmbeddingBackend:
    """
    Lazy CPU multilingual embedding wrapper (default: intfloat/multilingual-e5-small).

    - Supports an injected embed_fn for deterministic unit testing.
    - Loads SentenceTransformer lazily on first embed() call and caches it.
    - Prepends 'query: ' to texts for E5-family models and normalizes vectors.
    - Reports unavailable rather than fabricating scores on failure.
    """

    def __init__(
        self,
        embed_fn: Callable[[list[str]], list[list[float]]] | None = None,
        model_name: str | None = None,
    ) -> None:
        self._embed_fn = embed_fn
        self.model_name = (
            model_name or get_settings().embedding_model_name
        ).strip()
        self._st_model = None
        self._checked_st = False
        self._load_failed = False

    def _get_or_load_model(self) -> Any | None:
        if self._load_failed:
            return None
        if self._st_model is not None:
            return self._st_model
        if self.model_name in _MODEL_CACHE:
            self._st_model = _MODEL_CACHE[self.model_name]
            self._checked_st = True
            return self._st_model
        if self._checked_st and self._st_model is None:
            return None

        self._checked_st = True
        try:
            from sentence_transformers import SentenceTransformer  # type: ignore

            model = SentenceTransformer(self.model_name, device="cpu")
            _MODEL_CACHE[self.model_name] = model
            self._st_model = model
            return model
        except Exception:
            self._load_failed = True
            self._st_model = None
            return None

    def is_available(self) -> bool:
        """Check availability without forcing a model download on startup."""
        if self._embed_fn is not None:
            return True
        if self._load_failed:
            return False
        if self._checked_st and self._st_model is None:
            return False
        if self.model_name in _MODEL_CACHE:
            return True
        return importlib.util.find_spec("sentence_transformers") is not None

    def embed(self, texts: list[str]) -> list[list[float]] | None:
        if not texts:
            return []
        if self._embed_fn is not None:
            try:
                return self._embed_fn(texts)
            except Exception:
                return None

        model = self._get_or_load_model()
        if model is None:
            return None

        try:
            prefixed = [
                t if t.startswith("query: ") else f"query: {t}" for t in texts
            ]
            vectors = model.encode(prefixed, normalize_embeddings=True)
            return [v.tolist() for v in vectors]
        except Exception:
            return None
