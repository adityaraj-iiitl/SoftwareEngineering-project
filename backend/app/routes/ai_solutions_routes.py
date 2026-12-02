"""
Authenticated AI Solutions Workspace Routes
Provides JWT-protected endpoints for all 6 Karunam AI Solutions modules:
1. AI Social Assistance
2. Smart Volunteer Matching
3. Social Crisis Intelligence
4. AI Document Verification
5. Intelligent Food Distribution
6. Social Impact Analytics
"""

import hashlib
import math
import os
import uuid
from datetime import datetime, timezone, timedelta
from pathlib import Path
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename

from app.extensions import db
from app.models.models import (
    AssistanceRequest,
    AssistanceStatusHistory,
    Campaign,
    CrisisAlert,
    DocumentUpload,
    DonationReceipt,
    FoodDemand,
    FoodDonation,
    FoodAllocation,
    VolunteerApplication,
    CommunityMember,
)
from app.routes.auth_routes import auth_required

ai_solutions_bp = Blueprint('ai_solutions', __name__)

ALLOWED_DOCUMENTS = {
    'application/pdf': '.pdf',
    'image/jpeg': '.jpg',
    'image/png': '.png',
}


def _ref(prefix):
    return f"{prefix}-{uuid.uuid4().hex[:10].upper()}"


def _distance_km(lat1, lon1, lat2, lon2):
    if None in (lat1, lon1, lat2, lon2):
        return None
    radius = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlon / 2) ** 2
    return radius * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


@ai_solutions_bp.route('/ai-solutions/overview', methods=['GET'])
@auth_required
def overview():
    user = request.current_user
    open_requests = AssistanceRequest.query.filter(
        AssistanceRequest.status.in_(['Submitted', 'Under Review', 'Approved', 'Volunteer Assigned', 'Assistance In Progress'])
    ).count()
    active_volunteers = VolunteerApplication.query.filter_by(status='approved').count()
    active_crises = CrisisAlert.query.filter(
        CrisisAlert.status.in_(['Detected', 'Confirmed', 'Response Active']),
        CrisisAlert.dismissed.is_(False),
    ).count()
    food_available = db.session.query(db.func.sum(FoodDonation.quantity)).filter(
        FoodDonation.status == 'Available'
    ).scalar() or 0
    docs_count = DocumentUpload.query.count()
    donations_sum = db.session.query(db.func.sum(DonationReceipt.amount)).scalar() or 0.0

    return jsonify({
        'success': True,
        'user': user.to_dict(),
        'summary': {
            'openAssistanceRequests': open_requests,
            'approvedVolunteers': active_volunteers,
            'activeCrisisAlerts': active_crises,
            'availableFoodUnits': int(food_available),
            'documentsProcessed': docs_count,
            'totalFundsRaised': float(donations_sum),
        },
    }), 200


@ai_solutions_bp.route('/ai-solutions/assistance', methods=['GET'])
@auth_required
def list_user_assistance():
    user = request.current_user
    if user.role in ('volunteer', 'admin'):
        items = AssistanceRequest.query.order_by(AssistanceRequest.created_at.desc()).limit(25).all()
    else:
        items = (
            AssistanceRequest.query
            .filter(db.func.lower(AssistanceRequest.email) == user.email.lower())
            .order_by(AssistanceRequest.created_at.desc())
            .all()
        )
    return jsonify({
        'success': True,
        'requests': [item.to_dict(include_history=True) for item in items],
    }), 200


