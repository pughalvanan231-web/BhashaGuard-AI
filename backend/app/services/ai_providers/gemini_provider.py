from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.core.config import get_settings
from app.services.ai_providers.base import AIProviderResponse, BaseAIProvider

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"


class GeminiProvider(BaseAIProvider):
    """Google Gemini cloud provider using the official google-genai async SDK."""

    provider_name = "gemini"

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

    def _classify_api_error(self, exc: APIError) -> tuple[str, str]:
        code = getattr(exc, "code", None)
        message = str(exc)

        if code in (401, 403) or "API_KEY_INVALID" in message or "API key" in message:
            return (
                "invalid_api_key",
                "Gemini API authentication failed. Verify GEMINI_API_KEY in backend/.env.",
            )
        if code == 429 or "RESOURCE_EXHAUSTED" in message or "quota" in message.lower():
            return (
                "quota_exceeded",
                "Gemini API quota or rate limit exceeded. Please try again later.",
            )
        return (
            "provider_error",
            f"Gemini provider error (status={code or 'unknown'}).",
        )

    def _create_client(self, api_key: str, timeout_seconds: float) -> genai.Client:
        return genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=int(timeout_seconds * 1000)),
        )

    async def check_availability(self, model_name: str | None = None) -> dict:
        """Check whether GEMINI_API_KEY is configured and Gemini API is reachable."""
        settings = get_settings()
        api_key = settings.gemini_api_key.strip()
        target_model = (model_name or DEFAULT_GEMINI_MODEL).strip()

        if not api_key or api_key == "your_gemini_api_key_here":
            return {
                "provider": "gemini",
                "api_key_configured": False,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": "GEMINI_API_KEY is not configured in backend/.env.",
            }

        try:
            client = self._create_client(api_key, timeout_seconds=5.0)
            pager = await client.aio.models.list()
            models: list[str] = []
            async for m in pager:
                name = getattr(m, "name", "") or ""
                if name:
                    models.append(name.removeprefix("models/"))
                if len(models) >= 20:
                    break

            return {
                "provider": "gemini",
                "api_key_configured": True,
                "available": True,
                "configured_model": target_model,
                "available_models": models,
                "detail": "Gemini API key configured and connectivity verified.",
            }
        except APIError as exc:
            _, safe_msg = self._classify_api_error(exc)
            return {
                "provider": "gemini",
                "api_key_configured": True,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": safe_msg,
            }
        except Exception:
            return {
                "provider": "gemini",
                "api_key_configured": True,
                "available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": "Unable to reach Gemini API.",
            }

    async def generate(
        self,
        prompt: str,
        language: str,
        model_name: str,
        system_instruction: str | None = None,
    ) -> AIProviderResponse:
        settings = get_settings()
        api_key = settings.gemini_api_key.strip()
        target_model = (model_name or DEFAULT_GEMINI_MODEL).strip()

        if not api_key or api_key == "your_gemini_api_key_here":
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="configuration_error",
                error_message="GEMINI_API_KEY is not configured in backend/.env.",
            )

        try:
            client = self._create_client(
                api_key, timeout_seconds=settings.ai_request_timeout_seconds
            )
            config = (
                types.GenerateContentConfig(system_instruction=system_instruction)
                if system_instruction
                else None
            )
            response = await client.aio.models.generate_content(
                model=target_model,
                contents=self._build_prompt(prompt, language),
                config=config,
            )
            text = (getattr(response, "text", None) or "").strip()
            if not text:
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=target_model,
                    response_status="empty_response",
                    error_message="Gemini returned an empty response.",
                )

            return AIProviderResponse(
                generated_response=text,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="success",
            )
        except TimeoutError:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="timeout",
                error_message="Gemini request timed out.",
            )
        except APIError as exc:
            status_label, safe_msg = self._classify_api_error(exc)
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status=status_label,
                error_message=safe_msg,
            )
        except Exception as exc:
            if "timeout" in str(exc).lower():
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=target_model,
                    response_status="timeout",
                    error_message="Gemini request timed out.",
                )
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="provider_error",
                error_message="Unexpected error while calling Gemini provider.",
            )
