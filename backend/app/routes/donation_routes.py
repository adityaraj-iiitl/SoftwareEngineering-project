import random
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify, make_response
from app.extensions import db
from app.models.models import DonationReceipt, Campaign, ImpactMetric
from app.utils.validators import (
    validate_email_address,
    validate_phone_number,
    validate_pan_number,
    validate_amount,
    sanitize_string
)
from app.utils.receipt_generator import generate_receipt_html
from app.services.email_service import send_donation_receipt_email
from app.services.payment_service import create_payment_order, verify_payment_signature

donation_bp = Blueprint('donation', __name__)

@donation_bp.route('/donations/receipt', methods=['POST'])
def submit_donation_receipt():
    data = request.get_json(silent=True) or {}

    donor_name = sanitize_string(data.get('name'), 100)
    email = sanitize_string(data.get('email'), 120)
    phone = sanitize_string(data.get('phone'), 20)
    pan = sanitize_string(data.get('panNumber') or data.get('pan_number'), 20)
    address = sanitize_string(data.get('address'), 300)
    cause = sanitize_string(data.get('cause'), 150) or 'General Foundation Welfare Fund'
    frequency = sanitize_string(data.get('frequency'), 20) or 'one-time'
    payment_method = sanitize_string(data.get('payment_method') or data.get('paymentMethod'), 30) or 'UPI'
    transaction_ref = sanitize_string(data.get('transaction_ref') or data.get('transactionRef'), 100)
    if not transaction_ref:
        return jsonify({'success': False, 'message': 'A completed payment or transaction reference is required.'}), 400

    # Validations
    if not donor_name:
        return jsonify({'success': False, 'message': 'Donor name is required.'}), 400

    is_valid_email, email_or_err = validate_email_address(email)
    if not is_valid_email:
        return jsonify({'success': False, 'message': email_or_err}), 400

    is_valid_amt, amt_or_err = validate_amount(data.get('amount'))
    if not is_valid_amt:
        return jsonify({'success': False, 'message': amt_or_err}), 400

    is_valid_pan, pan_or_err = validate_pan_number(pan)
    if not is_valid_pan:
        return jsonify({'success': False, 'message': pan_or_err}), 400

    current_year = datetime.now(timezone.utc).year
    random_seq = random.randint(10000, 99999)
    receipt_no = f"KWF-80G-{current_year}-{random_seq}"

    exempt_amount = round(amt_or_err * 0.5, 2)

    try:
        new_receipt = DonationReceipt(
            receipt_no=receipt_no,
            donor_name=donor_name,
            email=email_or_err,
            phone=phone,
            pan_number=pan_or_err if pan_or_err else None,
            address=address,
            cause=cause,
            amount=amt_or_err,
            frequency=frequency,
            tax_exempt_eligible=True,
            tax_exempt_amount=exempt_amount,
            payment_method=payment_method,
            payment_status='pending',
            transaction_ref=transaction_ref
        )
        db.session.add(new_receipt)

        # Update relevant campaign progress if matches or partial
        matched_campaign = Campaign.query.filter(
            (Campaign.title.ilike(f"%{cause[:15]}%")) | (Campaign.slug.ilike(f"%{cause[:15]}%"))
        ).first()

        if matched_campaign:
            matched_campaign.raised_amount += amt_or_err
            matched_campaign.donors_count += 1

        # Increment meals or relevant impact counter based on donation
        # Approx 1 meal per ₹50
        approx_meals = int(amt_or_err / 50)
        meal_metric = ImpactMetric.query.filter_by(metric_key='meals').first()
        if meal_metric and approx_meals > 0:
            meal_metric.value += approx_meals

        db.session.commit()

        # Send receipt email
        send_donation_receipt_email(new_receipt)

        return jsonify({
            'success': True,
            'message': '80G Tax Exemption receipt generated successfully. A confirmation has been emailed to you.',
            'receiptNo': receipt_no,
            'amount': amt_or_err,
            'taxExemptAmount': exempt_amount,
            'downloadUrl': f"/api/donations/receipt/{receipt_no}/html"
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Failed to process receipt generation.'}), 500

@donation_bp.route('/donations/create-order', methods=['POST'])
def create_order():
    data = request.get_json(silent=True) or {}
    amount = data.get('amount')
    receipt_no = data.get('receiptNo') or f"TEMP-{int(datetime.now().timestamp())}"
    
    is_valid_amt, amt_or_err = validate_amount(amount)
    if not is_valid_amt:
        return jsonify({'success': False, 'message': amt_or_err}), 400

    order_result = create_payment_order(amt_or_err, receipt_no, {
        'donor_email': sanitize_string(data.get('email'), 120),
        'cause': sanitize_string(data.get('cause'), 150)
    })

    if not order_result.get('success'):
        return jsonify({'success': False, 'message': order_result.get('error', 'Order creation failed')}), 400

    return jsonify(order_result)

@donation_bp.route('/donations/verify-payment', methods=['POST'])
def verify_payment():
    data = request.get_json(silent=True) or {}
    order_id = data.get('razorpay_order_id')
    payment_id = data.get('razorpay_payment_id')
    signature = data.get('razorpay_signature')
    receipt_no = data.get('receiptNo')

    if not (order_id and payment_id):
        return jsonify({'success': False, 'message': 'Missing payment verification tokens.'}), 400

    is_verified = verify_payment_signature(order_id, payment_id, signature)
    if not is_verified:
        return jsonify({'success': False, 'message': 'Payment signature verification failed.'}), 400

    if receipt_no:
        receipt = DonationReceipt.query.filter_by(receipt_no=receipt_no).first()
        if receipt:
            receipt.payment_status = 'completed'
            receipt.razorpay_order_id = order_id
            receipt.razorpay_payment_id = payment_id
            db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Payment verified successfully. Thank you for your support!',
        'paymentId': payment_id
    })

@donation_bp.route('/donations/receipt/<receipt_no>/html', methods=['GET'])
def view_receipt_html(receipt_no):
    receipt = DonationReceipt.query.filter_by(receipt_no=receipt_no).first()
    if not receipt:
        return "<h2 style='color: red; font-family: sans-serif; text-align: center; margin-top: 50px;'>Receipt not found</h2>", 404

    html_content = generate_receipt_html(receipt)
    response = make_response(html_content)
    response.headers['Content-Type'] = 'text/html; charset=utf-8'
    return response

@donation_bp.route('/donations/verify/<receipt_no>', methods=['GET'])
def verify_receipt(receipt_no):
    receipt = DonationReceipt.query.filter_by(receipt_no=receipt_no).first()
    if not receipt:
        return jsonify({
            'valid': False,
            'message': 'No registered 80G receipt found matching this receipt number.'
        }), 404

    return jsonify({
        'valid': True,
        'receiptNo': receipt.receipt_no,
        'donorName': receipt.donor_name,
        'donationAmount': receipt.amount,
        'eligibleExemption': receipt.tax_exempt_amount,
        'panProvided': bool(receipt.pan_number),
        'cause': receipt.cause,
        'status': receipt.payment_status,
        'date': receipt.created_at.strftime('%Y-%m-%d') if receipt.created_at else None,
        'ngoName': 'Karunam Welfare Foundation',
        'reg80G': 'AABTK0123NF20241'
    })
