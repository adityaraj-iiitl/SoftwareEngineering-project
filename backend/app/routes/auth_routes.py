import uuid
from datetime import datetime, timezone, timedelta
from functools import wraps
from flask import Blueprint, request, jsonify, current_app
import jwt
from app.extensions import db
from app.models.models import User, RevokedToken, PasswordReset, as_utc
from app.utils.validators import validate_email_address

auth_bp = Blueprint('auth', __name__)

ALLOWED_PUBLIC_ROLES = ('user', 'volunteer', 'beneficiary', 'donor')


def norm_email(e):
    return (e or '').strip().lower()


def _validate_password(password, confirm):
    if not isinstance(password, str) or len(password) < 8:
        return False, 'Password must be at least 8 characters.'
    if not (
        any(ch.isupper() for ch in password)
        and any(ch.islower() for ch in password)
        and any(ch.isdigit() for ch in password)
    ):
        return False, 'Password must include uppercase, lowercase and a number.'
    if password != confirm:
        return False, 'Passwords do not match.'
    return True, None


def generate_user_token(user):
    """Issue an HS256 JWT for an authenticated User (never includes credentials)."""
    secret = current_app.config['JWT_SECRET_KEY']
    exp_hours = int(current_app.config.get('JWT_EXPIRATION_HOURS', 24))
    jti = uuid.uuid4().hex
    now = datetime.now(timezone.utc)
    payload = {
        'sub': str(user.id),
        'email': user.email,
        'role': user.role,
        'jti': jti,
        'iat': now,
        'exp': now + timedelta(hours=exp_hours),
    }
    return jwt.encode(payload, secret, algorithm='HS256')


def auth_required(f):
    """Protect endpoints with a valid, non-revoked user JWT."""
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'message': 'Authentication token is required.'}), 401
        token = auth_header.split(' ', 1)[1].strip()
        if not token:
            return jsonify({'success': False, 'message': 'Authentication token is required.'}), 401
        try:
            payload = jwt.decode(token, current_app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
            jti = payload.get('jti')
            if jti and RevokedToken.query.filter_by(jti=jti).first():
                return jsonify({'success': False, 'message': 'Session has been revoked. Please sign in again.'}), 401
            user = db.session.get(User, int(payload['sub']))
            if not user or not user.is_active:
                return jsonify({'success': False, 'message': 'Account not found or deactivated.'}), 401
            if user.tokens_valid_after and payload.get('iat') is not None:
                valid_after = as_utc(user.tokens_valid_after)
                issued_at = datetime.fromtimestamp(float(payload['iat']), tz=timezone.utc)
                if issued_at < valid_after:
                    return jsonify({'success': False, 'message': 'Session invalidated after password update. Please sign in again.'}), 401
            request.current_user = user
        except jwt.ExpiredSignatureError:
            return jsonify({'success': False, 'message': 'Session expired. Please sign in again.'}), 401
        except (jwt.InvalidTokenError, ValueError, TypeError):
            return jsonify({'success': False, 'message': 'Invalid authentication token.'}), 401
        return f(*args, **kwargs)
    return decorated


def role_required(*roles):
    """Ensure the authenticated user holds one of the permitted roles."""
    def wrapper(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            user = getattr(request, 'current_user', None)
            if not user:
                return jsonify({'success': False, 'message': 'Authentication required.'}), 401
            if roles and user.role not in roles:
                return jsonify({'success': False, 'message': 'You do not have permission for this action.'}), 403
            return f(*args, **kwargs)
        return decorated
    return wrapper


def _revoke_all_user_tokens(user):
    now = datetime.now(timezone.utc)
    user.tokens_valid_after = now
    for row in RevokedToken.query.filter_by(user_id=user.id).all():
        exp = as_utc(row.expires_at)
        if exp and exp <= now:
            db.session.delete(row)


def _issue_password_reset(user):
    """Create a single-use reset token valid for 1 hour."""
    reset_token = uuid.uuid4().hex
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    PasswordReset.query.filter_by(user_id=user.id).delete()
    db.session.add(PasswordReset(user_id=user.id, token=reset_token, expires_at=expires_at))
    db.session.commit()
    return reset_token


@auth_bp.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}
    full_name = (data.get('fullName') or data.get('full_name') or '').strip()
    email = norm_email(data.get('email'))
    phone = (data.get('phone') or '').strip() or None
    password = data.get('password') or ''
    confirm = data.get('confirmPassword') or data.get('confirm_password') or ''
    requested_role = (data.get('role') or 'user').strip().lower()

    if len(full_name) < 2:
        return jsonify({'success': False, 'message': 'Full name must be at least 2 characters.'}), 400
    ok, norm = validate_email_address(email)
    if not ok:
        return jsonify({'success': False, 'message': norm or 'Valid email address is required.'}), 400
    email = norm

    if requested_role not in ALLOWED_PUBLIC_ROLES:
        return jsonify({'success': False, 'message': 'Please select a valid account role.'}), 400

    pw_ok, pw_err = _validate_password(password, confirm)
    if not pw_ok:
        return jsonify({'success': False, 'message': pw_err}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'success': False, 'message': 'An account with this email already exists.'}), 409

    u = User(full_name=full_name, email=email, phone=phone, role=requested_role)
    u.set_password(password)
    db.session.add(u)
    db.session.commit()

    token = generate_user_token(u)
    return jsonify({
        'success': True,
        'message': 'Account created successfully.',
        'token': token,
        'user': u.to_dict(),
    }), 201


