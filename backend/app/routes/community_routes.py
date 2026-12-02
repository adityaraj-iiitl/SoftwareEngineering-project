"""
Community Engagement & Relationship Management Routes
Enables community member registration, returning member recognition, profile updates, and smart follow-ups.
"""

import uuid
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models.models import (
    CommunityMember,
    CommunityEvent,
    NewsletterSubscriber
)
from app.utils.validators import validate_email_address

community_bp = Blueprint('community', __name__)

@community_bp.route('/community/auth', methods=['POST'])
def member_auth():
    """
    Authenticate returning member or register a new community member.
    Payload:
    {
      "email": "pooja.verma@example.com",
      "name": "Pooja Verma",
      "phone": "9123456789",
      "city": "Kanpur",
      "interests": ["Annakshetra & Hunger Relief", "Youth Mental Health"]
    }
    """
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    name = (data.get('name') or '').strip()

    is_valid_email, email_or_err = validate_email_address(email)
    if not is_valid_email:
        return jsonify({'success': False, 'message': email_or_err or 'A valid email address is required.'}), 400
    email = email_or_err

    member = CommunityMember.query.filter_by(email=email).first()

    if member:
        # Returning member recognized
        is_returning = True
        member.last_active_at = datetime.now(timezone.utc)
        if not member.auth_token:
            member.auth_token = f"mem_{uuid.uuid4().hex}"
            
        # Update details if provided
        if name and not member.name:
            member.name = name
        if data.get('phone') and not member.phone:
            member.phone = data.get('phone')
        if data.get('city') and not member.city:
            member.city = data.get('city')
            
        member.add_participation("session_login", {"method": "community_auth"})
        db.session.commit()
        
        return jsonify({
            'success': True,
            'isReturning': True,
            'message': f"Welcome back, {member.name}! We recognized your member profile.",
            'token': member.auth_token,
            'member': member.to_dict(include_history=True)
        }), 200

    # New member registration
    if not name:
        name = email.split('@')[0].capitalize()

    ref = f"MEM-2026-{int(datetime.now(timezone.utc).timestamp()) % 10000:04d}"
    token = f"mem_{uuid.uuid4().hex}"

    new_member = CommunityMember(
        member_ref=ref,
        name=name,
        email=email,
        phone=data.get('phone'),
        city=data.get('city'),
        organization_or_college=data.get('organizationOrCollege'),
        newsletter_opt_in=bool(data.get('newsletterOptIn', True)),
        event_alerts_opt_in=bool(data.get('eventAlertsOptIn', True)),
        sms_or_whatsapp_opt_in=bool(data.get('smsOrWhatsappOptIn', False)),
        auth_token=token
    )

    if data.get('interests'):
        new_member.set_interests(data['interests'])
    if data.get('skills'):
        new_member.set_skills(data['skills'])
        
    new_member.add_participation("member_registered", {
        "ref": ref,
        "date": datetime.now(timezone.utc).isoformat()
    })

    db.session.add(new_member)

    # Sync with newsletter if opted-in
    if new_member.newsletter_opt_in:
        sub = NewsletterSubscriber.query.filter_by(email=email).first()
        if not sub:
            db.session.add(NewsletterSubscriber(email=email))

    db.session.commit()

    return jsonify({
        'success': True,
        'isReturning': False,
        'message': f"Welcome to Karunam Community, {new_member.name}!",
        'token': token,
        'member': new_member.to_dict(include_history=True)
    }), 201


@community_bp.route('/community/profile', methods=['GET'])
def get_profile():
    """Fetches profile by email or Authorization token."""
    auth_header = request.headers.get('Authorization', '')
    token = auth_header.replace('Bearer ', '').strip() if auth_header.startswith('Bearer ') else None
    email = request.args.get('email', '').strip().lower()

    member = None
    if token:
        member = CommunityMember.query.filter_by(auth_token=token).first()
    if not member and email:
        member = CommunityMember.query.filter_by(email=email).first()

    if not member:
        return jsonify({'success': False, 'message': 'Member profile not found.'}), 404

    return jsonify({
        'success': True,
        'member': member.to_dict(include_history=True)
    }), 200


