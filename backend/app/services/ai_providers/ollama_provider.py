import httpx
from app.core.config import get_settings
from app.services.ai_providers.base import AIProviderResponse, BaseAIProvider


class OllamaProvider(BaseAIProvider):
    """Local Ollama inference provider using asynchronous HTTP requests."""

    provider_name = "Local Ollama"

    def _build_prompt(self, prompt: str, language: str) -> str:
        """Build a language-specific prompt, including Tanglish transliteration mode."""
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

    async def check_availability(self, model_name: str | None = None) -> dict:
        """Check whether the local Ollama daemon and requested model are available."""
        settings = get_settings()
        target_model = (model_name or settings.ollama_model).strip()
        base_url = settings.ollama_base_url.rstrip("/")

        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{base_url}/api/tags")
                response.raise_for_status()
                payload = response.json()
        except httpx.ConnectError:
            return {
                "ollama_available": False,
                "model_available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": (
                    f"Ollama is not reachable at {base_url}. "
                    "Start Ollama locally with 'ollama serve'."
                ),
            }
        except httpx.TimeoutException:
            return {
                "ollama_available": False,
                "model_available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": f"Timed out connecting to Ollama at {base_url}.",
            }
        except httpx.HTTPError as exc:
            return {
                "ollama_available": False,
                "model_available": False,
                "configured_model": target_model,
                "available_models": [],
                "detail": f"Failed to query Ollama service: {exc}",
            }

        models = [
            m.get("name", "")
            for m in payload.get("models", [])
            if m.get("name")
        ]
        model_available = any(
            m == target_model or m.startswith(f"{target_model}:")
            for m in models
        )

        detail = (
            f"Ollama is running and model '{target_model}' is available."
            if model_available
            else (
                f"Ollama is running, but model '{target_model}' is not installed. "
                f"Run 'ollama pull {target_model}'."
            )
        )

        return {
            "ollama_available": True,
            "model_available": model_available,
            "configured_model": target_model,
            "available_models": models,
            "detail": detail,
        }

    async def generate(
        self,
        prompt: str,
        language: str,
        model_name: str,
        system_instruction: str | None = None,
    ) -> AIProviderResponse:
        settings = get_settings()
        target_model = (model_name or settings.ollama_model).strip()
        base_url = settings.ollama_base_url.rstrip("/")

        request_body = {
            "model": target_model,
            "prompt": self._build_prompt(prompt, language),
            "stream": False,
        }
        if system_instruction:
            request_body["system"] = system_instruction

        try:
            async with httpx.AsyncClient(
                timeout=settings.ai_request_timeout_seconds
            ) as client:
                response = await client.post(
                    f"{base_url}/api/generate",
                    json=request_body,
                )

            if response.status_code == 404:
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=target_model,
                    response_status="model_not_found",
                    error_message=(
                        f"Model '{target_model}' was not found in Ollama. "
                        f"Run 'ollama pull {target_model}'."
                    ),
                )

            if response.status_code >= 400:
                detail = response.text[:200]
                if "not found" in detail.lower():
                    return AIProviderResponse(
                        generated_response=None,
                        provider_name=self.provider_name,
                        model_name=target_model,
                        response_status="model_not_found",
                        error_message=(
                            f"Model '{target_model}' is not available in Ollama. "
                            f"Run 'ollama pull {target_model}'."
                        ),
                    )
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=target_model,
                    response_status="provider_error",
                    error_message=f"Ollama returned status {response.status_code}.",
                )

            data = response.json()
            text = (data.get("response") or "").strip()
            if not text:
                return AIProviderResponse(
                    generated_response=None,
                    provider_name=self.provider_name,
                    model_name=target_model,
                    response_status="empty_response",
                    error_message="Ollama returned an empty response.",
                )

            return AIProviderResponse(
                generated_response=text,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="success",
            )
        except httpx.ConnectError:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="connection_error",
                error_message=(
                    f"Cannot connect to local Ollama at {base_url}. "
                    "Ensure Ollama is installed and running."
                ),
            )
        except httpx.TimeoutException:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="timeout",
                error_message=(
                    f"Ollama request timed out after "
                    f"{settings.ai_request_timeout_seconds}s."
                ),
            )
        except Exception:
            return AIProviderResponse(
                generated_response=None,
                provider_name=self.provider_name,
                model_name=target_model,
                response_status="provider_error",
                error_message="Unexpected error while communicating with Ollama.",
            )
