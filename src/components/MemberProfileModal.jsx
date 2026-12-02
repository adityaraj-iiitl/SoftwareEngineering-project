import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  CheckCircle2,
  Bell,
  Calendar,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { apiService } from '../services/api';
import { useToast } from './Toast';

const ALL_INTERESTS = [
  'Annakshetra & Daily Meals',
  'Mission Sheet-Rahat & Winter Blankets',
  'Empowering Education Centers & Tutoring',
  'Youth Mental Health & Suicide Prevention',
  'Women Artisan Training & Livelihood',
  'Mindfulness & Value Education',
];

export default function MemberProfileModal({
  isOpen,
  onClose,
  currentMember,
  currentUser,
  onNavigate,
  onMemberUpdated,
}) {
  const { addToast } = useToast();
  const [isAuthMode, setIsAuthMode] = useState(!currentMember);
  const [loading, setLoading] = useState(false);
  const [confirmOptOut, setConfirmOptOut] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    organizationOrCollege: '',
    interests: [],
    newsletterOptIn: true,
    eventAlertsOptIn: true,
    smsOrWhatsappOptIn: false,
  });

  useEffect(() => {
    setConfirmOptOut(false);
    if (currentMember) {
      setFormData({
        name: currentMember.name || '',
        email: currentMember.email || '',
        phone: currentMember.phone || '',
        city: currentMember.city || '',
        organizationOrCollege: currentMember.organization_or_college || '',
        interests: currentMember.interests || [],
        newsletterOptIn: currentMember.newsletter_opt_in ?? true,
        eventAlertsOptIn: currentMember.event_alerts_opt_in ?? true,
        smsOrWhatsappOptIn: currentMember.sms_or_whatsapp_opt_in ?? false,
      });
      setIsAuthMode(false);
    } else if (isOpen && currentUser?.email) {
      setLoading(true);
      apiService
        .memberAuth({
          email: currentUser.email,
          name: currentUser.full_name,
          phone: currentUser.phone,
        })
        .then((res) => {
          if (res?.member) {
            localStorage.setItem('karunam_member_email', res.member.email);
            localStorage.setItem('karunam_member_token', res.token || '');
            onMemberUpdated(res.member);
            setIsAuthMode(false);
          }
        })
        .catch(() => setIsAuthMode(true))
        .finally(() => setLoading(false));
    } else {
      setIsAuthMode(true);
    }
  }, [currentMember, currentUser, isOpen, onMemberUpdated]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('karunam_member_token');
      const res = await apiService.updateMemberProfile(formData, token);
      if (res && res.member) {
        onMemberUpdated(res.member);
        addToast('Profile & communication preferences updated!', 'success');
        onClose();
      }
    } catch (err) {
      addToast(err.message || 'Error updating profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!formData.email) return;
    if (!confirmOptOut) {
      setConfirmOptOut(true);
      return;
    }

    try {
      await apiService.unsubscribeMember(formData.email);
      const updated = { ...formData, newsletterOptIn: false, eventAlertsOptIn: false };
      setFormData(updated);
      setConfirmOptOut(false);
      onMemberUpdated({
        ...currentMember,
        newsletter_opt_in: false,
        event_alerts_opt_in: false,
      });
      addToast('Unsubscribed from newsletters and event reminders.', 'info');
    } catch (err) {
      addToast(err.message || 'Error updating subscription.', 'error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('karunam_member_email');
    localStorage.removeItem('karunam_member_token');
    onMemberUpdated(null);
    setIsAuthMode(true);
    addToast('Cleared member profile link.', 'info');
    onClose();
  };

  const toggleInterest = (interest) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111314] text-[#F5F0E8] rounded-3xl shadow-2xl border border-white/15 w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-[#0B0C0D] border-b border-[#E87532]/30 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E87532]/20 text-[#F2A15C] flex items-center justify-center border border-[#E87532]/35">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight text-[#F5F0E8]">
                {isAuthMode ? 'Connect Member Profile' : 'Community Member Profile'}
              </h3>
              <p className="text-xs text-[#A5A39C]">
                Karunam Intelligent Community Relationship Manager
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close member profile dialog"
            className="p-1.5 rounded-lg text-[#A5A39C] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {isAuthMode ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-2xl border border-[#E87532]/25 bg-[#E87532]/10 p-4">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#F2A15C]" />
                <p className="text-xs leading-relaxed text-[#D5CFC4]">
                  Your Community Profile is secured by your password-protected Karunam ID. Sign in or create an account to manage volunteering interests, preferences, and AI participation history.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate?.('login');
                  }}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#070808] shadow-md transition-all hover:brightness-110 cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate?.('register');
                  }}
                  className="w-full rounded-2xl border border-white/15 bg-white/[0.04] py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F5F0E8] transition-all hover:border-[#E87532]/60 hover:text-[#F2A15C] cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/12">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8F8D87]">Member ID</span>
                  <p className="font-mono text-sm font-extrabold text-[#F2A15C]">{currentMember?.member_ref || 'MEM-2026'}</p>
                </div>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Unlink Profile
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-1">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#0B0C0D] border border-white/14 rounded-xl text-xs sm:text-sm text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-1">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#0B0C0D] border border-white/14 rounded-xl text-xs sm:text-sm text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-1">City / Chapter</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Kanpur, Varanasi, Prayagraj..."
                    className="w-full px-3.5 py-2 bg-[#0B0C0D] border border-white/14 rounded-xl text-xs sm:text-sm text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-1">College or Org</label>
                  <input
                    type="text"
                    value={formData.organizationOrCollege}
                    onChange={(e) => setFormData({ ...formData, organizationOrCollege: e.target.value })}
                    placeholder="e.g. IIT Kanpur / TCS"
                    className="w-full px-3.5 py-2 bg-[#0B0C0D] border border-white/14 rounded-xl text-xs sm:text-sm text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-2">
                  My Interests &amp; Volunteering Passions
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_INTERESTS.map((interest) => {
                    const selected = formData.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                          selected
                            ? 'bg-[#E87532] border-[#E87532] text-[#070808] shadow-xs'
                            : 'bg-[#181A1C] hover:bg-[#222528] border-white/12 text-[#D3CEC5]'
                        }`}
                      >
                        {selected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 bg-[#0B0C0D] rounded-2xl border border-white/12 space-y-3">
                <h4 className="text-xs font-bold text-[#F5F0E8] uppercase tracking-wider flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-[#F2A15C]" />
                  Communication &amp; Notification Preferences
                </h4>

                <label className="flex items-center gap-2.5 text-xs text-[#D3CEC5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.newsletterOptIn}
                    onChange={(e) => setFormData({ ...formData, newsletterOptIn: e.target.checked })}
                    className="w-4 h-4 rounded border-white/25"
                  />
                  <span>Opt-in to quarterly impact newsletters and transparency reports</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-[#D3CEC5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.eventAlertsOptIn}
                    onChange={(e) => setFormData({ ...formData, eventAlertsOptIn: e.target.checked })}
                    className="w-4 h-4 rounded border-white/25"
                  />
                  <span>Receive reminders for upcoming community meal drives and youth webinars</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-[#D3CEC5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.smsOrWhatsappOptIn}
                    onChange={(e) => setFormData({ ...formData, smsOrWhatsappOptIn: e.target.checked })}
                    className="w-4 h-4 rounded border-white/25"
                  />
                  <span>Receive urgent volunteer drive alerts via WhatsApp</span>
                </label>
              </div>

              {currentMember?.participation_history && currentMember.participation_history.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#F2A15C]" />
                    Participation &amp; Registration History
                  </h4>
                  <div className="space-y-2 max-h-36 overflow-y-auto bg-[#0B0C0D] rounded-2xl p-3 border border-white/12">
                    {currentMember.participation_history.map((item, idx) => (
                      <div key={idx} className="text-[11px] text-[#D3CEC5] flex items-start justify-between py-1 border-b border-white/10 last:border-0">
                        <span className="font-medium capitalize text-[#F5F0E8]">{item.type?.replace('_', ' ')}</span>
                        <span className="text-[#8F8D87] text-[10px]">
                          {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/12">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUnsubscribe}
                    className={`text-xs font-medium cursor-pointer ${
                      confirmOptOut ? 'text-rose-300 font-bold underline' : 'text-[#A5A39C] hover:text-rose-300 underline'
                    }`}
                  >
                    {confirmOptOut ? 'Click again to confirm opt-out' : 'Opt out of all updates'}
                  </button>
                  {confirmOptOut && (
                    <button
                      type="button"
                      onClick={() => setConfirmOptOut(false)}
                      className="text-xs text-[#8F8D87] hover:text-[#F5F0E8] cursor-pointer"
                    >
                      (Cancel)
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[#C7C2B8] hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Preferences'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
