import json
import logging
import os
import time
from abc import ABC, abstractmethod
from urllib.parse import quote

import requests

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = (
    os.getenv("GEMINI_MODEL")
    or os.getenv("GEMINI_CHAT_MODEL")
    or "gemini-2.5-flash"
)
GEMINI_FALLBACK_MODELS = [
    model.strip()
    for model in os.getenv("GEMINI_FALLBACK_MODELS", "").split(",")
    if model.strip()
]
GEMINI_ENDPOINT_TEMPLATE = (
    "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
)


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


class GeminiProvider(LLMProvider):
    """Google Gemini provider using the generateContent REST API."""

    def __init__(self, api_key=None, model_name=None, fallback_models=None):
        self.api_key = api_key if api_key is not None else GEMINI_API_KEY
        self.model_name = model_name if model_name is not None else GEMINI_MODEL
        configured_fallbacks = (
            GEMINI_FALLBACK_MODELS if fallback_models is None else fallback_models
        )
        self.fallback_models = [
            model for model in dict.fromkeys(configured_fallbacks)
            if model and model != self.model_name
        ]

    @staticmethod
    def _gemini_schema(schema):
        if isinstance(schema, list):
            return [GeminiProvider._gemini_schema(item) for item in schema]
        if not isinstance(schema, dict):
            return schema
        converted = {
            key: GeminiProvider._gemini_schema(value)
            for key, value in schema.items()
        }
        if isinstance(converted.get("type"), str):
            converted["type"] = converted["type"].upper()
        return converted

    @classmethod
    def _gemini_tools(cls, tools):
        declarations = []
        for tool in tools or []:
            declaration = tool.get("function", tool)
            if not declaration.get("name"):
                continue
            declarations.append({
                "name": declaration["name"],
                "description": declaration.get("description", ""),
                "parameters": cls._gemini_schema(
                    declaration.get("parameters", {"type": "object", "properties": {}})
                ),
            })
        return [{"functionDeclarations": declarations}] if declarations else None

    @staticmethod
    def _tool_arguments(value):
        if isinstance(value, str):
            try:
                return json.loads(value)
            except ValueError:
                return {}
        return value if isinstance(value, dict) else {}

    def _build_payload(self, messages, system_prompt, tools, temperature):
        contents = []
        for message in messages:
            role = message.get("role", "user")
            if role == "tool":
                try:
                    result = json.loads(message.get("content", ""))
                except (TypeError, ValueError):
                    result = {"content": message.get("content", "")}
                contents.append({
                    "role": "user",
                    "parts": [{
                        "functionResponse": {
                            "name": message.get("name", "tool"),
                            "response": result,
                        }
                    }],
                })
                continue

            if role == "assistant" and message.get("tool_calls"):
                function_parts = []
                for tool_call in message["tool_calls"]:
                    function = tool_call.get("function", {})
                    if function.get("name"):
                        function_part = {
                            "functionCall": {
                                "name": function["name"],
                                "args": self._tool_arguments(function.get("arguments")),
                            }
                        }
                        thought_signature = tool_call.get("thought_signature")
                        if thought_signature:
                            function_part["thoughtSignature"] = thought_signature
                        function_parts.append(function_part)
                if function_parts:
                    contents.append({"role": "model", "parts": function_parts})
                continue

            gemini_role = "model" if role in ("assistant", "model") else "user"
            text = message.get("content", "")
            contents.append({"role": gemini_role, "parts": [{"text": str(text)}]})

        payload = {
            "contents": contents,
            "generationConfig": {
                "temperature": max(0.0, min(2.0, temperature)),
                "candidateCount": 1,
                "maxOutputTokens": 2048,
            },
        }
        if system_prompt:
            payload["systemInstruction"] = {"parts": [{"text": system_prompt}]}
        gemini_tools = self._gemini_tools(tools)
        if gemini_tools:
            payload["tools"] = gemini_tools
        return payload

    def _raise_upstream_error(self, response, model_name, request_id, started):
        categories = {
            400: "invalid_request",
            401: "authentication_error",
            403: "permission_denied",
            429: "rate_limited",
            500: "upstream_server_error",
            502: "upstream_server_error",
            503: "upstream_unavailable",
            504: "upstream_unavailable",
        }
        category = categories.get(response.status_code, "upstream_request_failed")
        try:
            upstream_message = response.json().get("error", {}).get("message", "")
        except (ValueError, AttributeError):
            upstream_message = ""
        upstream_message = str(upstream_message).replace(self.api_key, "[redacted]")[:300]
        logger.error(
            "Gemini request rejected request_id=%s model=%s status=%d category=%s "
            "upstream_message=%r elapsed_ms=%d",
            request_id,
            model_name,
            response.status_code,
            category,
            upstream_message,
            round((time.monotonic() - started) * 1000),
        )
        raise LLMProviderError(
            response.status_code if response.status_code in categories else 503,
            category,
        )

    def generate(self, messages, system_prompt=None, tools=None, temperature=0.7, request_id=None):
        request_id = request_id or "untracked"
        if not self.api_key:
            logger.error(
                "Gemini request skipped request_id=%s model=%s reason=missing_api_key",
                request_id,
                self.model_name,
            )
            raise LLMProviderError(503, "missing_api_key")

        payload = self._build_payload(messages, system_prompt, tools, temperature)
        models = [self.model_name] + self.fallback_models
        for index, model_name in enumerate(models):
            endpoint = GEMINI_ENDPOINT_TEMPLATE.format(model=quote(model_name, safe="-._"))
            logger.info(
                "Gemini request started request_id=%s model=%s message_count=%d "
                "tools_included=%s",
                request_id,
                model_name,
                len(messages),
                bool(payload.get("tools")),
            )
            started = time.monotonic()
            try:
                response = requests.post(
                    endpoint,
                    params={"key": self.api_key},
                    json=payload,
                    timeout=45,
                )
            except requests.Timeout:
                logger.error("Gemini request timed out request_id=%s model=%s", request_id, model_name)
                raise LLMProviderError(503, "timeout") from None
            except requests.RequestException as error:
                logger.error(
                    "Gemini network request failed request_id=%s model=%s exception_type=%s",
                    request_id,
                    model_name,
                    type(error).__name__,
                )
                raise LLMProviderError(503, "network_error") from None

            elapsed_ms = round((time.monotonic() - started) * 1000)
            if response.status_code in (404, 429, 503) and index < len(models) - 1:
                logger.warning(
                    "Gemini request failed transiently; trying configured fallback "
                    "request_id=%s model=%s status=%d",
                    request_id,
                    model_name,
                    response.status_code,
                )
                continue
            if response.status_code != 200:
                self._raise_upstream_error(response, model_name, request_id, started)

            try:
                data = response.json()
                candidate = data["candidates"][0]
                parts = candidate.get("content", {}).get("parts", [])
                content = "".join(part.get("text", "") for part in parts)
                tool_calls = []
                for part in parts:
                    function_call = part.get("functionCall")
                    if function_call and function_call.get("name"):
                        tool_calls.append({
                            "id": function_call.get("id"),
                            "thought_signature": part.get("thoughtSignature"),
                            "function": {
                                "name": function_call["name"],
                                "arguments": function_call.get("args", {}),
                            },
                        })
            except (ValueError, KeyError, IndexError, TypeError, AttributeError):
                logger.error(
                    "Gemini response invalid request_id=%s model=%s",
                    request_id,
                    model_name,
                )
                raise LLMProviderError(503, "invalid_response") from None

            logger.info(
                "Gemini response received request_id=%s model=%s status=200 elapsed_ms=%d",
                request_id,
                model_name,
                elapsed_ms,
            )
            return LLMResponse(
                content=content,
                tool_calls=tool_calls,
                finish_reason=candidate.get("finishReason", "stop"),
                raw=data,
                model_used=model_name,
            )

        raise LLMProviderError(503, "model_unavailable")


def get_llm_provider():
    """Return the configured Gemini provider."""
    return GeminiProvider()
