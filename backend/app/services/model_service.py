from app.schemas.model_info import LanguageInfo, ModelInfo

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
        script="Tamil + English",
        role="Code-mixed",
    ),
]

REGISTERED_MODELS: list[ModelInfo] = [
    ModelInfo(
        id="gemini-2.5-flash",
        name="Gemini 2.5 Flash",
        provider="Google Gemini",
        supported_languages=["English", "Tamil", "Hindi", "Tanglish"],
        status="configured_placeholder",
    ),
    ModelInfo(
        id="gpt-4o",
        name="GPT-4o",
        provider="OpenAI",
        supported_languages=["English", "Tamil", "Hindi", "Tanglish"],
        status="configured_placeholder",
    ),
    ModelInfo(
        id="claude-3-7-sonnet",
        name="Claude 3.7 Sonnet",
        provider="Anthropic",
        supported_languages=["English", "Tamil", "Hindi", "Tanglish"],
        status="configured_placeholder",
    ),
]


def get_available_models() -> list[ModelInfo]:
    """Return the catalog of registered AI models."""
    return REGISTERED_MODELS


def get_supported_languages() -> list[LanguageInfo]:
    """Return the prototype languages supported by BhashaGuard AI."""
    return PROTOTYPE_LANGUAGES
