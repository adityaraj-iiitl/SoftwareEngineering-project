import hashlib
import json
import math
import os
import uuid
from datetime import datetime, timezone, timedelta
from pathlib import Path
from flask import Blueprint, request, jsonify, send_file, current_app
from werkzeug.utils import secure_filename

from app.extensions import db
from app.models.models import (
    AssistanceRequest, AssistanceStatusHistory, ASSISTANCE_STATUSES,
    VolunteerApplication, VolunteerAssignment,
    FoodDonation, FoodDemand, FoodAllocation,
    DocumentUpload, CrisisAlert, CrisisResponse,
)
from app.routes.admin_routes import admin_required

assistance_bp = Blueprint('assistance', __name__)

ALLOWED_DOCUMENTS = {
    'application/pdf': '.pdf',
    'image/jpeg': '.jpg',
    'image/png': '.png',
}


def _request_ref(prefix):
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


@assistance_bp.route('/assistance-requests', methods=['POST'])
def create_assistance_request():
    data = request.get_json(silent=True) or {}
    name = str(data.get('name') or '').strip()
    category = str(data.get('category') or '').strip()
    description = str(data.get('description') or '').strip()
    if not name or not category or len(description) < 10:
        return jsonify({
            'success': False,
            'message': 'Name, assistance category, and a description of at least 10 characters are required.'
        }), 400

    item = AssistanceRequest(
        request_ref=_request_ref('REQ'),
        name=name,
        email=str(data.get('email') or '').strip() or None,
        phone=str(data.get('phone') or '').strip() or None,
        category=category[:60],
        description=description,
        city=str(data.get('city') or '').strip() or None,
        area=str(data.get('area') or '').strip() or None,
        approximate_lat=data.get('latitude'),
        approximate_lon=data.get('longitude'),
        urgency=str(data.get('urgency') or 'standard').lower(),
    )
    db.session.add(item)
    db.session.flush()
    db.session.add(AssistanceStatusHistory(
        request_id=item.id,
        from_status=None,
        to_status='Submitted',
        actor='Beneficiary',
        notes='Request submitted.',
    ))
    db.session.commit()
    return jsonify({
        'success': True,
        'message': 'Your assistance request has been submitted.',
        'request': item.to_dict(include_history=True),
    }), 201


@assistance_bp.route('/assistance-requests', methods=['GET'])
@admin_required
def list_assistance_requests():
    category = request.args.get('category')
    status = request.args.get('status')
    urgency = request.args.get('urgency')
    query = AssistanceRequest.query
    if category:
        query = query.filter_by(category=category)
    if status:
        query = query.filter_by(status=status)
    if urgency:
        query = query.filter_by(urgency=urgency)
    items = query.order_by(AssistanceRequest.created_at.desc()).all()
    return jsonify({'success': True, 'requests': [
        item.to_dict(include_history=True) for item in items
    ]})


@assistance_bp.route('/assistance-requests/track', methods=['GET'])
def track_assistance_request():
    request_ref = str(request.args.get('ref') or '').strip()
    if not request_ref:
        return jsonify({'success': False, 'message': 'Request reference is required.'}), 400
    item = AssistanceRequest.query.filter_by(request_ref=request_ref).first()
    if not item:
        return jsonify({'success': False, 'message': 'Assistance request was not found.'}), 404
    return jsonify({'success': True, 'request': item.to_dict(include_history=True)})


@assistance_bp.route('/assistance-requests/<int:request_id>/status', methods=['PATCH'])
@admin_required
def update_assistance_status(request_id):
    item = db.session.get(AssistanceRequest, request_id)
    if not item:
        return jsonify({'success': False, 'message': 'Assistance request not found.'}), 404
    data = request.get_json(silent=True) or {}
    new_status = str(data.get('status') or '').strip()
    if new_status not in ASSISTANCE_STATUSES:
        return jsonify({'success': False, 'message': 'Invalid assistance status.'}), 400
    if new_status != item.status:
        old_status = item.status
        item.status = new_status
        db.session.add(AssistanceStatusHistory(
            request_id=item.id,
            from_status=old_status,
            to_status=new_status,
            actor=request.current_admin.full_name,
            notes=str(data.get('notes') or '').strip() or None,
        ))
    db.session.commit()
    return jsonify({'success': True, 'request': item.to_dict(include_history=True)})


