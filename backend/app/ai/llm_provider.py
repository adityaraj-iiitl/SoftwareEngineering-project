"""
LLM Provider Abstraction Layer for Karunam AI.
Uses OpenRouter's free-model router through the Chat Completions API.
"""

import logging
import os
import time
from abc import ABC, abstractmethod

import requests

logger = logging.getLogger(__name__)

OPENROUTER_MODEL = "openrouter/free"
OPENROUTER_CHAT_COMPLETIONS_URL = "https://openrouter.ai/api/v1/chat/completions"


class LLMProviderError(Exception):
    """A safe, categorized error returned by the configured LLM provider."""

    def __init__(self, status_code, category):
        super().__init__(category)
        self.status_code = status_code
        self.category = category


class LLMResponse:
    def __init__(self, content, tool_calls=None, finish_reason="stop", raw=None, model_used=None):
        self.content = content or ""
        self.tool_calls = tool_calls or []
        self.finish_reason = finish_reason
        self.raw = raw
        self.model_used = model_used

    def to_dict(self):
        return {
            "content": self.content,
            "tool_calls": self.tool_calls,
            "finish_reason": self.finish_reason,
            "model_used": self.model_used,
        }


class LLMProvider(ABC):
    @abstractmethod
    def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
        """Generate a model response for the given conversation."""
        raise NotImplementedError


class OpenRouterProvider(LLMProvider):
    def __init__(self, api_key=None):
        self.api_key = api_key if api_key is not None else os.getenv("OPENROUTER_API_KEY", "")
        self.model = OPENROUTER_MODEL

    def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
        request_id = request_id or "untracked"
        if not self.api_key:
            logger.warning(
                "OpenRouter request skipped request_id=%s model=%s reason=missing_api_key",
                request_id,
                self.model,
            )
            raise LLMProviderError(503, "missing_api_key")

        request_messages = []
        if system_prompt:
            request_messages.append({"role": "system", "content": system_prompt})
        request_messages.extend(messages)
        payload = {
            "model": self.model,
            "messages": request_messages,
            "temperature": max(0.0, min(2.0, temperature)),
            "max_tokens": 2048,
        }
        if tools:
            payload["tools"] = tools
            payload["tool_choice"] = "auto"

        logger.info(
            "OpenRouter request started request_id=%s model=%s message_count=%d "
            "tools_included=%s",
            request_id,
            self.model,
            len(request_messages),
            bool(tools),
        )
        started = time.monotonic()
        try:
            response = requests.post(
                OPENROUTER_CHAT_COMPLETIONS_URL,
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
                timeout=45,
            )
        except requests.Timeout:
            logger.warning(
                "OpenRouter request failed request_id=%s reason=timeout",
                request_id,
            )
            raise LLMProviderError(503, "timeout") from None
        except requests.RequestException as error:
            logger.warning(
                "OpenRouter request failed request_id=%s exception_type=%s",
                request_id,
                type(error).__name__,
            )
            raise LLMProviderError(503, "network_error") from None

        elapsed_ms = round((time.monotonic() - started) * 1000)
        logger.info(
            "OpenRouter response request_id=%s model=%s status=%d elapsed_ms=%d",
            request_id,
            self.model,
            response.status_code,
            elapsed_ms,
        )
        if response.status_code != 200:
            category_by_status = {
                401: "authentication_error",
                402: "payment_required",
                429: "rate_limited",
                500: "upstream_server_error",
                503: "upstream_unavailable",
            }
            category = category_by_status.get(response.status_code, "upstream_request_failed")
            logger.warning(
                "OpenRouter request rejected request_id=%s status=%d category=%s",
                request_id,
                response.status_code,
                category,
            )
            raise LLMProviderError(
                response.status_code if response.status_code in category_by_status else 503,
                category,
            )

        try:
            data = response.json()
            choice = data["choices"][0]
            message = choice["message"]
        except (ValueError, KeyError, IndexError, TypeError):
            logger.warning(
                "OpenRouter response invalid request_id=%s reason=missing_chat_completion",
                request_id,
            )
            raise LLMProviderError(503, "invalid_response") from None

        return LLMResponse(
            content=message.get("content") or "",
            tool_calls=message.get("tool_calls") or [],
            finish_reason=choice.get("finish_reason", "stop"),
            raw=data,
            model_used=data.get("model"),
        )


def get_llm_provider():
    """Return the sole configured provider; its model router only selects free models."""
    return OpenRouterProvider()
