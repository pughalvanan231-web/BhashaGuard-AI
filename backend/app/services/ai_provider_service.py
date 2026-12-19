from app.services.ai_providers.base import AIProviderResponse, BaseAIProvider
from app.services.ai_providers.gemini_provider import GeminiProvider

_PROVIDER_REGISTRY: dict[str, BaseAIProvider] = {
    "gemini": GeminiProvider(),
    "google gemini": GeminiProvider(),
}


def register_provider(name: str, provider: BaseAIProvider) -> None:
    """Register an additional AI provider implementation."""
    _PROVIDER_REGISTRY[name.strip().lower()] = provider


def generate_ai_response(
    prompt: str,
    language: str,
    model_name: str,
    provider_name: str = "gemini",
) -> AIProviderResponse:
    """
    Reusable entry point to generate a response from a configured AI provider.

    Returns AIProviderResponse with generated_response, provider_name,
    model_name, response_status, and optional error_message.
    """
    provider = _PROVIDER_REGISTRY.get(provider_name.strip().lower())
    if provider is None:
        return AIProviderResponse(
            generated_response=None,
            provider_name=provider_name,
            model_name=model_name,
            response_status="unsupported_provider",
            error_message=f"AI provider '{provider_name}' is not registered.",
        )

    return provider.generate(
        prompt=prompt,
        language=language,
        model_name=model_name,
    )
