from abc import ABC, abstractmethod
from pydantic import BaseModel


class AIProviderResponse(BaseModel):
    """Standardized response returned by all AI provider integrations."""

    generated_response: str | None = None
    provider_name: str
    model_name: str
    response_status: str
    error_message: str | None = None


class BaseAIProvider(ABC):
    """Abstract base class for pluggable local and cloud AI model providers."""

    provider_name: str = "base"

    @abstractmethod
    async def generate(
        self,
        prompt: str,
        language: str,
        model_name: str,
        system_instruction: str | None = None,
    ) -> AIProviderResponse:
        """Asynchronously generate a response for the given prompt and target language."""
        raise NotImplementedError