@assistance_bp.route('/assistance-requests/<int:request_id>/feedback', methods=['POST'])
def submit_assistance_feedback(request_id):
    item = db.session.get(AssistanceRequest, request_id)
    if not item:
        return jsonify({'success': False, 'message': 'Assistance request not found.'}), 404
    data = request.get_json(silent=True) or {}
    rating = int(data.get('rating') or 0)
    if rating < 1 or rating > 5:
        return jsonify({'success': False, 'message': 'Rating must be between 1 and 5.'}), 400
    item.feedback_rating = rating
    item.feedback_comment = str(data.get('comment') or '').strip()[:2000] or None
    db.session.commit()
    return jsonify({'success': True, 'request': item.to_dict(include_history=True)})


@assistance_bp.route('/assistance-requests/<int:request_id>/delivery-confirmation', methods=['POST'])
def confirm_assistance_delivery(request_id):
    item = db.session.get(AssistanceRequest, request_id)
    if not item:
        return jsonify({'success': False, 'message': 'Assistance request not found.'}), 404
    data = request.get_json(silent=True) or {}
    item.delivered_confirmed = bool(data.get('confirmed'))
    if item.delivered_confirmed:
        item.delivered_at = datetime.now(timezone.utc)
        item.status = 'Assistance Delivered'
        db.session.add(AssistanceStatusHistory(
            request_id=item.id,
            from_status='Assistance In Progress',
            to_status='Assistance Delivered',
            actor='Beneficiary',
            notes='Beneficiary confirmed delivery.',
        ))
    db.session.commit()
    return jsonify({'success': True, 'request': item.to_dict(include_history=True)})


@assistance_bp.route('/assistance-requests/<int:request_id>/volunteers', methods=['GET'])
@admin_required
def recommend_volunteers(request_id):
    item = db.session.get(AssistanceRequest, request_id)
    if not item:
        return jsonify({'success': False, 'message': 'Assistance request not found.'}), 404

    matches = []
    for volunteer in VolunteerApplication.query.filter_by(status='approved').all():
        skill_text = f"{volunteer.interest or ''} {volunteer.message or ''}".lower()
        category = item.category.lower()
        skill_score = 100.0 if category in skill_text else (
            65.0 if any(word in skill_text for word in category.split()) else 25.0
        )
        location_score = 100.0 if (
            volunteer.city and item.city and volunteer.city.lower() == item.city.lower()
        ) else 55.0
        availability_text = (volunteer.availability or '').lower()
        availability_score = 85.0 if 'weekend' in availability_text or 'flexible' in availability_text else 65.0
        experience_score = 70.0
        workload = VolunteerAssignment.query.filter(
            VolunteerAssignment.volunteer_application_id == volunteer.id,
            VolunteerAssignment.status.in_(['Assigned', 'Accepted', 'In Progress'])
        ).count()
        workload_score = max(0.0, 100.0 - (workload * 25.0))
        score = round(
            0.35 * skill_score + 0.25 * location_score + 0.20 * availability_score +
            0.10 * experience_score + 0.10 * workload_score, 1
        )
        matches.append({
            'volunteer': volunteer.to_dict(),
            'score': score,
            'components': {
                'skill': round(skill_score),
                'location': round(location_score),
                'availability': round(availability_score),
                'experience': round(experience_score),
                'workload': round(workload_score),
            },
        })
    matches.sort(key=lambda match: match['score'], reverse=True)
    return jsonify({'success': True, 'recommendations': matches})


