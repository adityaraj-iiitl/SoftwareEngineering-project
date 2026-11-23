import random
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.models import VolunteerApplication
from app.utils.validators import validate_email_address, validate_phone_number, sanitize_string
from app.services.email_service import send_volunteer_confirmation

volunteer_bp = Blueprint('volunteer', __name__)

@volunteer_bp.route('/volunteer', methods=['POST'])
def submit_volunteer():
    data = request.get_json(silent=True) or {}

    name = sanitize_string(data.get('name'), 100)
    email = sanitize_string(data.get('email'), 120)
    phone = sanitize_string(data.get('phone'), 20)
    city = sanitize_string(data.get('city'), 80)
    college_or_org = sanitize_string(data.get('collegeOrOrg') or data.get('college_or_org'), 150)
    interest = sanitize_string(data.get('interest'), 150)
    availability = sanitize_string(data.get('availability'), 80)
    message = sanitize_string(data.get('message'), 2000)

    # Validations
    if not name:
        return jsonify({'success': False, 'message': 'Full name is required.'}), 400

    is_valid_email, email_or_err = validate_email_address(email)
    if not is_valid_email:
        return jsonify({'success': False, 'message': email_or_err}), 400

    is_valid_phone, phone_or_err = validate_phone_number(phone)
    if not is_valid_phone:
        return jsonify({'success': False, 'message': phone_or_err}), 400

    if not interest:
        return jsonify({'success': False, 'message': 'Please select your area of interest.'}), 400

    # Unique Reference ID
    timestamp_suffix = datetime.now(timezone.utc).strftime('%y%m%d')
    random_suffix = random.randint(1000, 9999)
    application_ref = f"VOL-{timestamp_suffix}-{random_suffix}"

    try:
        new_app = VolunteerApplication(
            application_ref=application_ref,
            name=name,
            email=email_or_err,
            phone=phone_or_err,
            city=city,
            college_or_org=college_or_org,
            interest=interest,
            availability=availability,
            message=message,
            status='pending'
        )
        db.session.add(new_app)
        db.session.commit()

        # Send confirmation email
        send_volunteer_confirmation(new_app)

        return jsonify({
            'success': True,
            'message': f'Welcome aboard, {name}! We registered your interest in "{interest}". Our team will contact you shortly.',
            'applicationId': application_ref,
            'id': new_app.id
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Failed to process volunteer application. Please try again.'}), 500
