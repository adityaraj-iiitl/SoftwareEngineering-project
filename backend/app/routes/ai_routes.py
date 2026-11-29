"""
Karunam AI Chat & Intelligence API Routes
Handles AI conversations, RAG search, personalized recommendations, and enquiries.
"""

from flask import Blueprint, request, jsonify, current_app
import logging
import time
import uuid
from app.ai.agent import AIProviderUnavailable, KarunamAIEngine
from app.ai.rag_knowledge import retrieve_relevant_knowledge
from app.ai.tools import execute_tool
from app.models.models import CommunityMember

ai_bp = Blueprint('ai', __name__)
engine = KarunamAIEngine()
logger = logging.getLogger(__name__)

PROVIDER_ERROR_MESSAGES = {
    400: 'The AI request could not be processed. Please rephrase your message and try again.',
    401: 'The AI service could not authenticate. Please contact support.',
    403: 'The AI service is not authorized. Please contact support.',
    429: 'The AI service is receiving too many requests. Please wait a moment and try again.',
    500: 'The AI service encountered an internal error. Please try again later.',
    502: 'The AI service encountered an upstream error. Please try again later.',
    504: 'The AI service took too long to respond. Please try again.',
    503: 'The AI assistant is temporarily unavailable. Please try again later or use the counseling helpline.'
}
SAFE_PROVIDER_ERROR_CODES = {
    'missing_api_key', 'authentication_error', 'permission_denied', 'rate_limited',
    'invalid_request', 'invalid_response', 'network_error', 'timeout',
    'upstream_request_failed', 'upstream_server_error', 'upstream_unavailable',
    'empty_response', 'empty_follow_up_response', 'empty_final_response',
    'follow_up_failed', 'model_unavailable'
}

@ai_bp.route('/ai/chat', methods=['POST'])
def chat():
    """
    Main Chat API Endpoint
    Accepts:
    {
      "message": "Is my donation tax exempt under 80G?",
      "sessionToken": "sess_xyz",
      "memberEmail": "pooja.verma@example.com",
      "context": { "currentRoute": "activities" }
    }
    """
    data = request.get_json(silent=True) or {}
    message = data.get('message', '').strip()
    diagnostic_id = uuid.uuid4().hex
    started = time.monotonic()
    if len(message) > 2000:
        return jsonify({
            'success': False,
            'message': 'Please keep each message under 2000 characters.'
        }), 400
    session_token = data.get('sessionToken')
    member_email = data.get('memberEmail')
    client_context = data.get('context', {})

    logger.info(
        "AI chat received request_id=%s query_received=%s message_length=%d "
        "configured_model=%s",
        diagnostic_id,
        bool(message),
        len(message),
        getattr(engine.provider, 'model_name', 'unknown')
    )

    if not message:
        return jsonify({
            'success': False,
            'message': 'Message content is required.'
        }), 400

    try:
        response = engine.process_message(
            user_message=message,
            session_token=session_token,
            member_email=member_email,
            client_context=client_context,
            diagnostic_id=diagnostic_id
        )
        logger.info(
            "AI chat response request_id=%s status=200 response_success=%s "
            "response_length=%d provider=%s model=%s provider_status=%s elapsed_ms=%d",
            diagnostic_id,
            response.get('success', False),
            len(response.get('content', '')),
            response.get('provider', 'unknown'),
            response.get('provider_metadata', {}).get('model', 'unknown'),
            response.get('provider_status', 'unknown'),
            round((time.monotonic() - started) * 1000)
        )
        return jsonify(response), 200
    except AIProviderUnavailable as error:
        status_code = error.status_code if error.status_code in PROVIDER_ERROR_MESSAGES else 503
        logger.warning(
            "AI provider unavailable request_id=%s response_status=%d category=%s",
            diagnostic_id,
            status_code,
            error.category
        )
        return jsonify({
            'success': False,
            'message': PROVIDER_ERROR_MESSAGES[status_code],
            'error_code': (
                error.category
                if error.category in SAFE_PROVIDER_ERROR_CODES
                else 'provider_error'
            ),
            'request_id': diagnostic_id
        }), status_code
    except Exception as e:
        logger.error(
            "AI chat failed request_id=%s exception_type=%s",
            diagnostic_id,
            type(e).__name__
        )
        return jsonify({
            'success': False,
            'message': 'The AI service is temporarily unavailable. Please try again or use the counseling helpline.'
        }), 500


@ai_bp.route('/ai/suggestions', methods=['GET'])
def get_suggestions():
    """Returns curated initial prompt suggestions for user quick-start."""
    category = request.args.get('category', 'all')
    
    suggestions = [
        {"id": "s1", "label": "How does 80G tax deduction work?", "query": "How does Section 80G tax exemption work for my donation?"},
        {"id": "s2", "label": "What are the 4 Quotients?", "query": "Can you explain Karunam's 4 Quotients (PQ, IQ, EQ, SQ) framework?"},
        {"id": "s3", "label": "How can I volunteer in Kanpur or Varanasi?", "query": "I want to volunteer on weekends. What opportunities are open in Kanpur or Varanasi?"},
        {"id": "s4", "label": "Book free youth counseling", "query": "I need confidential counseling for academic stress. How can I speak with a counselor?"},
        {"id": "s5", "label": "Who founded Karunam Foundation?", "query": "Who are the founders of Karunam Welfare Foundation and when was it established?"},
        {"id": "s6", "label": "Donate via UPI or Bank", "query": "What is Karunam's UPI ID and bank transfer details for donation?"}
    ]
    return jsonify({'success': True, 'suggestions': suggestions}), 200


@ai_bp.route('/ai/rag-search', methods=['GET'])
def rag_search():
    """Direct search against verified Karunam knowledge base."""
    query = request.args.get('q', '')
    top_k = int(request.args.get('k', 3))
    chunks = retrieve_relevant_knowledge(query, top_k=top_k)
    return jsonify({'success': True, 'query': query, 'chunks': chunks}), 200


@ai_bp.route('/ai/recommendations', methods=['GET'])
def recommendations():
    """Provides personalized recommendations for authenticated member or guest."""
    email = request.args.get('email', '').strip().lower()
    interests = []
    city = None
    
    if email:
        member = CommunityMember.query.filter_by(email=email).first()
        if member:
            interests = member.get_interests()
            city = member.city

    result = execute_tool('get_personalized_recommendations', {
        'interests': interests,
        'city': city
    })
    return jsonify(result), 200


@ai_bp.route('/ai/enquire', methods=['POST'])
def submit_enquiry():
    """Direct enquiry submission."""
    data = request.get_json(silent=True) or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    category = data.get('category', 'General')
    message = data.get('message', '').strip()
    urgency = data.get('urgency', 'standard')
    phone = data.get('phone')

    if not name or not email or not message:
        return jsonify({'success': False, 'message': 'Name, email, and message are required.'}), 400

    result = execute_tool('submit_community_enquiry', {
        'name': name,
        'email': email,
        'phone': phone,
        'category': category,
        'message': message,
        'urgency': urgency
    })
    return jsonify(result), 201
