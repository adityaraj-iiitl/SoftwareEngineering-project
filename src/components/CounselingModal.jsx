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
  Lock
} from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';
import { apiService } from '../services/api';
import { useToast } from './Toast';

export default function CounselingModal({ isOpen, onClose }) {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'breathe' | 'helpline'
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    ageGroup: '18-24 (College/Student)',
    sessionType: 'Voice Call (Tele-therapy)',
    preferredTime: 'Evening (5:00 PM - 8:00 PM)',
    city: 'Kanpur',
    concern: '',
    urgentHelpNeeded: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Breathing exercise timer
  const [breathPhase, setBreathPhase] = useState('Inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [exerciseActive, setExerciseActive] = useState(false);

  useEffect(() => {
    if (!exerciseActive) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setBreathPhase((current) => {
            if (current === 'Inhale') return 'Hold';
            if (current === 'Hold') return 'Exhale';
            if (current === 'Exhale') return 'Rest';
            return 'Inhale';
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [exerciseActive, breathPhase]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmedBooking(null);
      setExerciseActive(false);
      setBreathPhase('Inhale');
      setSecondsLeft(4);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiService.bookCounseling(formData);
      setConfirmedBooking(res);
    } catch (error) {
      addToast(error.message || 'Could not submit the counseling request. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-900 via-indigo-900 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 animate-pulse" />
              Emotional Quotient (EQ) Helpline
            </span>
            <span className="text-xs text-rose-200/90 font-medium">
              100% Free & Confidential
            </span>
          </div>

          <h3 className="text-2xl font-extrabold tracking-tight">
            Youth Mental Wellness & Support
          </h3>
          <p className="text-xs text-indigo-100 mt-1 max-w-md">
            You don't have to carry this alone. Speak with certified counselors and peer mentors from IIT BHU & MNNIT alumni network.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold px-6 pt-3">
          <button
            onClick={() => setActiveTab('book')}
            className={`pb-3 px-4 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'book'
                ? 'border-rose-600 text-rose-700 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Book Free Counseling
          </button>
          <button
            onClick={() => setActiveTab('helpline')}
            className={`pb-3 px-4 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'helpline'
                ? 'border-rose-600 text-rose-700 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Phone className="w-4 h-4" />
            Instant Helplines
          </button>
          <button
            onClick={() => {
              setActiveTab('breathe');
              setExerciseActive(true);
            }}
            className={`pb-3 px-4 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'breathe'
                ? 'border-rose-600 text-rose-700 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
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
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3 text-center">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-lg font-bold text-emerald-950">
                    Session Request Received
                  </h4>
                  <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                    Booking Reference: <span className="font-mono font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded">{confirmedBooking.bookingRef}</span>
                  </p>
                  <p className="text-xs text-emerald-700 max-w-md mx-auto">
                    {confirmedBooking.message} We treat all conversations with complete clinical privacy.
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={() => {
                        setConfirmedBooking(null);
                        onClose();
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-100 flex items-start gap-3 text-xs text-rose-900">
                    <Lock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Strict Privacy:</strong> Your details will never be shared with family, college, or third parties. We are here strictly to listen and help.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Your Name or Alias</label>
                      <input
                        type="text"
                        required
                        placeholder="Can use first name or nickname"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-rose-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Mobile / WhatsApp Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-rose-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-rose-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Age / Profile</label>
                      <select
                        value={formData.ageGroup}
                        onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 bg-white focus:outline-none focus:border-rose-600"
                      >
                        <option>Under 18 (School Student)</option>
                        <option>18-24 (College/Competitive Exam Prep)</option>
                        <option>25-35 (Early Career / Professional)</option>
                        <option>35+ (Parent / Individual)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Preferred Mode of Therapy</label>
                      <select
                        value={formData.sessionType}
                        onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 bg-white focus:outline-none focus:border-rose-600"
                      >
                        <option>Voice Call (Tele-therapy)</option>
                        <option>WhatsApp Text Counseling</option>
                        <option>Google Meet Video (Camera optional)</option>
                        <option>In-Person (Bithoor / Kanpur Center)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Preferred Time Window</label>
                      <select
                        value={formData.preferredTime}
                        onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 bg-white focus:outline-none focus:border-rose-600"
                      >
                        <option>Morning (10:00 AM - 1:00 PM)</option>
                        <option>Afternoon (2:00 PM - 5:00 PM)</option>
                        <option>Evening (5:00 PM - 8:00 PM)</option>
                        <option>Late Night Quiet Slot (8:00 PM - 10:30 PM)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1 text-xs">
                      What is on your mind? (Brief summary, completely optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Exam pressure, feeling overwhelmed, family expectations, loneliness, anxiety, sleep issues..."
                      value={formData.concern}
                      onChange={(e) => setFormData({ ...formData, concern: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-rose-600"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="urgentCheck"
                      checked={formData.urgentHelpNeeded}
                      onChange={(e) => setFormData({ ...formData, urgentHelpNeeded: e.target.checked })}
                      className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                    />
                    <label htmlFor="urgentCheck" className="text-xs font-semibold text-rose-800">
                      I am in acute emotional distress and need priority contact within 1 hour.
                    </label>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 via-rose-700 to-indigo-700 hover:from-rose-500 hover:to-indigo-600 text-white font-bold text-xs shadow-md shadow-rose-600/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Heart className="w-4 h-4 fill-white text-white" />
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
              <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-indigo-950">Karunam 24/7 Youth Emergency Line</h5>
                    <p className="text-xs text-slate-600">Immediate peer & psychological support</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={`tel:${FOUNDATION_INFO.contact.phone}`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <Phone className="w-4 h-4" />
                    Call {FOUNDATION_INFO.contact.displayPhone}
                  </a>
                  <a
                    href={`https://wa.me/917607770942?text=Hello%20Karunam%20Team%2C%20I%20need%20emotional%20support%20or%20someone%20to%20talk%20to.`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>

              {/* National Free Emergency Helplines */}
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 space-y-3">
                <h6 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  National Mental Health Helplines (Govt. of India)
                </h6>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <div className="font-bold text-slate-900">Tele-MANAS (24/7 MoHFW)</div>
                    <div className="text-rose-700 font-mono font-bold mt-0.5">14416 / 1800-891-4416</div>
                    <div className="text-[10px] text-slate-500 mt-1">Multi-lingual free national crisis support</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <div className="font-bold text-slate-900">KIRAN Mental Health Helpline</div>
                    <div className="text-rose-700 font-mono font-bold mt-0.5">1800-599-0019</div>
                    <div className="text-[10px] text-slate-500 mt-1">Govt. psychological emergency response</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CALMING BOX BREATHING */}
          {activeTab === 'breathe' && (
            <div className="text-center py-6 space-y-6">
              <div>
                <h4 className="text-xl font-extrabold text-slate-900">Box Breathing for Anxiety</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Follow the circle to regulate heart rate, calm racing thoughts, and clear adrenaline.
                </p>
              </div>

              {/* Visual pulsing breath guide */}
              <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                <div 
                  className={`absolute inset-0 rounded-full transition-all duration-1000 ${
                    breathPhase === 'Inhale' 
                      ? 'scale-110 bg-indigo-500/20 ring-4 ring-indigo-500/40' 
                      : breathPhase === 'Hold' 
                      ? 'scale-110 bg-amber-500/20 ring-4 ring-amber-500/40' 
                      : breathPhase === 'Exhale'
                      ? 'scale-75 bg-rose-500/20 ring-4 ring-rose-500/40'
                      : 'scale-75 bg-slate-300/20'
                  }`}
                />
                <div className="relative z-10">
                  <div className="text-2xl font-black text-indigo-950 uppercase tracking-wider">
                    {breathPhase}
                  </div>
                  <div className="text-3xl font-extrabold text-indigo-700 mt-1 font-mono">
                    {secondsLeft}s
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setExerciseActive(!exerciseActive)}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs cursor-pointer"
                >
                  {exerciseActive ? 'Pause Exercise' : 'Start Exercise'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('book')}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
                >
                  Speak with a Counselor
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Note */}
        <div className="bg-slate-50 p-3 px-6 text-center text-[11px] text-slate-500 border-t border-slate-200 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Every call is strictly confidential. Supported by certified counseling volunteers.</span>
        </div>
      </div>
    </div>
  );
}
