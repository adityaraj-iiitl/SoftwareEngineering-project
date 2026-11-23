from flask import Blueprint, jsonify
from app.models.models import Campaign, ImpactMetric

campaign_bp = Blueprint('campaign', __name__)

@campaign_bp.route('/campaigns', methods=['GET'])
def get_campaigns():
    campaigns = Campaign.query.filter_by(is_active=True).order_by(Campaign.id.asc()).all()
    return jsonify([c.to_dict() for c in campaigns])

@campaign_bp.route('/campaigns/<slug>', methods=['GET'])
def get_campaign_by_slug(slug):
    c = Campaign.query.filter_by(slug=slug).first()
    if not c:
        return jsonify({'success': False, 'message': 'Campaign not found'}), 404
    return jsonify(c.to_dict())

@campaign_bp.route('/impact-metrics', methods=['GET'])
def get_impact_metrics():
    metrics = ImpactMetric.query.order_by(ImpactMetric.display_order.asc(), ImpactMetric.id.asc()).all()
    return jsonify([m.to_dict() for m in metrics])

@campaign_bp.route('/faqs', methods=['GET'])
def get_faqs():
    from app.utils.seed_data import FAQS_DATA
    return jsonify(FAQS_DATA)

@campaign_bp.route('/quotients', methods=['GET'])
def get_quotients():
    from app.utils.seed_data import QUOTIENTS_DATA
    return jsonify(QUOTIENTS_DATA)

@campaign_bp.route('/testimonials', methods=['GET'])
def get_testimonials():
    from app.utils.seed_data import TESTIMONIALS_DATA
    return jsonify(TESTIMONIALS_DATA)

@campaign_bp.route('/locations', methods=['GET'])
def get_locations():
    from app.utils.seed_data import LOCATIONS_DATA
    return jsonify(LOCATIONS_DATA)

@campaign_bp.route('/foundation-info', methods=['GET'])
def get_foundation_info():
    from app.utils.seed_data import FOUNDATION_INFO_DATA
    return jsonify(FOUNDATION_INFO_DATA)
