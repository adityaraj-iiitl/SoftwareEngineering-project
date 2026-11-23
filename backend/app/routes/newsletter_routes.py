from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.models import NewsletterSubscriber
from app.utils.validators import validate_email_address

newsletter_bp = Blueprint('newsletter', __name__)

@newsletter_bp.route('/newsletter/subscribe', methods=['POST'])
def subscribe():
    data = request.get_json(silent=True) or {}
    email = data.get('email')

    is_valid, email_or_err = validate_email_address(email)
    if not is_valid:
        return jsonify({'success': False, 'message': email_or_err}), 400

    existing = NewsletterSubscriber.query.filter_by(email=email_or_err).first()
    if existing:
        if not existing.is_active:
            existing.is_active = True
            existing.unsubscribed_at = None
            db.session.commit()
            return jsonify({'success': True, 'message': 'Welcome back! Your subscription is re-activated.'})
        return jsonify({'success': True, 'message': 'You are already subscribed to Karunam impact updates.'})

    try:
        new_sub = NewsletterSubscriber(email=email_or_err)
        db.session.add(new_sub)
        db.session.commit()
        return jsonify({
            'success': True,
            'message': 'Subscribed to Karunam quarterly impact updates.'
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Unable to process subscription.'}), 500

@newsletter_bp.route('/newsletter/unsubscribe', methods=['POST'])
def unsubscribe():
    data = request.get_json(silent=True) or {}
    email = data.get('email')

    is_valid, email_or_err = validate_email_address(email)
    if not is_valid:
        return jsonify({'success': False, 'message': email_or_err}), 400

    sub = NewsletterSubscriber.query.filter_by(email=email_or_err).first()
    if sub and sub.is_active:
        sub.is_active = False
        sub.unsubscribed_at = datetime.now(timezone.utc)
        db.session.commit()

    return jsonify({'success': True, 'message': 'You have been unsubscribed from newsletter updates.'})
