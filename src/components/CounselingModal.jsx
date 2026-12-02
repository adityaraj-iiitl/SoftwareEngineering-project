import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  Phone,
  MessageCircle,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Wind,
  Lock,
} from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';
import { apiService } from '../services/api';
import { useToast } from './Toast';

const NEXT_BREATH_PHASE = {
  Inhale: 'Hold',
  Hold: 'Exhale',
  Exhale: 'Rest',
  Rest: 'Inhale',
};

export default function CounselingModal({ isOpen, onClose }) {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('book');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    ageGroup: '18-24 (College/Competitive Exam Prep)',
    sessionType: 'Voice Call (Tele-therapy)',
    preferredTime: 'Evening (5:00 PM - 8:00 PM)',
    city: 'Kanpur',
    concern: '',
    urgentHelpNeeded: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [breathState, setBreathState] = useState({ phase: 'Inhale', seconds: 4 });
  const [exerciseActive, setExerciseActive] = useState(false);

  useEffect(() => {
    if (!exerciseActive) return;

    const interval = setInterval(() => {
      setBreathState((prev) => {
        if (prev.seconds <= 1) {
          return {
            phase: NEXT_BREATH_PHASE[prev.phase] || 'Inhale',
            seconds: 4,
          };
        }
        return { ...prev, seconds: prev.seconds - 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [exerciseActive]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmedBooking(null);
      setExerciseActive(false);
      setBreathState({ phase: 'Inhale', seconds: 4 });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiService.bookCounseling(formData);
      setConfirmedBooking(res);
      addToast('Confidential counseling request submitted.', 'success');
    } catch (error) {
      addToast(error.message || 'Could not submit the counseling request. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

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
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 animate-pulse" />
              Emotional Quotient (EQ) Helpline
            </span>
            <span className="text-xs text-rose-200 font-medium">
              100% Free &amp; Confidential
            </span>
          </div>

          <h3 className="text-2xl font-extrabold tracking-tight text-[#F5F0E8]">
            Youth Mental Wellness &amp; Support
          </h3>
          <p className="text-xs text-[#C7C2B8] mt-1 max-w-md">
            You don&apos;t have to carry this alone. Speak with certified counselors and peer mentors from IIT BHU &amp; MNNIT alumni network.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-white/12 bg-[#0B0C0D] text-xs font-bold px-6 pt-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('book')}
            className={`pb-3 px-4 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'book'
                ? 'border-[#E87532] text-[#F2A15C] font-extrabold'
                : 'border-transparent text-[#A5A39C] hover:text-[#F5F0E8]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Book Free Counseling
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('helpline')}
            className={`pb-3 px-4 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'helpline'
                ? 'border-[#E87532] text-[#F2A15C] font-extrabold'
                : 'border-transparent text-[#A5A39C] hover:text-[#F5F0E8]'
            }`}
          >
            <Phone className="w-4 h-4" />
            Instant Helplines
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('breathe');
              setExerciseActive(true);
            }}
            className={`pb-3 px-4 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'breathe'
                ? 'border-[#E87532] text-[#F2A15C] font-extrabold'
                : 'border-transparent text-[#A5A39C] hover:text-[#F5F0E8]'
            }`}
          >
            <Wind className="w-4 h-4" />
            3-Min Calming Exercise
          </button>
        </div>

        {/* Body content */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* TAB 1: BOOKING FORM */}
          {activeTab === 'book' && (
            <div>
              {confirmedBooking ? (
                <div className="p-6 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-[#F5F0E8] space-y-3 text-center">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-300">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-lg font-bold text-emerald-300">
                    Session Request Received
                  </h4>
                  <p className="text-xs text-[#D3CEC5] max-w-md mx-auto leading-relaxed">
                    Booking Reference:{' '}
                    <span className="font-mono font-bold text-emerald-200 bg-emerald-500/20 px-2 py-0.5 rounded">
                      {confirmedBooking.bookingRef}
                    </span>
                  </p>
                  <p className="text-xs text-[#C7C2B8] max-w-md mx-auto">
                    {confirmedBooking.message} We treat all conversations with complete clinical privacy.
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedBooking(null);
                        onClose();
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-rose-500/12 border border-rose-500/30 flex items-start gap-3 text-xs text-rose-200">
                    <Lock className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Strict Privacy:</strong> Your details will never be shared with family, college, or third parties. We are here strictly to listen and help.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-[#C7C2B8] font-semibold mb-1">Your Name or Alias</label>
                      <input
                        type="text"
                        required
                        placeholder="Can use first name or nickname"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                      />
                    </div>

                    <div>
                      <label className="block text-[#C7C2B8] font-semibold mb-1">Mobile / WhatsApp Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                      />
                    </div>

                    <div>
                      <label className="block text-[#C7C2B8] font-semibold mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                      />
                    </div>

                    <div>
                      <label className="block text-[#C7C2B8] font-semibold mb-1">Age / Profile</label>
                      <select
                        value={formData.ageGroup}
                        onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                      >
                        <option>Under 18 (School Student)</option>
                        <option>18-24 (College/Competitive Exam Prep)</option>
                        <option>25-35 (Early Career / Professional)</option>
                        <option>35+ (Parent / Individual)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[#C7C2B8] font-semibold mb-1">Preferred Mode of Therapy</label>
                      <select
                        value={formData.sessionType}
                        onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                      >
                        <option>Voice Call (Tele-therapy)</option>
                        <option>WhatsApp Text Counseling</option>
                        <option>Google Meet Video (Camera optional)</option>
                        <option>In-Person (Bithoor / Kanpur Center)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[#C7C2B8] font-semibold mb-1">Preferred Time Window</label>
                      <select
                        value={formData.preferredTime}
                        onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                      >
                        <option>Morning (10:00 AM - 1:00 PM)</option>
                        <option>Afternoon (2:00 PM - 5:00 PM)</option>
                        <option>Evening (5:00 PM - 8:00 PM)</option>
                        <option>Late Night Quiet Slot (8:00 PM - 10:30 PM)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#C7C2B8] font-semibold mb-1 text-xs">
                      What is on your mind? (Brief summary, completely optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Exam pressure, feeling overwhelmed, family expectations, loneliness, anxiety, sleep issues..."
                      value={formData.concern}
                      onChange={(e) => setFormData({ ...formData, concern: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-white/14 bg-[#0B0C0D] text-xs text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="urgentCheck"
                      checked={formData.urgentHelpNeeded}
                      onChange={(e) => setFormData({ ...formData, urgentHelpNeeded: e.target.checked })}
                      className="w-4 h-4 rounded border-white/25"
                    />
                    <label htmlFor="urgentCheck" className="text-xs font-semibold text-rose-300 cursor-pointer">
                      I am in acute emotional distress and need priority contact within 1 hour.
                    </label>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] font-bold text-xs shadow-md shadow-[#E87532]/15 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <Heart className="w-4 h-4 fill-[#070808] text-[#070808]" />
                      <span>{submitting ? 'Connecting...' : 'Request Free Counseling Session'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: INSTANT HELPLINES */}
          {activeTab === 'helpline' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#E87532]/10 border border-[#E87532]/30 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-[#F5F0E8]">Karunam 24/7 Youth Emergency Line</h5>
                    <p className="text-xs text-[#C7C2B8]">Immediate peer &amp; psychological support</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={`tel:${FOUNDATION_INFO.contact.phone}`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <Phone className="w-4 h-4" />
                    Call {FOUNDATION_INFO.contact.displayPhone}
                  </a>
                  <a
                    href="https://wa.me/917607770942?text=Hello%20Karunam%20Team%2C%20I%20need%20emotional%20support%20or%20someone%20to%20talk%20to."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>

              <div className="border border-white/12 rounded-2xl p-4 bg-[#0B0C0D] space-y-3">
                <h6 className="text-xs font-bold text-[#F5F0E8] uppercase tracking-wider">
                  National Mental Health Helplines (Govt. of India)
                </h6>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-3 bg-[#111314] rounded-xl border border-white/10">
                    <div className="font-bold text-[#F5F0E8]">Tele-MANAS (24/7 MoHFW)</div>
                    <div className="text-[#F2A15C] font-mono font-bold mt-0.5">14416 / 1800-891-4416</div>
                    <div className="text-[10px] text-[#A5A39C] mt-1">Multi-lingual free national crisis support</div>
                  </div>
                  <div className="p-3 bg-[#111314] rounded-xl border border-white/10">
                    <div className="font-bold text-[#F5F0E8]">KIRAN Mental Health Helpline</div>
                    <div className="text-[#F2A15C] font-mono font-bold mt-0.5">1800-599-0019</div>
                    <div className="text-[10px] text-[#A5A39C] mt-1">Govt. psychological emergency response</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CALMING BOX BREATHING */}
          {activeTab === 'breathe' && (
            <div className="text-center py-6 space-y-6">
              <div>
                <h4 className="text-xl font-extrabold text-[#F5F0E8]">Box Breathing for Anxiety</h4>
                <p className="text-xs text-[#A5A39C] mt-1">
                  Follow the circle to regulate heart rate, calm racing thoughts, and clear adrenaline.
                </p>
              </div>

              <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                <div
                  className={`absolute inset-0 rounded-full transition-all duration-1000 ${
                    breathState.phase === 'Inhale'
                      ? 'scale-110 bg-[#E87532]/20 ring-4 ring-[#E87532]/45'
                      : breathState.phase === 'Hold'
                      ? 'scale-110 bg-amber-500/20 ring-4 ring-amber-400/45'
                      : breathState.phase === 'Exhale'
                      ? 'scale-75 bg-rose-500/20 ring-4 ring-rose-400/45'
                      : 'scale-75 bg-white/10 ring-2 ring-white/20'
                  }`}
                />
                <div className="relative z-10">
                  <div className="text-2xl font-black text-[#F5F0E8] uppercase tracking-wider">
                    {breathState.phase}
                  </div>
                  <div className="text-3xl font-extrabold text-[#F2A15C] mt-1 font-mono">
                    {breathState.seconds}s
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setExerciseActive(!exerciseActive)}
                  className="px-5 py-2.5 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] font-bold text-xs cursor-pointer"
                >
                  {exerciseActive ? 'Pause Exercise' : 'Start Exercise'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('book')}
                  className="px-5 py-2.5 rounded-xl bg-[#181A1C] hover:bg-[#222528] border border-white/15 text-[#F5F0E8] font-semibold text-xs cursor-pointer"
                >
                  Speak with a Counselor
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="bg-[#0B0C0D] p-3 px-6 text-center text-[11px] text-[#A5A39C] border-t border-white/12 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Every call is strictly confidential. Supported by certified counseling volunteers.</span>
        </div>
      </div>
    </div>
  );
}