@community_bp.route('/community/profile', methods=['PUT'])
def update_profile():
    """Update profile information and preferences."""
    data = request.get_json(silent=True) or {}
    email = data.get('email', '').strip().lower()
    auth_header = request.headers.get('Authorization', '')
    token = auth_header.replace('Bearer ', '').strip() if auth_header.startswith('Bearer ') else None

    member = None
    if token:
        member = CommunityMember.query.filter_by(auth_token=token).first()
    if not member and email:
        member = CommunityMember.query.filter_by(email=email).first()

    if not member:
        return jsonify({'success': False, 'message': 'Member profile not found.'}), 404

    if 'name' in data and data['name'].strip():
        member.name = data['name'].strip()
    if 'phone' in data:
        member.phone = data['phone'].strip()
    if 'city' in data:
        member.city = data['city'].strip()
    if 'organizationOrCollege' in data:
        member.organization_or_college = data['organizationOrCollege'].strip()
    if 'interests' in data:
        member.set_interests(data['interests'])
    if 'skills' in data:
        member.set_skills(data['skills'])
    if 'preferredCauses' in data:
        member.set_preferred_causes(data['preferredCauses'])
    if 'newsletterOptIn' in data:
        member.newsletter_opt_in = bool(data['newsletterOptIn'])
    if 'eventAlertsOptIn' in data:
        member.event_alerts_opt_in = bool(data['eventAlertsOptIn'])
    if 'smsOrWhatsappOptIn' in data:
        member.sms_or_whatsapp_opt_in = bool(data['smsOrWhatsappOptIn'])

    member.add_participation("profile_updated", {"updatedAt": datetime.now(timezone.utc).isoformat()})
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Your community profile has been updated.',
        'member': member.to_dict(include_history=True)
    }), 200


@community_bp.route('/community/unsubscribe', methods=['POST'])
def unsubscribe():
    """Respects user privacy with instant unsubscribe."""
    data = request.get_json(silent=True) or {}
    email = data.get('email', '').strip().lower()
    
    if not email:
        return jsonify({'success': False, 'message': 'Email address required.'}), 400

    member = CommunityMember.query.filter_by(email=email).first()
    if member:
        member.newsletter_opt_in = False
        member.event_alerts_opt_in = False
        member.add_participation("unsubscribed", {"date": datetime.now(timezone.utc).isoformat()})

    sub = NewsletterSubscriber.query.filter_by(email=email).first()
    if sub:
        sub.is_active = False
        sub.unsubscribed_at = datetime.now(timezone.utc)

    db.session.commit()

    return jsonify({
        'success': True,
        'message': f'You have successfully unsubscribed {email} from updates.'
    }), 200


@community_bp.route('/community/events', methods=['GET'])
def list_events():
    """Lists community events and workshops."""
    events = CommunityEvent.query.order_by(CommunityEvent.created_at.desc()).all()
    return jsonify({
        'success': True,
        'events': [ev.to_dict() for ev in events]
    }), 200


@community_bp.route('/community/events/<slug>/register', methods=['POST'])
def register_for_event(slug):
    """RSVP / Register for a community event."""
    event = CommunityEvent.query.filter_by(slug=slug).first()
    if not event:
        return jsonify({'success': False, 'message': 'Event not found.'}), 404

    data = request.get_json(silent=True) or {}
    email = data.get('email', '').strip().lower()
    name = data.get('name', '').strip()

    if not email or not name:
        return jsonify({'success': False, 'message': 'Name and email are required to register.'}), 400

    event.registered_count = (event.registered_count or 0) + 1
    
    # Check if member exists or create
    member = CommunityMember.query.filter_by(email=email).first()
    if member:
        member.add_participation("event_registered", {
            "slug": event.slug,
            "title": event.title,
            "date": event.date_time_text
        })

    db.session.commit()

    return jsonify({
        'success': True,
        'message': f"Registered for '{event.title}'. See you there!",
        'event': event.to_dict()
    }), 200