@assistance_bp.route('/assistance-requests/<int:request_id>/assign', methods=['POST'])
@admin_required
def assign_volunteer(request_id):
    item = db.session.get(AssistanceRequest, request_id)
    if not item:
        return jsonify({'success': False, 'message': 'Assistance request not found.'}), 404
    data = request.get_json(silent=True) or {}
    volunteer_id = data.get('volunteerId')
    if not volunteer_id:
        return jsonify({'success': False, 'message': 'volunteerId is required.'}), 400
    volunteer = db.session.get(VolunteerApplication, volunteer_id)
    if not volunteer:
        return jsonify({'success': False, 'message': 'Volunteer not found.'}), 404
    existing = VolunteerAssignment.query.filter_by(
        volunteer_application_id=volunteer_id,
        request_id=request_id,
    ).first()
    if existing:
        return jsonify({'success': False, 'message': 'This volunteer is already assigned to the request.'}), 409

    assignment = VolunteerAssignment(
        volunteer_application_id=volunteer.id,
        request_id=item.id,
        match_score=float(data.get('matchScore') or 0),
        assigned_by=request.current_admin.full_name,
    )
    db.session.add(assignment)
    item.status = 'Volunteer Assigned'
    db.session.add(AssistanceStatusHistory(
        request_id=item.id,
        from_status='Approved',
        to_status='Volunteer Assigned',
        actor=request.current_admin.full_name,
        notes=f"Assigned volunteer {volunteer.name}.",
    ))
    db.session.commit()
    return jsonify({'success': True, 'assignment': {
        'id': assignment.id,
        'volunteerId': volunteer.id,
        'requestId': item.id,
        'matchScore': assignment.match_score,
        'status': assignment.status,
    }}), 201


@assistance_bp.route('/volunteer-assignments/<int:assignment_id>/response', methods=['PATCH'])
def respond_volunteer_assignment(assignment_id):
    assignment = db.session.get(VolunteerAssignment, assignment_id)
    if not assignment:
        return jsonify({'success': False, 'message': 'Assignment not found.'}), 404
    data = request.get_json(silent=True) or {}
    status = str(data.get('status') or '').strip()
    if status not in ('Accepted', 'Rejected', 'In Progress', 'Completed'):
        return jsonify({'success': False, 'message': 'Invalid assignment status.'}), 400
    assignment.status = status
    if status == 'Accepted':
        assignment.accepted_at = datetime.now(timezone.utc)
    if status == 'Completed':
        assignment.completed_at = datetime.now(timezone.utc)
        request_item = db.session.get(AssistanceRequest, assignment.request_id)
        if request_item:
            request_item.status = 'Assistance Delivered'
            db.session.add(AssistanceStatusHistory(
                request_id=request_item.id,
                from_status='Assistance In Progress',
                to_status='Assistance Delivered',
                actor='Volunteer',
                notes='Volunteer completed assigned assistance.',
            ))
    db.session.commit()
    return jsonify({'success': True, 'assignment': {
        'id': assignment.id,
        'status': assignment.status,
        'completedAt': assignment.completed_at.isoformat() if assignment.completed_at else None,
    }})


