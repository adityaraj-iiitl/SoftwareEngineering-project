import json
import logging

from flask import Blueprint, current_app, jsonify, request

from app.extensions import db
from app.models.models import Mentor, StudentProfile, MentorshipFeedback
from app.services.mentor_service import (
    GeminiUnavailable,
    generate_gemini_text,
    rank_mentors,
    retrieve_mentors,
    sync_mentor_vectors,
)

mentor_bp = Blueprint("mentors", __name__)
logger = logging.getLogger(__name__)


def list_value(payload, key):
    value = payload.get(key, [])
    return value if isinstance(value, list) else []


@mentor_bp.route("/mentors", methods=["GET"])
def list_mentors():
    mentors = Mentor.query.filter_by(is_active=True).all()
    return jsonify({"success": True, "mentors": [mentor.to_dict() for mentor in mentors]}), 200


@mentor_bp.route("/mentors/<int:mentor_id>", methods=["GET"])
def get_mentor(mentor_id):
    mentor = db.session.get(Mentor, mentor_id)
    if not mentor:
        return jsonify({"success": False, "message": "Mentor not found."}), 404
    return jsonify({"success": True, "mentor": mentor.to_dict()}), 200


@mentor_bp.route("/mentors", methods=["POST"])
def create_mentor():
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    if not name:
        return jsonify({"success": False, "message": "Mentor name is required."}), 400
    mentor = Mentor(
        name=name,
        educational_background=str(payload.get("educational_background", "")).strip(),
        college=str(payload.get("college", "")).strip(),
        degree=str(payload.get("degree", "")).strip(),
        previous_companies_json=json.dumps(list_value(payload, "previous_companies")),
        current_company=str(payload.get("current_company", "")).strip(),
        experience_years=max(0, int(payload.get("experience_years", 0) or 0)),
        technical_skills_json=json.dumps(list_value(payload, "technical_skills")),
        areas_of_expertise_json=json.dumps(list_value(payload, "areas_of_expertise")),
        industry_experience_json=json.dumps(list_value(payload, "industry_experience")),
        projects_json=json.dumps(list_value(payload, "projects")),
        achievements_json=json.dumps(list_value(payload, "achievements")),
        mentorship_areas_json=json.dumps(list_value(payload, "mentorship_areas")),
        preferred_student_profiles_json=json.dumps(list_value(payload, "preferred_student_profiles")),
        availability=str(payload.get("availability", "Flexible")).strip(),
        languages_json=json.dumps(list_value(payload, "languages")),
        biography=str(payload.get("biography", "")).strip(),
        avatar_url=payload.get("avatar_url"),
        capacity=max(0, int(payload.get("capacity", 5) or 0)),
        is_demo=bool(payload.get("is_demo", True)),
    )
    db.session.add(mentor)
    db.session.commit()
    sync_mentor_vectors(Mentor.query.filter_by(is_active=True).all(),
                        current_app.config["GEMINI_API_KEY"],
                        current_app.config["GEMINI_EMBEDDING_MODEL"])
    return jsonify({"success": True, "mentor": mentor.to_dict()}), 201


@mentor_bp.route("/mentors/<int:mentor_id>", methods=["PUT"])
def update_mentor(mentor_id):
    mentor = db.session.get(Mentor, mentor_id)
    if not mentor:
        return jsonify({"success": False, "message": "Mentor not found."}), 404
    payload = request.get_json(silent=True) or {}
    fields = [
        "name", "educational_background", "college", "degree", "current_company",
        "availability", "biography", "avatar_url",
    ]
    for field in fields:
        if field in payload:
            setattr(mentor, field, str(payload[field]).strip())
    list_fields = [
        "previous_companies", "technical_skills", "areas_of_expertise", "industry_experience",
        "projects", "achievements", "mentorship_areas", "preferred_student_profiles", "languages",
    ]
    for field in list_fields:
        if field in payload:
            setattr(mentor, field + "_json", json.dumps(list_value(payload, field)))
    if "experience_years" in payload:
        mentor.experience_years = max(0, int(payload["experience_years"] or 0))
    if "capacity" in payload:
        mentor.capacity = max(0, int(payload["capacity"] or 0))
    if "is_active" in payload:
        mentor.is_active = bool(payload["is_active"])
    db.session.commit()
    sync_mentor_vectors(Mentor.query.filter_by(is_active=True).all(),
                        current_app.config["GEMINI_API_KEY"],
                        current_app.config["GEMINI_EMBEDDING_MODEL"])
    return jsonify({"success": True, "mentor": mentor.to_dict()}), 200


