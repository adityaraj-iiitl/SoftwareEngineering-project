from datetime import datetime, timezone
from flask import Blueprint, jsonify
from app.extensions import db

health_bp = Blueprint('health', __name__)

@health_bp.route('/health', methods=['GET'])
def health_check():
    db_status = "connected"
    try:
        db.session.execute(db.text('SELECT 1'))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return jsonify({
        'status': 'healthy' if db_status == 'connected' else 'degraded',
        'database': db_status,
        'serverTimeUtc': datetime.now(timezone.utc).isoformat(),
        'appName': 'Karunam Welfare Foundation API',
        'version': '1.0.0',
        'ngoReg': '80G / 12A Certified'
    })
