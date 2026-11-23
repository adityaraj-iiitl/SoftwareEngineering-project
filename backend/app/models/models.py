from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from app.extensions import db

def utc_now():
    return datetime.now(timezone.utc)

class ContactMessage(db.Model):
    __tablename__ = 'contact_messages'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=True)
    subject = db.Column(db.String(150), default='General enquiry')
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='new')  # new, replied, archived
    admin_notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'subject': self.subject,
            'message': self.message,
            'status': self.status,
            'admin_notes': self.admin_notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class VolunteerApplication(db.Model):
    __tablename__ = 'volunteer_applications'

    id = db.Column(db.Integer, primary_key=True)
    application_ref = db.Column(db.String(30), unique=True, nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=False)
    city = db.Column(db.String(80), nullable=True)
    college_or_org = db.Column(db.String(150), nullable=True)
    interest = db.Column(db.String(150), nullable=False)
    availability = db.Column(db.String(80), nullable=True)
    message = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(20), default='pending')  # pending, approved, contacted, rejected
    admin_notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            'id': self.id,
            'application_ref': self.application_ref,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'city': self.city,
            'college_or_org': self.college_or_org,
            'interest': self.interest,
            'availability': self.availability,
            'message': self.message,
            'status': self.status,
            'admin_notes': self.admin_notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class CounselingBooking(db.Model):
    __tablename__ = 'counseling_bookings'

    id = db.Column(db.Integer, primary_key=True)
    booking_ref = db.Column(db.String(30), unique=True, nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(120), nullable=True)
    age_group = db.Column(db.String(50), nullable=True)
    session_type = db.Column(db.String(80), nullable=True)
    preferred_time = db.Column(db.String(80), nullable=True)
    city = db.Column(db.String(80), nullable=True)
    concern = db.Column(db.Text, nullable=True)
    urgent_help_needed = db.Column(db.Boolean, default=False, index=True)
    status = db.Column(db.String(20), default='pending')  # pending, assigned, scheduled, completed, cancelled
    assigned_counselor = db.Column(db.String(100), nullable=True)
    counselor_notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            'id': self.id,
            'booking_ref': self.booking_ref,
            'name': self.name,
            'phone': self.phone,
            'email': self.email,
            'age_group': self.age_group,
            'session_type': self.session_type,
            'preferred_time': self.preferred_time,
            'city': self.city,
            'concern': self.concern,
            'urgent_help_needed': self.urgent_help_needed,
            'status': self.status,
            'assigned_counselor': self.assigned_counselor,
            'counselor_notes': self.counselor_notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class DonationReceipt(db.Model):
    __tablename__ = 'donation_receipts'

    id = db.Column(db.Integer, primary_key=True)
    receipt_no = db.Column(db.String(40), unique=True, nullable=False, index=True)
    donor_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=True)
    pan_number = db.Column(db.String(20), nullable=True, index=True)
    address = db.Column(db.Text, nullable=True)
    cause = db.Column(db.String(150), nullable=True)
    amount = db.Column(db.Float, nullable=False)
    frequency = db.Column(db.String(20), default='one-time')  # one-time, monthly, annual
    tax_exempt_eligible = db.Column(db.Boolean, default=True)
    tax_exempt_amount = db.Column(db.Float, nullable=False)
    payment_method = db.Column(db.String(30), default='UPI')  # UPI, Razorpay, BankTransfer, Cash
    payment_status = db.Column(db.String(20), default='completed')  # completed, pending, failed
    transaction_ref = db.Column(db.String(100), nullable=True)
    razorpay_order_id = db.Column(db.String(100), nullable=True)
    razorpay_payment_id = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            'id': self.id,
            'receipt_no': self.receipt_no,
            'donor_name': self.donor_name,
            'email': self.email,
            'phone': self.phone,
            'pan_number': self.pan_number,
            'address': self.address,
            'cause': self.cause,
            'amount': self.amount,
            'frequency': self.frequency,
            'tax_exempt_eligible': self.tax_exempt_eligible,
            'tax_exempt_amount': self.tax_exempt_amount,
            'payment_method': self.payment_method,
            'payment_status': self.payment_status,
            'transaction_ref': self.transaction_ref,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class NewsletterSubscriber(db.Model):
    __tablename__ = 'newsletter_subscribers'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    is_active = db.Column(db.Boolean, default=True)
    subscribed_at = db.Column(db.DateTime, default=utc_now)
    unsubscribed_at = db.Column(db.DateTime, nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'is_active': self.is_active,
            'subscribed_at': self.subscribed_at.isoformat() if self.subscribed_at else None
        }

