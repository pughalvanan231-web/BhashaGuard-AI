from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.core.config import get_settings
from app.services.ai_providers.base import AIProviderResponse, BaseAIProvider


class GeminiProvider(BaseAIProvider):
    """Google Gemini provider implementation using the official google-genai SDK."""

    provider_name = "gemini"

    def _build_prompt(self, prompt: str, language: str) -> str:
        """Format the prompt to instruct the model to answer in the target language."""
        if language.strip().lower() == "tanglish":
            return (
                "Answer the following question in Tanglish (natural conversational Tamil "
                "transliterated in the Latin/English alphabet mixed with English terms, "
                "without using Tamil script).\n\n"
                f"Question: {prompt}"
            )
        return (
            f"Answer the following question naturally and completely in {language}.\n\n"
            f"Question: {prompt}"
        )

    def _classify_api_error(self, exc: APIError) -> tuple[str, str]:
        """Map Gemini APIError codes/messages to clean status and safe error message."""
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

    def generate(
        self,
        prompt: str,
        language: str,
        model_name: str,
    ) -> AIProviderResponse:
        settings = get_settings()
        api_key = settings.gemini_api_key.strip()

        if not api_key or api_key == "your_gemini_api_key_here":
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=model_name,
                response_status="configuration_error",
                error_message="GEMINI_API_KEY is not configured in backend/.env.",
            )

        try:
            client = genai.Client(
                api_key=api_key,
                http_options=types.HttpOptions(
                    timeout=settings.ai_request_timeout_ms
                ),
            )
            response = client.models.generate_content(
                model=model_name,
                contents=self._build_prompt(prompt, language),
            )
            text = (response.text or "").strip()
            if not text:
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=model_name,
                    response_status="empty_response",
                    error_message="Gemini returned an empty response.",
                )

            return AIProviderResponse(
                generated_response=text,
                provider_name=self.provider_name,
                model_name=model_name,
                response_status="success",
            )
        except TimeoutError:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=model_name,
                response_status="timeout",
                error_message="Gemini request timed out.",
            )
        except APIError as exc:
            status_label, safe_msg = self._classify_api_error(exc)
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=model_name,
                response_status=status_label,
                error_message=safe_msg,
            )
        except Exception as exc:
            if "timeout" in str(exc).lower():
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=model_name,
                    response_status="timeout",
                    error_message="Gemini request timed out.",
                )
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=model_name,
                response_status="provider_error",
                error_message="Unexpected error while calling Gemini provider.",
            )
