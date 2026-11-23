import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Building, 
  CheckCircle2, 
  Bell, 
  Heart, 
  Calendar, 
  ShieldCheck, 
  LogOut, 
  Trash2,
  Sparkles
} from 'lucide-react';
import { apiService } from '../services/api';
import { useToast } from './Toast';

const ALL_INTERESTS = [
  "Annakshetra & Daily Meals",
  "Mission Sheet-Rahat & Winter Blankets",
  "Empowering Education Centers & Tutoring",
  "Youth Mental Health & Suicide Prevention",
  "Women Artisan Training & Livelihood",
  "Mindfulness & Value Education"
];

export default function MemberProfileModal({ 
  isOpen, 
  onClose, 
  currentMember, 
  onMemberUpdated 
}) {
  const { addToast } = useToast();
  const [isAuthMode, setIsAuthMode] = useState(!currentMember);
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Profile fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    organizationOrCollege: '',
    interests: [],
    newsletterOptIn: true,
    eventAlertsOptIn: true,
    smsOrWhatsappOptIn: false
  });

  useEffect(() => {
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
        smsOrWhatsappOptIn: currentMember.sms_or_whatsapp_opt_in ?? false
      });
      setIsAuthMode(false);
    } else {
      setIsAuthMode(true);
    }
  }, [currentMember, isOpen]);

  if (!isOpen) return null;

  const handleLoginOrRegister = async (e) => {
    e.preventDefault();
    if (!emailInput.trim()) return;

    setLoading(true);
    try {
      const res = await apiService.memberAuth({
        email: emailInput.trim(),
        name: nameInput.trim()
      });

      if (res && res.member) {
        localStorage.setItem('karunam_member_email', res.member.email);
        localStorage.setItem('karunam_member_token', res.token || '');
        onMemberUpdated(res.member);
        addToast(res.message || 'Successfully connected profile!', 'success');
        setIsAuthMode(false);
      }
    } catch (err) {
      addToast(err.message || 'Could not verify member profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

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
    if (!confirm('Are you sure you want to opt out of community email updates?')) return;

    try {
      await apiService.unsubscribeMember(formData.email);
      const updated = { ...formData, newsletterOptIn: false, eventAlertsOptIn: false };
      setFormData(updated);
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
    addToast('Signed out of member profile.', 'info');
    onClose();
  };

  const toggleInterest = (interest) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists 
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest]
      };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-purple-950 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-400/30">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight text-white">
                {isAuthMode ? 'Connect Member Profile' : 'Community Member Profile'}
              </h3>
              <p className="text-xs text-indigo-200">
                Karunam Intelligent Community Relationship Manager
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-indigo-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {isAuthMode ? (
            /* Sign In / Register Form */
            <form onSubmit={handleLoginOrRegister} className="space-y-4">
              <div className="p-4 bg-indigo-50/80 rounded-2xl border border-indigo-100 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <p className="text-xs text-indigo-950 leading-relaxed">
                  Enter your email to connect your profile. Returning members are recognized automatically by Karunam AI with past history and personalized recommendations.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="e.g. rahul.sharma@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Your Full Name (If new member)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Continue to Member Profile'}
              </button>
            </form>
          ) : (
            /* Member Profile & Preferences Form */
            <form onSubmit={handleSaveProfile} className="space-y-6">
              {/* Member Ref Badge */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Member ID</span>
                  <p className="font-mono text-sm font-extrabold text-indigo-700">{currentMember?.member_ref || 'MEM-2026'}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>

              {/* Personal Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">City / Chapter</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Kanpur, Varanasi, Prayagraj..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">College or Org</label>
                  <input
                    type="text"
                    value={formData.organizationOrCollege}
                    onChange={(e) => setFormData({ ...formData, organizationOrCollege: e.target.value })}
                    placeholder="e.g. IIT Kanpur / TCS"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Interests & Causes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  My Interests & Volunteering Passions
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_INTERESTS.map((interest) => {
                    const selected = formData.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                          selected
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {selected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Smart Follow-ups & Communication Preferences */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-indigo-600" />
                  Communication & Notification Preferences
                </h4>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.newsletterOptIn}
                    onChange={(e) => setFormData({ ...formData, newsletterOptIn: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <span>Opt-in to quarterly impact newsletters and transparency reports</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.eventAlertsOptIn}
                    onChange={(e) => setFormData({ ...formData, eventAlertsOptIn: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <span>Receive reminders for upcoming community meal drives and youth webinars</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.smsOrWhatsappOptIn}
                    onChange={(e) => setFormData({ ...formData, smsOrWhatsappOptIn: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <span>Receive urgent volunteer drive alerts via WhatsApp</span>
                </label>
              </div>

              {/* Past Participation History */}
              {currentMember?.participation_history && currentMember.participation_history.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    Participation & Registration History
                  </h4>
                  <div className="space-y-2 max-h-36 overflow-y-auto bg-slate-50 rounded-2xl p-3 border border-slate-200">
                    {currentMember.participation_history.map((item, idx) => (
                      <div key={idx} className="text-[11px] text-slate-700 flex items-start justify-between py-1 border-b border-slate-100 last:border-0">
                        <span className="font-medium capitalize text-slate-900">{item.type?.replace('_', ' ')}</span>
                        <span className="text-slate-400 text-[10px]">
                          {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleUnsubscribe}
                  className="text-xs text-slate-500 hover:text-rose-600 underline font-medium cursor-pointer"
                >
                  Opt out of all updates
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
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
