import datetime

def number_to_words_inr(num):
    """Converts positive integer / float to Indian Rupee words"""
    units = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
             "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"]
    tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]

    def convert_upto_thousand(n):
        res = []
        if n >= 100:
            res.append(units[n // 100] + " Hundred")
            n %= 100
        if n >= 20:
            res.append(tens[n // 10])
            n %= 10
        if n > 0:
            res.append(units[n])
        return " ".join(res)

    try:
        val = int(round(float(num)))
    except (ValueError, TypeError):
        return "Zero Rupees Only"

    if val == 0:
        return "Zero Rupees Only"

    crores = val // 10000000
    val %= 10000000
    lakhs = val // 100000
    val %= 100000
    thousands = val // 1000
    val %= 1000
    remaining = val

    parts = []
    if crores > 0:
        parts.append(convert_upto_thousand(crores) + " Crore")
    if lakhs > 0:
        parts.append(convert_upto_thousand(lakhs) + " Lakh")
    if thousands > 0:
        parts.append(convert_upto_thousand(thousands) + " Thousand")
    if remaining > 0:
        parts.append(convert_upto_thousand(remaining))

    return "Rupees " + " ".join(parts) + " Only"

def generate_receipt_html(receipt):
    """Generates official 80G tax donation receipt HTML document"""
    amount_in_words = number_to_words_inr(receipt.amount)
    exempt_in_words = number_to_words_inr(receipt.tax_exempt_amount)
    issue_date = receipt.created_at.strftime('%d-%b-%Y') if receipt.created_at else datetime.date.today().strftime('%d-%b-%Y')

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>80G Donation Receipt - {receipt.receipt_no}</title>
  <style>
    body {{
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 40px;
      color: #1e293b;
      background: #f8fafc;
    }}
    .receipt-container {{
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 2px solid #cbd5e1;
      border-radius: 12px;
      padding: 40px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
      position: relative;
    }}
    .header {{
      display: flex;
      justify-content: space-between;
      border-bottom: 3px double #312e81;
      padding-bottom: 20px;
      margin-bottom: 25px;
    }}
    .org-title {{
      font-size: 24px;
      font-weight: 800;
      color: #312e81;
      margin: 0;
    }}
    .org-sub {{
      font-size: 13px;
      color: #64748b;
      margin-top: 4px;
    }}
    .receipt-title {{
      text-align: center;
      margin: 20px 0;
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      background: #eef2ff;
      padding: 8px;
      border-radius: 6px;
    }}
    .meta-grid {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      font-size: 14px;
      margin-bottom: 25px;
    }}
    .meta-box {{
      background: #f8fafc;
      padding: 12px 16px;
      border-radius: 6px;
      border-left: 4px solid #4f46e5;
    }}
    .data-table {{
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 25px;
      font-size: 14px;
    }}
    .data-table th, .data-table td {{
      padding: 12px 14px;
      border: 1px solid #e2e8f0;
      text-align: left;
    }}
    .data-table th {{
      background: #f1f5f9;
      color: #334155;
    }}
    .amount-highlight {{
      font-size: 18px;
      font-weight: 700;
      color: #15803d;
    }}
    .tax-box {{
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 8px;
      padding: 16px;
      font-size: 13px;
      color: #065f46;
      margin-bottom: 30px;
      line-height: 1.5;
    }}
    .footer-signatures {{
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px dashed #cbd5e1;
    }}
    .seal {{
      width: 120px;
      height: 120px;
      border: 2px dashed #312e81;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      font-size: 11px;
      font-weight: 700;
      color: #312e81;
      transform: rotate(-10deg);
      opacity: 0.85;
    }}
    .sig-line {{
      border-top: 1px solid #334155;
      width: 200px;
      text-align: center;
      font-size: 12px;
      padding-top: 6px;
      color: #475569;
    }}
    .print-btn {{
      display: block;
      margin: 20px auto 0;
      padding: 10px 24px;
      background: #4f46e5;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
    }}
    @media print {{
      body {{ background: white; padding: 0; }}
      .receipt-container {{ border: none; box-shadow: none; padding: 10px; }}
      .print-btn {{ display: none; }}
    }}
  </style>
</head>
<body>
  <div class="receipt-container">
    <div class="header">
      <div>
        <h1 class="org-title">KARUNAM WELFARE FOUNDATION</h1>
        <div class="org-sub">करुणाम् वेलफेयर फाउंडेशन | Reg. No: 80G / 12A Certified NGO</div>
        <div class="org-sub">A No-403P No-49 B-50, Dallapurwa Hindupur, Bithoor, Kanpur, UP - 209217</div>
        <div class="org-sub">Email: contact@karunamfoundation.org | Web: karunamfoundation.org</div>
      </div>
      <div style="text-align: right; font-size: 12px; color: #475569;">
        <div><strong>80G Reg:</strong> AABTK0123NF20241</div>
        <div><strong>PAN:</strong> AABTK0123N</div>
        <div><strong>12A Reg:</strong> AABTK0123NE20241</div>
      </div>
    </div>

    <div class="receipt-title">Certificate of Donation Under Section 80G</div>

    <div class="meta-grid">
      <div class="meta-box">
        <div><strong>Receipt No:</strong> {receipt.receipt_no}</div>
        <div><strong>Date of Issue:</strong> {issue_date}</div>
        <div><strong>Payment Mode:</strong> {receipt.payment_method}</div>
      </div>
      <div class="meta-box">
        <div><strong>Donor Name:</strong> {receipt.donor_name}</div>
        <div><strong>Donor PAN:</strong> {receipt.pan_number or 'N/A (General)'}</div>
        <div><strong>Email / Phone:</strong> {receipt.email} / {receipt.phone or 'N/A'}</div>
      </div>
    </div>

    <table class="data-table">
      <thead>
        <tr>
          <th>Description / Purpose</th>
          <th>Frequency</th>
          <th style="text-align: right;">Amount (INR)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <strong>{receipt.cause or 'General Foundation Welfare Fund'}</strong>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
              Donation towards education, hunger relief, winter kits & youth mental wellness
            </div>
          </td>
          <td>{receipt.frequency.title()}</td>
          <td style="text-align: right;" class="amount-highlight">₹{receipt.amount:,.2f}</td>
        </tr>
        <tr>
          <td colspan="2" style="text-align: right;"><strong>Eligible Exemption Amount (50% under Sec 80G):</strong></td>
          <td style="text-align: right; font-weight: 700; color: #312e81;">₹{receipt.tax_exempt_amount:,.2f}</td>
        </tr>
      </tbody>
    </table>

    <div style="font-size: 13px; margin-bottom: 20px;">
      <div><strong>Amount in words:</strong> {amount_in_words}</div>
      <div><strong>Tax Exemption in words:</strong> {exempt_in_words}</div>
    </div>

    <div class="tax-box">
      <strong>Statutory Tax Exemption Note:</strong><br>
      This receipt certifies that the donation of ₹{receipt.amount:,.2f} received by Karunam Welfare Foundation qualifies for 50% deduction under Section 80G(5)(vi) of the Income Tax Act, 1961. This digital certificate is officially valid for income tax filing.
    </div>

    <div class="footer-signatures">
      <div class="seal">
        KARUNAM<br>WELFARE<br>FOUNDATION<br>★ VERIFIED ★
      </div>
      <div class="sig-line">
        <strong>Authorized Signatory</strong><br>
        Karunam Welfare Foundation
      </div>
    </div>
  </div>

  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
</body>
</html>"""
