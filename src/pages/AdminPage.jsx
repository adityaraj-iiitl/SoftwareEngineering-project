import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  RefreshCw,
  Sparkles,
  Download,
  CheckCircle2,
  XCircle,
  UserPlus,
} from 'lucide-react';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const SUPPORTED_TABS = [
  'intelligence',
  'enquiries',
  'members',
  'assistance',
  'volunteers',
  'counseling',
  'donations',
  'contacts',
  'food',
  'documents',
  'crises',
  'map',
];

export default function AdminPage({ onExit, initialTab }) {
  const { addToast } = useToast();
  const [token, setToken] = useState(() => localStorage.getItem('karunam_admin_token') || null);
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Login form
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');

  // Dashboard Data
  const [activeTab, setActiveTab] = useState(() =>
    initialTab && SUPPORTED_TABS.includes(initialTab) ? initialTab : 'intelligence'
  );
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    if (initialTab && SUPPORTED_TABS.includes(initialTab)) {
      setActiveTab(initialTab);
    }
  }

  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [members, setMembers] = useState([]);
  const [counseling, setCounseling] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [assistanceRequests, setAssistanceRequests] = useState([]);
  const [foodDonations, setFoodDonations] = useState([]);
  const [foodDemands, setFoodDemands] = useState([]);
  const [foodSuggestions, setFoodSuggestions] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [crises, setCrises] = useState([]);
  const [impactMap, setImpactMap] = useState(null);
  const [impactAnalytics, setImpactAnalytics] = useState(null);

  // Filters & interactive panels
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Assistance volunteer assignment
  const [assigningRequestId, setAssigningRequestId] = useState(null);
  const [volunteerRecs, setVolunteerRecs] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  // Food forms
  const [newFoodDonation, setNewFoodDonation] = useState({
    donorName: '',
    contact: '',
    foodCategory: 'Cooked meals',
    quantity: '',
    unit: 'packs',
    pickupLocation: '',
  });
  const [newFoodDemand, setNewFoodDemand] = useState({
    centreName: '',
    requiredQuantity: '',
    beneficiaryCount: '',
    location: '',
    priority: 'high',
  });

  const handleLogout = useCallback(
    (silent = false) => {
      localStorage.removeItem('karunam_admin_token');
      setToken(null);
      setAdminUser(null);
      if (!silent) {
        addToast('Signed out of Admin Intelligence Panel.', 'info');
      }
    },
    [addToast]
  );

  const loadDashboardData = useCallback(
    async (authToken) => {
      setLoading(true);
      try {
        // Validate token first so expired/invalid admin tokens reset cleanly
        const meRes = await apiService.getAdminMe(authToken);
        if (meRes?.user) {
          setAdminUser(meRes.user);
        }

        const [
          statsRes,
          analyticsRes,
          eqRes,
          memRes,
          assistanceRes,
          donationsRes,
          demandsRes,
          allocationsRes,
          documentsRes,
          crisesRes,
          mapRes,
          impactRes,
          volRes,
          counselRes,
          donationReceiptsRes,
          contactsRes,
        ] = await Promise.all([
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
          apiService.getAdminVolunteers(authToken).catch(() => null),
          apiService.getAdminCounseling(authToken).catch(() => null),
          apiService.getAdminDonations(authToken).catch(() => null),
          apiService.getAdminContacts(authToken).catch(() => null),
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
        if (volRes?.volunteers) setVolunteers(volRes.volunteers);
        if (counselRes?.bookings) setCounseling(counselRes.bookings);
        if (donationReceiptsRes?.donations) setDonations(donationReceiptsRes.donations);
        if (contactsRes?.contacts) setContacts(contactsRes.contacts);
      } catch (err) {
        addToast(err.message || 'Admin session expired. Please sign in again.', 'error');
        handleLogout(true);
      } finally {
        setLoading(false);
      }
    },
    [addToast, handleLogout]
  );

  useEffect(() => {
    if (token) {
      loadDashboardData(token);
    }
  }, [token, loadDashboardData]);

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

  const handleUpdateEnquiry = async (enquiryId, status) => {
    try {
      const payload = { status };
      if (replyText.trim()) payload.admin_reply = replyText.trim();

      const res = await apiService.updateAdminEnquiry(token, enquiryId, payload);
      if (res.success) {
        setEnquiries((prev) => prev.map((eq) => (eq.id === enquiryId ? res.enquiry : eq)));
        setSelectedEnquiry(null);
        setReplyText('');
        addToast(`Enquiry updated to ${status}.`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Error updating enquiry.', 'error');
    }
  };

  const handleUpdateAssistanceStatus = async (requestId, status) => {
    try {
      const res = await apiService.updateAssistanceStatus(token, requestId, { status });
      if (res?.request) {
        setAssistanceRequests((prev) => prev.map((r) => (r.id === requestId ? res.request : r)));
        addToast(`Request updated to "${status}".`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not update request status.', 'error');
    }
  };

  const handleOpenAssignVolunteer = async (requestId) => {
    if (assigningRequestId === requestId) {
      setAssigningRequestId(null);
      return;
    }
    setAssigningRequestId(requestId);
    setLoadingRecs(true);
    try {
      const res = await apiService.getVolunteerRecommendations(token, requestId);
      setVolunteerRecs(res?.recommendations || []);
    } catch (err) {
      addToast(err.message || 'Could not load volunteer matches.', 'error');
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleAssignVolunteer = async (requestId, volunteerId, matchScore) => {
    try {
      await apiService.assignVolunteer(token, requestId, { volunteerId, matchScore });
      addToast('Volunteer assigned to request!', 'success');
      setAssigningRequestId(null);
      loadDashboardData(token);
    } catch (err) {
      addToast(err.message || 'Could not assign volunteer.', 'error');
    }
  };

  const handleReviewDocument = async (documentId, verificationStatus) => {
    try {
      const res = await apiService.reviewDocument(token, documentId, { verificationStatus });
      if (res?.document) {
        setDocuments((prev) => prev.map((d) => (d.id === documentId ? res.document : d)));
        addToast(`Document marked "${verificationStatus}".`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not review document.', 'error');
    }
  };

  const handleReviewCrisis = async (alertId, payload) => {
    try {
      const res = await apiService.reviewCrisisAlert(token, alertId, payload);
      if (res?.alert) {
        setCrises((prev) => prev.map((c) => (c.id === alertId ? res.alert : c)));
        addToast(`Crisis alert updated to ${res.alert.status}.`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not update crisis alert.', 'error');
    }
  };

  const handleCreateFoodAllocation = async (suggestion) => {
    try {
      const qty = Math.min(suggestion.quantityAvailable, suggestion.quantityRequested);
      await apiService.createFoodAllocation(token, {
        donationId: suggestion.donationId,
        demandId: suggestion.demandId,
        quantity: qty,
        matchScore: suggestion.matchScore,
      });
      addToast(`Allocated ${qty} units from ${suggestion.donationRef} to ${suggestion.demandRef}.`, 'success');
      loadDashboardData(token);
    } catch (err) {
      addToast(err.message || 'Could not create allocation.', 'error');
    }
  };

  const handleAddFoodDonation = async (e) => {
    e.preventDefault();
    try {
      await apiService.registerFoodDonation(token, {
        ...newFoodDonation,
        quantity: Number(newFoodDonation.quantity),
      });
      setNewFoodDonation({
        donorName: '',
        contact: '',
        foodCategory: 'Cooked meals',
        quantity: '',
        unit: 'packs',
        pickupLocation: '',
      });
      addToast('Surplus food donation registered.', 'success');
      loadDashboardData(token);
    } catch (err) {
      addToast(err.message || 'Failed to register food donation.', 'error');
    }
  };

  const handleAddFoodDemand = async (e) => {
    e.preventDefault();
    try {
      await apiService.registerFoodDemand(token, {
        ...newFoodDemand,
        requiredQuantity: Number(newFoodDemand.requiredQuantity),
        beneficiaryCount: Number(newFoodDemand.beneficiaryCount),
      });
      setNewFoodDemand({
        centreName: '',
        requiredQuantity: '',
        beneficiaryCount: '',
        location: '',
        priority: 'high',
      });
      addToast('Food distribution demand logged.', 'success');
      loadDashboardData(token);
    } catch (err) {
      addToast(err.message || 'Failed to register food demand.', 'error');
    }
  };

  const handleUpdateVolunteer = async (volId, status) => {
    try {
      const res = await apiService.updateAdminVolunteer(token, volId, { status });
      if (res?.volunteer) {
        setVolunteers((prev) => prev.map((v) => (v.id === volId ? res.volunteer : v)));
        addToast(`Volunteer status updated to ${status}.`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not update volunteer.', 'error');
    }
  };

  const handleUpdateCounseling = async (bookingId, status) => {
    try {
      const res = await apiService.updateAdminCounseling(token, bookingId, { status });
      if (res?.booking) {
        setCounseling((prev) => prev.map((b) => (b.id === bookingId ? res.booking : b)));
        addToast(`Counseling status updated to ${status}.`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not update counseling booking.', 'error');
    }
  };

  const handleUpdateContact = async (msgId, status) => {
    try {
      const res = await apiService.updateAdminContact(token, msgId, { status });
      if (res?.contact) {
        setContacts((prev) => prev.map((c) => (c.id === msgId ? res.contact : c)));
        addToast(`Contact marked ${status}.`, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not update contact message.', 'error');
    }
  };

  const handleExportCsv = async (resourceType) => {
    try {
      const csvText = await apiService.downloadAdminExport(token, resourceType);
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `karunam_${resourceType}_export.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`Exported ${resourceType} CSV.`, 'success');
    } catch (err) {
      addToast(err.message || 'CSV export failed.', 'error');
    }
  };

  const filteredEnquiries = useMemo(() => {
    if (!enquiryStatusFilter) return enquiries;
    return enquiries.filter((eq) => eq.status === enquiryStatusFilter);
  }, [enquiries, enquiryStatusFilter]);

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
            <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#F5F0E8]">
              Karunam Admin Intelligence
            </h2>
            <p className="mt-1 text-xs text-[#8F8D87]">Operations, Verification, Crisis &amp; Impact Command</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-user" className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-1.5">
                Username / Email
              </label>
              <input
                id="admin-user"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-4 py-2.5 bg-[#070808] border border-white/15 rounded-xl text-sm text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-bold text-[#C7C2B8] uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 bg-[#070808] border border-white/15 rounded-xl text-sm text-[#F5F0E8] focus:outline-none focus:border-[#E87532]"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              {onExit && (
                <button
                  type="button"
                  onClick={onExit}
                  className="flex-1 py-2.5 rounded-xl border border-white/15 text-xs font-bold text-[#D3CEC5] hover:bg-white/10 cursor-pointer"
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
    <div className="min-h-screen bg-[#070808] text-[#F5F0E8] pb-12">
      {/* Top Admin Bar */}
      <header className="bg-[#0B0C0D] text-white px-6 py-4 border-b border-white/10 sticky top-0 z-40 shadow-md">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E87532] flex items-center justify-center font-bold text-[#080909] shadow-md shadow-[#E87532]/15">
              K
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-extrabold text-base tracking-tight">Karunam AI Intelligence Center</h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E87532]/20 text-[#F2A15C] border border-[#E87532]/35 uppercase">
                  {adminUser?.role || 'Superadmin'}
                </span>
              </div>
              <p className="text-xs text-[#A5A39C]">
                {adminUser?.full_name ? `Signed in as ${adminUser.full_name}` : 'Institutional Governance & Community Engagement'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadDashboardData(token)}
              disabled={loading}
              className="p-2 rounded-xl bg-[#181A1C] border border-white/10 text-[#D3CEC5] hover:text-white hover:border-[#E87532]/40 transition-colors cursor-pointer"
              title="Refresh Data"
              aria-label="Refresh admin data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#181A1C] border border-white/10 text-[#D3CEC5] hover:border-[#E87532]/40 hover:text-[#F2A15C] cursor-pointer"
              >
                Public Site
              </button>
            )}

            <button
              type="button"
              onClick={() => handleLogout(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto mt-6 grid w-full max-w-[1600px] grid-cols-1 items-start gap-5 px-4 pb-10 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:col-span-2 lg:grid-cols-6">
          <div className="bg-[#111314] p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5A39C]">Total Donated</span>
            <p className="text-lg font-extrabold text-[#F2A15C] mt-1">
              ₹{(stats?.donations?.totalRaised || 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-emerald-300 font-semibold">{stats?.donations?.count || 0} 80G Receipts</span>
          </div>

          <div className="bg-[#111314] p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5A39C]">AI Enquiries</span>
            <p className="text-lg font-extrabold text-[#F2A15C] mt-1">{stats?.aiEnquiries?.total || 0}</p>
            <span className="text-[10px] text-[#F2A15C] font-semibold">{stats?.aiEnquiries?.unread || 0} New</span>
          </div>

          <div className="bg-[#111314] p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5A39C]">Members (CRM)</span>
            <p className="text-lg font-extrabold text-[#F5F0E8] mt-1">{stats?.communityMembers?.total || members.length}</p>
            <span className="text-[10px] text-[#A5A39C] font-semibold">Active Profiles</span>
          </div>

          <div className="bg-[#111314] p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5A39C]">Volunteers</span>
            <p className="text-lg font-extrabold text-emerald-300 mt-1">{stats?.volunteers?.total || volunteers.length}</p>
            <span className="text-[10px] text-[#A5A39C] font-semibold">{stats?.volunteers?.pending || 0} Pending</span>
          </div>

          <div className="bg-[#111314] p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5A39C]">Youth Counseling</span>
            <p className="text-lg font-extrabold text-rose-300 mt-1">{stats?.counseling?.total || counseling.length}</p>
            <span className="text-[10px] text-rose-300 font-semibold">{stats?.counseling?.urgent || 0} Urgent</span>
          </div>

          <div className="bg-[#111314] p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A5A39C]">Subscribers</span>
            <p className="text-lg font-extrabold text-[#F2A15C] mt-1">{stats?.subscribers?.total || 0}</p>
            <span className="text-[10px] text-[#A5A39C] font-semibold">Opt-in Readers</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <aside
          aria-label="Admin sections"
          className="rounded-2xl border border-white/10 bg-[#111314] p-2 shadow-[0_12px_40px_rgba(0,0,0,.18)] lg:sticky lg:top-24 lg:row-start-2 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
        >
          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-x-visible">
            {[
              { id: 'intelligence', label: 'KARUNAM INTELLIGENCE' },
              { id: 'enquiries', label: `Community Enquiries (${enquiries.length})` },
              { id: 'members', label: `Registered Members CRM (${members.length})` },
              { id: 'assistance', label: `Assistance Requests (${assistanceRequests.length})` },
              { id: 'volunteers', label: `Volunteers (${volunteers.length})` },
              { id: 'counseling', label: `Counseling Queue (${counseling.length})` },
              { id: 'donations', label: `80G Donations (${donations.length})` },
              { id: 'contacts', label: `Contact Messages (${contacts.length})` },
              { id: 'food', label: 'Food Distribution' },
              { id: 'documents', label: `Documents (${documents.length})` },
              { id: 'crises', label: `Crisis Centre (${crises.length})` },
              { id: 'map', label: 'Impact Map' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full min-w-[160px] shrink-0 px-3 py-2.5 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer lg:min-w-0 lg:shrink ${
                  activeTab === tab.id
                    ? 'bg-[#E87532] text-[#080909] shadow-xs font-bold'
                    : 'text-[#C7C2B8] hover:bg-white/5 hover:text-[#F2A15C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Active Tab Workspace */}
        <section className="min-w-0 space-y-6 lg:col-start-2 lg:row-start-2">
          {/* 1. INTELLIGENCE */}
          {activeTab === 'intelligence' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  ['People assisted', impactAnalytics?.totals?.peopleAssisted || 0],
                  ['Pending requests', impactAnalytics?.totals?.pendingRequests || 0],
                  ['Approved requests', impactAnalytics?.totals?.approvedRequests || 0],
                  ['Active crises', impactAnalytics?.totals?.ongoingCrises || 0],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-[#111314] p-4">
                    <p className="text-[10px] font-bold uppercase text-[#A5A39C]">{label}</p>
                    <p className="mt-2 text-2xl font-black text-[#F5F0E8]">{value}</p>
                  </div>
                ))}
              </div>

              {impactAnalytics?.monthly && (
                <div className="lg:col-span-2 bg-[#111314] rounded-3xl p-6 border border-white/10">
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Monthly assistance and donations</h3>
                  <div className="mt-4 h-64">
                    <Line
                      data={{
                        labels: impactAnalytics.monthly.map((row) => row.month),
                        datasets: [
                          {
                            label: 'Assistance requests',
                            data: impactAnalytics.monthly.map((row) => row.assistance),
                            borderColor: '#E87532',
                            backgroundColor: 'rgba(232,117,50,.15)',
                            fill: true,
                            tension: 0.35,
                            yAxisID: 'y',
                          },
                          {
                            label: 'Completed Donations (₹)',
                            data: impactAnalytics.monthly.map((row) => row.donations),
                            borderColor: '#82D6A8',
                            backgroundColor: 'rgba(130,214,168,.12)',
                            fill: true,
                            tension: 0.35,
                            yAxisID: 'y1',
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          x: { ticks: { color: '#A5A5A0' }, grid: { color: 'rgba(245,240,232,.08)' } },
                          y: {
                            type: 'linear',
                            position: 'left',
                            ticks: { color: '#F2A15C' },
                            grid: { color: 'rgba(245,240,232,.08)' },
                          },
                          y1: {
                            type: 'linear',
                            position: 'right',
                            ticks: { color: '#82D6A8' },
                            grid: { drawOnChartArea: false },
                          },
                        },
                        plugins: { legend: { position: 'bottom', labels: { color: '#D3CEC5' } } },
                      }}
                    />
                  </div>
                </div>
              )}

              {impactAnalytics?.categories && (
                <div className="bg-[#111314] rounded-3xl p-6 border border-white/10">
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Assistance categories</h3>
                  <div className="mt-4 h-64">
                    <Doughnut
                      data={{
                        labels: Object.keys(impactAnalytics.categories).length
                          ? Object.keys(impactAnalytics.categories)
                          : ['No Requests Yet'],
                        datasets: [
                          {
                            data: Object.keys(impactAnalytics.categories).length
                              ? Object.values(impactAnalytics.categories)
                              : [1],
                            backgroundColor: ['#E87532', '#F2A15C', '#82D6A8', '#A8C6DF', '#D97B72', '#858680'],
                            borderWidth: 0,
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'bottom', labels: { color: '#D3CEC5' } } },
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Category Distribution */}
              <div className="lg:col-span-2 bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#F5F0E8] tracking-tight">AI Enquiry Category Breakdown</h3>
                    <p className="text-xs text-[#A5A39C]">Distribution of inbound questions by Karunam strategic domain</p>
                  </div>
                  <span className="text-xs font-bold text-[#F2A15C] bg-[#E87532]/15 px-2.5 py-1 rounded-full border border-[#E87532]/30">
                    {analytics?.resolutionRatePercent || 100}% Resolved
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  {analytics?.categoryBreakdown &&
                    Object.entries(analytics.categoryBreakdown).map(([cat, count]) => {
                      const total = analytics.totalEnquiries || 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-[#D3CEC5]">
                            <span>{cat}</span>
                            <span>
                              {count} enquiries ({pct}%)
                            </span>
                          </div>
                          <div className="w-full bg-[#181A1C] h-2.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#E87532] h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(pct, 5)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>

                <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-3">
                  <div className="p-3 bg-[#0B0C0D] rounded-2xl border border-white/10 text-center">
                    <span className="text-[10px] font-bold uppercase text-[#A5A39C]">Standard</span>
                    <p className="text-base font-extrabold text-[#F5F0E8] mt-0.5">{analytics?.urgencyBreakdown?.standard || 0}</p>
                  </div>
                  <div className="p-3 bg-[#E87532]/12 rounded-2xl border border-[#E87532]/30 text-center">
                    <span className="text-[10px] font-bold uppercase text-[#F2A15C]">High Priority</span>
                    <p className="text-base font-extrabold text-[#F2A15C] mt-0.5">{analytics?.urgencyBreakdown?.high || 0}</p>
                  </div>
                  <div className="p-3 bg-rose-500/12 rounded-2xl border border-rose-500/30 text-center">
                    <span className="text-[10px] font-bold uppercase text-rose-300">Crisis / Immediate</span>
                    <p className="text-base font-extrabold text-rose-300 mt-0.5">{analytics?.urgencyBreakdown?.crisis || 0}</p>
                  </div>
                </div>
              </div>

              {/* Trending & FAQ Topics */}
              <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
                <h3 className="text-base font-extrabold text-[#F5F0E8] tracking-tight">Frequently Asked Topics</h3>
                <p className="text-xs text-[#A5A39C]">Most queried foundation topics via Karunam AI assistant</p>

                <div className="space-y-3 pt-1">
                  {(analytics?.frequentlyAskedTopics || []).map((faq, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-[#0B0C0D] border border-white/10 flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#E87532]/20 text-[#F2A15C] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#F5F0E8] leading-snug">{faq.topic}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-[10px] font-semibold text-[#A5A39C]">{faq.category}</span>
                          <span className="text-[10px] font-bold text-[#F2A15C] bg-[#E87532]/15 px-1.5 py-0.5 rounded">
                            {faq.queries} queries
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#F5F0E8] tracking-tight">AI &amp; Community Inbound Enquiries</h3>
                  <p className="text-xs text-[#A5A39C]">Review categorized enquiries, assign roles, and record resolution responses</p>
                </div>

                <div className="flex gap-2">
                  <select
                    aria-label="Filter enquiries by status"
                    value={enquiryStatusFilter}
                    onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-white/15 text-xs font-semibold bg-[#0B0C0D] text-[#F5F0E8]"
                  >
                    <option value="">All Statuses ({enquiries.length})</option>
                    <option value="new">New</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {filteredEnquiries.length === 0 ? (
                  <div className="p-8 text-center text-[#A5A39C] text-sm">No enquiries matching filter.</div>
                ) : (
                  filteredEnquiries.map((eq) => (
                    <div
                      key={eq.id}
                      className="p-4 rounded-2xl bg-[#0B0C0D] border border-white/10 space-y-3 hover:border-[#E87532]/35 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-[#F2A15C] bg-[#E87532]/15 px-2 py-0.5 rounded border border-[#E87532]/30">
                            {eq.enquiry_ref}
                          </span>
                          <span className="font-bold text-sm text-[#F5F0E8]">{eq.name}</span>
                          <span className="text-xs text-[#A5A39C]">({eq.email})</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              eq.urgency === 'crisis'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                                : eq.urgency === 'high'
                                ? 'bg-[#E87532]/20 text-[#F2A15C] border border-[#E87532]/35'
                                : 'bg-white/10 text-[#C7C2B8]'
                            }`}
                          >
                            {eq.urgency}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E87532]/15 text-[#F2A15C]">
                            {eq.category}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              eq.status === 'resolved'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-white/10 text-[#C7C2B8]'
                            }`}
                          >
                            {eq.status}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[#D3CEC5] bg-[#111314] p-3 rounded-xl border border-white/10 leading-relaxed">
                        &ldquo;{eq.message}&rdquo;
                      </p>

                      {eq.ai_suggested_response && (
                        <div className="text-[11px] bg-[#E87532]/12 p-2.5 rounded-xl border border-[#E87532]/30 text-[#F2A15C] flex items-start gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-[#F2A15C] shrink-0 mt-0.5" />
                          <span>
                            <strong>AI Suggested Action:</strong> {eq.ai_suggested_response}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                        <span className="text-[11px] text-[#A5A39C]">
                          Assigned To: <strong className="text-[#F5F0E8]">{eq.assigned_admin || 'Unassigned'}</strong>
                        </span>

                        <div className="flex gap-2">
                          {eq.status !== 'resolved' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateEnquiry(eq.id, 'resolved')}
                              className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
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
                            className="px-3 py-1 rounded-xl bg-[#181A1C] hover:bg-[#222528] border border-white/12 text-[#D3CEC5] font-bold text-xs cursor-pointer"
                          >
                            {selectedEnquiry?.id === eq.id ? 'Close' : 'Respond'}
                          </button>
                        </div>
                      </div>

                      {selectedEnquiry?.id === eq.id && (
                        <div className="p-3 bg-[#111314] rounded-xl border border-white/15 space-y-2 mt-2">
                          <label className="block text-[11px] font-bold text-[#C7C2B8]">
                            Admin Response / Internal Notes:
                          </label>
                          <textarea
                            rows={2}
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type notes or message to supporter..."
                            className="w-full p-2 bg-[#070808] border border-white/15 rounded-lg text-xs text-[#F5F0E8]"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateEnquiry(eq.id, 'in_progress')}
                              className="px-3 py-1.5 rounded-lg bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] text-xs font-bold cursor-pointer"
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

          {/* 3. MEMBERS CRM */}
          {activeTab === 'members' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-[#F5F0E8] tracking-tight">Registered Community Members</h3>
                <p className="text-xs text-[#A5A39C]">Longitudinal relationship records, interests, and participation history</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/12 text-[#A5A39C] font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-2.5 px-3">Member ID</th>
                      <th className="py-2.5 px-3">Name</th>
                      <th className="py-2.5 px-3">Email &amp; Phone</th>
                      <th className="py-2.5 px-3">City / Org</th>
                      <th className="py-2.5 px-3">Interests</th>
                      <th className="py-2.5 px-3">Preferences</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {members.map((m) => (
                      <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-[#F2A15C]">{m.member_ref}</td>
                        <td className="py-3 px-3 font-bold text-[#F5F0E8]">{m.name}</td>
                        <td className="py-3 px-3 text-[#C7C2B8]">
                          <div>{m.email}</div>
                          {m.phone && <div className="text-[11px] text-[#8F8D87]">{m.phone}</div>}
                        </td>
                        <td className="py-3 px-3 text-[#C7C2B8]">
                          <div>{m.city || '—'}</div>
                          {m.organization_or_college && (
                            <div className="text-[10px] text-[#8F8D87]">{m.organization_or_college}</div>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {m.interests && m.interests.length > 0 ? (
                              m.interests.map((it, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] bg-[#E87532]/15 text-[#F2A15C] px-1.5 py-0.5 rounded font-medium"
                                >
                                  {it}
                                </span>
                              ))
                            ) : (
                              <span className="text-[#8F8D87] text-[11px]">General</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 text-[11px]">
                            {m.newsletter_opt_in && (
                              <span className="text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded">Newsletter</span>
                            )}
                            {m.event_alerts_opt_in && (
                              <span className="text-[#F2A15C] bg-[#E87532]/15 px-1.5 py-0.5 rounded">Events</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. ASSISTANCE REQUESTS */}
          {activeTab === 'assistance' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-[#F5F0E8]">Assistance Request Operations</h3>
                <p className="text-xs text-[#A5A39C]">Review, classify, approve, assign volunteers, and audit beneficiary requests.</p>
              </div>
              {assistanceRequests.length === 0 ? (
                <div className="p-8 text-center text-[#A5A39C] text-sm">No assistance requests have been submitted.</div>
              ) : (
                <div className="space-y-3">
                  {assistanceRequests.map((item) => (
                    <div key={item.id} className="p-4 rounded-2xl border border-white/10 bg-[#0B0C0D] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#F2A15C]">{item.requestRef}</span>
                          <span className="ml-2 text-sm font-bold text-[#F5F0E8]">{item.name}</span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E87532]/20 text-[#F2A15C]">
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#D3CEC5]">{item.description}</p>
                      <div className="flex flex-wrap gap-2 text-[11px] text-[#A5A39C]">
                        <span>{item.category}</span>
                        <span>•</span>
                        <span>{item.city || 'Location not provided'}</span>
                        <span>•</span>
                        <span>{item.urgency} urgency</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                        {['Under Review', 'Approved', 'Assistance In Progress', 'Assistance Delivered', 'Rejected'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={item.status === st}
                            onClick={() => handleUpdateAssistanceStatus(item.id, st)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                              st === 'Rejected'
                                ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                                : st === 'Approved' || st === 'Assistance Delivered'
                                ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                                : 'bg-white/10 text-[#D3CEC5] hover:bg-white/20'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleOpenAssignVolunteer(item.id)}
                          className="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] text-[11px] font-bold cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Match Volunteer</span>
                        </button>
                      </div>

                      {assigningRequestId === item.id && (
                        <div className="mt-2 p-3 rounded-xl bg-[#111314] border border-[#E87532]/30 space-y-2">
                          <div className="text-xs font-bold text-[#F2A15C]">Recommended Volunteers</div>
                          {loadingRecs ? (
                            <p className="text-xs text-[#A5A39C]">Scoring volunteers...</p>
                          ) : volunteerRecs.length === 0 ? (
                            <p className="text-xs text-[#A5A39C]">
                              No approved volunteers available yet. Approve a volunteer in the Volunteers tab first.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {volunteerRecs.slice(0, 4).map((rec) => (
                                <div
                                  key={rec.volunteer.id}
                                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#070808] border border-white/10 text-xs"
                                >
                                  <div>
                                    <span className="font-bold text-[#F5F0E8]">{rec.volunteer.name}</span>{' '}
                                    <span className="text-[#A5A39C]">
                                      ({rec.volunteer.city || 'UP'}) · Score {rec.score}%
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleAssignVolunteer(item.id, rec.volunteer.id, rec.score)}
                                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                                  >
                                    Assign
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. VOLUNTEERS */}
          {activeTab === 'volunteers' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Volunteer Applications</h3>
                  <p className="text-xs text-[#A5A39C]">Approve or manage community volunteers for assignment matching</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportCsv('volunteers')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181A1C] border border-white/15 text-xs font-bold text-[#F2A15C] hover:border-[#E87532]/50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
              {volunteers.length === 0 ? (
                <div className="p-8 text-center text-[#A5A39C] text-sm">No volunteer applications yet.</div>
              ) : (
                <div className="space-y-3">
                  {volunteers.map((v) => (
                    <div key={v.id} className="p-4 rounded-2xl bg-[#0B0C0D] border border-white/10 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#F2A15C]">{v.application_ref}</span>
                          <span className="ml-2 text-sm font-bold text-[#F5F0E8]">{v.name}</span>
                          <span className="ml-2 text-xs text-[#A5A39C]">({v.city || 'UP'})</span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            v.status === 'approved'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : v.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-[#E87532]/20 text-[#F2A15C]'
                          }`}
                        >
                          {v.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#C7C2B8]">
                        {v.interest} · {v.availability} · {v.email} · {v.phone}
                      </p>
                      {v.message && <p className="text-xs text-[#A5A39C] italic">&ldquo;{v.message}&rdquo;</p>}
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => handleUpdateVolunteer(v.id, 'approved')}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateVolunteer(v.id, 'contacted')}
                          className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#D3CEC5] text-xs font-bold cursor-pointer"
                        >
                          Mark Contacted
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateVolunteer(v.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. COUNSELING */}
          {activeTab === 'counseling' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-[#F5F0E8]">Youth Counseling Queue</h3>
                <p className="text-xs text-[#A5A39C]">Confidential emotional support bookings ordered by urgency</p>
              </div>
              {counseling.length === 0 ? (
                <div className="p-8 text-center text-[#A5A39C] text-sm">No counseling requests logged.</div>
              ) : (
                <div className="space-y-3">
                  {counseling.map((b) => (
                    <div key={b.id} className="p-4 rounded-2xl bg-[#0B0C0D] border border-white/10 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#F2A15C]">{b.booking_ref}</span>
                          <span className="text-sm font-bold text-[#F5F0E8]">{b.name}</span>
                          {b.urgent_help_needed && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white">
                              URGENT
                            </span>
                          )}
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-[#D3CEC5] uppercase">
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#C7C2B8]">
                        {b.session_type} · {b.preferred_time} · {b.phone} {b.email ? `· ${b.email}` : ''}
                      </p>
                      {b.concern && <p className="text-xs text-[#A5A39C]">{b.concern}</p>}
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                        {['assigned', 'scheduled', 'completed', 'cancelled'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleUpdateCounseling(b.id, st)}
                            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-[#E87532] hover:text-[#070808] text-[#D3CEC5] text-xs font-bold capitalize cursor-pointer transition-colors"
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. DONATIONS */}
          {activeTab === 'donations' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">80G Donation Receipts</h3>
                  <p className="text-xs text-[#A5A39C]">Issued tax-exemption acknowledgments and payment statuses</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportCsv('donations')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181A1C] border border-white/15 text-xs font-bold text-[#F2A15C] hover:border-[#E87532]/50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
              {donations.length === 0 ? (
                <div className="p-8 text-center text-[#A5A39C] text-sm">No donation receipts recorded yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/12 text-[#A5A39C] font-bold uppercase text-[10px]">
                        <th className="py-2.5 px-3">Receipt No</th>
                        <th className="py-2.5 px-3">Donor</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Method</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {donations.map((d) => (
                        <tr key={d.id}>
                          <td className="py-2.5 px-3 font-mono text-[#F2A15C] font-bold">{d.receipt_no}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-[#F5F0E8]">{d.donor_name}</div>
                            <div className="text-[11px] text-[#8F8D87]">{d.email}</div>
                          </td>
                          <td className="py-2.5 px-3 font-bold text-emerald-300">
                            ₹{Number(d.amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-[#C7C2B8]">{d.payment_method}</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                d.payment_status === 'completed'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-[#E87532]/20 text-[#F2A15C]'
                              }`}
                            >
                              {d.payment_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 8. CONTACTS */}
          {activeTab === 'contacts' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Contact Messages</h3>
                  <p className="text-xs text-[#A5A39C]">Inbound messages from the public contact form</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportCsv('contacts')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181A1C] border border-white/15 text-xs font-bold text-[#F2A15C] hover:border-[#E87532]/50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
              {contacts.length === 0 ? (
                <div className="p-8 text-center text-[#A5A39C] text-sm">No contact messages yet.</div>
              ) : (
                <div className="space-y-3">
                  {contacts.map((c) => (
                    <div key={c.id} className="p-4 rounded-2xl bg-[#0B0C0D] border border-white/10 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-[#F5F0E8]">{c.name}</span>
                          <span className="ml-2 text-xs text-[#A5A39C]">({c.email})</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-[#D3CEC5] uppercase">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#F2A15C]">{c.subject}</p>
                      <p className="text-xs text-[#D3CEC5]">{c.message}</p>
                      <div className="flex gap-2 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => handleUpdateContact(c.id, 'replied')}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                        >
                          Mark Replied
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateContact(c.id, 'archived')}
                          className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#D3CEC5] text-xs font-bold cursor-pointer"
                        >
                          Archive
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 9. FOOD DISTRIBUTION */}
          {activeTab === 'food' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <form onSubmit={handleAddFoodDonation} className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-3">
                  <h3 className="text-sm font-extrabold text-[#F5F0E8]">Register Surplus Food Donation</h3>
                  <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                    <input
                      required
                      placeholder="Donor / Kitchen name"
                      value={newFoodDonation.donorName}
                      onChange={(e) => setNewFoodDonation({ ...newFoodDonation, donorName: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                    <input
                      required
                      placeholder="Contact phone / email"
                      value={newFoodDonation.contact}
                      onChange={(e) => setNewFoodDonation({ ...newFoodDonation, contact: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                    <input
                      required
                      type="number"
                      min="1"
                      placeholder="Quantity (e.g. 100)"
                      value={newFoodDonation.quantity}
                      onChange={(e) => setNewFoodDonation({ ...newFoodDonation, quantity: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                    <input
                      required
                      placeholder="Pickup location"
                      value={newFoodDonation.pickupLocation}
                      onChange={(e) => setNewFoodDonation({ ...newFoodDonation, pickupLocation: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] text-xs font-bold cursor-pointer"
                  >
                    Add Food Donation
                  </button>
                </form>

                <form onSubmit={handleAddFoodDemand} className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-3">
                  <h3 className="text-sm font-extrabold text-[#F5F0E8]">Log Distribution Demand</h3>
                  <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                    <input
                      required
                      placeholder="Centre / Shelter name"
                      value={newFoodDemand.centreName}
                      onChange={(e) => setNewFoodDemand({ ...newFoodDemand, centreName: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                    <input
                      required
                      placeholder="Location"
                      value={newFoodDemand.location}
                      onChange={(e) => setNewFoodDemand({ ...newFoodDemand, location: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                    <input
                      required
                      type="number"
                      min="1"
                      placeholder="Required quantity"
                      value={newFoodDemand.requiredQuantity}
                      onChange={(e) => setNewFoodDemand({ ...newFoodDemand, requiredQuantity: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                    <input
                      required
                      type="number"
                      min="1"
                      placeholder="Beneficiary count"
                      value={newFoodDemand.beneficiaryCount}
                      onChange={(e) => setNewFoodDemand({ ...newFoodDemand, beneficiaryCount: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0B0C0D] border border-white/14 text-[#F5F0E8]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] text-xs font-bold cursor-pointer"
                  >
                    Add Food Demand
                  </button>
                </form>
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-3">
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Available Donations</h3>
                  {foodDonations.map((item) => (
                    <div key={item.id} className="p-3 rounded-xl bg-[#0B0C0D] border border-white/10">
                      <div className="text-xs font-bold text-[#F5F0E8]">
                        {item.donationRef} · {item.foodCategory}
                      </div>
                      <div className="mt-1 text-[11px] text-[#A5A39C]">
                        {item.quantity} {item.unit} · {item.status}
                      </div>
                    </div>
                  ))}
                  {foodDonations.length === 0 && <p className="text-xs text-[#8F8D87]">No registered donations.</p>}
                </div>
                <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-3">
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Open Distribution Demands</h3>
                  {foodDemands.map((item) => (
                    <div key={item.id} className="p-3 rounded-xl bg-[#E87532]/12 border border-[#E87532]/30">
                      <div className="text-xs font-bold text-[#F5F0E8]">
                        {item.demandRef} · {item.centreName}
                      </div>
                      <div className="mt-1 text-[11px] text-[#F2A15C]">
                        {item.requiredQuantity} {item.unit} · {item.priority}
                      </div>
                    </div>
                  ))}
                  {foodDemands.length === 0 && <p className="text-xs text-[#8F8D87]">No open demands.</p>}
                </div>
                <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-3">
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Allocation Recommendations</h3>
                  {foodSuggestions.map((item, index) => (
                    <div key={index} className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 space-y-2">
                      <div className="text-xs font-bold text-[#F5F0E8]">
                        {item.donationRef} → {item.demandRef}
                      </div>
                      <div className="text-[11px] text-emerald-300">
                        Score {item.matchScore} · {item.distanceKm ?? 'Distance unknown'} km
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCreateFoodAllocation(item)}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Allocate Match
                      </button>
                    </div>
                  ))}
                  {foodSuggestions.length === 0 && <p className="text-xs text-[#8F8D87]">No recommendations available.</p>}
                </div>
              </div>
            </div>
          )}

          {/* 10. DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <h3 className="text-base font-extrabold text-[#F5F0E8]">Document Verification Queue</h3>
              {documents.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#0B0C0D] border border-white/10 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#F5F0E8]">
                        {item.documentRef} · {item.applicantName}
                      </div>
                      <div className="mt-1 text-[11px] text-[#A5A39C]">
                        {item.documentCategory} · {item.originalFilename}
                      </div>
                      <p className="mt-2 text-[11px] text-[#F2A15C]">{item.aiObservations}</p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/10 text-[#D3CEC5]">
                      {item.verificationStatus}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => handleReviewDocument(item.id, 'Approved by Administrator')}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewDocument(item.id, 'Requires Manual Verification')}
                      className="px-3 py-1 rounded-lg bg-[#E87532]/20 hover:bg-[#E87532]/30 text-[#F2A15C] text-[11px] font-bold cursor-pointer"
                    >
                      Manual Verification
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewDocument(item.id, 'Rejected by Administrator')}
                      className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
              {documents.length === 0 && <p className="p-8 text-center text-sm text-[#8F8D87]">No documents awaiting review.</p>}
            </div>
          )}

          {/* 11. CRISES */}
          {activeTab === 'crises' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-[#F5F0E8]">Crisis Management Centre</h3>
                  <p className="text-xs text-[#A5A39C]">Alerts are statistical indicators and require human confirmation.</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await apiService.detectCrises(token);
                      setCrises((previous) => [...(res.alerts || []), ...previous]);
                      addToast(
                        res.alerts?.length ? 'Crisis analysis completed.' : 'No new crisis patterns detected.',
                        'success'
                      );
                    } catch (error) {
                      addToast(error.message || 'Could not run crisis analysis.', 'error');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Run Crisis Analysis
                </button>
              </div>
              {crises.map((item) => (
                <div key={item.id} className="p-4 rounded-2xl bg-[#0B0C0D] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-extrabold text-[#F5F0E8]">{item.title}</div>
                      <div className="mt-1 text-[11px] text-[#A5A39C]">
                        {item.category} · Status: <strong className="text-[#F2A15C]">{item.status}</strong>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        item.severity === 'Critical'
                          ? 'bg-rose-600 text-white'
                          : item.severity === 'High'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-[#E87532]/20 text-[#F2A15C]'
                      }`}
                    >
                      {item.severity} · {item.severityScore}
                    </span>
                  </div>
                  {item.indicators && (
                    <div className="flex flex-wrap gap-2 text-[11px]">
                      {Object.entries(item.indicators).map(([k, v]) => (
                        <span key={k} className="rounded-lg bg-[#181A1C] border border-white/10 px-2.5 py-1 text-[#C7C2B8]">
                          <strong className="text-[#F5F0E8]">{k}:</strong> {String(v)}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => handleReviewCrisis(item.id, { confirmed: true })}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Confirm Alert
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewCrisis(item.id, { dismissed: true })}
                      className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#D3CEC5] text-[11px] font-bold cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
              {crises.length === 0 && <p className="p-8 text-center text-sm text-[#8F8D87]">No crisis alerts detected.</p>}
            </div>
          )}

          {/* 12. MAP */}
          {activeTab === 'map' && (
            <div className="bg-[#111314] rounded-3xl p-6 border border-white/10 space-y-4">
              <h3 className="text-base font-extrabold text-[#F5F0E8]">Geographic Impact Overview</h3>
              <p className="text-xs text-[#A5A39C]">Approximate locations only. Precise beneficiary addresses are not exposed.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  ['Assistance requests', impactMap?.assistanceRequests?.length || 0, 'bg-[#E87532]/15 text-[#F2A15C] border border-[#E87532]/30'],
                  ['Food donations', impactMap?.foodDonations?.length || 0, 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'],
                  ['Food demands', impactMap?.foodDemands?.length || 0, 'bg-[#E87532]/10 text-[#F2A15C] border border-white/12'],
                  ['Crisis hotspots', impactMap?.crisisAlerts?.length || 0, 'bg-rose-500/15 text-rose-300 border border-rose-500/30'],
                ].map(([label, count, style]) => (
                  <div key={label} className={`p-4 rounded-2xl ${style}`}>
                    <p className="text-[10px] font-bold uppercase">{label}</p>
                    <p className="mt-1 text-2xl font-black">{count}</p>
                  </div>
                ))}
              </div>
              <div className="relative z-0 isolate h-96 rounded-2xl overflow-hidden border border-white/12">
                <MapContainer center={[26.4499, 80.3319]} zoom={10} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {(impactMap?.assistanceRequests || []).map(
                    (item) =>
                      item.approximateLocation && (
                        <CircleMarker
                          key={`request-${item.id}`}
                          center={[item.approximateLocation.lat, item.approximateLocation.lon]}
                          radius={7}
                          pathOptions={{ color: '#F2A15C', fillColor: '#E87532', fillOpacity: 0.8 }}
                        >
                          <Popup>
                            <strong>{item.category}</strong>
                            <br />
                            {item.status}
                          </Popup>
                        </CircleMarker>
                      )
                  )}
                  {(impactMap?.foodDonations || []).map(
                    (item) =>
                      item.location && (
                        <CircleMarker
                          key={`donation-${item.id}`}
                          center={[item.location.lat, item.location.lon]}
                          radius={8}
                          pathOptions={{ color: '#059669', fillColor: '#34d399', fillOpacity: 0.85 }}
                        >
                          <Popup>
                            <strong>Food donation</strong>
                            <br />
                            {item.quantity} {item.unit}
                          </Popup>
                        </CircleMarker>
                      )
                  )}
                </MapContainer>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
