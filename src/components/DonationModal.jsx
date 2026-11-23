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
  AlertCircle,
  FileCheck,
  Printer
} from 'lucide-react';
import { FOUNDATION_INFO, DONATION_TIERS } from '../data/foundationData';
import { apiService } from '../services/api';
import { useToast } from './Toast';
import RazorpayPaymentButton from './RazorpayPaymentButton';

export default function DonationModal({ isOpen, onClose, targetCause = null, initialAmount = null }) {
  const { addToast } = useToast();
  const [donationFrequency, setDonationFrequency] = useState('one-time'); // 'one-time' | 'monthly'
  const [selectedAmount, setSelectedAmount] = useState(initialAmount || 2500);
  const [customAmount, setCustomAmount] = useState('');
  const [activeTab, setActiveTab] = useState('online'); // 'online' | 'upi' | 'bank'
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [submittingReceipt, setSubmittingReceipt] = useState(false);
  
  // 80G Tax Receipt details
  const [donorDetails, setDonorDetails] = useState({
    name: '',
    email: '',
    phone: '',
    panNumber: '',
    address: '',
    cause: targetCause || 'General Foundation Fund & 4 Quotients',
    need80G: true
  });
  const [receiptResult, setReceiptResult] = useState(null);
  const [transactionRef, setTransactionRef] = useState('');

  useEffect(() => {
    if (initialAmount) {
      setSelectedAmount(initialAmount);
      setCustomAmount('');
    }
    if (targetCause) {
      setDonorDetails((prev) => ({ ...prev, cause: targetCause }));
    }
  }, [initialAmount, targetCause, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setReceiptResult(null);
      setTransactionRef('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentAmount = customAmount ? Math.max(10, Number(customAmount)) : selectedAmount;
  const estimatedTaxSaved = Math.round(currentAmount * 0.5 * 0.3 * 1.04);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(FOUNDATION_INFO.donation.upiId);
    setCopiedUpi(true);
    addToast('UPI ID copied to clipboard: ' + FOUNDATION_INFO.donation.upiId, 'success');
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleCopyBank = () => {
    const text = `Account Name: ${FOUNDATION_INFO.donation.bank.accountName}\nBank: ${FOUNDATION_INFO.donation.bank.bankName}\nAccount No: ${FOUNDATION_INFO.donation.bank.accountNumber}\nIFSC: ${FOUNDATION_INFO.donation.bank.ifscCode}\nBranch: ${FOUNDATION_INFO.donation.bank.branch}`;
    navigator.clipboard.writeText(text);
    setCopiedBank(true);
    addToast('Bank account details copied to clipboard.', 'success');
    setTimeout(() => setCopiedBank(false), 2500);
  };

  const handleProceedRazorpay = () => {
    window.open(FOUNDATION_INFO.donation.razorpayUrl, '_blank', 'noopener,noreferrer');
  };

  const handleGenerateReceipt = async (e) => {
    e.preventDefault();
    if (!donorDetails.name || !donorDetails.email) return;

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

  // Generate UPI payment link for QR code
  const upiLink = `upi://pay?pa=${FOUNDATION_INFO.donation.upiId}&pn=Karunam%20Welfare%20Foundation&am=${currentAmount}&cu=INR&tn=Donation%2080G`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiLink)}&color=312e81`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Section 80G Certified NGO
            </span>
            <span className="text-xs text-indigo-200">
              50% Tax Deduction on Indian IT Returns
            </span>
          </div>

          <h3 className="text-2xl font-extrabold tracking-tight">
            Karunam Donation Desk
          </h3>
          {targetCause ? (
            <p className="text-xs text-amber-300 mt-1 font-semibold">
              Designated Cause: {targetCause}
            </p>
          ) : (
            <p className="text-xs text-indigo-200 mt-1 max-w-md">
              Every rupee directly fuels hot meals, student study kits, youth mental wellness, and rural livelihoods.
            </p>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 space-y-6">
          
          {/* Frequency Toggle */}
          <div className="flex p-1 bg-slate-100 rounded-2xl max-w-xs mx-auto">
            <button
              onClick={() => setDonationFrequency('one-time')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                donationFrequency === 'one-time'
                  ? 'bg-white text-indigo-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              One-Time Gift
            </button>
            <button
              onClick={() => setDonationFrequency('monthly')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer ${
                donationFrequency === 'monthly'
                  ? 'bg-white text-indigo-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Monthly Sustainer
            </button>
          </div>

          {/* Amount Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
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
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                      : 'border-slate-200 hover:border-indigo-200 bg-white'
                  }`}
                >
                  {tier.popular && (
                    <span className="absolute -top-2 right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase">
                      Most Impact
                    </span>
                  )}
                  <div className="text-base font-extrabold text-slate-900">
                    ₹{tier.amount.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                    {tier.title}
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Amount Input */}
            <div className="mt-3 flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  min="100"
                  placeholder="Or enter any custom amount (e.g. 15000)"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* Real-world Impact & 80G Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-amber-50/40 border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/10 text-indigo-700 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5 fill-indigo-600 text-indigo-600" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Your Impact of ₹{currentAmount.toLocaleString('en-IN')}:
                </div>
                <div className="text-xs text-slate-600">
                  {currentAmount >= 10000
                    ? "Sets up 1 rural woman's sewing machine unit & artisan stipend."
                    : currentAmount >= 5000 
                    ? "Sponsors 1 child's complete schooling kit & digital classes for a term." 
                    : currentAmount >= 2500 
                    ? "Funds 5 youth mental wellness & confidential counseling sessions."
                    : currentAmount >= 1200
                    ? "Provides 3 heavy-duty thermal blankets + warm winter wear sets."
                    : "Serves 10 freshly cooked nutritious hot meals to destitute people."}
                </div>
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-indigo-200 sm:pl-4 shrink-0">
              <div className="text-[11px] text-emerald-800 font-bold">
                Tax Exemption (80G)
              </div>
              <div className="text-xs text-emerald-600 font-semibold">
                Est. ~₹{estimatedTaxSaved.toLocaleString('en-IN')} Tax Saved
              </div>
            </div>
          </div>

          {/* Payment Method Selector Tabs */}
          <div>
            <div className="flex border-b border-slate-200 text-xs font-bold overflow-x-auto">
              <button
                onClick={() => setActiveTab('online')}
                className={`flex items-center gap-1.5 py-2.5 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'online'
                    ? 'border-indigo-600 text-indigo-700 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Cards / Netbanking / Wallets
              </button>
              <button
                onClick={() => setActiveTab('upi')}
                className={`flex items-center gap-1.5 py-2.5 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'upi'
                    ? 'border-indigo-600 text-indigo-700 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <QrCode className="w-4 h-4" />
                Scan UPI QR / GPay / PhonePe
              </button>
              <button
                onClick={() => setActiveTab('bank')}
                className={`flex items-center gap-1.5 py-2.5 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'bank'
                    ? 'border-indigo-600 text-indigo-700 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Building2 className="w-4 h-4" />
                NEFT / RTGS Bank Transfer
              </button>
            </div>

            {/* Tab 1: Razorpay Online Gateway */}
            {activeTab === 'online' && (
              <div className="py-4 space-y-4">
                <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 sm:p-6">
                  <div className="mx-auto max-w-xl text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-100">
                      <Heart className="h-3.5 w-3.5 text-rose-600" />
                      Support Karunam&apos;s work
                    </span>
                    <h5 className="mt-3 text-xl font-bold tracking-tight text-slate-900">
                      Support Our Cause
                    </h5>
                    <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
                      Your contribution helps sustain community programs, including
                      youth emotional-wellness support, education, and essential relief.
                      Choose a payment option below to continue.
                    </p>
                  </div>

                  <div className="mt-5 flex min-h-14 justify-center rounded-xl bg-white p-3 ring-1 ring-slate-200">
                    <RazorpayPaymentButton />
                  </div>

                  <p className="mt-2 text-center text-xs text-slate-500">
                    Payment amounts and options are controlled by this Razorpay
                    Payment Button&apos;s settings. The amount selected above updates
                    the impact estimate only.
                  </p>
                  <p className="mt-3 text-center text-xs font-medium text-amber-800" role="note">
                    Test Mode is active. This button is for testing only and cannot collect
                    real donations.
                  </p>
                </section>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h6 className="text-sm font-semibold text-slate-900">
                        Other online checkout
                      </h6>
                      <p className="mt-0.5 text-xs text-slate-500">
                        You can also use the existing hosted Razorpay checkout.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleProceedRazorpay}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 sm:w-auto"
                    >
                      <span>Open existing checkout</span>
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>Payment processing is handled by Razorpay.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: UPI QR Code */}
            {activeTab === 'upi' && (
              <div className="py-4 space-y-4">
                <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                  <div className="w-48 h-48 bg-white p-2.5 rounded-2xl shadow-sm border border-indigo-200 flex items-center justify-center shrink-0">
                    <img 
                      src={qrCodeUrl} 
                      alt="Karunam Foundation UPI QR Code" 
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="space-y-3 flex-1 text-center sm:text-left">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Official Registered UPI ID
                      </div>
                      <div className="mt-1 flex items-center justify-center sm:justify-start gap-2">
                        <span className="font-mono text-base font-extrabold text-indigo-900 bg-white px-3 py-1.5 rounded-xl border border-indigo-200">
                          {FOUNDATION_INFO.donation.upiId}
                        </span>
                        <button
                          onClick={handleCopyUpi}
                          className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
                          title="Copy UPI ID"
                        >
                          {copiedUpi ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      Scan using Google Pay, PhonePe, Paytm, BHIM, or any banking app. Amount pre-set to <strong>₹{currentAmount.toLocaleString('en-IN')}</strong>.
                    </p>

                    <div className="text-[11px] text-emerald-700 font-medium">
                      ✓ Instant bank-to-bank transfer with zero intermediary commission.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Direct Bank NEFT / RTGS */}
            {activeTab === 'bank' && (
              <div className="py-4 space-y-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Account Name:</span>
                    <span className="font-bold text-slate-800">{FOUNDATION_INFO.donation.bank.accountName}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Bank Name:</span>
                    <span className="font-bold text-slate-800">{FOUNDATION_INFO.donation.bank.bankName}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Branch:</span>
                    <span className="font-bold text-slate-800">{FOUNDATION_INFO.donation.bank.branch}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Account Number:</span>
                    <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {FOUNDATION_INFO.donation.bank.accountNumber}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">IFSC Code:</span>
                    <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {FOUNDATION_INFO.donation.bank.ifscCode}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500">Account Type:</span>
                    <span className="font-bold text-slate-800">{FOUNDATION_INFO.donation.bank.accountType}</span>
                  </div>
                </div>

                <button
                  onClick={handleCopyBank}
                  className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedBank ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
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
          <div className="border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  80G Tax Exemption Certificate Request
                </h4>
                <p className="text-[11px] text-slate-500">
                  Required by Income Tax Department to issue valid 80G Certificate for tax filing.
                </p>
              </div>
              <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                50% Exemption
              </span>
            </div>

            {receiptResult ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                    <FileCheck className="w-5 h-5 text-emerald-600" />
                    <span>80G Tax Acknowledgment Generated</span>
                  </div>
                  <span className="font-mono font-bold text-[11px] bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                    {receiptResult.receiptNo}
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-emerald-200 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Donor:</span>
                    <span className="font-bold">{donorDetails.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">PAN:</span>
                    <span className="font-mono font-bold uppercase">{donorDetails.panNumber || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount:</span>
                    <span className="font-bold text-emerald-700">₹{currentAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Eligible 80G Deduction:</span>
                    <span className="font-bold text-emerald-800">₹{Math.round(currentAmount * 0.5).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cause:</span>
                    <span className="text-slate-700">{donorDetails.cause}</span>
                  </div>
                </div>

                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Your formal digital certificate will also be sent to <strong>{donorDetails.email}</strong>.
                </p>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  {receiptResult.downloadUrl && (
                    <a
                      href={receiptResult.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer no-underline transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Official 80G Certificate</span>
                    </a>
                  )}
                  <button
                    onClick={printReceipt}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Slip</span>
                  </button>
                  <button
                    onClick={() => setReceiptResult(null)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-semibold text-xs cursor-pointer"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGenerateReceipt} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Donor Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={donorDetails.name}
                    onChange={(e) => setDonorDetails({ ...donorDetails, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Email for 80G Receipt</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. ramesh@example.com"
                    value={donorDetails.email}
                    onChange={(e) => setDonorDetails({ ...donorDetails, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">PAN Number (Required for 80G Tax Credit)</label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. ABCDE1234F"
                    value={donorDetails.panNumber}
                    onChange={(e) => setDonorDetails({ ...donorDetails, panNumber: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 font-mono uppercase focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={donorDetails.phone}
                    onChange={(e) => setDonorDetails({ ...donorDetails, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-600 font-medium mb-1">Allocated Cause / Initiative</label>
                  <input
                    type="text"
                    value={donorDetails.cause}
                    onChange={(e) => setDonorDetails({ ...donorDetails, cause: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-600 font-medium mb-1">
                    Payment / Transaction Reference
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="UPI, bank, or Razorpay transaction reference"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-indigo-600"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    Use the completed payment reference. Acknowledgments are not issued for unverified payments.
                  </p>
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReceipt}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs cursor-pointer"
                  >
                    {submittingReceipt ? 'Recording...' : 'Generate 80G Acknowledgment Slip'}
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>

        {/* Footer info note */}
        <div className="bg-slate-100 p-3 px-6 text-center text-[11px] text-slate-500 border-t border-slate-200">
          Need assistance or CSR support? Call our helpline at{' '}
          <a href={`tel:${FOUNDATION_INFO.contact.phone}`} className="font-bold text-indigo-700 hover:underline">
            {FOUNDATION_INFO.contact.displayPhone}
          </a>
        </div>
      </div>
    </div>
  );
}
