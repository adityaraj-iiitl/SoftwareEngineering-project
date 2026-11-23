import hashlib
import json
import logging
import os
from pathlib import Path

import requests

logger = logging.getLogger(__name__)


class GeminiUnavailable(Exception):
    def __init__(self, category, message, status_code=503):
        super().__init__(message)
        self.category = category
        self.status_code = status_code


def mentor_document(mentor):
    data = mentor.to_dict()
    return (
        f"Mentor: {data['name']}. Educational background: {data['educational_background']}. "
        f"College: {data['college']}. Degree: {data['degree']}. "
        f"Current company: {data['current_company']}. Previous companies: {', '.join(data['previous_companies'])}. "
        f"Experience: {data['experience_years']} years. Technical skills: {', '.join(data['technical_skills'])}. "
        f"Expertise: {', '.join(data['areas_of_expertise'])}. Industries: {', '.join(data['industry_experience'])}. "
        f"Mentorship areas: {', '.join(data['mentorship_areas'])}. "
        f"Preferred students: {', '.join(data['preferred_student_profiles'])}. "
        f"Availability: {data['availability']}. Languages: {', '.join(data['languages'])}. "
        f"Biography: {data['biography']}"
    )


def generate_gemini_embedding(text, api_key, model):
    if not api_key:
        raise GeminiUnavailable("missing_api_key", "GEMINI_API_KEY is not configured.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:embedContent"
    response = requests.post(
        url,
        params={"key": api_key},
        json={"model": f"models/{model}", "content": {"parts": [{"text": text[:12000]}]}},
        timeout=30,
    )
    if response.status_code != 200:
        category = "rate_limited" if response.status_code == 429 else "upstream_request_failed"
        raise GeminiUnavailable(category, "Gemini embedding generation failed.", response.status_code)
    values = response.json().get("embedding", {}).get("values")
    if not isinstance(values, list) or not values:
        raise GeminiUnavailable("invalid_response", "Gemini returned no embedding values.")
    logger.info("Gemini embedding generated: model=%s dimensions=%d", model, len(values))
    return values


def generate_gemini_text(prompt, api_key, model):
    if not api_key:
        raise GeminiUnavailable("missing_api_key", "GEMINI_API_KEY is not configured.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    response = requests.post(
        url,
        params={"key": api_key},
        json={"contents": [{"role": "user", "parts": [{"text": prompt}]}]},
        timeout=45,
    )
    if response.status_code != 200:
        category = "rate_limited" if response.status_code == 429 else "upstream_request_failed"
        raise GeminiUnavailable(category, "Gemini text generation failed.", response.status_code)
    try:
        text = response.json()["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError, TypeError):
        raise GeminiUnavailable("invalid_response", "Gemini returned an invalid response.")
    if not text.strip():
        raise GeminiUnavailable("invalid_response", "Gemini returned an empty response.")
    logger.info("Gemini response valid: model=%s response_length=%d", model, len(text))
    return text


def local_fallback_embedding(text, dimensions=384):
    """Deterministic local fallback so ranking and retrieval remain testable without API credentials."""
    vector = [0.0] * dimensions
    tokens = "".join(ch for ch in text.lower() if ch.isalnum() or ch.isspace()).split()
    for token in set(tokens):
        digest = hashlib.sha256(token.encode("utf-8")).digest()
        index = int.from_bytes(digest[:4], "little") % dimensions
        vector[index] += 1.0
    norm = sum(value * value for value in vector) ** 0.5
    return [value / norm for value in vector] if norm else vector


def get_chroma_collection(name="mentor_profiles"):
    try:
        import chromadb
        persist_dir = Path(__file__).resolve().parents[2] / "chroma"
        client = chromadb.PersistentClient(path=str(persist_dir))
        return client.get_or_create_collection(name=name)
    except Exception as error:
        logger.warning("ChromaDB unavailable: %s", type(error).__name__)
        return None


def sync_mentor_vectors(mentors, api_key, embedding_model):
    collection = get_chroma_collection()
    if collection is None:
        return 0
    ids = [str(mentor.id) for mentor in mentors]
    documents = [mentor_document(mentor) for mentor in mentors]
    embeddings = []
    for document in documents:
        try:
            embeddings.append(generate_gemini_embedding(document, api_key, embedding_model))
        except GeminiUnavailable:
            embeddings.append(local_fallback_embedding(document))
    metadatas = [{"mentor_id": mentor.id, "name": mentor.name, "active": mentor.is_active} for mentor in mentors]
    collection.upsert(ids=ids, documents=documents, embeddings=embeddings, metadatas=metadatas)
    logger.info("Mentor documents stored: count=%d collection=%s", len(documents), collection.name)
    return len(documents)


def retrieve_mentors(profile, mentors, top_k=12, api_key="", embedding_model="text-embedding-004"):
    query = (
        f"Career goal: {profile.get('career_goal', '')}. Branch: {profile.get('branch', '')}. "
        f"Skills: {', '.join(profile.get('skills', []))}. Interests: {', '.join(profile.get('interests', []))}. "
        f"Mentorship needs: {', '.join(profile.get('mentorship_needs', []))}. "
        f"Industries: {', '.join(profile.get('target_industries', []))}. "
        f"Challenges: {', '.join(profile.get('challenges', []))}"
    )
    collection = get_chroma_collection()
    if collection is None:
        return mentors[:top_k], []

    try:
        embedding = generate_gemini_embedding(query, api_key, embedding_model)
    except GeminiUnavailable:
        embedding = local_fallback_embedding(query)

    result = collection.query(query_embeddings=[embedding], n_results=min(top_k, max(1, len(mentors))), include=["metadatas", "distances"])
    ids = (result.get("ids") or [[]])[0]
    distances = (result.get("distances") or [[]])[0]
    retrieved = []
    by_id = {str(mentor.id): mentor for mentor in mentors}
    similarity_scores = []
    for mentor_id, distance in zip(ids, distances):
        mentor = by_id.get(str(mentor_id))
        if mentor:
            similarity = max(0.0, 1.0 - float(distance))
            retrieved.append(mentor)
            similarity_scores.append({"mentor_id": mentor.id, "similarity": round(similarity, 4)})
    logger.info("Mentor retrieval: count=%d ids=%s", len(retrieved), [item["mentor_id"] for item in similarity_scores])
    return retrieved, similarity_scores


def overlap(student_items, mentor_items):
    student = {str(item).lower().strip() for item in student_items if item}
    mentor = {str(item).lower().strip() for item in mentor_items if item}
    if not student or not mentor:
        return 0.0
    return len(student & mentor) / len(student)


def rank_mentors(profile, candidates, similarity_scores=None, weights=None):
    weights = weights or {
        "career_goal": 0.30,
        "technical": 0.25,
        "experience": 0.20,
        "mentorship": 0.15,
        "education": 0.10,
    }
    similarity_by_id = {item["mentor_id"]: item["similarity"] for item in (similarity_scores or [])}
    goal_text = " ".join([profile.get("career_goal", ""), *profile.get("target_industries", [])]).lower()
    ranked = []
    for mentor in candidates:
        data = mentor.to_dict()
        career_terms = goal_text.split()
        mentor_career_text = " ".join([
            *data["areas_of_expertise"], *data["industry_experience"], *data["mentorship_areas"],
            data["current_company"], *data["previous_companies"],
        ]).lower()
        career = overlap(career_terms, mentor_career_text.split()) if career_terms else 0.0
        technical = overlap(profile.get("skills", []) + profile.get("interests", []),
                             data["technical_skills"] + data["areas_of_expertise"])
        experience = min(float(data["experience_years"]) / 15.0, 1.0)
        mentorship = overlap(profile.get("mentorship_needs", []),
                             data["mentorship_areas"] + data["preferred_student_profiles"])
        education = overlap([profile.get("branch", "")],
                            [data["degree"], data["educational_background"], data["college"]])
        availability = 1.0 if str(data["availability"]).lower() not in ("", "none", "unavailable") else 0.0
        capacity = min(max(int(data["capacity"]), 0) / 5.0, 1.0)
        base = (
            career * weights["career_goal"] + technical * weights["technical"] +
            experience * weights["experience"] + mentorship * weights["mentorship"] +
            education * weights["education"]
        )
        final = round(min(100.0, (base * 0.82 + similarity_by_id.get(mentor.id, 0.0) * 0.18 + availability * 0.02 + capacity * 0.02) * 100), 1)
        matched_skills = sorted(set(profile.get("skills", [])) & set(data["technical_skills"]))
        matched_mentorship = sorted(set(profile.get("mentorship_needs", [])) & set(data["mentorship_areas"]))
        reasons = []
        if matched_skills:
            reasons.append("Matches technical skills: " + ", ".join(matched_skills))
        if matched_mentorship:
            reasons.append("Supports requested areas: " + ", ".join(matched_mentorship))
        if data["experience_years"]:
            reasons.append(f"Verified profile lists {data['experience_years']} years of professional experience")
        if not reasons:
            reasons.append("Relevant professional and industry context is included in the mentor profile")
        gaps = []
        missing_skills = sorted(set(profile.get("skills", [])) - set(data["technical_skills"]))
        if missing_skills:
            gaps.append("Some requested skills are not listed: " + ", ".join(missing_skills[:4]))
        if data["capacity"] <= 0:
            gaps.append("Mentor capacity is currently full")
        ranked.append({
            "mentor": data,
            "match_percentage": final,
            "score_breakdown": {
                "career_goal": round(career * 100, 1),
                "technical_expertise": round(technical * 100, 1),
                "experience": round(experience * 100, 1),
                "mentorship": round(mentorship * 100, 1),
                "education": round(education * 100, 1),
            },
            "matched_skills": matched_skills,
            "reasons": reasons,
            "limitations": gaps,
        })
    ranked.sort(key=lambda item: item["match_percentage"], reverse=True)
    logger.info("Final ranking scores: %s", [(item["mentor"]["id"], item["match_percentage"]) for item in ranked])
    return ranked
