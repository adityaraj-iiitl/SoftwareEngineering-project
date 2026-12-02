import io
import csv
from datetime import datetime, timezone, timedelta
from functools import wraps
import jwt
from flask import Blueprint, request, jsonify, current_app, Response
from app.extensions import db
from app.models.models import (
    AdminUser,
    ContactMessage,
    VolunteerApplication,
    CounselingBooking,
    DonationReceipt,
    NewsletterSubscriber,
    Campaign,
    ImpactMetric,
    AuditLog,
    AIEnquiry,
    CommunityMember,
    AIChatSession,
    AIChatMessage,
    AssistanceRequest,
    VolunteerAssignment,
    FoodDonation,
    FoodDemand,
    FoodAllocation,
    DocumentUpload,
    CrisisAlert
)

admin_bp = Blueprint('admin', __name__)

def generate_admin_token(user):
    secret = current_app.config['JWT_SECRET_KEY']
    exp_hours = current_app.config.get('JWT_EXPIRATION_HOURS', 24)
    payload = {
        'sub': str(user.id),
        'username': user.username,
        'email': user.email,
        'role': user.role,
        'exp': datetime.now(timezone.utc) + timedelta(hours=exp_hours)
    }
    return jwt.encode(payload, secret, algorithm='HS256')

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'message': 'Authorization token is missing or malformed.'}), 401
        
        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, current_app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
            user_id = int(payload['sub'])
            user = db.session.get(AdminUser, user_id)
            if not user or not user.is_active:
                return jsonify({'success': False, 'message': 'Admin account not found or disabled.'}), 401
            request.current_admin = user
        except jwt.ExpiredSignatureError:
            return jsonify({'success': False, 'message': 'Session expired. Please log in again.'}), 401
        except jwt.InvalidTokenError as err:
            return jsonify({'success': False, 'message': f'Invalid authentication token: {str(err)}'}), 401

        return f(*args, **kwargs)
    return decorated

