import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  LogOut, 
  RefreshCw, 
  TrendingUp, 
  Users, 
  Heart, 
  MessageSquare, 
  Phone, 
  Mail, 
  CheckCircle2, 
  AlertTriangle, 
  Filter, 
  Clock, 
  Sparkles,
  Award,
  ChevronRight,
  Search
} from 'lucide-react';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

export default function AdminPage({ onExit }) {
  const { addToast } = useToast();
  const [token, setToken] = useState(localStorage.getItem('karunam_admin_token') || null);
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Login form
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');

  // Dashboard Data
  const [activeTab, setActiveTab] = useState('intelligence'); // 'intelligence' | 'enquiries' | 'members' | 'counseling' | 'volunteers'
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [members, setMembers] = useState([]);
  const [counseling, setCounseling] = useState([]);
  const [volunteers, setVolunteers] = useState([]);

  // Filters
  const [enquiryFilter, setEnquiryFilter] = useState({ category: '', status: '', urgency: '' });
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [assignee, setAssignee] = useState('');

  // Load Admin Profile and Stats when token is present
  useEffect(() => {
    if (token) {
      loadDashboardData(token);
    }
  }, [token]);

  const loadDashboardData = async (authToken) => {
    setLoading(true);
    try {
      const [statsRes, analyticsRes, eqRes, memRes] = await Promise.all([
        apiService.getAdminStats(authToken).catch(() => null),
        apiService.getAdminAiAnalytics(authToken).catch(() => null),
        apiService.getAdminEnquiries(authToken).catch(() => null),
        apiService.getAdminMembers(authToken).catch(() => null),
      ]);

      if (statsRes?.stats) setStats(statsRes.stats);
      if (analyticsRes?.analytics) setAnalytics(analyticsRes.analytics);
      if (eqRes?.enquiries) setEnquiries(eqRes.enquiries);
      if (memRes?.members) setMembers(memRes.members);
    } catch (err) {
      addToast(err.message || 'Error loading admin data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiService.adminLogin(username, password);
      if (res.success && res.token) {
        localStorage.setItem('karunam_admin_token', res.token);
        setToken(res.token);
        setAdminUser(res.user);
        addToast(`Welcome back, ${res.user.full_name || 'Administrator'}!`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Invalid username or password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('karunam_admin_token');
    setToken(null);
    setAdminUser(null);
    addToast('Signed out of Admin Intelligence Panel.', 'info');
  };

  const handleUpdateEnquiry = async (enquiryId, status) => {
    try {
      const payload = { status };
      if (replyText.trim()) payload.admin_reply = replyText.trim();
      if (assignee) payload.assigned_admin = assignee;

      const res = await apiService.updateAdminEnquiry(token, enquiryId, payload);
      if (res.success) {
        setEnquiries((prev) => prev.map((eq) => eq.id === enquiryId ? res.enquiry : eq));
        setSelectedEnquiry(null);
        setReplyText('');
        addToast(`Enquiry updated to ${status}.`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Error updating enquiry.', 'error');
    }
  };

  // If not logged in, show login card
  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 bg-slate-900 text-white">
        <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-8 w-full max-w-md shadow-2xl backdrop-blur-md">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-amber-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-4">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">Karunam Admin Intelligence</h2>
            <p className="text-xs text-slate-400 mt-1">Community Relationship & Engagement Management Portal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">Username / Email</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-4 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              {onExit && (
                <button
                  type="button"
                  onClick={onExit}
                  className="flex-1 py-2.5 rounded-xl border border-slate-600 text-xs font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Return to Site
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900 pb-12">
      {/* Top Admin Bar */}
      <header className="bg-slate-900 text-white px-6 py-4 border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md">
              K
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base tracking-tight">Karunam AI Intelligence Center</h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  Superadmin
                </span>
              </div>
              <p className="text-xs text-slate-400">Institutional Governance & Community Engagement</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadDashboardData(token)}
              disabled={loading}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Public Site
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Donated</span>
            <p className="text-lg font-extrabold text-indigo-700 mt-1">₹{(stats?.donations?.totalRaised || 0).toLocaleString()}</p>
            <span className="text-[10px] text-emerald-600 font-semibold">{stats?.donations?.count || 0} 80G Receipts</span>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">AI Enquiries</span>
            <p className="text-lg font-extrabold text-amber-600 mt-1">{stats?.aiEnquiries?.total || 0}</p>
            <span className="text-[10px] text-amber-700 font-semibold">{stats?.aiEnquiries?.unread || 0} New</span>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Members (CRM)</span>
            <p className="text-lg font-extrabold text-slate-900 mt-1">{stats?.communityMembers?.total || members.length}</p>
            <span className="text-[10px] text-slate-500 font-semibold">Active Profiles</span>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Volunteers</span>
            <p className="text-lg font-extrabold text-emerald-700 mt-1">{stats?.volunteers?.total || 0}</p>
            <span className="text-[10px] text-slate-500 font-semibold">{stats?.volunteers?.pending || 0} Pending</span>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Youth Counseling</span>
            <p className="text-lg font-extrabold text-rose-600 mt-1">{stats?.counseling?.total || 0}</p>
            <span className="text-[10px] text-rose-700 font-semibold">{stats?.counseling?.urgent || 0} Urgent</span>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Subscribers</span>
            <p className="text-lg font-extrabold text-purple-700 mt-1">{stats?.subscribers?.total || 0}</p>
            <span className="text-[10px] text-slate-500 font-semibold">Opt-in Readers</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl p-1.5 shadow-xs border border-slate-200 flex gap-2 overflow-x-auto">
          {[
            { id: 'intelligence', label: 'AI Engagement Intelligence' },
            { id: 'enquiries', label: `Community Enquiries (${enquiries.length})` },
            { id: 'members', label: `Registered Members CRM (${members.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: AI Engagement Intelligence */}
        {activeTab === 'intelligence' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Category Distribution */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-xs border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">AI Enquiry Category Breakdown</h3>
                  <p className="text-xs text-slate-500">Distribution of inbound questions by Karunam strategic domain</p>
                </div>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                  {analytics?.resolutionRatePercent || 100}% Resolved
                </span>
              </div>

              <div className="space-y-3 pt-2">
                {analytics?.categoryBreakdown && Object.entries(analytics.categoryBreakdown).map(([cat, count]) => {
                  const total = analytics.totalEnquiries || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span>{cat}</span>
                        <span>{count} enquiries ({pct}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${Math.max(pct, 5)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Urgency breakdown */}
              <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Standard</span>
                  <p className="text-base font-extrabold text-slate-800 mt-0.5">{analytics?.urgencyBreakdown?.standard || 0}</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-center">
                  <span className="text-[10px] font-bold uppercase text-amber-700">High Priority</span>
                  <p className="text-base font-extrabold text-amber-800 mt-0.5">{analytics?.urgencyBreakdown?.high || 0}</p>
                </div>
                <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200 text-center">
                  <span className="text-[10px] font-bold uppercase text-rose-700">Crisis / Immediate</span>
                  <p className="text-base font-extrabold text-rose-800 mt-0.5">{analytics?.urgencyBreakdown?.crisis || 0}</p>
                </div>
              </div>
            </div>

            {/* Trending & FAQ Topics */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Frequently Asked Topics</h3>
              <p className="text-xs text-slate-500">Most queried foundation topics via Karunam AI assistant</p>

              <div className="space-y-3 pt-1">
                {(analytics?.frequentlyAskedTopics || []).map((faq, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-900 leading-snug">{faq.topic}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-semibold text-slate-500">{faq.category}</span>
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded">{faq.queries} queries</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Enquiries Management */}
        {activeTab === 'enquiries' && (
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">AI & Community Inbound Enquiries</h3>
                <p className="text-xs text-slate-500">Review categorized enquiries, assign roles, and record resolution responses</p>
              </div>

              <div className="flex gap-2">
                <select
                  value={enquiryFilter.status}
                  onChange={(e) => setEnquiryFilter({ ...enquiryFilter, status: e.target.value })}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50"
                >
                  <option value="">All Statuses</option>
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>

            {/* Enquiries Table / Cards */}
            <div className="space-y-3 pt-2">
              {enquiries.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">No enquiries found.</div>
              ) : (
                enquiries.map((eq) => (
                  <div 
                    key={eq.id} 
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          {eq.enquiry_ref}
                        </span>
                        <span className="font-bold text-sm text-slate-900">{eq.name}</span>
                        <span className="text-xs text-slate-500">({eq.email})</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          eq.urgency === 'crisis' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                          eq.urgency === 'high' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                          'bg-slate-200 text-slate-700'
                        }`}>
                          {eq.urgency}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                          {eq.category}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          eq.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {eq.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-800 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
                      "{eq.message}"
                    </p>

                    {eq.ai_suggested_response && (
                      <div className="text-[11px] bg-amber-50/80 p-2.5 rounded-xl border border-amber-200 text-amber-900 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span><strong>AI Suggested Action:</strong> {eq.ai_suggested_response}</span>
                      </div>
                    )}

                    {/* Actions and Response */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                      <span className="text-[11px] text-slate-400">
                        Assigned To: <strong className="text-slate-700">{eq.assigned_admin || 'Unassigned'}</strong>
                      </span>

                      <div className="flex gap-2">
                        {eq.status !== 'resolved' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateEnquiry(eq.id, 'resolved')}
                            className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                          >
                            Mark Resolved
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEnquiry(selectedEnquiry?.id === eq.id ? null : eq);
                            setReplyText(eq.admin_reply || '');
                          }}
                          className="px-3 py-1 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs cursor-pointer"
                        >
                          {selectedEnquiry?.id === eq.id ? 'Close' : 'Respond'}
                        </button>
                      </div>
                    </div>

                    {/* Quick Reply Form */}
                    {selectedEnquiry?.id === eq.id && (
                      <div className="p-3 bg-white rounded-xl border border-slate-300 space-y-2 mt-2">
                        <label className="block text-[11px] font-bold text-slate-700">Admin Response / Internal Notes:</label>
                        <textarea
                          rows={2}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Type notes or message to supporter..."
                          className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateEnquiry(eq.id, 'in_progress')}
                            className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Community Members CRM */}
        {activeTab === 'members' && (
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200 space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Registered Community Members</h3>
              <p className="text-xs text-slate-500">Longitudinal relationship records, interests, and participation history</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 px-3">Member ID</th>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Email & Phone</th>
                    <th className="py-2.5 px-3">City / Org</th>
                    <th className="py-2.5 px-3">Interests</th>
                    <th className="py-2.5 px-3">Preferences</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-indigo-700">{m.member_ref}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{m.name}</td>
                      <td className="py-3 px-3 text-slate-600">
                        <div>{m.email}</div>
                        {m.phone && <div className="text-[11px] text-slate-400">{m.phone}</div>}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        <div>{m.city || '—'}</div>
                        {m.organization_or_college && <div className="text-[10px] text-slate-400">{m.organization_or_college}</div>}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {m.interests && m.interests.length > 0 ? (
                            m.interests.map((it, i) => (
                              <span key={i} className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-medium">
                                {it}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400 text-[11px]">General</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          {m.newsletter_opt_in && <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">Newsletter</span>}
                          {m.event_alerts_opt_in && <span className="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">Events</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