@ai_solutions_bp.route('/ai-solutions/assistance', methods=['POST'])
@auth_required
def submit_ai_assistance():
    user = request.current_user
    data = request.get_json(silent=True) or {}
    category = str(data.get('category') or 'General').strip()[:60]
    description = str(data.get('description') or '').strip()
    city = str(data.get('city') or '').strip() or None
    area = str(data.get('area') or '').strip() or None
    urgency = str(data.get('urgency') or 'standard').strip().lower()

    if len(description) < 10:
        return jsonify({'success': False, 'message': 'Please describe your need in at least 10 characters.'}), 400

    # Lightweight deterministic AI triage boost on urgent keywords
    lowered = description.lower()
    if any(k in lowered for k in ('emergency', 'urgent', 'hospital', 'hungry', 'starving', 'crisis', 'bleeding', 'homeless')):
        if urgency == 'standard':
            urgency = 'high'

    item = AssistanceRequest(
        request_ref=_ref('REQ'),
        name=user.full_name,
        email=user.email,
        phone=user.phone,
        category=category,
        description=description,
        city=city,
        area=area,
        urgency=urgency if urgency in ('standard', 'high', 'critical', 'crisis') else 'standard',
    )
    db.session.add(item)
    db.session.flush()
    db.session.add(AssistanceStatusHistory(
        request_id=item.id,
        from_status=None,
        to_status='Submitted',
        actor=user.full_name,
        notes='Submitted and triaged through authenticated AI Social Assistance.',
    ))
    db.session.commit()
    return jsonify({
        'success': True,
        'message': f'Assistance request {item.request_ref} created with {item.urgency} triage priority.',
        'request': item.to_dict(include_history=True),
    }), 201


@ai_solutions_bp.route('/ai-solutions/volunteering', methods=['GET'])
@auth_required
def smart_volunteer_matching():
    city_filter = (request.args.get('city') or '').strip().lower()
    category_filter = (request.args.get('category') or '').strip().lower()

    volunteers = VolunteerApplication.query.filter_by(status='approved').all()
    if not volunteers:
        volunteers = VolunteerApplication.query.order_by(VolunteerApplication.created_at.desc()).limit(10).all()

    open_requests = AssistanceRequest.query.filter(
        AssistanceRequest.status.in_(['Submitted', 'Under Review', 'Approved'])
    ).order_by(AssistanceRequest.created_at.desc()).limit(8).all()

    matches = []
    for vol in volunteers:
        if city_filter and (vol.city or '').lower() != city_filter:
            continue
        skill_text = f"{vol.interest or ''} {vol.message or ''}".lower()
        skill_score = 92 if (not category_filter or category_filter in skill_text) else 58
        loc_score = 96 if (city_filter and (vol.city or '').lower() == city_filter) else 74
        avail_score = 88 if ('weekend' in (vol.availability or '').lower() or 'flexible' in (vol.availability or '').lower()) else 68
        overall = round(0.45 * skill_score + 0.30 * loc_score + 0.25 * avail_score, 1)
        matches.append({
            'id': vol.id,
            'name': vol.name,
            'city': vol.city or 'Uttar Pradesh',
            'interest': vol.interest,
            'availability': vol.availability or 'Flexible',
            'status': vol.status,
            'matchScore': overall,
            'components': {
                'skillFit': skill_score,
                'proximity': loc_score,
                'availability': avail_score,
            },
        })

    matches.sort(key=lambda m: m['matchScore'], reverse=True)
    return jsonify({
        'success': True,
        'role': request.current_user.role,
        'matches': matches[:12],
        'openNeeds': [
            {
                'id': r.id,
                'requestRef': r.request_ref,
                'category': r.category,
                'city': r.city or 'Kanpur',
                'urgency': r.urgency,
                'status': r.status,
            }
            for r in open_requests
        ],
    }), 200


@ai_solutions_bp.route('/ai-solutions/crisis', methods=['GET'])
@auth_required
def crisis_intelligence():
    alerts = CrisisAlert.query.filter(CrisisAlert.dismissed.is_(False)).order_by(
        CrisisAlert.severity_score.desc(),
        CrisisAlert.created_at.desc(),
    ).all()

    now = datetime.now(timezone.utc)
    recent_window = now - timedelta(days=7)
    urgent_requests = AssistanceRequest.query.filter(
        AssistanceRequest.urgency.in_(['high', 'critical', 'crisis']),
        AssistanceRequest.created_at >= recent_window,
    ).count()

    return jsonify({
        'success': True,
        'alerts': [a.to_dict() for a in alerts],
        'signals': {
            'urgentRequestsLast7Days': urgent_requests,
            'activeAlertCount': len([a for a in alerts if a.status in ('Detected', 'Confirmed', 'Response Active')]),
            'model': '7-day moving baseline anomaly detector',
        },
    }), 200


