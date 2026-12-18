from abc import ABC, abstractmethod
from typing import Any


class BaseEvaluationEngine(ABC):
    """Abstract base class for future multilingual AI evaluation engines."""

    name: str = "base"

    @abstractmethod
    async def evaluate(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Run evaluation logic on a given prompt/response payload."""
        raise NotImplementedError