@auth_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    email = norm_email(data.get('email'))
    password = data.get('password') or ''
    if not email or not password:
        return jsonify({'success': False, 'message': 'Email address and password are required.'}), 400

    u = User.query.filter_by(email=email).first()
    if not u or not u.check_password(password):
        return jsonify({'success': False, 'message': 'Invalid email or password.'}), 401
    if not u.is_active:
        return jsonify({'success': False, 'message': 'This account has been deactivated.'}), 403
    u.last_login = datetime.now(timezone.utc)
    db.session.commit()

    token = generate_user_token(u)
    return jsonify({
        'success': True,
        'message': 'Login successful.',
        'token': token,
        'user': u.to_dict(),
    }), 200


@auth_bp.route('/auth/me', methods=['GET'])
@auth_required
def me():
    return jsonify({
        'success': True,
        'user': request.current_user.to_dict(),
    }), 200


@auth_bp.route('/auth/logout', methods=['POST'])
@auth_required
def logout():
    data = request.get_json(silent=True) or {}
    jti = (data.get('jti') or '').strip()
    now = datetime.now(timezone.utc)
    auth_header = request.headers.get('Authorization', '')
    token = auth_header.split(' ', 1)[1].strip() if auth_header.startswith('Bearer ') else ''
    if token and not jti:
        try:
            payload = jwt.decode(
                token,
                current_app.config['JWT_SECRET_KEY'],
                algorithms=['HS256'],
                options={'verify_exp': False},
            )
            jti = payload.get('jti')
        except jwt.InvalidTokenError:
            jti = ''
    if jti and not RevokedToken.query.filter_by(jti=jti).first():
        db.session.add(
            RevokedToken(
                jti=jti,
                user_id=request.current_user.id,
                expires_at=now + timedelta(hours=int(current_app.config.get('JWT_EXPIRATION_HOURS', 24))),
            )
        )
        db.session.commit()
    return jsonify({'success': True, 'message': 'Signed out successfully.'}), 200


@auth_bp.route('/auth/password-reset/request', methods=['POST'])
def password_reset_request():
    """Request a password reset. Never reveals whether an email is registered."""
    data = request.get_json(silent=True) or {}
    email = norm_email(data.get('email'))
    ok, norm = validate_email_address(email)
    if not ok:
        return jsonify({'success': True, 'message': 'If an account exists for that address, a reset link has been sent.'}), 200
    email = norm
    user = User.query.filter_by(email=email).first()
    if user and user.is_active:
        reset_token = _issue_password_reset(user)
        base_url = current_app.config.get('FRONTEND_BASE_URL', 'http://localhost:5173').rstrip('/')
        reset_url = f"{base_url}/#/reset-password?token={reset_token}"
        subject = 'Karunam — Password Reset'
        html = (
            f'<p>Hello {user.full_name},</p>'
            f'<p>You requested a password reset for your Karunam account.</p>'
            f'<p><a href="{reset_url}">Reset your password</a> — this link is single-use and expires in 1 hour.</p>'
            f'<p>If you did not request this, you can safely ignore this email.</p>'
        )
        try:
            from app.services.email_service import send_email
            send_email(email, subject, html)
        except Exception as exc:  # pragma: no cover - email infrastructure optional
            current_app.logger.warning(f'Password reset email dispatch notice: {type(exc).__name__}')
    return jsonify({'success': True, 'message': 'If an account exists for that address, a reset link has been sent.'}), 200


@auth_bp.route('/auth/password-reset/reset', methods=['POST'])
def password_reset_reset():
    data = request.get_json(silent=True) or {}
    token = (data.get('token') or '').strip()
    password = data.get('password') or ''
    confirm = data.get('confirmPassword') or data.get('confirm_password') or ''
    if not token:
        return jsonify({'success': False, 'message': 'Reset token is required.'}), 400

    pw_ok, pw_err = _validate_password(password, confirm)
    if not pw_ok:
        return jsonify({'success': False, 'message': pw_err}), 400

    reset = PasswordReset.query.filter_by(token=token).first()
    if not reset or not reset.is_valid():
        return jsonify({'success': False, 'message': 'Invalid or expired reset token.'}), 400

    user = db.session.get(User, reset.user_id)
    if not user or not user.is_active:
        return jsonify({'success': False, 'message': 'Account not found or deactivated.'}), 401

    user.set_password(password)
    reset.used_at = datetime.now(timezone.utc)
    _revoke_all_user_tokens(user)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Password reset successfully. You can now sign in with your new password.'}), 200