@assistance_bp.route('/food/donations', methods=['POST'])
@admin_required
def register_food_donation():
    data = request.get_json(silent=True) or {}
    required = ('donorName', 'contact', 'foodCategory', 'quantity', 'pickupLocation')
    if any(not data.get(field) for field in required):
        return jsonify({'success': False, 'message': 'Donor, contact, category, quantity, and pickup location are required.'}), 400
    safe_until = None
    if data.get('safeUseUntil'):
        try:
            safe_until = datetime.fromisoformat(str(data['safeUseUntil']).replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'success': False, 'message': 'safeUseUntil must be an ISO-8601 date.'}), 400
    item = FoodDonation(
        donation_ref=_request_ref('FD'),
        donor_name=str(data['donorName'])[:100],
        contact=str(data['contact'])[:120],
        food_category=str(data['foodCategory'])[:80],
        quantity=int(data['quantity']),
        unit=str(data.get('unit') or 'packs')[:20],
        pickup_location=str(data['pickupLocation'])[:150],
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        storage_requirements=str(data.get('storageRequirements') or '')[:150] or None,
        safe_use_until=safe_until,
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({'success': True, 'donation': item.to_dict()}), 201


@assistance_bp.route('/food/donations', methods=['GET'])
@admin_required
def list_food_donations():
    items = FoodDonation.query.order_by(FoodDonation.created_at.desc()).all()
    return jsonify({'success': True, 'donations': [item.to_dict() for item in items]})


@assistance_bp.route('/food/demands', methods=['POST'])
@admin_required
def register_food_demand():
    data = request.get_json(silent=True) or {}
    required = ('centreName', 'requiredQuantity', 'beneficiaryCount', 'location')
    if any(not data.get(field) for field in required):
        return jsonify({'success': False, 'message': 'Centre, required quantity, beneficiary count, and location are required.'}), 400
    required_by = None
    if data.get('requiredBy'):
        try:
            required_by = datetime.fromisoformat(str(data['requiredBy']).replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'success': False, 'message': 'requiredBy must be an ISO-8601 date.'}), 400
    item = FoodDemand(
        demand_ref=_request_ref('DM'),
        centre_name=str(data['centreName'])[:100],
        required_quantity=int(data['requiredQuantity']),
        unit=str(data.get('unit') or 'packs')[:20],
        beneficiary_count=int(data['beneficiaryCount']),
        location=str(data['location'])[:150],
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        priority=str(data.get('priority') or 'normal').lower(),
        required_by=required_by,
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({'success': True, 'demand': item.to_dict()}), 201


@assistance_bp.route('/food/demands', methods=['GET'])
@admin_required
def list_food_demands():
    items = FoodDemand.query.order_by(FoodDemand.created_at.desc()).all()
    return jsonify({'success': True, 'demands': [item.to_dict() for item in items]})


@assistance_bp.route('/food/allocations/suggest', methods=['GET'])
@admin_required
def suggest_food_allocations():
    suggestions = []
    for demand in FoodDemand.query.filter_by(status='Open').all():
        for donation in FoodDonation.query.filter_by(status='Available').all():
            distance = _distance_km(
                demand.latitude, demand.longitude, donation.latitude, donation.longitude
            )
            distance_score = 100 if distance is None else max(0, 100 - min(distance, 100))
            quantity_score = 100 if donation.quantity >= demand.required_quantity else (
                100 * donation.quantity / max(demand.required_quantity, 1)
            )
            priority_score = {'critical': 100, 'high': 85, 'normal': 60, 'low': 40}.get(demand.priority, 60)
            expiry_score = 100
            if donation.safe_use_until:
                safe_until = donation.safe_use_until
                if safe_until.tzinfo is not None:
                    safe_until = safe_until.astimezone(timezone.utc).replace(tzinfo=None)
                remaining = safe_until - datetime.now(timezone.utc).replace(tzinfo=None)
                if remaining.total_seconds() <= 0:
                    expiry_score = 0
                elif remaining < timedelta(hours=24):
                    expiry_score = 50
            score = round(0.35 * distance_score + 0.30 * quantity_score +
                          0.20 * priority_score + 0.15 * expiry_score, 1)
            suggestions.append({
                'demandId': demand.id,
                'demandRef': demand.demand_ref,
                'donationId': donation.id,
                'donationRef': donation.donation_ref,
                'quantityAvailable': donation.quantity,
                'quantityRequested': demand.required_quantity,
                'distanceKm': round(distance, 1) if distance is not None else None,
                'matchScore': score,
            })
    suggestions.sort(key=lambda item: item['matchScore'], reverse=True)
    return jsonify({'success': True, 'suggestions': suggestions})


@assistance_bp.route('/food/allocations', methods=['POST'])
@admin_required
def create_food_allocation():
    data = request.get_json(silent=True) or {}
    donation = db.session.get(FoodDonation, data.get('donationId'))
    demand = db.session.get(FoodDemand, data.get('demandId'))
    if not donation or not demand:
        return jsonify({'success': False, 'message': 'Donation or demand not found.'}), 404
    quantity = int(data.get('quantity') or 0)
    if quantity <= 0 or quantity > donation.quantity:
        return jsonify({'success': False, 'message': 'Quantity must be positive and not exceed available stock.'}), 400
    allocation = FoodAllocation(
        donation_id=donation.id,
        demand_id=demand.id,
        quantity=quantity,
        match_score=float(data.get('matchScore') or 0),
        allocated_by=request.current_admin.full_name,
    )
    donation.quantity -= quantity
    if donation.quantity == 0:
        donation.status = 'Allocated'
    demand.status = 'Allocated'
    db.session.add_all([allocation, donation, demand])
    db.session.commit()
    return jsonify({'success': True, 'allocation': {
        'id': allocation.id,
        'donationId': donation.id,
        'demandId': demand.id,
        'quantity': quantity,
        'matchScore': allocation.match_score,
        'status': allocation.status,
    }}), 201


@assistance_bp.route('/food/allocations/<int:allocation_id>/tracking', methods=['PATCH'])
@admin_required
def update_food_allocation_tracking(allocation_id):
    allocation = db.session.get(FoodAllocation, allocation_id)
    if not allocation:
        return jsonify({'success': False, 'message': 'Allocation not found.'}), 404
    data = request.get_json(silent=True) or {}
    status = str(data.get('status') or '').strip()
    allowed = ('Allocated', 'Collected', 'In Transit', 'Delivered', 'Rejected')
    if status not in allowed:
        return jsonify({'success': False, 'message': 'Invalid delivery status.'}), 400
    allocation.status = status
    if status == 'Collected':
        allocation.collected_at = datetime.now(timezone.utc)
    if status == 'Delivered':
        allocation.delivered_at = datetime.now(timezone.utc)
    allocation.delivery_notes = str(data.get('notes') or '').strip()[:2000] or allocation.delivery_notes
    if data.get('volunteerId'):
        allocation.volunteer_application_id = int(data['volunteerId'])
    db.session.commit()
    return jsonify({'success': True, 'allocation': {
        'id': allocation.id,
        'status': allocation.status,
        'collectedAt': allocation.collected_at.isoformat() if allocation.collected_at else None,
        'deliveredAt': allocation.delivered_at.isoformat() if allocation.delivered_at else None,
    }})


@assistance_bp.route('/documents', methods=['POST'])
@admin_required
def upload_document():
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'A document file is required.'}), 400
    file = request.files['file']
    mime_type = file.mimetype
    if mime_type not in ALLOWED_DOCUMENTS:
        return jsonify({'success': False, 'message': 'Only PDF, JPG, and PNG documents are allowed.'}), 400
    file.seek(0, os.SEEK_END)
    size = file.tell()
    file.seek(0)
    if size > 10 * 1024 * 1024:
        return jsonify({'success': False, 'message': 'Document size must not exceed 10 MB.'}), 400
    file_bytes = file.read()
    digest = hashlib.sha256(file_bytes).hexdigest()
    duplicate = DocumentUpload.query.filter_by(sha256=digest).first()
    extracted_text = None
    try:
        if mime_type.startswith('image/'):
            from PIL import Image
            from io import BytesIO
            import pytesseract
            image = Image.open(BytesIO(file_bytes))
            extracted_text = pytesseract.image_to_string(image)[:10000].strip() or None
        elif mime_type == 'application/pdf':
            from io import BytesIO
            from PyPDF2 import PdfReader
            reader = PdfReader(BytesIO(file_bytes))
            extracted_text = '\n'.join(
                page.extract_text() or '' for page in reader.pages
            )[:10000].strip() or None
    except Exception:
        extracted_text = None
    observations = 'Potential duplicate.' if duplicate else 'File integrity and format validated.'
    if extracted_text:
        observations += ' OCR text extracted; administrator review remains required.'
    else:
        observations += ' OCR text unavailable; manual/document tool review is required.'

    configured_upload_dir = current_app.config.get('DOCUMENT_UPLOAD_DIR')
    upload_dir = (Path(configured_upload_dir) if configured_upload_dir else
                  Path(current_app.root_path).parent / 'uploads' / 'documents')
    upload_dir.mkdir(parents=True, exist_ok=True)
    document_ref = _request_ref('DOC')
    filename = f"{document_ref}{ALLOWED_DOCUMENTS[mime_type]}"
    stored_path = upload_dir / secure_filename(filename)
    stored_path.write_bytes(file_bytes)

    item = DocumentUpload(
        document_ref=document_ref,
        request_id=request.form.get('requestId') or None,
        applicant_name=str(request.form.get('applicantName') or '').strip() or 'Unknown applicant',
        document_category=str(request.form.get('documentCategory') or 'Supporting document')[:80],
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
    return jsonify({'success': True, 'document': item.to_dict(include_path=True)}), 201


@assistance_bp.route('/documents', methods=['GET'])
@admin_required
def list_documents():
    items = DocumentUpload.query.order_by(DocumentUpload.created_at.desc()).all()
    return jsonify({'success': True, 'documents': [item.to_dict(include_path=True) for item in items]})


@assistance_bp.route('/documents/<int:document_id>/review', methods=['PATCH'])
@admin_required
def review_document(document_id):
    item = db.session.get(DocumentUpload, document_id)
    if not item:
        return jsonify({'success': False, 'message': 'Document not found.'}), 404
    data = request.get_json(silent=True) or {}
    status = str(data.get('verificationStatus') or '')
    if status not in ('Approved by Administrator', 'Rejected by Administrator', 'Requires Manual Verification'):
        return jsonify({'success': False, 'message': 'Invalid verification status.'}), 400
    item.verification_status = status
    item.reviewed_by = request.current_admin.full_name
    item.reviewed_at = datetime.now(timezone.utc)
    db.session.commit()
    return jsonify({'success': True, 'document': item.to_dict(include_path=True)})


@assistance_bp.route('/documents/<int:document_id>/download', methods=['GET'])
@admin_required
def download_document(document_id):
    item = db.session.get(DocumentUpload, document_id)
    if not item:
        return jsonify({'success': False, 'message': 'Document not found.'}), 404
    if not os.path.isfile(item.stored_path):
        return jsonify({'success': False, 'message': 'Stored document is unavailable.'}), 404
    return send_file(item.stored_path, mimetype=item.mime_type,
                     download_name=item.original_filename, as_attachment=False)


@assistance_bp.route('/crisis-alerts/detect', methods=['POST'])
@admin_required
def detect_crises():
    now = datetime.now(timezone.utc)
    start = now - timedelta(days=7)
    previous_start = now - timedelta(days=14)
    alerts_created = []
    categories = ['Food assistance', 'Healthcare assistance', 'Emergency assistance',
                  'Education assistance', 'Financial assistance', 'Shelter assistance']
    for category in categories:
        recent = AssistanceRequest.query.filter(
            AssistanceRequest.category.ilike(category),
            AssistanceRequest.created_at >= start,
        ).count()
        previous = AssistanceRequest.query.filter(
            AssistanceRequest.category.ilike(category),
            AssistanceRequest.created_at >= previous_start,
            AssistanceRequest.created_at < start,
        ).count()
        baseline = max(previous, 2)
        increase = recent - previous
        rate = round((increase / baseline) * 100, 1)
        if recent >= 3 and (recent >= baseline * 1.5 or recent >= 5):
            severity_score = min(100, recent * 8 + max(0, increase) * 5)
            severity = 'Low' if severity_score < 35 else 'Moderate' if severity_score < 60 else 'High' if severity_score < 80 else 'Critical'
            existing = CrisisAlert.query.filter(
                CrisisAlert.category == category,
                CrisisAlert.status.in_(['Detected', 'Confirmed']),
                CrisisAlert.created_at >= now - timedelta(days=1),
            ).first()
            if existing:
                continue
            alert = CrisisAlert(
                alert_ref=_request_ref('CRS'),
                title=f"Potential {category.lower()} surge",
                category=category,
                severity=severity,
                severity_score=severity_score,
                indicators_json=json.dumps({
                    'recentRequests': recent,
                    'previousPeriodRequests': previous,
                    'increase': increase,
                    'increasePercent': rate,
                    'model': '7-day moving baseline',
                    'predictionStatus': 'Experimental baseline, not a trained ML prediction',
                }),
            )
            db.session.add(alert)
            alerts_created.append(alert)
    db.session.commit()
    return jsonify({
        'success': True,
        'alerts': [alert.to_dict() for alert in alerts_created],
        'disclaimer': 'Alerts are statistical indicators. Confirmed emergencies require human review.',
    })


@assistance_bp.route('/crisis-alerts', methods=['GET'])
@admin_required
def list_crisis_alerts():
    items = CrisisAlert.query.order_by(CrisisAlert.created_at.desc()).all()
    return jsonify({'success': True, 'alerts': [item.to_dict() for item in items]})


@assistance_bp.route('/crisis-alerts/<int:alert_id>/review', methods=['PATCH'])
@admin_required
def review_crisis_alert(alert_id):
    item = db.session.get(CrisisAlert, alert_id)
    if not item:
        return jsonify({'success': False, 'message': 'Crisis alert not found.'}), 404
    data = request.get_json(silent=True) or {}
    if data.get('confirmed') is True:
        item.confirmed = True
        item.status = 'Confirmed'
    elif data.get('dismissed') is True:
        item.dismissed = True
        item.status = 'Dismissed'
    elif data.get('status'):
        item.status = str(data['status'])[:30]
    db.session.commit()
    return jsonify({'success': True, 'alert': item.to_dict()})


@assistance_bp.route('/crisis-responses', methods=['POST'])
@admin_required
def create_crisis_response():
    data = request.get_json(silent=True) or {}
    alert_id = data.get('alertId')
    alert = db.session.get(CrisisAlert, alert_id)
    if not alert:
        return jsonify({'success': False, 'message': 'Crisis alert not found.'}), 404
    title = str(data.get('title') or alert.title).strip()[:150]
    operation = CrisisResponse(
        alert_id=alert.id,
        operation_ref=_request_ref('OPS'),
        title=title,
        priority=str(data.get('priority') or 'high').lower(),
        progress_percent=0,
        assigned_volunteer_ids_json=json.dumps(data.get('volunteerIds') or []),
        resources_json=json.dumps(data.get('resources') or {}),
        notes=str(data.get('notes') or '').strip() or None,
        created_by=request.current_admin.full_name,
    )
    alert.status = 'Response Active'
    db.session.add(operation)
    db.session.commit()
    return jsonify({'success': True, 'operation': {
        'id': operation.id,
        'operationRef': operation.operation_ref,
        'title': operation.title,
        'priority': operation.priority,
        'status': operation.status,
        'progressPercent': operation.progress_percent,
    }}), 201


@assistance_bp.route('/crisis-responses', methods=['GET'])
@admin_required
def list_crisis_responses():
    items = CrisisResponse.query.order_by(CrisisResponse.created_at.desc()).all()
    return jsonify({'success': True, 'operations': [{
        'id': item.id,
        'operationRef': item.operation_ref,
        'alertId': item.alert_id,
        'title': item.title,
        'priority': item.priority,
        'status': item.status,
        'progressPercent': item.progress_percent,
        'assignedVolunteerIds': json.loads(item.assigned_volunteer_ids_json or '[]'),
        'resources': json.loads(item.resources_json or '{}'),
        'notes': item.notes,
        'createdAt': item.created_at.isoformat() if item.created_at else None,
        'closedAt': item.closed_at.isoformat() if item.closed_at else None,
    } for item in items]})


@assistance_bp.route('/crisis-responses/<int:operation_id>', methods=['PATCH'])
@admin_required
def update_crisis_response(operation_id):
    operation = db.session.get(CrisisResponse, operation_id)
    if not operation:
        return jsonify({'success': False, 'message': 'Crisis response operation not found.'}), 404
    data = request.get_json(silent=True) or {}
    if 'status' in data:
        operation.status = str(data['status'])[:30]
    if 'progressPercent' in data:
        operation.progress_percent = max(0, min(100, int(data['progressPercent'])))
    if 'notes' in data:
        operation.notes = str(data['notes'])[:2000]
    if 'resources' in data:
        operation.resources_json = json.dumps(data['resources'])
    if 'volunteerIds' in data:
        operation.assigned_volunteer_ids_json = json.dumps(data['volunteerIds'])
    if operation.status == 'Closed':
        operation.closed_at = datetime.now(timezone.utc)
        alert = db.session.get(CrisisAlert, operation.alert_id)
        if alert:
            alert.status = 'Closed'
    db.session.commit()
    return jsonify({'success': True, 'operation': {
        'id': operation.id,
        'status': operation.status,
        'progressPercent': operation.progress_percent,
        'closedAt': operation.closed_at.isoformat() if operation.closed_at else None,
    }})


@assistance_bp.route('/impact-map', methods=['GET'])
@admin_required
def impact_map():
    requests = AssistanceRequest.query.filter(
        AssistanceRequest.approximate_lat.isnot(None),
        AssistanceRequest.approximate_lon.isnot(None),
    ).all()
    food_donations = FoodDonation.query.filter(
        FoodDonation.latitude.isnot(None),
        FoodDonation.longitude.isnot(None),
    ).all()
    food_demands = FoodDemand.query.filter(
        FoodDemand.latitude.isnot(None),
        FoodDemand.longitude.isnot(None),
    ).all()
    crises = CrisisAlert.query.filter(
        CrisisAlert.latitude.isnot(None),
        CrisisAlert.longitude.isnot(None),
    ).all()
    return jsonify({
        'success': True,
        'map': {
            'assistanceRequests': [item.to_dict() for item in requests],
            'foodDonations': [item.to_dict() for item in food_donations],
            'foodDemands': [item.to_dict() for item in food_demands],
            'crisisAlerts': [item.to_dict() for item in crises],
        },
    })
