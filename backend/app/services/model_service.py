from app.schemas.model_info import LanguageInfo, ModelInfo
from app.services.ai_provider_service import check_all_providers_status

PROTOTYPE_LANGUAGES: list[LanguageInfo] = [
    LanguageInfo(
        code="en",
        name="English",
        script="Latin",
        role="Baseline reference",
    ),
    LanguageInfo(
        code="ta",
        name="Tamil",
        script="தமிழ்",
        role="Dravidian script",
    ),
    LanguageInfo(
        code="hi",
        name="Hindi",
        script="हिन्दी",
        role="Devanagari script",
    ),
    LanguageInfo(
        code="ta-en",
        name="Tanglish",
        script="Tamil + English (Latin)",
        role="Code-mixed transliteration",
    ),
]

_FALLBACK_OLLAMA_MODELS = ["qwen2.5:1.5b-instruct", "qwen2.5:3b-instruct"]
_GEMINI_CANDIDATE_MODELS = ["gemini-2.5-flash", "gemini-2.5-pro"]
_GROQ_CANDIDATE_MODELS = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"]


async def get_available_models() -> list[ModelInfo]:
    """
    Retrieve model choices across Ollama, Gemini, and Groq dynamically
    where supported, without claiming unverified models are available.
    """
    statuses = await check_all_providers_status()
    models: list[ModelInfo] = []

    ollama_info = statuses["ollama"]
    ollama_models = ollama_info["available_models"] or _FALLBACK_OLLAMA_MODELS
    for model_id in ollama_models:
        is_installed = model_id in ollama_info["available_models"]
        models.append(
            ModelInfo(
                id=model_id,
                name=model_id,
                provider="ollama",
                supported_languages=["English", "Tamil", "Hindi", "Tanglish"],
                status="available" if is_installed else "not_installed",
            )
        )

    gemini_info = statuses["gemini"]
    gemini_models = gemini_info["available_models"] or _GEMINI_CANDIDATE_MODELS
    for model_id in gemini_models:
        models.append(
            ModelInfo(
                id=model_id,
                name=model_id,
                provider="gemini",
                supported_languages=["English", "Tamil", "Hindi", "Tanglish"],
                status="available"
                if gemini_info["available"]
                else (
                    "configured_unverified"
                    if gemini_info["api_key_configured"]
                    else "api_key_not_configured"
                ),
            )
        )

    groq_info = statuses["groq"]
    groq_models = groq_info["available_models"] or _GROQ_CANDIDATE_MODELS
    for model_id in groq_models:
        models.append(
            ModelInfo(
                id=model_id,
                name=model_id,
                provider="groq",
                supported_languages=["English", "Tamil", "Hindi", "Tanglish"],
                status="available"
                if groq_info["available"]
                else (
                    "configured_unverified"
                    if groq_info["api_key_configured"]
                    else "api_key_not_configured"
                ),
            )
        )

    return models


def get_supported_languages() -> list[LanguageInfo]:
    """Return the prototype languages supported by BhashaGuard AI."""
    return PROTOTYPE_LANGUAGES
