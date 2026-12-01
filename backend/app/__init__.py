import logging
from pathlib import Path
import sqlite3
from flask import Flask, jsonify
from app.config import Config
from app.extensions import db, cors

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
    )

    # Initialize Extensions
    db.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config['CORS_ORIGINS']}},
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization", "Accept"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    )

    # Register Blueprints
    from app.routes.contact_routes import contact_bp
    from app.routes.volunteer_routes import volunteer_bp
    from app.routes.counseling_routes import counseling_bp
    from app.routes.donation_routes import donation_bp
    from app.routes.newsletter_routes import newsletter_bp
    from app.routes.campaign_routes import campaign_bp
    from app.routes.admin_routes import admin_bp
    from app.routes.health_routes import health_bp
    from app.routes.ai_routes import ai_bp
    from app.routes.community_routes import community_bp
    from app.routes.mentor_routes import mentor_bp
    from app.routes.assistance_routes import assistance_bp
    from app.routes.auth_routes import auth_bp
    from app.routes.ai_solutions_routes import ai_solutions_bp

    app.register_blueprint(contact_bp, url_prefix='/api')
    app.register_blueprint(volunteer_bp, url_prefix='/api')
    app.register_blueprint(counseling_bp, url_prefix='/api')
    app.register_blueprint(donation_bp, url_prefix='/api')
    app.register_blueprint(newsletter_bp, url_prefix='/api')
    app.register_blueprint(campaign_bp, url_prefix='/api')
    app.register_blueprint(admin_bp, url_prefix='/api')
    app.register_blueprint(health_bp, url_prefix='/api')
    app.register_blueprint(ai_bp, url_prefix='/api')
    app.register_blueprint(community_bp, url_prefix='/api')
    app.register_blueprint(mentor_bp, url_prefix='/api')
    app.register_blueprint(assistance_bp, url_prefix='/api')
    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(ai_solutions_bp, url_prefix='/api')

    # Root route
    @app.route('/')
    def index():
        return jsonify({
            'status': 'online',
            'organization': 'Karunam Welfare Foundation',
            'motto': 'Compassion in Action',
            'apiDocs': '/api/health',
            'portal': 'Backend API active on port 5000'
        })

    # Global Error Handlers
    @app.errorhandler(404)
    def handle_not_found(e):
        return jsonify({'success': False, 'message': 'Requested resource or API endpoint was not found.'}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(e):
        return jsonify({'success': False, 'message': 'HTTP method not allowed for this route.'}), 405

    @app.errorhandler(500)
    def handle_internal_error(e):
        app.logger.error(f"Internal server error: {e}")
        return jsonify({'success': False, 'message': 'An internal server error occurred.'}), 500

    # Auto create tables and seed default data on startup
    with app.app_context():
        db.create_all()
        database_url = app.config['SQLALCHEMY_DATABASE_URI']
        if database_url.startswith('sqlite:///'):
            try:
                def ensure_columns(table, columns):
                    existing = {row[1] for row in db.session.execute(
                        db.text(f"PRAGMA table_info({table})")
                    ).fetchall()}
                    for column, definition in columns.items():
                        if column not in existing:
                            db.session.execute(db.text(
                                f"ALTER TABLE {table} ADD COLUMN {column} {definition}"
                            ))

                ensure_columns('volunteer_applications', {
                        'skills_json': "TEXT DEFAULT '[]'",
                        'latitude': 'FLOAT',
                        'longitude': 'FLOAT',
                        'experience_years': 'INTEGER DEFAULT 0',
                        'workload_limit': 'INTEGER DEFAULT 5',
                })
                ensure_columns('assistance_requests', {
                        'feedback_rating': 'INTEGER',
                        'feedback_comment': 'TEXT',
                        'delivered_at': 'DATETIME',
                        'delivered_confirmed': 'BOOLEAN DEFAULT 0',
                })
                ensure_columns('food_allocations', {
                        'volunteer_application_id': 'INTEGER',
                        'collected_at': 'DATETIME',
                        'delivered_at': 'DATETIME',
                        'delivery_notes': 'TEXT',
                })
                ensure_columns('users', {
                        'tokens_valid_after': 'DATETIME',
                })
                db.session.commit()
            except Exception as migration_error:
                db.session.rollback()
                app.logger.warning(f"SQLite schema upgrade notice: {migration_error}")
        try:
            from app.utils.seed_data import seed_database
            seed_database()
            app.logger.info("Database initialized and seeded successfully.")
        except Exception as e:
            app.logger.warning(f"Database seed notice: {e}")

    return app
