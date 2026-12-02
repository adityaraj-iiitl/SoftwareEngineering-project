import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  CreditCard,
  Building2,
  Sparkles,
  Download,
  FileCheck,
  Printer,
  FlaskConical,
} from 'lucide-react';
import { FOUNDATION_INFO, DONATION_TIERS } from '../data/foundationData';
import { apiService } from '../services/api';
import { useToast } from './Toast';
import RazorpayPaymentButton from './RazorpayPaymentButton';

const API_ORIGIN = (() => {
  const base =
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD
      ? 'https://softwareengineering-projectbackendkarunam.onrender.com/api'
      : '/api');
  if (base.startsWith('http')) {
    return base.replace(/\/api\/?$/, '');
  }
  return '';
})();

export default function DonationModal({ isOpen, onClose, targetCause = null, initialAmount = null }) {
  const { addToast } = useToast();
  const [donationFrequency, setDonationFrequency] = useState('one-time');
  const [selectedAmount, setSelectedAmount] = useState(initialAmount || 2500);
  const [customAmount, setCustomAmount] = useState('');
  const [activeTab, setActiveTab] = useState('online');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [submittingReceipt, setSubmittingReceipt] = useState(false);
  const [testingOrder, setTestingOrder] = useState(false);
  const [testOrderInfo, setTestOrderInfo] = useState(null);
  const [qrError, setQrError] = useState(false);

  const [donorDetails, setDonorDetails] = useState({
    name: '',
    email: '',
    phone: '',
    panNumber: '',
    address: '',
    cause: targetCause || 'General Foundation Fund & 4 Quotients',
    need80G: true,
  });
  const [receiptResult, setReceiptResult] = useState(null);
  const [transactionRef, setTransactionRef] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialAmount) {
        setSelectedAmount(initialAmount);
        setCustomAmount('');
      }
      if (targetCause) {
        setDonorDetails((prev) => ({ ...prev, cause: targetCause }));
      }
      setQrError(false);
    } else {
      setReceiptResult(null);
      setTransactionRef('');
      setTestOrderInfo(null);
    }
  }, [initialAmount, targetCause, isOpen]);

  if (!isOpen) return null;

  const parsedCustom = Number(customAmount);
  const currentAmount = customAmount && !Number.isNaN(parsedCustom)
    ? Math.max(10, parsedCustom)
    : selectedAmount;
  const estimatedTaxSaved = Math.round(currentAmount * 0.5 * 0.3 * 1.04);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(FOUNDATION_INFO.donation.upiId);
    setCopiedUpi(true);
    addToast('UPI ID copied to clipboard: ' + FOUNDATION_INFO.donation.upiId, 'success');
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleCopyBank = () => {
    const text = `Account Name: ${FOUNDATION_INFO.donation.bank.accountName}\nBank: ${FOUNDATION_INFO.donation.bank.bankName}\nAccount No: ${FOUNDATION_INFO.donation.bank.accountNumber}\nIFSC: ${FOUNDATION_INFO.donation.bank.ifscCode}\nBranch: ${FOUNDATION_INFO.donation.bank.branch}`;
    navigator.clipboard?.writeText(text);
    setCopiedBank(true);
    addToast('Bank account details copied to clipboard.', 'success');
    setTimeout(() => setCopiedBank(false), 2500);
  };

  const handleProceedRazorpay = () => {
    window.open(FOUNDATION_INFO.donation.razorpayUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSandboxTestPayment = async () => {
    setTestingOrder(true);
    try {
      const orderRes = await apiService.createDonationOrder({
        amount: currentAmount,
        email: donorDetails.email || 'testdonor@karunamfoundation.org',
        cause: donorDetails.cause,
      });
      const testPaymentId = `pay_test_${Date.now().toString().slice(-8)}`;
      const verifyRes = await apiService.verifyDonationPayment({
        razorpay_order_id: orderRes.order_id,
        razorpay_payment_id: testPaymentId,
        razorpay_signature: 'sandbox_test_signature',
      });
      setTestOrderInfo({
        orderId: orderRes.order_id,
        paymentId: verifyRes.paymentId || testPaymentId,
        isMock: orderRes.is_mock,
      });
      setTransactionRef(verifyRes.paymentId || testPaymentId);
      addToast('Razorpay sandbox test order created and verified.', 'success');
    } catch (error) {
      addToast(error.message || 'Could not complete Razorpay sandbox verification.', 'error');
    } finally {
      setTestingOrder(false);
    }
  };

  const handleGenerateReceipt = async (e) => {
    e.preventDefault();
    if (!donorDetails.name || !donorDetails.email) return;

    if (customAmount && parsedCustom < 10) {
      addToast('Minimum donation amount is ₹10.', 'error');
      return;
    }

    setSubmittingReceipt(true);
    try {
      const res = await apiService.submitDonationReceipt({
        ...donorDetails,
        amount: currentAmount,
        frequency: donationFrequency,
        transactionRef: transactionRef.trim(),
        paymentMethod: activeTab === 'upi' ? 'UPI' : activeTab === 'bank' ? 'Bank Transfer' : 'Razorpay',
        date: new Date().toISOString(),
      });
      if (testOrderInfo?.orderId && res?.receiptNo) {
        await apiService
          .verifyDonationPayment({
            razorpay_order_id: testOrderInfo.orderId,
            razorpay_payment_id: testOrderInfo.paymentId,
            razorpay_signature: 'sandbox_test_signature',
            receiptNo: res.receiptNo,
          })
          .catch(() => {});
      }
      setReceiptResult(res);
      addToast('80G Tax Exemption receipt logged successfully!', 'success');
    } catch (error) {
      addToast(error.message || 'Could not generate the 80G acknowledgment. Please try again.', 'error');
    } finally {
      setSubmittingReceipt(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const upiLink = `upi://pay?pa=${FOUNDATION_INFO.donation.upiId}&pn=Karunam%20Welfare%20Foundation&am=${currentAmount}&cu=INR&tn=Donation%2080G`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiLink)}&color=111314&bgcolor=ffffff`;
  const resolvedDownloadUrl = receiptResult?.downloadUrl
    ? receiptResult.downloadUrl.startsWith('http')
      ? receiptResult.downloadUrl
      : `${API_ORIGIN}${receiptResult.downloadUrl}`
    : null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
    >
      <div
        className="relative w-full max-w-2xl bg-[#111314] text-[#F5F0E8] rounded-3xl shadow-2xl border border-white/15 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#0B0C0D] border-b border-[#E87532]/30 text-[#F5F0E8] p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2 pr-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Section 80G Certified NGO
            </span>
            <span className="text-xs text-[#F2A15C]">
              50% Tax Deduction on Indian IT Returns
            </span>
          </div>

          <h3 className="text-2xl font-extrabold tracking-tight text-[#F5F0E8]">
            Karunam Donation Desk
          </h3>
          {targetCause ? (
            <p className="text-xs text-[#F2A15C] mt-1 font-semibold">
              Designated Cause: {targetCause}
            </p>
          ) : (
            <p className="text-xs text-[#A5A39C] mt-1 max-w-md">
              Every rupee directly fuels hot meals, student study kits, youth mental wellness, and rural livelihoods.
            </p>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Frequency Toggle */}
          <div className="flex p-1 bg-[#0B0C0D] border border-white/10 rounded-2xl max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => setDonationFrequency('one-time')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                donationFrequency === 'one-time'
                  ? 'bg-[#E87532] text-[#070808] shadow-sm'
                  : 'text-[#C7C2B8] hover:text-[#F5F0E8]'
              }`}
            >
              One-Time Gift
            </button>
            <button
              type="button"
              onClick={() => setDonationFrequency('monthly')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer ${
                donationFrequency === 'monthly'
                  ? 'bg-[#E87532] text-[#070808] shadow-sm'
                  : 'text-[#C7C2B8] hover:text-[#F5F0E8]'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${donationFrequency === 'monthly' ? 'text-[#070808]' : 'text-[#F2A15C]'}`} />
              Monthly Sustainer
            </button>
          </div>

          {/* Amount Selector */}
          <div>
            <label className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-2">
              Select Amount (₹)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DONATION_TIERS.slice(0, 4).map((tier) => (
                <button
                  key={tier.amount}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(tier.amount);
                    setCustomAmount('');
                  }}
                  className={`p-3 rounded-2xl text-left border transition-all cursor-pointer relative ${
                    selectedAmount === tier.amount && !customAmount
                      ? 'border-[#E87532] bg-[#E87532]/15 ring-2 ring-[#E87532]/30'
                      : 'border-white/12 hover:border-[#E87532]/50 bg-[#0B0C0D]'
                  }`}
                >
                  {tier.popular && (
                    <span className="absolute -top-2 right-2 bg-[#E87532] text-[#070808] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                      Most Impact
                    </span>
                  )}
                  <div className="text-base font-extrabold text-[#F5F0E8]">
                    ₹{tier.amount.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-[#A5A39C] line-clamp-1 mt-0.5">
                    {tier.title}
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A5A39C] font-bold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  min="10"
                  aria-label="Custom donation amount in rupees"
                  placeholder="Or enter any custom amount (e.g. 15000)"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-sm font-semibold text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                />
              </div>
            </div>
          </div>

          {/* Real-world Impact & 80G Banner */}
          <div className="p-4 rounded-2xl bg-[#E87532]/10 border border-[#E87532]/30 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E87532]/20 text-[#F2A15C] flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5 fill-[#E87532] text-[#E87532]" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#F5F0E8]">
                  Your Impact of ₹{currentAmount.toLocaleString('en-IN')}:
                </div>
                <div className="text-xs text-[#C7C2B8]">
                  {currentAmount >= 10000
                    ? "Sets up 1 rural woman's sewing machine unit & artisan stipend."
                    : currentAmount >= 5000
                    ? "Sponsors 1 child's complete schooling kit & digital classes for a term."
                    : currentAmount >= 2500
                    ? 'Funds 5 youth mental wellness & confidential counseling sessions.'
                    : currentAmount >= 1200
                    ? 'Provides 3 heavy-duty thermal blankets + warm winter wear sets.'
                    : 'Serves 10 freshly cooked nutritious hot meals to destitute people.'}
                </div>
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-[#E87532]/30 sm:pl-4 shrink-0">
              <div className="text-[11px] text-emerald-300 font-bold">
                Tax Exemption (80G)
              </div>
              <div className="text-xs text-emerald-400 font-semibold">
                Est. ~₹{estimatedTaxSaved.toLocaleString('en-IN')} Tax Saved
              </div>
            </div>
          </div>

          {/* Payment Method Selector Tabs */}
          <div>
            <div className="flex border-b border-white/12 text-xs font-bold overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('online')}
                className={`flex items-center gap-1.5 py-2.5 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'online'
                    ? 'border-[#E87532] text-[#F2A15C] font-extrabold'
                    : 'border-transparent text-[#A5A39C] hover:text-[#F5F0E8]'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Cards / Netbanking / Wallets
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('upi')}
                className={`flex items-center gap-1.5 py-2.5 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'upi'
                    ? 'border-[#E87532] text-[#F2A15C] font-extrabold'
                    : 'border-transparent text-[#A5A39C] hover:text-[#F5F0E8]'
                }`}
              >
                <QrCode className="w-4 h-4" />
                Scan UPI QR / GPay / PhonePe
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('bank')}
                className={`flex items-center gap-1.5 py-2.5 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'bank'
                    ? 'border-[#E87532] text-[#F2A15C] font-extrabold'
                    : 'border-transparent text-[#A5A39C] hover:text-[#F5F0E8]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                NEFT / RTGS Bank Transfer
              </button>
            </div>

            {/* Tab 1: Razorpay Online Gateway */}
            {activeTab === 'online' && (
              <div className="py-4 space-y-4">
                <section className="rounded-2xl border border-[#E87532]/25 bg-[#0B0C0D] p-5 sm:p-6">
                  <div className="mx-auto max-w-xl text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E87532]/15 px-3 py-1 text-[11px] font-semibold text-[#F2A15C] border border-[#E87532]/30">
                      <Heart className="h-3.5 w-3.5 text-[#F2A15C]" />
                      Support Karunam&apos;s work
                    </span>
                    <h5 className="mt-3 text-xl font-bold tracking-tight text-[#F5F0E8]">
                      Support Our Cause
                    </h5>
                    <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#A5A39C]">
                      Your contribution helps sustain community programs, including
                      youth emotional-wellness support, education, and essential relief.
                      Choose a payment option below to continue.
                    </p>
                  </div>

                  <div className="mt-5 flex min-h-14 justify-center rounded-xl bg-[#15181B] p-3 border border-white/10">
                    <RazorpayPaymentButton />
                  </div>

                  <p className="mt-2 text-center text-xs text-[#A5A39C]">
                    Payment amounts and options are controlled by this Razorpay
                    Payment Button&apos;s settings. The amount selected above updates
                    the impact estimate only.
                  </p>
                  <p className="mt-3 text-center text-xs font-medium text-[#F2A15C]" role="note">
                    Test Mode is active. This button is for testing only and cannot collect
                    real donations.
                  </p>
                </section>

                {/* Sandbox Backend Order Verification */}
                <div className="rounded-2xl border border-white/12 bg-[#0B0C0D] p-4 space-y-3">
                  <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h6 className="text-sm font-semibold text-[#F5F0E8] flex items-center gap-1.5">
                        <FlaskConical className="h-4 w-4 text-[#F2A15C]" />
                        Sandbox Test Checkout Verification
                      </h6>
                      <p className="mt-0.5 text-xs text-[#A5A39C]">
                        Create &amp; verify a ₹{currentAmount.toLocaleString('en-IN')} test order via our Razorpay backend sandbox without real money.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSandboxTestPayment}
                      disabled={testingOrder}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E87532]/50 bg-[#E87532]/15 px-4 py-2 text-xs font-bold text-[#F2A15C] transition-colors hover:bg-[#E87532] hover:text-[#070808] sm:w-auto cursor-pointer disabled:opacity-60"
                    >
                      <span>{testingOrder ? 'Verifying Test Order...' : 'Simulate Test Payment'}</span>
                    </button>
                  </div>
                  {testOrderInfo && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 space-y-1">
                      <div className="font-bold">Test order verified ({testOrderInfo.isMock ? 'Sandbox Mock' : 'Razorpay Test'})</div>
                      <div className="font-mono text-[11px]">Order: {testOrderInfo.orderId} · Ref: {testOrderInfo.paymentId}</div>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-white/12 bg-[#0B0C0D] p-4">
                  <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h6 className="text-sm font-semibold text-[#F5F0E8]">
                        Other online checkout
                      </h6>
                      <p className="mt-0.5 text-xs text-[#A5A39C]">
                        You can also use the existing hosted Razorpay checkout.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleProceedRazorpay}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#181A1C] border border-white/15 px-5 py-2.5 text-sm font-semibold text-[#F5F0E8] transition-colors hover:border-[#E87532]/60 hover:text-[#F2A15C] sm:w-auto cursor-pointer"
                    >
                      <span>Open existing checkout</span>
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-[#A5A39C]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Payment processing is handled by Razorpay.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: UPI QR Code */}
            {activeTab === 'upi' && (
              <div className="py-4 space-y-4">
                <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-[#0B0C0D] border border-white/12">
                  <div
                    className="w-48 h-48 p-2.5 rounded-2xl shadow-sm border border-white/20 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: '#ffffff' }}
                  >
                    {qrError ? (
                      <div className="text-center text-xs font-semibold text-neutral-800 px-3">
                        QR unavailable offline. Pay via UPI ID: <span className="font-mono">{FOUNDATION_INFO.donation.upiId}</span>
                      </div>
                    ) : (
                      <img
                        src={qrCodeUrl}
                        alt="Karunam Foundation UPI QR Code"
                        onError={() => setQrError(true)}
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>

                  <div className="space-y-3 flex-1 text-center sm:text-left">
                    <div>
                      <div className="text-xs font-semibold text-[#A5A39C] uppercase tracking-wider">
                        Official Registered UPI ID
                      </div>
                      <div className="mt-1 flex items-center justify-center sm:justify-start gap-2">
                        <span className="font-mono text-base font-extrabold text-[#F2A15C] bg-[#15181B] px-3 py-1.5 rounded-xl border border-[#E87532]/35">
                          {FOUNDATION_INFO.donation.upiId}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="p-2 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] transition-colors cursor-pointer"
                          title="Copy UPI ID"
                          aria-label="Copy UPI ID"
                        >
                          {copiedUpi ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#C7C2B8] leading-relaxed">
                      Scan using Google Pay, PhonePe, Paytm, BHIM, or any banking app. Amount pre-set to <strong className="text-[#F5F0E8]">₹{currentAmount.toLocaleString('en-IN')}</strong>.
                    </p>

                    <div className="text-[11px] text-emerald-300 font-medium">
                      ✓ Instant bank-to-bank transfer with zero intermediary commission.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Direct Bank NEFT / RTGS */}
            {activeTab === 'bank' && (
              <div className="py-4 space-y-3">
                <div className="p-4 rounded-2xl bg-[#0B0C0D] border border-white/12 space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-[#A5A39C]">Account Name:</span>
                    <span className="font-bold text-[#F5F0E8]">{FOUNDATION_INFO.donation.bank.accountName}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-[#A5A39C]">Bank Name:</span>
                    <span className="font-bold text-[#F5F0E8]">{FOUNDATION_INFO.donation.bank.bankName}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-[#A5A39C]">Branch:</span>
                    <span className="font-bold text-[#F5F0E8]">{FOUNDATION_INFO.donation.bank.branch}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-[#A5A39C]">Account Number:</span>
                    <span className="font-mono font-bold text-[#F5F0E8] bg-[#15181B] px-2 py-0.5 rounded border border-white/12">
                      {FOUNDATION_INFO.donation.bank.accountNumber}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-white/10">
                    <span className="text-[#A5A39C]">IFSC Code:</span>
                    <span className="font-mono font-bold text-[#F2A15C] bg-[#E87532]/15 px-2 py-0.5 rounded border border-[#E87532]/35">
                      {FOUNDATION_INFO.donation.bank.ifscCode}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-[#A5A39C]">Account Type:</span>
                    <span className="font-bold text-[#F5F0E8]">{FOUNDATION_INFO.donation.bank.accountType}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyBank}
                  className="w-full py-2.5 rounded-xl border border-white/15 bg-[#0B0C0D] hover:bg-[#181A1C] text-[#D3CEC5] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedBank ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied Bank Details to Clipboard</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Complete Bank Details</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Section 80G Tax Receipt Form / Certificate Preview */}
          <div className="border-t border-white/12 pt-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-xs font-bold text-[#F5F0E8] uppercase tracking-wider">
                  80G Tax Exemption Certificate Request
                </h4>
                <p className="text-[11px] text-[#A5A39C]">
                  Required by Income Tax Department to issue valid 80G Certificate for tax filing.
                </p>
              </div>
              <span className="text-[10px] font-semibold text-[#F2A15C] bg-[#E87532]/15 border border-[#E87532]/30 px-2.5 py-0.5 rounded-full shrink-0">
                50% Exemption
              </span>
            </div>

            {receiptResult ? (
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-[#F5F0E8] space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
                    <FileCheck className="w-5 h-5 text-emerald-400" />
                    <span>80G Tax Acknowledgment Generated</span>
                  </div>
                  <span className="font-mono font-bold text-[11px] bg-emerald-500/20 text-emerald-200 px-2 py-0.5 rounded">
                    {receiptResult.receiptNo}
                  </span>
                </div>

                <div className="bg-[#0B0C0D] p-3.5 rounded-xl border border-emerald-500/25 text-[11px] space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#A5A39C]">Donor:</span>
                    <span className="font-bold text-[#F5F0E8]">{donorDetails.name}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#A5A39C]">PAN:</span>
                    <span className="font-mono font-bold uppercase text-[#F5F0E8]">{donorDetails.panNumber || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#A5A39C]">Amount:</span>
                    <span className="font-bold text-emerald-300">₹{currentAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#A5A39C]">Eligible 80G Deduction:</span>
                    <span className="font-bold text-emerald-300">₹{Math.round(currentAmount * 0.5).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#A5A39C]">Cause:</span>
                    <span className="text-[#D3CEC5] text-right">{donorDetails.cause}</span>
                  </div>
                </div>

                <p className="text-[11px] text-emerald-200 leading-relaxed">
                  Your formal digital certificate will also be sent to <strong>{donorDetails.email}</strong>.
                </p>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  {resolvedDownloadUrl && (
                    <a
                      href={resolvedDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] font-bold text-xs flex items-center gap-1.5 cursor-pointer no-underline transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Official 80G Certificate</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={printReceipt}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Slip</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReceiptResult(null)}
                    className="px-3.5 py-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 font-semibold text-xs cursor-pointer"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerateReceipt} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#C7C2B8] font-medium mb-1">Donor Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={donorDetails.name}
                    onChange={(e) => setDonorDetails({ ...donorDetails, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>
                <div>
                  <label className="block text-[#C7C2B8] font-medium mb-1">Email for 80G Receipt</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. ramesh@example.com"
                    value={donorDetails.email}
                    onChange={(e) => setDonorDetails({ ...donorDetails, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>
                <div>
                  <label className="block text-[#C7C2B8] font-medium mb-1">PAN Number (Required for 80G Tax Credit)</label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. ABCDE1234F"
                    value={donorDetails.panNumber}
                    onChange={(e) => setDonorDetails({ ...donorDetails, panNumber: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] font-mono uppercase focus:outline-none focus:border-[#E87532]"
                  />
                </div>
                <div>
                  <label className="block text-[#C7C2B8] font-medium mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={donorDetails.phone}
                    onChange={(e) => setDonorDetails({ ...donorDetails, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#C7C2B8] font-medium mb-1">Allocated Cause / Initiative</label>
                  <input
                    type="text"
                    value={donorDetails.cause}
                    onChange={(e) => setDonorDetails({ ...donorDetails, cause: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#C7C2B8] font-medium mb-1">
                    Payment / Transaction Reference
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="UPI, bank, or Razorpay transaction reference"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                  <p className="mt-1 text-[10px] text-[#A5A39C]">
                    Use the completed payment reference (or run the Sandbox Test Payment above).
                  </p>
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReceipt}
                    className="px-4 py-2.5 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] font-bold text-xs cursor-pointer disabled:opacity-60"
                  >
                    {submittingReceipt ? 'Recording...' : 'Generate 80G Acknowledgment Slip'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer info note */}
        <div className="bg-[#0B0C0D] p-3 px-6 text-center text-[11px] text-[#A5A39C] border-t border-white/12">
          Need assistance or CSR support? Call our helpline at{' '}
          <a href={`tel:${FOUNDATION_INFO.contact.phone}`} className="font-bold text-[#F2A15C] hover:underline">
            {FOUNDATION_INFO.contact.displayPhone}
          </a>
        </div>
      </div>
    </div>
  );
}
