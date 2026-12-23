from app.services.ai_providers.base import AIProviderResponse, BaseAIProvider
from app.services.ai_providers.gemini_provider import GeminiProvider
from app.services.ai_providers.groq_provider import GroqProvider
from app.services.ai_providers.ollama_provider import OllamaProvider

_ollama_provider = OllamaProvider()
_gemini_provider = GeminiProvider()
_groq_provider = GroqProvider()

_PROVIDER_REGISTRY: dict[str, BaseAIProvider] = {
    "ollama": _ollama_provider,
    "local ollama": _ollama_provider,
    "gemini": _gemini_provider,
    "google gemini": _gemini_provider,
    "groq": _groq_provider,
}


def register_provider(name: str, provider: BaseAIProvider) -> None:
    """Register an additional AI provider implementation."""
    _PROVIDER_REGISTRY[name.strip().lower()] = provider


def get_registered_providers() -> list[str]:
    """Return canonical registered provider names."""
    return ["ollama", "gemini", "groq"]


async def check_local_ai_status(model_name: str | None = None) -> dict:
    """Check local Ollama service and model availability."""
    return await _ollama_provider.check_availability(model_name=model_name)


async def check_all_providers_status(model_name: str | None = None) -> dict[str, dict]:
    """Check availability for Ollama, Gemini, and Groq without exposing secrets."""
    ollama_status = await _ollama_provider.check_availability(model_name=model_name)
    gemini_status = await _gemini_provider.check_availability()
    groq_status = await _groq_provider.check_availability()
    return {
        "ollama": ollama_status,
        "gemini": gemini_status,
        "groq": groq_status,
    }


async def generate_ai_response(
    prompt: str,
    language: str,
    model_name: str,
    provider_name: str = "ollama",
    system_instruction: str | None = None,
) -> AIProviderResponse:
    """
    Generate a response from the requested AI provider (ollama, gemini, or groq).
    Never silently falls back to Ollama when a cloud provider is requested.
    """
    provider = _PROVIDER_REGISTRY.get(provider_name.strip().lower())
    if provider is None:
        return AIProviderResponse(
            generated_response=None,
            provider_name=provider_name,
            model_name=model_name,
            response_status="unsupported_provider",
            error_message=(
                f"AI provider '{provider_name}' is not supported. "
                "Supported providers: ollama, gemini, groq."
            ),
        )

    return await provider.generate(
        prompt=prompt,
        language=language,
        model_name=model_name,
        system_instruction=system_instruction,
    )
