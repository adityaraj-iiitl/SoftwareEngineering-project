from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.models import ContactMessage
from app.utils.validators import validate_email_address, sanitize_string
from app.services.email_service import send_contact_confirmation

contact_bp = Blueprint('contact', __name__)

@contact_bp.route('/contact', methods=['POST'])
def submit_contact():
    data = request.get_json(silent=True) or {}
    
    name = sanitize_string(data.get('name'), 100)
    email = sanitize_string(data.get('email'), 120)
    phone = sanitize_string(data.get('phone'), 20)
    subject = sanitize_string(data.get('subject'), 150) or 'General enquiry'
    message = sanitize_string(data.get('message'), 2000)

    # Validation
    if not name:
        return jsonify({'success': False, 'message': 'Full name is required.'}), 400
    
    is_valid_email, email_or_err = validate_email_address(email)
    if not is_valid_email:
        return jsonify({'success': False, 'message': email_or_err}), 400

    if not message:
        return jsonify({'success': False, 'message': 'Message text is required.'}), 400

    try:
        new_msg = ContactMessage(
            name=name,
            email=email_or_err,
            phone=phone,
            subject=subject,
            message=message,
            status='new'
        )
        db.session.add(new_msg)
        db.session.commit()

        # Send confirmation email
        send_contact_confirmation(new_msg)

        tracking_id = f"MSG-{new_msg.id:06d}"

        return jsonify({
            'success': True,
            'message': f'Thank you {name}. Your message regarding "{subject}" has been received. Our team will contact you at {email_or_err}.',
            'id': tracking_id,
            'contactId': new_msg.id
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'An internal error occurred while saving your inquiry.'}), 500