@ai_solutions_bp.route('/ai-solutions/documents', methods=['GET'])
@auth_required
def list_user_documents():
    user = request.current_user
    if user.role in ('volunteer', 'admin'):
        docs = DocumentUpload.query.order_by(DocumentUpload.created_at.desc()).limit(25).all()
    else:
        docs = (
            DocumentUpload.query
            .filter(db.func.lower(DocumentUpload.applicant_name) == user.full_name.lower())
            .order_by(DocumentUpload.created_at.desc())
            .all()
        )
    return jsonify({
        'success': True,
        'documents': [d.to_dict(include_path=False) for d in docs],
    }), 200


@ai_solutions_bp.route('/ai-solutions/documents', methods=['POST'])
@auth_required
def upload_user_document():
    user = request.current_user
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'Please attach a PDF, JPG, or PNG document.'}), 400
    file = request.files['file']
    mime_type = file.mimetype
    if mime_type not in ALLOWED_DOCUMENTS:
        return jsonify({'success': False, 'message': 'Only PDF, JPG, and PNG documents are supported.'}), 400

    file.seek(0, os.SEEK_END)
    size = file.tell()
    file.seek(0)
    if size <= 0 or size > 10 * 1024 * 1024:
        return jsonify({'success': False, 'message': 'Document must be between 1 byte and 10 MB.'}), 400

    file_bytes = file.read()
    digest = hashlib.sha256(file_bytes).hexdigest()
    duplicate = DocumentUpload.query.filter_by(sha256=digest).first()

    extracted_text = None
    try:
        if mime_type == 'application/pdf':
            from io import BytesIO
            from PyPDF2 import PdfReader
            reader = PdfReader(BytesIO(file_bytes))
            extracted_text = '\n'.join(p.extract_text() or '' for p in reader.pages)[:4000].strip() or None
        elif mime_type.startswith('image/'):
            from io import BytesIO
            from PIL import Image
            import pytesseract
            extracted_text = pytesseract.image_to_string(Image.open(BytesIO(file_bytes)))[:4000].strip() or None
    except Exception:
        extracted_text = None

    observations = 'Potential duplicate checksum detected.' if duplicate else 'SHA-256 integrity verified.'
    observations += ' OCR text extracted for reviewer verification.' if extracted_text else ' Queued for human document verification.'

    configured_upload_dir = current_app.config.get('DOCUMENT_UPLOAD_DIR')
    upload_dir = (
        Path(configured_upload_dir)
        if configured_upload_dir
        else Path(current_app.root_path).parent / 'uploads' / 'documents'
    )
    upload_dir.mkdir(parents=True, exist_ok=True)
    doc_ref = _ref('DOC')
    filename = f"{doc_ref}{ALLOWED_DOCUMENTS[mime_type]}"
    stored_path = upload_dir / secure_filename(filename)
    stored_path.write_bytes(file_bytes)

    item = DocumentUpload(
        document_ref=doc_ref,
        applicant_name=user.full_name,
        document_category=str(request.form.get('documentCategory') or 'Supporting Document')[:80],
        original_filename=secure_filename(file.filename or filename),
        stored_path=str(stored_path),
        mime_type=mime_type,
        file_size=size,
        sha256=digest,
        extracted_text=extracted_text,
        ai_observations=observations,
        verification_status='Potential Duplicate' if duplicate else 'Pending Review',
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({
        'success': True,
        'message': f'Document {item.document_ref} uploaded and queued for review.',
        'document': item.to_dict(include_path=False),
    }), 201


@ai_solutions_bp.route('/ai-solutions/food', methods=['GET'])
@auth_required
def food_distribution_intelligence():
    donations = FoodDonation.query.order_by(FoodDonation.created_at.desc()).limit(20).all()
    demands = FoodDemand.query.order_by(FoodDemand.created_at.desc()).limit(20).all()

    suggestions = []
    for demand in [d for d in demands if d.status == 'Open']:
        for donation in [s for s in donations if s.status == 'Available']:
            distance = _distance_km(demand.latitude, demand.longitude, donation.latitude, donation.longitude)
            dist_score = 100 if distance is None else max(0, 100 - min(distance, 100))
            qty_score = 100 if donation.quantity >= demand.required_quantity else (100 * donation.quantity / max(demand.required_quantity, 1))
            priority_score = {'critical': 100, 'high': 85, 'normal': 60, 'low': 40}.get(demand.priority, 60)
            score = round(0.40 * dist_score + 0.35 * qty_score + 0.25 * priority_score, 1)
            suggestions.append({
                'demandRef': demand.demand_ref,
                'centreName': demand.centre_name,
                'donationRef': donation.donation_ref,
                'donorName': donation.donor_name,
                'foodCategory': donation.food_category,
                'quantityAvailable': donation.quantity,
                'quantityRequested': demand.required_quantity,
                'distanceKm': round(distance, 1) if distance is not None else None,
                'matchScore': score,
            })
    suggestions.sort(key=lambda s: s['matchScore'], reverse=True)

    return jsonify({
        'success': True,
        'donations': [d.to_dict() for d in donations],
        'demands': [d.to_dict() for d in demands],
        'suggestions': suggestions[:12],
    }), 200


@ai_solutions_bp.route('/ai-solutions/analytics', methods=['GET'])
@auth_required
def impact_analytics():
    now = datetime.now(timezone.utc)
    months = {}
    for offset in range(5, -1, -1):
        year = now.year
        month_num = now.month - offset
        while month_num <= 0:
            month_num += 12
            year -= 1
        months[f"{year}-{month_num:02d}"] = {'assistance': 0, 'donations': 0.0, 'volunteers': 0}

    for item in AssistanceRequest.query.all():
        if item.created_at:
            key = f"{item.created_at.year}-{item.created_at.month:02d}"
            if key in months:
                months[key]['assistance'] += 1
    for item in DonationReceipt.query.filter_by(payment_status='completed').all():
        if item.created_at:
            key = f"{item.created_at.year}-{item.created_at.month:02d}"
            if key in months:
                months[key]['donations'] += float(item.amount or 0)
    for item in VolunteerApplication.query.all():
        if item.created_at:
            key = f"{item.created_at.year}-{item.created_at.month:02d}"
            if key in months:
                months[key]['volunteers'] += 1

    categories = {}
    for item in AssistanceRequest.query.all():
        categories[item.category] = categories.get(item.category, 0) + 1

    total_donations = db.session.query(db.func.sum(DonationReceipt.amount)).scalar() or 0.0
    delivered = AssistanceRequest.query.filter(
        AssistanceRequest.status.in_(['Assistance Delivered', 'Closed'])
    ).count()
    food_allocated = db.session.query(db.func.sum(FoodAllocation.quantity)).scalar() or 0

    return jsonify({
        'success': True,
        'analytics': {
            'monthly': [{'month': k, **v} for k, v in months.items()],
            'categories': categories,
            'totals': {
                'communityMembers': CommunityMember.query.count(),
                'peopleAssisted': delivered,
                'totalAssistanceRequests': AssistanceRequest.query.count(),
                'totalDonationsInr': float(total_donations),
                'activeCampaigns': Campaign.query.filter_by(is_active=True).count(),
                'foodUnitsAllocated': int(food_allocated),
            },
        },
    }), 200
