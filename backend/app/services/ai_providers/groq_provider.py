from groq import (
    APIError,
    APITimeoutError,
    AsyncGroq,
    AuthenticationError,
    RateLimitError,
)
from app.core.config import get_settings
from app.services.ai_providers.base import AIProviderResponse, BaseAIProvider

DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile"


class GroqProvider(BaseAIProvider):
    """Groq cloud provider using the official AsyncGroq SDK."""

    provider_name = "groq"

    def _build_prompt(self, prompt: str, language: str) -> str:
        normalized = language.strip().lower()
        if normalized == "tanglish":
            return (
                "Answer the following question in Tanglish: conversational Tamil "
                "transliterated using only the Latin/English alphabet mixed naturally "
                "with English words. Do not use Tamil script characters.\n\n"
                f"Question: {prompt}"
            )
        return (
            f"Answer the following question naturally, accurately, and completely "
            f"in {language}.\n\nQuestion: {prompt}"
        )

    def _create_client(self, api_key: str, timeout_seconds: float) -> AsyncGroq:
        return AsyncGroq(api_key=api_key, timeout=timeout_seconds)

    async def check_availability(self, model_name: str | None = None) -> dict:
        """Check whether GROQ_API_KEY is configured and Groq API is reachable."""
        settings = get_settings()
        api_key = settings.groq_api_key.strip()
        target_model = (model_name or DEFAULT_GROQ_MODEL).strip()

        if not api_key:
            return {
                "provider": "groq",
                "api_key_configured": False,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": "GROQ_API_KEY is not configured in backend/.env.",
            }

        try:
            client = self._create_client(api_key, timeout_seconds=5.0)
            model_list = await client.models.list()
            models = [
                m.id for m in getattr(model_list, "data", []) if getattr(m, "id", None)
            ]
            return {
                "provider": "groq",
                "api_key_configured": True,
                "available": True,
                "configured_model": target_model,
                "available_models": models,
                "detail": "Groq API key configured and connectivity verified.",
            }
        except AuthenticationError:
            return {
                "provider": "groq",
                "api_key_configured": True,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": "Groq API authentication failed. Verify GROQ_API_KEY in backend/.env.",
            }
        except RateLimitError:
            return {
                "provider": "groq",
                "api_key_configured": True,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": "Groq API rate limit exceeded.",
            }
        except APITimeoutError:
            return {
                "provider": "groq",
                "api_key_configured": True,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": "Timed out connecting to Groq API.",
            }
        except Exception:
            return {
                "provider": "groq",
                "api_key_configured": True,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": "Unable to reach Groq API.",
            }

    async def generate(
        self,
        prompt: str,
        language: str,
        model_name: str,
        system_instruction: str | None = None,
    ) -> AIProviderResponse:
        settings = get_settings()
        api_key = settings.groq_api_key.strip()
        target_model = (model_name or DEFAULT_GROQ_MODEL).strip()

        if not api_key:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="configuration_error",
                error_message="GROQ_API_KEY is not configured in backend/.env.",
            )

        messages: list[dict[str, str]] = []
        if system_instruction:
            messages.append({"role": "system", "content": system_instruction})
        messages.append(
            {"role": "user", "content": self._build_prompt(prompt, language)}
        )

        try:
            client = self._create_client(
                api_key, timeout_seconds=settings.ai_request_timeout_seconds
            )
            completion = await client.chat.completions.create(
                model=target_model,
                messages=messages,
            )
            choices = getattr(completion, "choices", []) or []
            content = (
                getattr(choices[0].message, "content", None) if choices else None
            )
            text = (content or "").strip()

            if not text:
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=target_model,
                    response_status="empty_response",
                    error_message="Groq returned an empty response.",
                )

            return AIProviderResponse(
                generated_response=text,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="success",
            )
        except AuthenticationError:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="invalid_api_key",
                error_message="Groq API authentication failed. Verify GROQ_API_KEY in backend/.env.",
            )
        except RateLimitError:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="quota_exceeded",
                error_message="Groq API rate limit exceeded. Please try again later.",
            )
        except APITimeoutError:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="timeout",
                error_message="Groq request timed out.",
            )
        except APIError as exc:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="provider_error",
                error_message=f"Groq provider error (status={getattr(exc, 'status_code', 'unknown')}).",
            )
        except Exception:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="provider_error",
                error_message="Unexpected error while calling Groq provider.",
            )