@mentor_bp.route("/mentors/<int:mentor_id>", methods=["DELETE"])
def delete_mentor(mentor_id):
    mentor = db.session.get(Mentor, mentor_id)
    if not mentor:
        return jsonify({"success": False, "message": "Mentor not found."}), 404
    mentor.is_active = False
    db.session.commit()
    sync_mentor_vectors(Mentor.query.filter_by(is_active=True).all(),
                        current_app.config["GEMINI_API_KEY"],
                        current_app.config["GEMINI_EMBEDDING_MODEL"])
    return jsonify({"success": True, "message": "Mentor deleted."}), 200


@mentor_bp.route("/student-profiles", methods=["POST"])
def create_student_profile():
    payload = request.get_json(silent=True) or {}
    profile = payload.get("profile")
    if not isinstance(profile, dict):
        return jsonify({"success": False, "message": "A structured profile is required."}), 400
    conversation = payload.get("conversation", [])
    record = StudentProfile(
        name=str(profile.get("name", "")).strip() or None,
        profile_json=json.dumps(profile),
        conversation_json=json.dumps(conversation if isinstance(conversation, list) else []),
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({"success": True, "profile": record.get_profile(), "id": record.id}), 201


@mentor_bp.route("/student-profiles/<int:profile_id>", methods=["PUT"])
def update_student_profile(profile_id):
    record = db.session.get(StudentProfile, profile_id)
    if not record:
        return jsonify({"success": False, "message": "Student profile not found."}), 404
    payload = request.get_json(silent=True) or {}
    profile = payload.get("profile")
    if not isinstance(profile, dict):
        return jsonify({"success": False, "message": "A structured profile is required."}), 400
    record.profile_json = json.dumps(profile)
    record.name = str(profile.get("name", "")).strip() or None
    db.session.commit()
    return jsonify({"success": True, "profile": record.get_profile(), "id": record.id}), 200


@mentor_bp.route("/mentor-chat", methods=["POST"])
def mentor_chat():
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message", "")).strip()
    conversation = payload.get("conversation", [])
    if not message:
        return jsonify({"success": False, "message": "Message is required."}), 400
    history = "\n".join(
        f"{item.get('role', 'student')}: {item.get('content', '')}"
        for item in conversation[-8:]
        if isinstance(item, dict)
    )
    prompt = (
        "You are a mentor onboarding advisor. Ask one clear, adaptive question at a time "
        "to learn the student's name, college, branch, year, skills, interests, career goal, "
        "companies or industries, challenges, projects, internships, and mentorship needs. "
        "Do not ask a list of questions. Keep it concise.\n"
        f"Conversation:\n{history}\nStudent: {message}"
    )
    api_key = current_app.config["GEMINI_API_KEY"]
    try:
        reply = generate_gemini_text(prompt, api_key, current_app.config["GEMINI_CHAT_MODEL"])
    except GeminiUnavailable as error:
        return jsonify({
            "success": False,
            "message": "Gemini is unavailable.",
            "category": error.category,
        }), error.status_code
    return jsonify({"success": True, "reply": reply}), 200


@mentor_bp.route("/student-profiles/extract", methods=["POST"])
def extract_profile():
    payload = request.get_json(silent=True) or {}
    conversation = payload.get("conversation", [])
    text = "\n".join(
        f"{item.get('role', 'student')}: {item.get('content', '')}"
        for item in conversation
        if isinstance(item, dict)
    )
    prompt = (
        "Convert the following student mentorship conversation into valid JSON only. "
        "Use keys: name, college, branch, year, skills, interests, career_goal, "
        "target_industries, target_companies, challenges, projects, internships, "
        "mentorship_needs, preferred_mentor_experience. Arrays must be arrays. "
        "Do not include markdown or explanations.\nConversation:\n" + text
    )
    try:
        response = generate_gemini_text(prompt, current_app.config["GEMINI_API_KEY"],
                                        current_app.config["GEMINI_CHAT_MODEL"])
        profile = json.loads(response.strip().strip("`").removeprefix("json").strip())
    except GeminiUnavailable as error:
        return jsonify({"success": False, "message": "Gemini profile extraction unavailable.",
                        "category": error.category}), error.status_code
    except (json.JSONDecodeError, AttributeError):
        return jsonify({"success": False, "message": "Gemini returned invalid profile JSON."}), 502
    return jsonify({"success": True, "profile": profile}), 200


@mentor_bp.route("/recommendations", methods=["POST"])
def recommendations():
    payload = request.get_json(silent=True) or {}
    profile = payload.get("profile")
    if not isinstance(profile, dict):
        return jsonify({"success": False, "message": "Structured student profile is required."}), 400
    mentors = Mentor.query.filter_by(is_active=True).all()
    sync_mentor_vectors(mentors, current_app.config["GEMINI_API_KEY"],
                        current_app.config["GEMINI_EMBEDDING_MODEL"])
    candidates, similarity_scores = retrieve_mentors(
        profile, mentors, top_k=12,
        api_key=current_app.config["GEMINI_API_KEY"],
        embedding_model=current_app.config["GEMINI_EMBEDDING_MODEL"],
    )
    ranked = rank_mentors(profile, candidates, similarity_scores)[:5]

    for item in ranked:
        mentor = item["mentor"]
        if current_app.config["GEMINI_API_KEY"]:
            prompt = (
                "Write a concise personalized mentor match summary using only this verified mentor "
                "data and student requirements. Do not invent credentials or achievements.\n"
                f"Student: {json.dumps(profile)}\nMentor: {json.dumps(mentor)}\n"
                f"Match reasons: {json.dumps(item['reasons'])}\n"
                f"Limitations: {json.dumps(item['limitations'])}"
            )
            try:
                item["explanation"] = generate_gemini_text(
                    prompt, current_app.config["GEMINI_API_KEY"],
                    current_app.config["GEMINI_CHAT_MODEL"])
            except GeminiUnavailable:
                item["explanation"] = None
                logger.warning("Final mentor explanation unavailable for mentor_id=%s", mentor["id"])
        else:
            item["explanation"] = None
            logger.info("Gemini explanation skipped: missing_api_key mentor_id=%s", mentor["id"])
    logger.info("Retrieved mentor IDs and ranking returned: %s",
                [item["mentor"]["id"] for item in ranked])
    return jsonify({"success": True, "recommendations": ranked}), 200


@mentor_bp.route("/feedback", methods=["POST"])
def feedback():
    payload = request.get_json(silent=True) or {}
    mentor_id = payload.get("mentor_id")
    if not mentor_id:
        return jsonify({"success": False, "message": "mentor_id is required."}), 400
    item = MentorshipFeedback(
        student_profile_id=payload.get("student_profile_id"),
        mentor_id=int(mentor_id),
        useful=payload.get("useful"),
        saved=bool(payload.get("saved", False)),
        reason=str(payload.get("reason", "")).strip() or None,
        status=str(payload.get("status", "viewed")),
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({"success": True, "feedback_id": item.id}), 201
