import re
from email_validator import validate_email as ext_validate_email, EmailNotValidError

PAN_REGEX = re.compile(r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$')
PHONE_REGEX = re.compile(r'^(?:\+?91[\-\s]?)?[6-9]\d{9}$')
GENERAL_PHONE_REGEX = re.compile(r'^\+?[0-9\s\-\(\)]{7,20}$')

def sanitize_string(val, max_length=500):
    if val is None:
        return ''
    cleaned = str(val).strip()
    return cleaned[:max_length]

def validate_email_address(email):
    if not email or not isinstance(email, str):
        return False, "Email address is required."
    clean = email.strip()
    try:
        validated = ext_validate_email(clean, check_deliverability=False)
        return True, validated.normalized
    except EmailNotValidError as e:
        return False, str(e)

def validate_phone_number(phone):
    if not phone or not isinstance(phone, str):
        return False, "Phone number is required."
    clean = re.sub(r'[\s\-\(\)]', '', phone.strip())
    # Check Indian format or general international format
    if PHONE_REGEX.match(phone.strip()) or GENERAL_PHONE_REGEX.match(clean):
        return True, phone.strip()
    return False, "Please enter a valid 10-digit mobile number or standard phone number."

def validate_pan_number(pan):
    if not pan:
        return True, ""  # Optional if donor does not require 80G
    clean = pan.strip().upper()
    if PAN_REGEX.match(clean):
        return True, clean
    return False, "PAN must follow valid format (5 letters, 4 digits, 1 letter, e.g., ABCDE1234F)."

def validate_amount(amount):
    try:
        val = float(amount)
        if val < 10:
            return False, "Minimum donation amount is ₹10."
        if val > 10000000:
            return False, "For high-value donations above ₹1 Crore, please contact our donor relations office directly."
        return True, round(val, 2)
    except (ValueError, TypeError):
        return False, "Invalid donation amount."
