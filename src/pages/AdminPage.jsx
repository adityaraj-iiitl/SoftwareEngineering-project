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
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

export default function AdminPage({ onExit, initialTab }) {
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
  const [assistanceRequests, setAssistanceRequests] = useState([]);
  const [foodDonations, setFoodDonations] = useState([]);
  const [foodDemands, setFoodDemands] = useState([]);
  const [foodSuggestions, setFoodSuggestions] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [crises, setCrises] = useState([]);
  const [impactMap, setImpactMap] = useState(null);
  const [impactAnalytics, setImpactAnalytics] = useState(null);

  // Filters
  const [enquiryFilter, setEnquiryFilter] = useState({ category: '', status: '', urgency: '' });
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [assignee, setAssignee] = useState('');

  useEffect(() => {
    const supportedTabs = ['intelligence', 'assistance', 'food', 'documents', 'crises', 'map', 'enquiries', 'members'];
    if (initialTab && supportedTabs.includes(initialTab)) setActiveTab(initialTab);
  }, [initialTab]);

  // Load Admin Profile and Stats when token is present
  useEffect(() => {
    if (token) {
      loadDashboardData(token);
    }
  }, [token]);

  const loadDashboardData = async (authToken) => {
    setLoading(true);
    try {
      const [statsRes, analyticsRes, eqRes, memRes, assistanceRes, donationsRes, demandsRes, allocationsRes, documentsRes, crisesRes, mapRes, impactRes] = await Promise.all([
        apiService.getAdminStats(authToken).catch(() => null),
        apiService.getAdminAiAnalytics(authToken).catch(() => null),
        apiService.getAdminEnquiries(authToken).catch(() => null),
        apiService.getAdminMembers(authToken).catch(() => null),
        apiService.getAssistanceRequests(authToken).catch(() => null),
        apiService.getFoodDonations(authToken).catch(() => null),
        apiService.getFoodDemands(authToken).catch(() => null),
        apiService.getFoodAllocationSuggestions(authToken).catch(() => null),
        apiService.getDocuments(authToken).catch(() => null),
        apiService.getCrisisAlerts(authToken).catch(() => null),
        apiService.getImpactMap(authToken).catch(() => null),
        apiService.getImpactAnalytics(authToken).catch(() => null),
      ]);

      if (statsRes?.stats) setStats(statsRes.stats);
      if (analyticsRes?.analytics) setAnalytics(analyticsRes.analytics);
      if (eqRes?.enquiries) setEnquiries(eqRes.enquiries);
      if (memRes?.members) setMembers(memRes.members);
      if (assistanceRes?.requests) setAssistanceRequests(assistanceRes.requests);
      if (donationsRes?.donations) setFoodDonations(donationsRes.donations);
      if (demandsRes?.demands) setFoodDemands(demandsRes.demands);
      if (allocationsRes?.suggestions) setFoodSuggestions(allocationsRes.suggestions);
      if (documentsRes?.documents) setDocuments(documentsRes.documents);
      if (crisesRes?.alerts) setCrises(crisesRes.alerts);
      if (mapRes?.map) setImpactMap(mapRes.map);
      if (impactRes?.analytics) setImpactAnalytics(impactRes.analytics);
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
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070808] p-4 text-[#F5F0E8]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 20%, rgba(232,117,50,0.22), transparent 45%), linear-gradient(180deg, rgba(7,8,8,0.9), #070808)',
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 cinematic-grid-bg opacity-40" />
        <div className="relative w-full max-w-md rounded-3xl border border-white/12 bg-[#101214]/90 p-8 shadow-[0_28px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E87532] to-[#F2A15C] shadow-lg shadow-[#E87532]/25">
              <ShieldCheck className="h-8 w-8 text-[#070808]" />
            </div>
            <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#F5F0E8]">Karunam Admin Intelligence</h2>
            <p className="mt-1 text-xs text-[#8F8D87]">Operations, Verification, Crisis &amp; Impact Command</p>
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
                className="flex-1 py-2.5 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#080909] text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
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
            <div className="w-10 h-10 rounded-2xl bg-[#E87532] flex items-center justify-center font-bold text-[#080909] shadow-md shadow-[#E87532]/15">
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
      <main className="mx-auto mt-6 grid w-full max-w-[1600px] grid-cols-1 items-start gap-5 px-4 pb-10 sm:px-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:px-8">
        
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:col-span-2 lg:grid-cols-6">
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
        <aside aria-label="Admin sections" className="rounded-2xl border border-white/10 bg-[#111313] p-2 shadow-[0_12px_40px_rgba(0,0,0,.18)] lg:sticky lg:top-24 lg:row-start-2 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-x-visible">
          {[
            { id: 'intelligence', label: 'KARUNAM INTELLIGENCE' },
            { id: 'enquiries', label: `Community Enquiries (${enquiries.length})` },
            { id: 'members', label: `Registered Members CRM (${members.length})` },
            { id: 'assistance', label: `Assistance Requests (${assistanceRequests.length})` },
            { id: 'food', label: 'Food Distribution' },
            { id: 'documents', label: `Documents (${documents.length})` },
            { id: 'crises', label: `Crisis Centre (${crises.length})` },
            { id: 'map', label: 'Impact Map' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full min-w-[150px] shrink-0 px-3 py-2.5 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer lg:min-w-0 lg:shrink ${
                activeTab === tab.id
                  ? 'bg-[#E87532] text-[#080909] shadow-xs'
                  : 'text-[#A5A5A0] hover:bg-white/5 hover:text-[#F5F0E8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
          </nav>
        </aside>

        {/* Tab 1: AI Engagement Intelligence */}
        <section className="min-w-0 space-y-6 lg:col-start-2 lg:row-start-2">
        {activeTab === 'intelligence' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ['People assisted', impactAnalytics?.totals?.peopleAssisted || 0],
                ['Pending requests', impactAnalytics?.totals?.pendingRequests || 0],
                ['Approved requests', impactAnalytics?.totals?.approvedRequests || 0],
                ['Active crises', impactAnalytics?.totals?.ongoingCrises || 0],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-[10px] font-bold uppercase text-slate-400">{label}</p>
                  <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>
                </div>
              ))}
            </div>
            {impactAnalytics?.monthly && (
              <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200">
                <h3 className="text-base font-extrabold">Monthly assistance and donations</h3>
                <div className="mt-4 h-64">
                  <Line
                    data={{
                      labels: impactAnalytics.monthly.map((row) => row.month),
                      datasets: [{
                        label: 'Assistance requests',
                        data: impactAnalytics.monthly.map((row) => row.assistance),
                        borderColor: '#E87532',
                        backgroundColor: 'rgba(232,117,50,.12)',
                        fill: true,
                        tension: 0.35,
                      }, {
                        label: 'Donations (₹)',
                        data: impactAnalytics.monthly.map((row) => row.donations),
                        borderColor: '#e87532',
                        backgroundColor: 'rgba(232,117,50,.08)',
                        fill: true,
                        tension: 0.35,
                      }],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        x: { ticks: { color: '#A5A5A0' }, grid: { color: 'rgba(245,240,232,.08)' } },
                        y: { ticks: { color: '#A5A5A0' }, grid: { color: 'rgba(245,240,232,.08)' } },
                      },
                      plugins: { legend: { position: 'bottom', labels: { color: '#D3CEC5' } } },
                    }}
                  />
                </div>
              </div>
            )}
            {impactAnalytics?.categories && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200">
                <h3 className="text-base font-extrabold">Assistance categories</h3>
                <div className="mt-4 h-64">
                  <Doughnut
                    data={{
                      labels: Object.keys(impactAnalytics.categories),
                      datasets: [{ data: Object.values(impactAnalytics.categories), backgroundColor: ['#E87532','#F2A15C','#82D6A8','#B9A17A','#D97B72','#858680'] }],
                    }}
                    options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#D3CEC5' } } } }}
                  />
                </div>
              </div>
            )}
            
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

        {activeTab === 'assistance' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <div>
              <h3 className="text-base font-extrabold">Assistance Request Operations</h3>
              <p className="text-xs text-slate-500">Review, classify, approve, and audit beneficiary requests.</p>
            </div>
            {assistanceRequests.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">No assistance requests have been submitted.</div>
            ) : (
              <div className="space-y-3">
                {assistanceRequests.map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-indigo-700">{item.requestRef}</span>
                        <span className="ml-2 text-sm font-bold text-slate-900">{item.name}</span>
                      </div>
                      <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">{item.status}</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-700">{item.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500">
                      <span>{item.category}</span><span>•</span><span>{item.city || 'Location not provided'}</span>
                      <span>•</span><span>{item.urgency} urgency</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'food' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
              <h3 className="text-base font-extrabold">Available Donations</h3>
              {foodDonations.map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold">{item.donationRef} · {item.foodCategory}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{item.quantity} {item.unit} · {item.status}</div>
                </div>
              ))}
              {foodDonations.length === 0 && <p className="text-xs text-slate-400">No registered donations.</p>}
            </div>
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
              <h3 className="text-base font-extrabold">Open Distribution Demands</h3>
              {foodDemands.map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xs font-bold">{item.demandRef} · {item.centreName}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{item.requiredQuantity} {item.unit} · {item.priority}</div>
                </div>
              ))}
              {foodDemands.length === 0 && <p className="text-xs text-slate-400">No open demands.</p>}
            </div>
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
              <h3 className="text-base font-extrabold">Allocation Recommendations</h3>
              {foodSuggestions.map((item, index) => (
                <div key={index} className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-bold">{item.donationRef} → {item.demandRef}</div>
                  <div className="mt-1 text-[11px] text-emerald-700">Score {item.matchScore} · {item.distanceKm ?? 'Distance unknown'} km</div>
                </div>
              ))}
              {foodSuggestions.length === 0 && <p className="text-xs text-slate-400">No recommendations available.</p>}
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold">Document Verification Queue</h3>
            {documents.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-900">{item.documentRef} · {item.applicantName}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{item.documentCategory} · {item.originalFilename}</div>
                  <p className="mt-2 text-[11px] text-amber-700">{item.aiObservations}</p>
                </div>
                <span className="shrink-0 px-2 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">{item.verificationStatus}</span>
              </div>
            ))}
            {documents.length === 0 && <p className="p-8 text-center text-sm text-slate-400">No documents awaiting review.</p>}
          </div>
        )}

        {activeTab === 'crises' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold">Crisis Management Centre</h3>
                <p className="text-xs text-slate-500">Alerts are statistical indicators and require human confirmation.</p>
              </div>
              <button type="button" onClick={async () => {
                try {
                  const res = await apiService.detectCrises(token);
                  setCrises((previous) => [...(res.alerts || []), ...previous]);
                  addToast(res.alerts?.length ? 'Crisis analysis completed.' : 'No new crisis patterns detected.', 'success');
                } catch (error) { addToast(error.message || 'Could not run crisis analysis.', 'error'); }
              }} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">
                Run Crisis Analysis
              </button>
            </div>
            {crises.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold">{item.title}</div>
                    <div className="mt-1 text-[11px] text-slate-500">{item.category} · {item.status}</div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                    item.severity === 'Critical' ? 'bg-rose-600 text-white' :
                    item.severity === 'High' ? 'bg-rose-100 text-rose-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>{item.severity} · {item.severityScore}</span>
                </div>
                <pre className="mt-3 text-[10px] whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-slate-600">{JSON.stringify(item.indicators, null, 2)}</pre>
              </div>
            ))}
            {crises.length === 0 && <p className="p-8 text-center text-sm text-slate-400">No crisis alerts detected.</p>}
          </div>
        )}

        {activeTab === 'map' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold">Geographic Impact Overview</h3>
            <p className="text-xs text-slate-500">Approximate locations only. Precise beneficiary addresses are not exposed.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                ['Assistance requests', impactMap?.assistanceRequests?.length || 0, 'bg-indigo-50 text-indigo-700'],
                ['Food donations', impactMap?.foodDonations?.length || 0, 'bg-emerald-50 text-emerald-700'],
                ['Food demands', impactMap?.foodDemands?.length || 0, 'bg-amber-50 text-amber-700'],
                ['Crisis hotspots', impactMap?.crisisAlerts?.length || 0, 'bg-rose-50 text-rose-700'],
              ].map(([label, count, style]) => (
                <div key={label} className={`p-4 rounded-2xl ${style}`}>
                  <p className="text-[10px] font-bold uppercase">{label}</p>
                  <p className="mt-1 text-2xl font-black">{count}</p>
                </div>
              ))}
            </div>
            <div className="h-96 rounded-2xl overflow-hidden border border-slate-200">
              <MapContainer center={[26.4499, 80.3319]} zoom={10} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {(impactMap?.assistanceRequests || []).map((item) => (
                  item.approximateLocation && (
                    <CircleMarker key={`request-${item.id}`} center={[item.approximateLocation.lat, item.approximateLocation.lon]}
                      radius={7} pathOptions={{ color: '#F2A15C', fillColor: '#E87532', fillOpacity: 0.8 }}>
                      <Popup><strong>{item.category}</strong><br />{item.status}</Popup>
                    </CircleMarker>
                  )
                ))}
                {(impactMap?.foodDonations || []).map((item) => (
                  item.location && (
                    <CircleMarker key={`donation-${item.id}`} center={[item.location.lat, item.location.lon]}
                      radius={8} pathOptions={{ color: '#059669', fillColor: '#34d399', fillOpacity: 0.85 }}>
                      <Popup><strong>Food donation</strong><br />{item.quantity} {item.unit}</Popup>
                    </CircleMarker>
                  )
                ))}
              </MapContainer>
            </div>
          </div>
        )}

        </section>
      </main>
    </div>
  );
}
