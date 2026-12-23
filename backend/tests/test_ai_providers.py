import os
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

from app.core.config import get_settings
from app.services.ai_provider_service import (
    _PROVIDER_REGISTRY,
    check_all_providers_status,
    generate_ai_response,
    get_registered_providers,
)


class TestAIProviders(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        self._orig_gemini = os.environ.get("GEMINI_API_KEY")
        self._orig_groq = os.environ.get("GROQ_API_KEY")
        os.environ["GEMINI_API_KEY"] = ""
        os.environ["GROQ_API_KEY"] = ""
        get_settings.cache_clear()

    def tearDown(self) -> None:
        if self._orig_gemini is None:
            os.environ.pop("GEMINI_API_KEY", None)
        else:
            os.environ["GEMINI_API_KEY"] = self._orig_gemini

        if self._orig_groq is None:
            os.environ.pop("GROQ_API_KEY", None)
        else:
            os.environ["GROQ_API_KEY"] = self._orig_groq
        get_settings.cache_clear()

    def test_provider_registration(self) -> None:
        providers = get_registered_providers()
        self.assertEqual(providers, ["ollama", "gemini", "groq"])
        self.assertIn("ollama", _PROVIDER_REGISTRY)
        self.assertIn("gemini", _PROVIDER_REGISTRY)
        self.assertIn("groq", _PROVIDER_REGISTRY)

    async def test_missing_api_keys(self) -> None:
        gem = await generate_ai_response(
            prompt="What is AI?",
            language="English",
            model_name="gemini-2.5-flash",
            provider_name="gemini",
        )
        self.assertEqual(gem.response_status, "configuration_error")
        self.assertIsNone(gem.generated_response)

        grq = await generate_ai_response(
            prompt="What is AI?",
            language="Tamil",
            model_name="llama-3.3-70b-versatile",
            provider_name="groq",
        )
        self.assertEqual(grq.response_status, "configuration_error")
        self.assertIsNone(grq.generated_response)

    async def test_unknown_provider_does_not_fallback(self) -> None:
        res = await generate_ai_response(
            prompt="Hello",
            language="English",
            model_name="unknown-model",
            provider_name="nonexistent",
        )
        self.assertEqual(res.response_status, "unsupported_provider")
        self.assertEqual(res.provider_name, "nonexistent")

    async def test_provider_availability_without_keys(self) -> None:
        with patch(
            "app.services.ai_providers.ollama_provider.OllamaProvider.check_availability",
            new=AsyncMock(
                return_value={
                    "ollama_available": True,
                    "model_available": True,
                    "configured_model": "qwen2.5:1.5b-instruct",
                    "available_models": ["qwen2.5:1.5b-instruct"],
                    "detail": "Ollama is running.",
                }
            ),
        ):
            statuses = await check_all_providers_status()

        self.assertTrue(statuses["ollama"]["ollama_available"])
        self.assertFalse(statuses["gemini"]["api_key_configured"])
        self.assertFalse(statuses["gemini"]["available"])
        self.assertFalse(statuses["groq"]["api_key_configured"])
        self.assertFalse(statuses["groq"]["available"])

    async def test_mocked_gemini_generation(self) -> None:
        os.environ["GEMINI_API_KEY"] = "test-gemini-key"
        get_settings.cache_clear()

        mock_client = MagicMock()
        mock_client.aio.models.generate_content = AsyncMock(
            return_value=SimpleNamespace(text="Photosynthesis converts sunlight into sugar.")
        )

        with patch(
            "app.services.ai_providers.gemini_provider.GeminiProvider._create_client",
            return_value=mock_client,
        ):
            res = await generate_ai_response(
                prompt="Explain photosynthesis",
                language="English",
                model_name="gemini-2.5-flash",
                provider_name="gemini",
                system_instruction="Be concise.",
            )

        self.assertEqual(res.response_status, "success")
        self.assertEqual(res.provider_name, "gemini")
        self.assertEqual(res.model_name, "gemini-2.5-flash")
        self.assertIn("Photosynthesis", res.generated_response)

    async def test_mocked_groq_generation(self) -> None:
        os.environ["GROQ_API_KEY"] = "test-groq-key"
        get_settings.cache_clear()

        mock_completion = SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content="ஒளிச்சேர்க்கை என்பது தாவரங்கள் உணவு தயாரிக்கும் முறை."
                    )
                )
            ]
        )
        mock_client = MagicMock()
        mock_client.chat.completions.create = AsyncMock(return_value=mock_completion)

        with patch(
            "app.services.ai_providers.groq_provider.GroqProvider._create_client",
            return_value=mock_client,
        ):
            res = await generate_ai_response(
                prompt="Explain photosynthesis",
                language="Tamil",
                model_name="llama-3.3-70b-versatile",
                provider_name="groq",
                system_instruction="Answer clearly.",
            )

        self.assertEqual(res.response_status, "success")
        self.assertEqual(res.provider_name, "groq")
        self.assertEqual(res.model_name, "llama-3.3-70b-versatile")
        self.assertIn("ஒளிச்சேர்க்கை", res.generated_response)

    async def test_ollama_generation_regression(self) -> None:
        mock_http_response = MagicMock()
        mock_http_response.status_code = 200
        mock_http_response.json.return_value = {
            "response": "Plants sunlight use panni food create pannum."
        }

        mock_async_client = MagicMock()
        mock_async_client.__aenter__ = AsyncMock(return_value=mock_async_client)
        mock_async_client.__aexit__ = AsyncMock(return_value=None)
        mock_async_client.post = AsyncMock(return_value=mock_http_response)

        with patch(
            "app.services.ai_providers.ollama_provider.httpx.AsyncClient",
            return_value=mock_async_client,
        ):
            res = await generate_ai_response(
                prompt="Explain photosynthesis",
                language="Tanglish",
                model_name="qwen2.5:1.5b-instruct",
                provider_name="ollama",
            )

        self.assertEqual(res.response_status, "success")
        self.assertEqual(res.provider_name, "Local Ollama")
        self.assertIn("sunlight", res.generated_response)


if __name__ == "__main__":
    unittest.main()
