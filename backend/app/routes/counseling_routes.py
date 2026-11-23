import random
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.models import CounselingBooking
from app.utils.validators import validate_email_address, validate_phone_number, sanitize_string
from app.services.email_service import send_counseling_notification

counseling_bp = Blueprint('counseling', __name__)

@counseling_bp.route('/counseling/book', methods=['POST'])
def book_counseling():
    data = request.get_json(silent=True) or {}

    name = sanitize_string(data.get('name'), 100)
    phone = sanitize_string(data.get('phone'), 20)
    email = sanitize_string(data.get('email'), 120)
    age_group = sanitize_string(data.get('ageGroup') or data.get('age_group'), 50)
    session_type = sanitize_string(data.get('sessionType') or data.get('session_type'), 80)
    preferred_time = sanitize_string(data.get('preferredTime') or data.get('preferred_time'), 80)
    city = sanitize_string(data.get('city'), 80)
    concern = sanitize_string(data.get('concern'), 3000)
    urgent_help_needed = bool(data.get('urgentHelpNeeded') or data.get('urgent_help_needed'))

    # Validation
    if not name:
        return jsonify({'success': False, 'message': 'Name or alias is required for booking.'}), 400

    is_valid_phone, phone_or_err = validate_phone_number(phone)
    if not is_valid_phone:
        return jsonify({'success': False, 'message': phone_or_err}), 400

    validated_email = None
    if email:
        is_valid_email, email_or_err = validate_email_address(email)
        if not is_valid_email:
            return jsonify({'success': False, 'message': email_or_err}), 400
        validated_email = email_or_err

    # Unique Reference: CARE-YYYYMMDD-XXXX
    date_part = datetime.now(timezone.utc).strftime('%y%m%d')
    random_part = random.randint(1000, 9999)
    booking_ref = f"CARE-{date_part}-{random_part}"

    try:
        new_booking = CounselingBooking(
            booking_ref=booking_ref,
            name=name,
            phone=phone_or_err,
            email=validated_email,
            age_group=age_group,
            session_type=session_type,
            preferred_time=preferred_time,
            city=city,
            concern=concern,
            urgent_help_needed=urgent_help_needed,
            status='urgent' if urgent_help_needed else 'pending'
        )
        db.session.add(new_booking)
        db.session.commit()

        # Send automated notification to patient & counselors
        send_counseling_notification(new_booking)

        msg = (
            "Your confidential session request is confirmed. Our emotional care counselor will reach out within 2 hours." 
            if urgent_help_needed else 
            "Your confidential session request is logged. A counselor will reach out via your preferred mode."
        )

        return jsonify({
            'success': True,
            'message': msg,
            'bookingRef': booking_ref,
            'isUrgent': urgent_help_needed
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Could not complete booking request. Please call our helpline directly.'}), 500