class Campaign(db.Model):
    __tablename__ = 'campaigns'

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(50), unique=True, nullable=False, index=True)
    title = db.Column(db.String(150), nullable=False)
    tagline = db.Column(db.String(255), nullable=True)
    target_amount = db.Column(db.Float, nullable=False)
    raised_amount = db.Column(db.Float, default=0.0)
    donors_count = db.Column(db.Integer, default=0)
    image_url = db.Column(db.Text, nullable=True)
    badge = db.Column(db.String(50), nullable=True)
    impact_text = db.Column(db.Text, nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=utc_now)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now)

    def to_dict(self):
        progress_pct = min(100, round((self.raised_amount / self.target_amount) * 100)) if self.target_amount > 0 else 0
        return {
            'id': self.slug,
            'numeric_id': self.id,
            'title': self.title,
            'tagline': self.tagline,
            'targetAmount': self.target_amount,
            'raisedAmount': self.raised_amount,
            'donorsCount': self.donors_count,
            'progressPercent': progress_pct,
            'image': self.image_url,
            'badge': self.badge,
            'impactText': self.impact_text,
            'isActive': self.is_active,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

class ImpactMetric(db.Model):
    __tablename__ = 'impact_metrics'

    id = db.Column(db.Integer, primary_key=True)
    metric_key = db.Column(db.String(50), unique=True, nullable=False, index=True)
    label = db.Column(db.String(100), nullable=False)
    value = db.Column(db.Integer, nullable=False)
    suffix = db.Column(db.String(10), default='+')
    icon = db.Column(db.String(50), default='Award')
    category = db.Column(db.String(50), default='General')
    display_order = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.metric_key,
            'label': self.label,
            'value': self.value,
            'suffix': self.suffix,
            'icon': self.icon,
            'category': self.category
        }

class AdminUser(db.Model):
    __tablename__ = 'admin_users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(60), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100), default='Karunam Admin')
    role = db.Column(db.String(30), default='superadmin')  # superadmin, counselor, coordinator
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=utc_now)
    last_login = db.Column(db.DateTime, nullable=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'role': self.role,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }

class AuditLog(db.Model):
    __tablename__ = 'audit_logs'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=True)
    action = db.Column(db.String(100), nullable=False)
    details = db.Column(db.Text, nullable=True)
    ip_address = db.Column(db.String(45), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)


# ============================================================================
# Karunam AI - Community Relationship Management & Intelligence Models
# ============================================================================
import json

