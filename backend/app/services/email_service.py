import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import current_app

logger = logging.getLogger('karunam.email')

def send_email(to_email, subject, body_html, body_text=None):
    """
    Sends transactional email. If SMTP is not enabled/configured, logs cleanly.
    """
    cfg = current_app.config
    
    if not cfg.get('ENABLE_EMAIL_SENDING') or not cfg.get('SMTP_USER') or not cfg.get('SMTP_PASSWORD'):
        logger.info(f"[EMAIL SIMULATION] To: {to_email} | Subject: {subject}")
        return True, "Email logged (SMTP credentials not configured or ENABLE_EMAIL_SENDING=false)."

    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = f"Karunam Welfare Foundation <{cfg.get('SMTP_FROM')}>"
        msg['To'] = to_email

        if body_text:
            msg.attach(MIMEText(body_text, 'plain'))
        msg.attach(MIMEText(body_html, 'html'))

        with smtplib.SMTP(cfg.get('SMTP_SERVER'), cfg.get('SMTP_PORT'), timeout=10) as server:
            if cfg.get('SMTP_USE_TLS'):
                server.starttls()
            server.login(cfg.get('SMTP_USER'), cfg.get('SMTP_PASSWORD'))
            server.send_message(msg)

        logger.info(f"Email sent successfully to {to_email}")
        return True, "Email dispatched."
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {str(e)}")
        return False, str(e)

def send_contact_confirmation(contact):
    subject = f"Thank you for contacting Karunam Welfare Foundation [#{contact.id}]"
    html = f"""
    <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #312e81;">Hello {contact.name},</h2>
      <p>Thank you for reaching out to Karunam Welfare Foundation regarding <strong>"{contact.subject}"</strong>.</p>
      <p>We have received your message and our team will get back to you shortly.</p>
      <div style="background: #f1f5f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <strong>Your message:</strong><br>
        {contact.message}
      </div>
      <p style="font-size: 13px; color: #64748b;">Warm regards,<br>Karunam Welfare Foundation Team<br>Phone: +91 76077 70942</p>
    </div>
    """
    send_email(contact.email, subject, html)

def send_volunteer_confirmation(vol):
    subject = f"Welcome to Karunam Volunteer Community [Ref: {vol.application_ref}]"
    html = f"""
    <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #312e81;">Welcome Aboard, {vol.name}!</h2>
      <p>Thank you for expressing your desire to serve. Your volunteer application has been received with Application Ref: <strong>{vol.application_ref}</strong>.</p>
      <p><strong>Chosen Area of Impact:</strong> {vol.interest}</p>
      <p><strong>Availability:</strong> {vol.availability or 'Flexible'}</p>
      <p>Our volunteer coordinator will review your profile and reach out via WhatsApp/Phone at {vol.phone}.</p>
      <p style="font-size: 13px; color: #64748b;">With gratitude,<br>Volunteer Coordinator<br>Karunam Welfare Foundation</p>
    </div>
    """
    send_email(vol.email, subject, html)

def send_counseling_notification(booking):
    # Notify User
    subject = f"Confidential Counseling Session Request [Ref: {booking.booking_ref}]"
    html = f"""
    <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #881337;">Hello {booking.name},</h2>
      <p>We have safely received your confidential counseling booking request.</p>
      <p><strong>Booking Reference:</strong> {booking.booking_ref}</p>
      <p><strong>Session Mode:</strong> {booking.session_type}</p>
      <p><strong>Preferred Time:</strong> {booking.preferred_time}</p>
      <p>A certified counselor will reach out to you discreetly on your contact number: {booking.phone}.</p>
      { "<p style='color: #dc2626; font-weight: bold;'>Your request is flagged for urgent priority review.</p>" if booking.urgent_help_needed else "" }
      <div style="background: #fff1f2; border: 1px solid #fecdd3; padding: 12px; border-radius: 6px; font-size: 13px; color: #9f1239;">
        If you are in immediate life-threatening distress, please dial our 24/7 Youth Emergency Helpline directly at: <strong>+91 76077 70942</strong> or national helpline 112 / 14416 (Tele-MANAS).
      </div>
      <p style="font-size: 13px; color: #64748b; margin-top: 20px;">You are not alone,<br>Karunam Emotional Care Cell</p>
    </div>
    """
    if booking.email:
        send_email(booking.email, subject, html)

    # Notify Admin / Counselor Team if urgent
    if booking.urgent_help_needed:
        admin_subject = f"🚨 URGENT COUNSELING ALERT: {booking.name} [Ref: {booking.booking_ref}]"
        admin_html = f"""
        <div style="color: #991b1b; font-family: Arial, sans-serif;">
          <h3>URGENT COUNSELING ATTENTION REQUIRED</h3>
          <p><strong>Name:</strong> {booking.name}</p>
          <p><strong>Phone:</strong> {booking.phone}</p>
          <p><strong>City:</strong> {booking.city}</p>
          <p><strong>Concern:</strong> {booking.concern or 'N/A'}</p>
          <p><strong>Booking Reference:</strong> {booking.booking_ref}</p>
        </div>
        """
        admin_email = current_app.config.get('ADMIN_EMAIL')
        if admin_email:
            send_email(admin_email, admin_subject, admin_html)

def send_donation_receipt_email(receipt):
    subject = f"Official 80G Tax Exemption Receipt: {receipt.receipt_no}"
    html = f"""
    <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #15803d;">Thank You For Your Generous Contribution!</h2>
      <p>Dear {receipt.donor_name},</p>
      <p>We gratefully acknowledge the receipt of your contribution of <strong>₹{receipt.amount:,.2f}</strong> towards <em>{receipt.cause}</em>.</p>
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 16px; border-radius: 8px; margin: 20px 0;">
        <div><strong>Receipt No:</strong> {receipt.receipt_no}</div>
        <div><strong>Donation Amount:</strong> ₹{receipt.amount:,.2f}</div>
        <div><strong>Eligible 80G Exemption (50%):</strong> ₹{receipt.tax_exempt_amount:,.2f}</div>
        <div><strong>Donor PAN:</strong> {receipt.pan_number or 'Not provided'}</div>
      </div>
      <p>Your contribution fuels real change on the ground: nutritious meals, child education, mental wellness sessions, and winter relief.</p>
      <p style="font-size: 13px; color: #64748b;">With warm regards,<br>Karunam Welfare Foundation</p>
    </div>
    """
    send_email(receipt.email, subject, html)
