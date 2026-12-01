import os
import secrets
from pathlib import Path
from dotenv import load_dotenv

# Load .env file from backend root or parent
basedir = Path(__file__).resolve().parent.parent
load_dotenv(basedir / '.env')

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY') or secrets.token_hex(32)
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY') or secrets.token_hex(32)
    JWT_EXPIRATION_HOURS = int(os.getenv('JWT_EXPIRATION_HOURS', '24'))
    
    # Database
    db_path = basedir / 'karunam.db'
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', f'sqlite:///{db_path.as_posix()}')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # CORS
    _configured_cors_origins = [
        origin.strip()
        for origin in os.getenv('CORS_ORIGINS', '').split(',')
        if origin.strip()
    ]
    CORS_ORIGINS = list(dict.fromkeys(
        (_configured_cors_origins or [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
        ]) + ['https://softwareengineering-project.onrender.com']
    ))
    
    # Razorpay Settings (default test/sandbox mode if not specified)
    RAZORPAY_KEY_ID = os.getenv('RAZORPAY_KEY_ID', '')
    RAZORPAY_KEY_SECRET = os.getenv('RAZORPAY_KEY_SECRET', '')
    
    # Email / SMTP Settings
    SMTP_SERVER = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
    SMTP_PORT = int(os.getenv('SMTP_PORT', '587'))
    SMTP_USER = os.getenv('SMTP_USER', '')
    SMTP_PASSWORD = os.getenv('SMTP_PASSWORD', '')
    SMTP_USE_TLS = os.getenv('SMTP_USE_TLS', 'true').lower() in ('true', '1', 'yes')
    SMTP_FROM = os.getenv('SMTP_FROM', 'contact@karunamfoundation.org')
    ENABLE_EMAIL_SENDING = os.getenv('ENABLE_EMAIL_SENDING', 'false').lower() in ('true', '1', 'yes')

    GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')
    GEMINI_MODEL = (
        os.getenv('GEMINI_MODEL')
        or os.getenv('GEMINI_CHAT_MODEL')
        or 'gemini-2.5-flash'
    )
    GEMINI_CHAT_MODEL = GEMINI_MODEL
    GEMINI_FALLBACK_MODELS = [
        model.strip()
        for model in os.getenv('GEMINI_FALLBACK_MODELS', '').split(',')
        if model.strip()
    ]
    GEMINI_EMBEDDING_MODEL = os.getenv('GEMINI_EMBEDDING_MODEL', 'text-embedding-004')

    # Secure document storage (override for persistent object or volume storage)
    DOCUMENT_UPLOAD_DIR = os.getenv('DOCUMENT_UPLOAD_DIR', '')

    # Default Super Admin credentials for initial setup
    ADMIN_EMAIL = os.getenv('ADMIN_EMAIL', 'admin@karunamfoundation.org')
    ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD') or 'change-me-now'
    ADMIN_NAME = os.getenv('ADMIN_NAME', 'Karunam Administrator')
    FRONTEND_BASE_URL = os.getenv('FRONTEND_BASE_URL', 'http://localhost:5173')