class CommunityMember(db.Model):
    __tablename__ = 'community_members'

    id = db.Column(db.Integer, primary_key=True)
    member_ref = db.Column(db.String(30), unique=True, nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=True, index=True)
    city = db.Column(db.String(80), nullable=True)
    organization_or_college = db.Column(db.String(150), nullable=True)
    
    # Interests and skills (stored as JSON arrays in text)
    interests_json = db.Column(db.Text, default='[]')
    skills_json = db.Column(db.Text, default='[]')
    preferred_causes_json = db.Column(db.Text, default='[]')
    
    # Communication preferences
    newsletter_opt_in = db.Column(db.Boolean, default=True)
    event_alerts_opt_in = db.Column(db.Boolean, default=True)
    sms_or_whatsapp_opt_in = db.Column(db.Boolean, default=False)
    
    # Longitudinal participation history
    participation_history_json = db.Column(db.Text, default='[]')
    
    # Authentication & status
    auth_token = db.Column(db.String(255), nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    last_active_at = db.Column(db.DateTime, default=utc_now)
    created_at = db.Column(db.DateTime, default=utc_now)

    def get_interests(self):
        try:
            return json.loads(self.interests_json or '[]')
        except Exception:
            return []

    def set_interests(self, items):
        self.interests_json = json.dumps(list(items or []))

    def get_skills(self):
        try:
            return json.loads(self.skills_json or '[]')
        except Exception:
            return []

    def set_skills(self, items):
        self.skills_json = json.dumps(list(items or []))

    def get_preferred_causes(self):
        try:
            return json.loads(self.preferred_causes_json or '[]')
        except Exception:
            return []

    def set_preferred_causes(self, items):
        self.preferred_causes_json = json.dumps(list(items or []))

    def get_history(self):
        try:
            return json.loads(self.participation_history_json or '[]')
        except Exception:
            return []

    def add_participation(self, event_type, details=None):
        history = self.get_history()
        history.insert(0, {
            'type': event_type,
            'details': details or {},
            'timestamp': utc_now().isoformat()
        })
        # Keep recent 50 entries
        self.participation_history_json = json.dumps(history[:50])

    def to_dict(self, include_history=True):
        data = {
            'id': self.id,
            'member_ref': self.member_ref,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'city': self.city,
            'organization_or_college': self.organization_or_college,
            'interests': self.get_interests(),
            'skills': self.get_skills(),
            'preferred_causes': self.get_preferred_causes(),
            'newsletter_opt_in': self.newsletter_opt_in,
            'event_alerts_opt_in': self.event_alerts_opt_in,
            'sms_or_whatsapp_opt_in': self.sms_or_whatsapp_opt_in,
            'is_active': self.is_active,
            'last_active_at': self.last_active_at.isoformat() if self.last_active_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
        if include_history:
            data['participation_history'] = self.get_history()
        return data


class AIEnquiry(db.Model):
    __tablename__ = 'ai_enquiries'

    id = db.Column(db.Integer, primary_key=True)
    enquiry_ref = db.Column(db.String(30), unique=True, nullable=False, index=True)
    member_id = db.Column(db.Integer, db.ForeignKey('community_members.id'), nullable=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=True)
    
    category = db.Column(db.String(60), default='General', index=True)  # Donation & 80G, Mental Health Support, Volunteering, CSR & Institutional, General
    urgency = db.Column(db.String(20), default='standard', index=True)   # standard, high, crisis
    message = db.Column(db.Text, nullable=False)
    ai_summary = db.Column(db.Text, nullable=True)
    ai_suggested_response = db.Column(db.Text, nullable=True)
    source = db.Column(db.String(30), default='ai_chat')
    
    status = db.Column(db.String(20), default='new', index=True)         # new, assigned, in_progress, resolved, escalated
    assigned_admin = db.Column(db.String(100), nullable=True)
    admin_notes = db.Column(db.Text, nullable=True)
    admin_reply = db.Column(db.Text, nullable=True)
    resolved_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)

    member = db.relationship('CommunityMember', backref=db.backref('enquiries', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'enquiry_ref': self.enquiry_ref,
            'member_id': self.member_id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'category': self.category,
            'urgency': self.urgency,
            'message': self.message,
            'ai_summary': self.ai_summary,
            'ai_suggested_response': self.ai_suggested_response,
            'source': self.source,
            'status': self.status,
            'assigned_admin': self.assigned_admin,
            'admin_notes': self.admin_notes,
            'admin_reply': self.admin_reply,
            'resolved_at': self.resolved_at.isoformat() if self.resolved_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class AIChatSession(db.Model):
    __tablename__ = 'ai_chat_sessions'

    id = db.Column(db.Integer, primary_key=True)
    session_token = db.Column(db.String(64), unique=True, nullable=False, index=True)
    member_id = db.Column(db.Integer, db.ForeignKey('community_members.id'), nullable=True)
    topic = db.Column(db.String(150), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now)

    messages = db.relationship('AIChatMessage', backref='session', lazy='dynamic', cascade='all, delete-orphan')
    member = db.relationship('CommunityMember', backref=db.backref('chat_sessions', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'session_token': self.session_token,
            'member_id': self.member_id,
            'topic': self.topic,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class AIChatMessage(db.Model):
    __tablename__ = 'ai_chat_messages'

    id = db.Column(db.Integer, primary_key=True)
    session_id = db.Column(db.Integer, db.ForeignKey('ai_chat_sessions.id'), nullable=False, index=True)
    sender = db.Column(db.String(20), nullable=False)  # user, assistant, system
    content = db.Column(db.Text, nullable=False)
    tool_calls_json = db.Column(db.Text, nullable=True)
    citations_json = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        tool_calls = None
        citations = None
        if self.tool_calls_json:
            try:
                tool_calls = json.loads(self.tool_calls_json)
            except Exception:
                pass
        if self.citations_json:
            try:
                citations = json.loads(self.citations_json)
            except Exception:
                pass

        return {
            'id': self.id,
            'session_id': self.session_id,
            'sender': self.sender,
            'content': self.content,
            'tool_calls': tool_calls,
            'citations': citations,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Mentor(db.Model):
    __tablename__ = 'mentors'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    educational_background = db.Column(db.Text, default='')
    college = db.Column(db.String(150), default='')
    degree = db.Column(db.String(150), default='')
    previous_companies_json = db.Column(db.Text, default='[]')
    current_company = db.Column(db.String(150), default='')
    experience_years = db.Column(db.Integer, default=0)
    technical_skills_json = db.Column(db.Text, default='[]')
    areas_of_expertise_json = db.Column(db.Text, default='[]')
    industry_experience_json = db.Column(db.Text, default='[]')
    projects_json = db.Column(db.Text, default='[]')
    achievements_json = db.Column(db.Text, default='[]')
    mentorship_areas_json = db.Column(db.Text, default='[]')
    preferred_student_profiles_json = db.Column(db.Text, default='[]')
    availability = db.Column(db.String(100), default='Flexible')
    languages_json = db.Column(db.Text, default='[]')
    biography = db.Column(db.Text, default='')
    avatar_url = db.Column(db.Text, nullable=True)
    capacity = db.Column(db.Integer, default=5)
    is_demo = db.Column(db.Boolean, default=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=utc_now)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now)

    def _list(self, value):
        try:
            return json.loads(value or '[]')
        except Exception:
            return []

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'educational_background': self.educational_background,
            'college': self.college,
            'degree': self.degree,
            'previous_companies': self._list(self.previous_companies_json),
            'current_company': self.current_company,
            'experience_years': self.experience_years,
            'technical_skills': self._list(self.technical_skills_json),
            'areas_of_expertise': self._list(self.areas_of_expertise_json),
            'industry_experience': self._list(self.industry_experience_json),
            'projects': self._list(self.projects_json),
            'achievements': self._list(self.achievements_json),
            'mentorship_areas': self._list(self.mentorship_areas_json),
            'preferred_student_profiles': self._list(self.preferred_student_profiles_json),
            'availability': self.availability,
            'languages': self._list(self.languages_json),
            'biography': self.biography,
            'avatar_url': self.avatar_url,
            'capacity': self.capacity,
            'is_demo': self.is_demo,
            'is_active': self.is_active,
        }


class StudentProfile(db.Model):
    __tablename__ = 'student_profiles'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=True)
    profile_json = db.Column(db.Text, nullable=False, default='{}')
    conversation_json = db.Column(db.Text, nullable=False, default='[]')
    created_at = db.Column(db.DateTime, default=utc_now)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now)

    def get_profile(self):
        try:
            return json.loads(self.profile_json or '{}')
        except Exception:
            return {}


class MentorshipFeedback(db.Model):
    __tablename__ = 'mentorship_feedback'

    id = db.Column(db.Integer, primary_key=True)
    student_profile_id = db.Column(db.Integer, db.ForeignKey('student_profiles.id'), nullable=True)
    mentor_id = db.Column(db.Integer, db.ForeignKey('mentors.id'), nullable=False)
    useful = db.Column(db.Boolean, nullable=True)
    saved = db.Column(db.Boolean, default=False)
    reason = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(30), default='viewed')
    created_at = db.Column(db.DateTime, default=utc_now)


class CommunityEvent(db.Model):
    __tablename__ = 'community_events'

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(80), unique=True, nullable=False, index=True)
    title = db.Column(db.String(150), nullable=False)
    date_time_text = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(50), nullable=False)  # Physical Quotient, Emotional Quotient, etc.
    description = db.Column(db.Text, nullable=False)
    target_audience = db.Column(db.String(100), default='All Community Members')
    registration_open = db.Column(db.Boolean, default=True)
    capacity = db.Column(db.Integer, default=50)
    registered_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=utc_now)

    def to_dict(self):
        return {
            'id': self.id,
            'slug': self.slug,
            'title': self.title,
            'dateTime': self.date_time_text,
            'location': self.location,
            'category': self.category,
            'description': self.description,
            'targetAudience': self.target_audience,
            'registrationOpen': self.registration_open,
            'capacity': self.capacity,
            'registeredCount': self.registered_count
        }
