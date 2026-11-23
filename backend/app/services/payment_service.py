import time
import hmac
import hashlib
import logging
from flask import current_app

logger = logging.getLogger('karunam.payment')

def get_razorpay_client():
    key_id = current_app.config.get('RAZORPAY_KEY_ID')
    key_secret = current_app.config.get('RAZORPAY_KEY_SECRET')
    if key_id and key_secret:
        try:
            import razorpay
            return razorpay.Client(auth=(key_id, key_secret))
        except Exception as e:
            logger.error(f"Error initializing Razorpay client: {e}")
            return None
    return None

def create_payment_order(amount_inr, receipt_id, notes=None):
    """
    Creates an order in paise (amount * 100).
    Falls back to sandbox mock order if credentials are not configured.
    """
    amount_in_paise = int(round(amount_inr * 100))
    client = get_razorpay_client()
    
    if client:
        try:
            data = {
                'amount': amount_in_paise,
                'currency': 'INR',
                'receipt': receipt_id,
                'notes': notes or {'purpose': 'Donation to Karunam Welfare Foundation'}
            }
            order = client.order.create(data=data)
            return {
                'success': True,
                'order_id': order['id'],
                'amount': order['amount'],
                'currency': order['currency'],
                'key_id': current_app.config.get('RAZORPAY_KEY_ID'),
                'is_mock': False
            }
        except Exception as e:
            logger.error(f"Razorpay order creation failed: {e}")
            return {'success': False, 'error': str(e)}

    # Mock order for testing / sandbox without Razorpay keys
    mock_order_id = f"order_kwf_{int(time.time())}_{receipt_id[-4:]}"
    return {
        'success': True,
        'order_id': mock_order_id,
        'amount': amount_in_paise,
        'currency': 'INR',
        'key_id': 'rzp_test_karunam_sandbox',
        'is_mock': True
    }

def verify_payment_signature(razorpay_order_id, razorpay_payment_id, razorpay_signature):
    """
    Verifies payment signature from Razorpay.
    """
    key_secret = current_app.config.get('RAZORPAY_KEY_SECRET')
    if not key_secret:
        # In mock mode, approve test orders
        return True

    try:
        msg = f"{razorpay_order_id}|{razorpay_payment_id}".encode('utf-8')
        generated_signature = hmac.new(
            key_secret.encode('utf-8'),
            msg,
            hashlib.sha256
        ).hexdigest()
        return hmac.compare_digest(generated_signature, razorpay_signature)
    except Exception as e:
        logger.error(f"Signature verification error: {e}")
        return False
