import hashlib
import logging
import math
import re
from urllib.parse import quote

import requests

from app.ai.llm_provider import GeminiProvider, LLMProviderError

logger = logging.getLogger(__name__)

_mentor_vectors = {}
_EMBEDDING_ENDPOINT = (
    "https://generativelanguage.googleapis.com/v1beta/models/{model}:embedContent"
)


def _mentor_dict(mentor):
    return mentor.to_dict() if hasattr(mentor, "to_dict") else mentor


def _values(value):
    if isinstance(value, (list, tuple, set)):
        return [str(item) for item in value if item]
    return [str(value)] if value else []


def _mentor_text(mentor):
    data = _mentor_dict(mentor)
    fields = (
        "name", "educational_background", "college", "degree", "previous_companies",
        "current_company", "technical_skills", "areas_of_expertise",
        "industry_experience", "projects", "achievements", "mentorship_areas",
        "preferred_student_profiles", "biography",
    )
    return " ".join(
        value
        for field in fields
        for value in _values(data.get(field))
    )


def _profile_text(profile):
    return " ".join(
        value
        for key, raw in profile.items()
        if key not in {"name", "year"}
        for value in _values(raw)
    )


def _embedding(text, api_key, model, task_type):
    endpoint = _EMBEDDING_ENDPOINT.format(model=quote(model, safe="-._"))
    try:
        response = requests.post(
            endpoint,
            params={"key": api_key},
            json={
                "content": {"parts": [{"text": text}]},
                "taskType": task_type,
            },
            timeout=30,
        )
    except requests.Timeout:
        raise LLMProviderError(503, "timeout") from None
    except requests.RequestException as error:
        logger.error("Gemini embedding request failed exception_type=%s", type(error).__name__)
        raise LLMProviderError(503, "network_error") from None

    if response.status_code != 200:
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
        status = response.status_code
        raise LLMProviderError(status if status in categories else 503, categories.get(status, "upstream_request_failed"))

    try:
        values = response.json()["embedding"]["values"]
        if not values or not all(isinstance(value, (int, float)) for value in values):
            raise ValueError("invalid embedding values")
        return [float(value) for value in values]
    except (ValueError, KeyError, TypeError, AttributeError):
        raise LLMProviderError(503, "invalid_response") from None


def sync_mentor_vectors(mentors, api_key, embedding_model):
    if not api_key:
        logger.info("Gemini mentor embeddings skipped: missing_api_key")
        return

    for mentor in mentors:
        text = _mentor_text(mentor)
        digest = hashlib.sha256(text.encode("utf-8")).hexdigest()
        key = (getattr(mentor, "id", None), embedding_model, digest)
        if key not in _mentor_vectors:
            _mentor_vectors[key] = _embedding(
                text, api_key, embedding_model, "RETRIEVAL_DOCUMENT"
            )


def retrieve_mentors(profile, mentors, top_k=12, api_key=None, embedding_model=None):
    if not mentors:
        return [], {}
    if not api_key:
        return list(mentors)[:top_k], {}

    sync_mentor_vectors(mentors, api_key, embedding_model)
    query_vector = _embedding(
        _profile_text(profile), api_key, embedding_model, "RETRIEVAL_QUERY"
    )
    scores = {}
    for mentor in mentors:
        data = _mentor_dict(mentor)
        text = _mentor_text(mentor)
        digest = hashlib.sha256(text.encode("utf-8")).hexdigest()
        key = (getattr(mentor, "id", None), embedding_model, digest)
        vector = _mentor_vectors[key]
        dot = sum(left * right for left, right in zip(query_vector, vector))
        query_norm = math.sqrt(sum(value * value for value in query_vector))
        vector_norm = math.sqrt(sum(value * value for value in vector))
        scores[data["id"]] = dot / (query_norm * vector_norm) if query_norm and vector_norm else 0.0
    ranked = sorted(
        mentors,
        key=lambda mentor: scores.get(_mentor_dict(mentor)["id"], 0.0),
        reverse=True,
    )
    return ranked[:top_k], scores


def _normalized_text(value):
    return " ".join(re.findall(r"[a-z0-9+#.]+", str(value or "").lower()))


def _match_ratio(student_values, mentor_values):
    student_text = _normalized_text(" ".join(_values(student_values)))
    mentor_text = _normalized_text(" ".join(_values(mentor_values)))
    if not student_text or not mentor_text:
        return 0.0
    if student_text in mentor_text:
        return 1.0
    student_tokens = set(student_text.split())
    mentor_tokens = set(mentor_text.split())
    return len(student_tokens & mentor_tokens) / len(student_tokens) if student_tokens else 0.0


def rank_mentors(profile, mentors, similarity_scores=None):
    similarity_scores = similarity_scores or {}
    dimensions = (
        ("skills", ("technical_skills", "areas_of_expertise", "projects"), 25, "Relevant skills"),
        ("interests", ("areas_of_expertise", "mentorship_areas", "projects"), 15, "Related interests"),
        ("target_industries", ("industry_experience", "current_company", "previous_companies"), 15, "Industry experience"),
        ("mentorship_needs", ("mentorship_areas", "areas_of_expertise"), 20, "Mentorship focus"),
        ("career_goal", ("areas_of_expertise", "mentorship_areas", "technical_skills"), 15, "Career goal"),
        ("target_companies", ("current_company", "previous_companies"), 10, "Target company experience"),
    )
    ranked = []
    for mentor in mentors:
        data = _mentor_dict(mentor)
        reasons = []
        limitations = []
        score = 0.0
        for profile_key, mentor_keys, weight, label in dimensions:
            student_value = profile.get(profile_key, [])
            mentor_value = [entry for key in mentor_keys for entry in _values(data.get(key))]
            ratio = _match_ratio(student_value, mentor_value)
            score += weight * ratio
            if ratio >= 0.5:
                reasons.append(label)
            elif _values(student_value):
                limitations.append(f"No direct match identified for {profile_key.replace('_', ' ')}")

        similarity = similarity_scores.get(data.get("id"), 0.0)
        if similarity_scores:
            score = score * 0.9 + max(0.0, min(1.0, similarity)) * 10
        ranked.append({
            "mentor": data,
            "match_percentage": round(max(0.0, min(100.0, score))),
            "reasons": reasons or ["Profile reviewed against mentor experience"],
            "limitations": limitations,
            "_score": score,
        })

    ranked.sort(key=lambda item: (item["_score"], item["mentor"].get("experience_years", 0)), reverse=True)
    for item in ranked:
        del item["_score"]
    return ranked


def generate_gemini_text(prompt, api_key, model):
    response = GeminiProvider(api_key=api_key, model_name=model).generate(
        [{"role": "user", "content": prompt}]
    )
    return response.content