@admin_bp.route('/admin/login', methods=['POST'])
def admin_login():
    data = request.get_json(silent=True) or {}
    username_or_email = (data.get('username') or data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not username_or_email or not password:
        return jsonify({'success': False, 'message': 'Username/email and password are required.'}), 400

    user = AdminUser.query.filter(
        (AdminUser.username.ilike(username_or_email)) | (AdminUser.email.ilike(username_or_email))
    ).first()

    if not user or not user.check_password(password):
        return jsonify({'success': False, 'message': 'Invalid credentials.'}), 401

    if not user.is_active:
        return jsonify({'success': False, 'message': 'This account has been deactivated.'}), 403

    user.last_login = datetime.now(timezone.utc)
    db.session.commit()

    token = generate_admin_token(user)

    return jsonify({
        'success': True,
        'token': token,
        'user': user.to_dict()
    })

@admin_bp.route('/admin/me', methods=['GET'])
@admin_required
def get_current_admin():
    return jsonify({
        'success': True,
        'user': request.current_admin.to_dict()
    })

@admin_bp.route('/admin/dashboard-stats', methods=['GET'])
@admin_required
def get_dashboard_stats():
    total_contacts = ContactMessage.query.count()
    unread_contacts = ContactMessage.query.filter_by(status='new').count()

    total_volunteers = VolunteerApplication.query.count()
    pending_volunteers = VolunteerApplication.query.filter_by(status='pending').count()

    total_counseling = CounselingBooking.query.count()
    urgent_counseling = CounselingBooking.query.filter(
        CounselingBooking.urgent_help_needed.is_(True),
        CounselingBooking.status.in_(['pending', 'urgent'])
    ).count()
    pending_counseling = CounselingBooking.query.filter(CounselingBooking.status.in_(['pending', 'urgent'])).count()

    total_donations_count = DonationReceipt.query.count()
    total_amount_raised = db.session.query(db.func.sum(DonationReceipt.amount)).scalar() or 0.0

    total_subscribers = NewsletterSubscriber.query.filter_by(is_active=True).count()
    total_members = CommunityMember.query.count()
    total_enquiries = AIEnquiry.query.count()
    unread_enquiries = AIEnquiry.query.filter_by(status='new').count()

    assistance_total = AssistanceRequest.query.count()
    assistance_pending = AssistanceRequest.query.filter(
        AssistanceRequest.status.in_(['Submitted', 'Under Review', 'Additional Information Required'])
    ).count()
    assistance_delivered = AssistanceRequest.query.filter(
        AssistanceRequest.status.in_(['Assistance Delivered', 'Closed'])
    ).count()
    active_assignments = VolunteerAssignment.query.filter(
        VolunteerAssignment.status.in_(['Assigned', 'Accepted', 'In Progress'])
    ).count()
    food_available = db.session.query(db.func.sum(FoodDonation.quantity)).filter(
        FoodDonation.status == 'Available'
    ).scalar() or 0
    food_demand_open = FoodDemand.query.filter_by(status='Open').count()
    pending_documents = DocumentUpload.query.filter(
        DocumentUpload.verification_status.in_(['Pending Review', 'Requires Manual Verification'])
    ).count()
    active_crises = CrisisAlert.query.filter(
        CrisisAlert.status.in_(['Detected', 'Confirmed']),
        CrisisAlert.dismissed.is_(False),
    ).count()

    return jsonify({
        'success': True,
        'stats': {
            'contacts': {'total': total_contacts, 'unread': unread_contacts},
            'volunteers': {'total': total_volunteers, 'pending': pending_volunteers},
            'counseling': {'total': total_counseling, 'pending': pending_counseling, 'urgent': urgent_counseling},
            'donations': {'count': total_donations_count, 'totalRaised': total_amount_raised},
            'subscribers': {'total': total_subscribers},
            'communityMembers': {'total': total_members},
            'aiEnquiries': {'total': total_enquiries, 'unread': unread_enquiries},
            'assistance': {
                'total': assistance_total,
                'pending': assistance_pending,
                'delivered': assistance_delivered,
            },
            'volunteerAssignments': {'active': active_assignments},
            'food': {'availableQuantity': food_available, 'openDemands': food_demand_open},
            'documents': {'pendingReview': pending_documents},
            'crises': {'active': active_crises},
        }
    })

# --- Contact Inquiries Management ---
@admin_bp.route('/admin/contacts', methods=['GET'])
@admin_required
def list_contacts():
    status = request.args.get('status')
    query = ContactMessage.query
    if status:
        query = query.filter_by(status=status)
    contacts = query.order_by(ContactMessage.created_at.desc()).all()
    return jsonify({'success': True, 'contacts': [c.to_dict() for c in contacts]})

@admin_bp.route('/admin/contacts/<int:msg_id>', methods=['PATCH'])
@admin_required
def update_contact(msg_id):
    contact = db.session.get(ContactMessage, msg_id)
    if not contact:
        return jsonify({'success': False, 'message': 'Message not found'}), 404
    
    data = request.get_json(silent=True) or {}
    if 'status' in data:
        contact.status = data['status']
    if 'admin_notes' in data:
        contact.admin_notes = data['admin_notes']
    
    db.session.commit()
    return jsonify({'success': True, 'contact': contact.to_dict()})

# --- Volunteer Applications Management ---
@admin_bp.route('/admin/volunteers', methods=['GET'])
@admin_required
def list_volunteers():
    status = request.args.get('status')
    query = VolunteerApplication.query
    if status:
        query = query.filter_by(status=status)
    volunteers = query.order_by(VolunteerApplication.created_at.desc()).all()
    return jsonify({'success': True, 'volunteers': [v.to_dict() for v in volunteers]})

@admin_bp.route('/admin/volunteers/<int:vol_id>', methods=['PATCH'])
@admin_required
def update_volunteer(vol_id):
    vol = db.session.get(VolunteerApplication, vol_id)
    if not vol:
        return jsonify({'success': False, 'message': 'Volunteer application not found'}), 404

    data = request.get_json(silent=True) or {}
    if 'status' in data:
        vol.status = data['status']
    if 'admin_notes' in data:
        vol.admin_notes = data['admin_notes']

    db.session.commit()
    return jsonify({'success': True, 'volunteer': vol.to_dict()})

# --- Counseling Bookings Management ---
@admin_bp.route('/admin/counseling', methods=['GET'])
@admin_required
def list_counseling():
    status = request.args.get('status')
    urgent = request.args.get('urgent')

    query = CounselingBooking.query
    if status:
        query = query.filter_by(status=status)
    if urgent is not None:
        is_urgent = urgent.lower() in ('true', '1')
        query = query.filter_by(urgent_help_needed=is_urgent)

    bookings = query.order_by(CounselingBooking.urgent_help_needed.desc(), CounselingBooking.created_at.desc()).all()
    return jsonify({'success': True, 'bookings': [b.to_dict() for b in bookings]})

@admin_bp.route('/admin/counseling/<int:booking_id>', methods=['PATCH'])
@admin_required
def update_counseling(booking_id):
    booking = db.session.get(CounselingBooking, booking_id)
    if not booking:
        return jsonify({'success': False, 'message': 'Counseling booking not found'}), 404

    data = request.get_json(silent=True) or {}
    if 'status' in data:
        booking.status = data['status']
    if 'assigned_counselor' in data:
        booking.assigned_counselor = data['assigned_counselor']
    if 'counselor_notes' in data:
        booking.counselor_notes = data['counselor_notes']

    db.session.commit()
    return jsonify({'success': True, 'booking': booking.to_dict()})

# --- Donations & 80G Receipts Management ---
@admin_bp.route('/admin/donations', methods=['GET'])
@admin_required
def list_donations():
    receipts = DonationReceipt.query.order_by(DonationReceipt.created_at.desc()).all()
    return jsonify({'success': True, 'donations': [d.to_dict() for d in receipts]})

# --- Newsletter Subscribers Management ---
@admin_bp.route('/admin/subscribers', methods=['GET'])
@admin_required
def list_subscribers():
    subs = NewsletterSubscriber.query.order_by(NewsletterSubscriber.subscribed_at.desc()).all()
    return jsonify({'success': True, 'subscribers': [s.to_dict() for s in subs]})

# --- Campaigns Update ---
@admin_bp.route('/admin/campaigns/<slug>', methods=['PUT'])
@admin_required
def update_campaign(slug):
    camp = Campaign.query.filter_by(slug=slug).first()
    if not camp:
        return jsonify({'success': False, 'message': 'Campaign not found'}), 404

    data = request.get_json(silent=True) or {}
    if 'targetAmount' in data:
        camp.target_amount = float(data['targetAmount'])
    if 'raisedAmount' in data:
        camp.raised_amount = float(data['raisedAmount'])
    if 'donorsCount' in data:
        camp.donors_count = int(data['donorsCount'])
    if 'tagline' in data:
        camp.tagline = data['tagline']
    if 'isActive' in data:
        camp.is_active = bool(data['isActive'])

    db.session.commit()
    return jsonify({'success': True, 'campaign': camp.to_dict()})

# --- Impact Metrics Update ---
@admin_bp.route('/admin/impact-metrics/<metric_key>', methods=['PUT'])
@admin_required
def update_impact_metric(metric_key):
    metric = ImpactMetric.query.filter_by(metric_key=metric_key).first()
    if not metric:
        return jsonify({'success': False, 'message': 'Metric not found'}), 404

    data = request.get_json(silent=True) or {}
    if 'value' in data:
        metric.value = int(data['value'])
    if 'label' in data:
        metric.label = data['label']

    db.session.commit()
    return jsonify({'success': True, 'metric': metric.to_dict()})

# --- CSV Export for Audits & Reports ---
@admin_bp.route('/admin/export/<resource_type>', methods=['GET'])
@admin_required
def export_csv(resource_type):
    output = io.StringIO()
    writer = csv.writer(output)

    if resource_type == 'donations':
        writer.writerow(['Receipt No', 'Donor Name', 'Email', 'Phone', 'PAN', 'Amount (INR)', 'Eligible 80G (INR)', 'Cause', 'Frequency', 'Date'])
        for d in DonationReceipt.query.all():
            writer.writerow([
                d.receipt_no, d.donor_name, d.email, d.phone or '', d.pan_number or '',
                f"{d.amount:.2f}", f"{d.tax_exempt_amount:.2f}", d.cause, d.frequency,
                d.created_at.strftime('%Y-%m-%d %H:%M') if d.created_at else ''
            ])
        filename = f"karunam_donations_export_{datetime.now().strftime('%Y%m%d')}.csv"

    elif resource_type == 'volunteers':
        writer.writerow(['Ref ID', 'Name', 'Email', 'Phone', 'City', 'College/Org', 'Interest', 'Availability', 'Status', 'Date'])
        for v in VolunteerApplication.query.all():
            writer.writerow([
                v.application_ref, v.name, v.email, v.phone, v.city or '', v.college_or_org or '',
                v.interest, v.availability or '', v.status,
                v.created_at.strftime('%Y-%m-%d %H:%M') if v.created_at else ''
            ])
        filename = f"karunam_volunteers_export_{datetime.now().strftime('%Y%m%d')}.csv"

    elif resource_type == 'contacts':
        writer.writerow(['ID', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Status', 'Date'])
        for c in ContactMessage.query.all():
            writer.writerow([
                c.id, c.name, c.email, c.phone or '', c.subject, c.message, c.status,
                c.created_at.strftime('%Y-%m-%d %H:%M') if c.created_at else ''
            ])
        filename = f"karunam_contacts_export_{datetime.now().strftime('%Y%m%d')}.csv"

    else:
        return jsonify({'success': False, 'message': 'Unknown export resource'}), 400

    csv_data = output.getvalue()
    return Response(
        csv_data,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment;filename={filename}"}
    )


# --- AI Community Enquiries Management ---
@admin_bp.route('/admin/enquiries', methods=['GET'])
@admin_required
def list_ai_enquiries():
    category = request.args.get('category')
    status = request.args.get('status')
    urgency = request.args.get('urgency')

    query = AIEnquiry.query
    if category:
        query = query.filter_by(category=category)
    if status:
        query = query.filter_by(status=status)
    if urgency:
        query = query.filter_by(urgency=urgency)

    enquiries = query.order_by(AIEnquiry.created_at.desc()).all()
    return jsonify({
        'success': True,
        'enquiries': [eq.to_dict() for eq in enquiries]
    })


@admin_bp.route('/admin/enquiries/<int:enquiry_id>', methods=['PATCH'])
@admin_required
def update_ai_enquiry(enquiry_id):
    enquiry = db.session.get(AIEnquiry, enquiry_id)
    if not enquiry:
        return jsonify({'success': False, 'message': 'Enquiry not found.'}), 404

    data = request.get_json(silent=True) or {}
    if 'status' in data:
        enquiry.status = data['status']
        if data['status'] == 'resolved':
            enquiry.resolved_at = datetime.now(timezone.utc)
    if 'assigned_admin' in data:
        enquiry.assigned_admin = data['assigned_admin']
    if 'admin_notes' in data:
        enquiry.admin_notes = data['admin_notes']
    if 'admin_reply' in data:
        enquiry.admin_reply = data['admin_reply']

    db.session.commit()
    return jsonify({'success': True, 'enquiry': enquiry.to_dict()})


# --- Community Members Management ---
@admin_bp.route('/admin/members', methods=['GET'])
@admin_required
def list_community_members():
    members = CommunityMember.query.order_by(CommunityMember.created_at.desc()).all()
    return jsonify({
        'success': True,
        'members': [m.to_dict(include_history=True) for m in members]
    })


@admin_bp.route('/admin/impact-analytics', methods=['GET'])
@admin_required
def get_impact_analytics():
    now = datetime.now(timezone.utc)
    twelve_months = {}
    for offset in range(11, -1, -1):
        year = now.year
        month_num = now.month - offset
        while month_num <= 0:
            month_num += 12
            year -= 1
        twelve_months[f"{year}-{month_num:02d}"] = {'assistance': 0, 'donations': 0.0, 'volunteers': 0}
    for item in AssistanceRequest.query.all():
        if item.created_at:
            key = f"{item.created_at.year}-{item.created_at.month:02d}"
            if key in twelve_months:
                twelve_months[key]['assistance'] += 1
    for item in DonationReceipt.query.filter_by(payment_status='completed').all():
        if item.created_at:
            key = f"{item.created_at.year}-{item.created_at.month:02d}"
            if key in twelve_months:
                twelve_months[key]['donations'] += float(item.amount or 0)
    for item in VolunteerApplication.query.all():
        if item.created_at:
            key = f"{item.created_at.year}-{item.created_at.month:02d}"
            if key in twelve_months:
                twelve_months[key]['volunteers'] += 1
    category_counts = {}
    for item in AssistanceRequest.query.all():
        category_counts[item.category] = category_counts.get(item.category, 0) + 1
    total_donations = sum(float(item.amount or 0) for item in DonationReceipt.query.filter_by(payment_status='completed').all())
    delivered = AssistanceRequest.query.filter(
        AssistanceRequest.status.in_(['Assistance Delivered', 'Closed'])
    ).count()
    approved = AssistanceRequest.query.filter(
        AssistanceRequest.status.in_(['Approved', 'Volunteer Assigned', 'Assistance In Progress', 'Assistance Delivered', 'Closed'])
    ).count()
    food_allocated = db.session.query(db.func.sum(FoodAllocation.quantity)).filter(
        FoodAllocation.status.in_(['Collected', 'In Transit', 'Delivered'])
    ).scalar() or 0
    return jsonify({
        'success': True,
        'analytics': {
            'monthly': [{'month': key, **value} for key, value in twelve_months.items()],
            'categories': category_counts,
            'totals': {
                'beneficiaries': CommunityMember.query.count(),
                'peopleAssisted': delivered,
                'pendingRequests': AssistanceRequest.query.filter(
                    AssistanceRequest.status.in_(['Submitted', 'Under Review', 'Additional Information Required'])
                ).count(),
                'approvedRequests': approved,
                'activeVolunteers': VolunteerApplication.query.filter(
                    VolunteerApplication.status.in_(['approved', 'approved', 'active'])
                ).count(),
                'donationsReceived': total_donations,
                'foodDistributed': int(food_allocated),
                'activeCampaigns': Campaign.query.filter_by(is_active=True).count(),
                'ongoingCrises': CrisisAlert.query.filter(
                    CrisisAlert.status.in_(['Detected', 'Confirmed', 'Response Active'])
                ).count(),
            },
        }
    })


# --- AI Community Engagement Analytics ---
@admin_bp.route('/admin/ai-analytics', methods=['GET'])
@admin_required
def get_ai_analytics():
    # Category distribution
    categories = ['Donation & 80G', 'Mental Health Support', 'Volunteering', 'CSR & Institutional', 'General']
    category_counts = {}
    for cat in categories:
        category_counts[cat] = AIEnquiry.query.filter_by(category=cat).count()

    # Urgency breakdown
    urgency_counts = {
        'standard': AIEnquiry.query.filter_by(urgency='standard').count(),
        'high': AIEnquiry.query.filter_by(urgency='high').count(),
        'crisis': AIEnquiry.query.filter_by(urgency='crisis').count()
    }

    # Resolution rate
    total_eq = AIEnquiry.query.count()
    resolved_eq = AIEnquiry.query.filter_by(status='resolved').count()
    resolution_rate = round((resolved_eq / total_eq) * 100) if total_eq > 0 else 100

    # Total chat sessions & messages
    total_sessions = AIChatSession.query.count()
    total_messages = AIChatMessage.query.count()

    # Frequently asked topic trends
    frequent_topics = [
        {"topic": "Section 80G Tax Exemption & 50% Deductions", "queries": 142, "category": "Donation & 80G"},
        {"topic": "Weekend Annakshetra Meal Packing & Volunteering", "queries": 98, "category": "Volunteering"},
        {"topic": "Confidential Tele-Therapy & Exam Stress Support", "queries": 84, "category": "Mental Health Support"},
        {"topic": "Corporate CSR & Annakshetra Kitchen Sponsorship", "queries": 47, "category": "CSR & Institutional"},
        {"topic": "Founder Background (IIT BHU & MNNIT Alumni)", "queries": 39, "category": "General"}
    ]

    return jsonify({
        'success': True,
        'analytics': {
            'totalEnquiries': total_eq,
            'resolvedEnquiries': resolved_eq,
            'resolutionRatePercent': resolution_rate,
            'categoryBreakdown': category_counts,
            'urgencyBreakdown': urgency_counts,
            'totalChatSessions': total_sessions,
            'totalChatMessages': total_messages,
            'frequentlyAskedTopics': frequent_topics
        }
    })

