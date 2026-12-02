import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  HeartHandshake,
  Loader2,
  Lock,
  MessageSquare,
  Sparkles,
  Upload,
  Users,
  Utensils,
} from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import PageHero from '../components/PageHero';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const MODULES = [
  { id: 'assistance', label: 'AI Social Assistance', icon: HeartHandshake, short: 'Triage & Aid' },
  { id: 'documents', label: 'AI Document Verification', icon: FileCheck2, short: 'OCR & Integrity' },
  { id: 'crisis', label: 'Social Crisis Intelligence', icon: AlertTriangle, short: 'Surge Detection' },
  { id: 'volunteering', label: 'Smart Volunteer Matching', icon: Users, short: 'Skill Scoring' },
  { id: 'food', label: 'Intelligent Food Distribution', icon: Utensils, short: 'Supply & Demand' },
  { id: 'analytics', label: 'Social Impact Analytics', icon: BarChart3, short: 'Telemetry' },
];

const CATEGORIES = [
  'Food assistance',
  'Education assistance',
  'Healthcare assistance',
  'Financial assistance',
  'Emergency assistance',
  'Employment assistance',
  'Shelter assistance',
  'Other social welfare',
];

export default function AiSolutionsPage({ activeTab, onNavigate, requireAuth, onOpenAiChat }) {
  const { token, user, isAuthenticated, loading: authLoading } = useAuth();
  const { addToast } = useToast();
  const currentTab = MODULES.some((m) => m.id === activeTab) ? activeTab : 'assistance';

  const [overview, setOverview] = useState(null);
  const [assistanceList, setAssistanceList] = useState([]);
  const [matches, setMatches] = useState([]);
  const [openNeeds, setOpenNeeds] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [crisisSignals, setCrisisSignals] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [foodData, setFoodData] = useState({ donations: [], demands: [], suggestions: [] });
  const [analytics, setAnalytics] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tabLoading, setTabLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Forms
  const [assistForm, setAssistForm] = useState({
    category: CATEGORIES[0],
    city: 'Kanpur',
    area: '',
    urgency: 'standard',
    description: '',
  });
  const [docCategory, setDocCategory] = useState('Income / Need Certificate');
  const [docFile, setDocFile] = useState(null);
  const [volCityFilter, setVolCityFilter] = useState('');
  const [debouncedVolCity, setDebouncedVolCity] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedVolCity(volCityFilter.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [volCityFilter]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      if (requireAuth) {
        requireAuth('ai-solutions', currentTab);
      } else {
        sessionStorage.setItem('karunam_return_to', `ai-solutions/${currentTab}`);
        onNavigate?.('login');
      }
    }
  }, [authLoading, isAuthenticated, currentTab, requireAuth, onNavigate]);

  const refreshOverview = useCallback(async () => {
    if (!token || !isAuthenticated) return;
    try {
      const res = await apiService.getAiSolutionsOverview(token);
      if (res?.summary) setOverview(res.summary);
    } catch {
      // Non-critical overview refresh
    }
  }, [token, isAuthenticated]);

  useEffect(() => {
    refreshOverview();
  }, [refreshOverview]);

  useEffect(() => {
    if (!token || !isAuthenticated) return;
    let active = true;

    const loadTab = async () => {
      setTabLoading(true);
      try {
        if (currentTab === 'assistance') {
          const res = await apiService.getAiSolutionsAssistance(token);
          if (active) setAssistanceList(res.requests || []);
        } else if (currentTab === 'volunteering') {
          const res = await apiService.getAiSolutionsVolunteering(
            token,
            debouncedVolCity ? { city: debouncedVolCity } : {}
          );
          if (active) {
            setMatches(res.matches || []);
            setOpenNeeds(res.openNeeds || []);
          }
        } else if (currentTab === 'crisis') {
          const res = await apiService.getAiSolutionsCrisis(token);
          if (active) {
            setAlerts(res.alerts || []);
            setCrisisSignals(res.signals || null);
          }
        } else if (currentTab === 'documents') {
          const res = await apiService.getAiSolutionsDocuments(token);
          if (active) setDocuments(res.documents || []);
        } else if (currentTab === 'food') {
          const res = await apiService.getAiSolutionsFood(token);
          if (active) {
            setFoodData({
              donations: res.donations || [],
              demands: res.demands || [],
              suggestions: res.suggestions || [],
            });
          }
        } else if (currentTab === 'analytics') {
          const res = await apiService.getAiSolutionsAnalytics(token);
          if (active) setAnalytics(res.analytics || null);
        }
      } catch (err) {
        if (active) addToast(err.message || 'Unable to load AI module data.', 'error');
      } finally {
        if (active) setTabLoading(false);
      }
    };

    loadTab();
    return () => {
      active = false;
    };
  }, [token, isAuthenticated, currentTab, debouncedVolCity, addToast]);

  const handleSubmitAssistance = async (e) => {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    try {
      const res = await apiService.submitAiSolutionsAssistance(token, assistForm);
      if (res?.request) {
        setAssistanceList((prev) => [res.request, ...prev]);
        setAssistForm((prev) => ({ ...prev, description: '' }));
        refreshOverview();
        addToast(res.message || 'Assistance request created.', 'success');
      }
    } catch (err) {
      addToast(err.message || 'Could not submit assistance request.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!token || !docFile) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', docFile);
      fd.append('documentCategory', docCategory);
      const res = await apiService.uploadAiSolutionsDocument(token, fd);
      if (res?.document) {
        setDocuments((prev) => [res.document, ...prev]);
        setDocFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        refreshOverview();
        addToast(res.message || 'Document queued for verification.', 'success');
      }
    } catch (err) {
      addToast(err.message || 'Document upload failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#070808] text-[#F5F0E8]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E87532] border-t-transparent" />
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#A7A39B]">
            Verifying Karunam session…
          </p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#070808] px-4 text-center text-[#F5F0E8]">
        <div className="max-w-md rounded-3xl border border-white/10 bg-[#101214] p-8">
          <Lock className="mx-auto h-10 w-10 text-[#F2A15C]" />
          <h1 className="mt-4 font-editorial text-3xl font-semibold">Authentication Required</h1>
          <p className="mt-2 text-sm text-[#A7A39B]">
            Please sign in or create a Karunam ID to access protected AI Solutions.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-[#070808] text-[#F5F0E8]">
      <PageHero
        variant="ai"
        eyebrow="Authenticated AI Suite"
        title="Karunam Intelligence Workspace"
        subtitle={`Signed in as ${user?.full_name || 'Member'} (${user?.role || 'user'}). Real-time social triage, document OCR, crisis detection, smart matching, food routing, and impact telemetry.`}
      />

      {/* Overview KPI Bar */}
      <section className="border-b border-white/[0.08] bg-[#0B0C0D]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-px bg-white/[0.06] sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Open Requests', overview?.openAssistanceRequests ?? '—'],
            ['Approved Volunteers', overview?.approvedVolunteers ?? '—'],
            ['Active Crisis Alerts', overview?.activeCrisisAlerts ?? '—'],
            ['Food Units Ready', overview?.availableFoodUnits ?? '—'],
            ['Docs Processed', overview?.documentsProcessed ?? '—'],
            ['Total Relief (₹)', overview ? `₹${Math.round(overview.totalFundsRaised).toLocaleString('en-IN')}` : '—'],
          ].map(([label, val]) => (
            <div key={label} className="bg-[#0B0C0D] px-5 py-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8F8D87]">{label}</p>
              <p className="mt-1.5 text-xl font-bold text-[#F2A15C]">{val}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Module Switcher + Active Module */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = currentTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate('ai-solutions', mod.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'border-[#E87532] bg-gradient-to-r from-[#E87532] to-[#F2A15C] text-[#070808] shadow-[0_8px_24px_rgba(232,117,50,0.28)]'
                      : 'border-white/10 bg-[#111314] text-[#C7C2B8] hover:border-[#E87532]/50 hover:text-[#F2A15C]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </div>

          {onOpenAiChat && (
            <button
              type="button"
              onClick={onOpenAiChat}
              className="inline-flex items-center gap-2 rounded-full border border-[#E87532]/50 bg-[#E87532]/15 px-4 py-2 text-xs font-semibold text-[#F2A15C] hover:bg-[#E87532]/25 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Launch Conversational AI</span>
            </button>
          )}
        </div>

        {tabLoading && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-[#E87532]/30 bg-[#101214] px-4 py-3 text-xs text-[#F2A15C]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading module telemetry...</span>
          </div>
        )}

        {/* 1. AI SOCIAL ASSISTANCE */}
        {currentTab === 'assistance' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSubmitAssistance}
              className="space-y-4 rounded-3xl border border-white/10 bg-[#101214] p-6 lg:col-span-5 sm:p-8"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F2A15C]">
                <Sparkles className="h-4 w-4" /> AI-Triaged Assistance Intake
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#F5F0E8]">
                Submit &amp; Prioritize Need
              </h2>
              <p className="text-xs leading-relaxed text-[#A7A39B]">
                Describe your situation in English or Hindi. Our intake engine automatically detects urgency keywords and assigns a tracking reference.
              </p>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#BEB8AE]">
                  Category
                </label>
                <select
                  value={assistForm.category}
                  onChange={(e) => setAssistForm({ ...assistForm, category: e.target.value })}
                  className="w-full rounded-xl border border-white/12 bg-[#070808] px-3.5 py-2.5 text-sm text-[#F5F0E8]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#BEB8AE]">
                    City
                  </label>
                  <input
                    type="text"
                    value={assistForm.city}
                    onChange={(e) => setAssistForm({ ...assistForm, city: e.target.value })}
                    className="w-full rounded-xl border border-white/12 bg-[#070808] px-3.5 py-2.5 text-sm text-[#F5F0E8]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#BEB8AE]">
                    Area / Locality
                  </label>
                  <input
                    type="text"
                    value={assistForm.area}
                    onChange={(e) => setAssistForm({ ...assistForm, area: e.target.value })}
                    placeholder="Civil Lines"
                    className="w-full rounded-xl border border-white/12 bg-[#070808] px-3.5 py-2.5 text-sm text-[#F5F0E8]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#BEB8AE]">
                  Details (minimum 10 characters)
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  value={assistForm.description}
                  onChange={(e) => setAssistForm({ ...assistForm, description: e.target.value })}
                  placeholder="Describe the food, medical, educational, or emergency support needed…"
                  className="w-full rounded-xl border border-white/12 bg-[#070808] px-3.5 py-2.5 text-sm text-[#F5F0E8]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#070808] disabled:opacity-60 cursor-pointer"
              >
                <span>{busy ? 'Submitting…' : 'Submit Triaged Request'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="space-y-4 rounded-3xl border border-white/10 bg-[#101214] p-6 lg:col-span-7 sm:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#F5F0E8]">
                    Your Active Assistance Records
                  </h3>
                  <p className="text-xs text-[#8F8D87]">
                    Scoped to {user?.email} ({user?.role})
                  </p>
                </div>
                <span className="rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3 py-1 font-mono text-xs text-[#F2A15C]">
                  {assistanceList.length} records
                </span>
              </div>

              {assistanceList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#090A0B] p-8 text-center text-sm text-[#8F8D87]">
                  No assistance requests filed under your account yet. Use the intake form on the left to submit a request.
                </div>
              ) : (
                <div className="space-y-3">
                  {assistanceList.map((item) => (
                    <div key={item.id} className="rounded-2xl border border-white/10 bg-[#090A0B] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#F2A15C]">{item.requestRef}</span>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] uppercase text-[#C7C2B8]">
                            {item.urgency}
                          </span>
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            {item.status}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[#F5F0E8]">{item.category}</p>
                      <p className="mt-1 text-xs text-[#A7A39B]">{item.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. AI DOCUMENT VERIFICATION */}
        {currentTab === 'documents' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleUploadDocument}
              className="space-y-4 rounded-3xl border border-white/10 bg-[#101214] p-6 lg:col-span-5 sm:p-8"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F2A15C]">
                <FileCheck2 className="h-4 w-4" /> AI Integrity &amp; OCR Intake
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#F5F0E8]">
                Upload Verification Document
              </h2>
              <p className="text-xs leading-relaxed text-[#A7A39B]">
                Supported formats: PDF, JPG, PNG (up to 10 MB). SHA-256 checksum prevents duplicates while human reviewers retain final approval authority.
              </p>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#BEB8AE]">
                  Document Category
                </label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#070808] px-3.5 py-2.5 text-sm text-[#F5F0E8]"
                >
                  <option>Income / Need Certificate</option>
                  <option>Medical Prescription / Bill</option>
                  <option>Student ID / Fee Receipt</option>
                  <option>Aadhaar / Identity Proof</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#BEB8AE]">
                  Choose File
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-white/12 bg-[#070808] p-3 text-xs text-[#C7C2B8]"
                />
              </div>

              <button
                type="submit"
                disabled={busy || !docFile}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#070808] disabled:opacity-50 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>{busy ? 'Processing…' : 'Upload & Analyze'}</span>
              </button>
            </form>

            <div className="space-y-4 rounded-3xl border border-white/10 bg-[#101214] p-6 lg:col-span-7 sm:p-8">
              <h3 className="font-editorial text-2xl font-semibold text-[#F5F0E8]">
                Submitted Documents Queue
              </h3>
              {documents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#090A0B] p-8 text-center text-sm text-[#8F8D87]">
                  No documents uploaded yet. Upload a PDF or image to inspect SHA-256 verification and OCR observations.
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div key={doc.id} className="rounded-2xl border border-white/10 bg-[#090A0B] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#F2A15C]">{doc.documentRef}</span>
                        <span className="rounded-full border border-[#E87532]/35 bg-[#E87532]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#F2A15C]">
                          {doc.verificationStatus}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-[#F5F0E8]">
                        {doc.documentCategory} — {doc.originalFilename}
                      </p>
                      <p className="mt-1 text-xs text-[#A7A39B]">{doc.aiObservations}</p>
                      <p className="mt-2 font-mono text-[10px] text-[#74736E]">
                        SHA-256: {doc.sha256?.slice(0, 28)}…
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. SOCIAL CRISIS INTELLIGENCE */}
        {currentTab === 'crisis' && (
          <div className="space-y-6 rounded-3xl border border-white/10 bg-[#101214] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2A15C]">
                  {crisisSignals?.model || '7-Day Moving Baseline Detector'}
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#F5F0E8]">
                  Social Crisis Intelligence Feed
                </h2>
              </div>
              <div className="flex gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#090A0B] px-4 py-2 text-right">
                  <p className="text-[10px] uppercase text-[#8F8D87]">Urgent (7d)</p>
                  <p className="text-lg font-bold text-[#F2A15C]">{crisisSignals?.urgentRequestsLast7Days ?? 0}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#090A0B] px-4 py-2 text-right">
                  <p className="text-[10px] uppercase text-[#8F8D87]">Active Alerts</p>
                  <p className="text-lg font-bold text-rose-400">{crisisSignals?.activeAlertCount ?? 0}</p>
                </div>
              </div>
            </div>

            {alerts.length === 0 ? (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-8 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                <p className="mt-3 text-sm font-semibold text-[#F5F0E8]">
                  No unaddressed regional crisis surges detected right now.
                </p>
                <p className="mt-1 text-xs text-[#A7A39B]">
                  Baseline monitors Food, Healthcare, Emergency, Education, and Shelter demand every 7 days.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {alerts.map((alert) => (
                  <div key={alert.id} className="rounded-2xl border border-white/10 bg-[#090A0B] p-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#F2A15C]">{alert.alertRef}</span>
                      <span className="rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-rose-300">
                        {alert.severity} · {alert.severityScore}/100
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-[#F5F0E8]">{alert.title}</h3>
                    <p className="mt-1 text-xs text-[#A7A39B]">
                      {alert.category} · {alert.location || 'Regional Cluster'} · Status: {alert.status}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. SMART VOLUNTEER MATCHING */}
        {currentTab === 'volunteering' && (
          <div className="space-y-6 rounded-3xl border border-white/10 bg-[#101214] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#F5F0E8]">
                  Smart Volunteer Matching Engine
                </h2>
                <p className="mt-1 text-xs text-[#A7A39B]">
                  Weighted compatibility scoring across skill fit (45%), city proximity (30%), and availability (25%).
                </p>
              </div>
              <input
                type="text"
                value={volCityFilter}
                onChange={(e) => setVolCityFilter(e.target.value)}
                placeholder="Filter by city (e.g. Kanpur)"
                className="rounded-xl border border-white/12 bg-[#070808] px-3.5 py-2 text-xs text-[#F5F0E8]"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {matches.length === 0 ? (
                <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-white/15 bg-[#090A0B] p-8 text-center text-sm text-[#8F8D87]">
                  {debouncedVolCity
                    ? `No matched volunteers found in "${debouncedVolCity}". Clear the city filter to view all matches.`
                    : 'No approved volunteers matched yet.'}
                </div>
              ) : (
                matches.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-white/10 bg-[#090A0B] p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#F5F0E8]">{m.name}</span>
                      <span className="rounded-full bg-[#E87532]/20 px-2.5 py-0.5 font-mono text-xs font-bold text-[#F2A15C]">
                        {m.matchScore}% match
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#A7A39B]">{m.city} · {m.availability}</p>
                    <p className="mt-2 text-xs text-[#C7C2B8]">{m.interest}</p>
                  </div>
                ))
              )}
            </div>

            {openNeeds.length > 0 && (
              <div className="border-t border-white/10 pt-5">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F2A15C]">
                  Open Field Needs Ready for Assignment
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {openNeeds.map((need) => (
                    <div key={need.id} className="rounded-xl border border-white/10 bg-[#070808] p-3.5 text-xs">
                      <span className="font-mono text-[#F2A15C]">{need.requestRef}</span>
                      <p className="mt-1 font-semibold text-[#F5F0E8]">{need.category}</p>
                      <p className="text-[#8F8D87]">{need.city} · {need.urgency}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. INTELLIGENT FOOD DISTRIBUTION */}
        {currentTab === 'food' && (
          <div className="space-y-6 rounded-3xl border border-white/10 bg-[#101214] p-6 sm:p-8">
            <div className="border-b border-white/10 pb-5">
              <h2 className="font-editorial text-3xl font-semibold text-[#F5F0E8]">
                Intelligent Food Distribution Network
              </h2>
              <p className="mt-1 text-xs text-[#A7A39B]">
                Matches surplus food donations against open shelter and Annakshetra kitchen demands using distance and urgency scoring.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#090A0B] p-4">
                <p className="font-mono text-[10px] uppercase text-[#8F8D87]">Surplus Donations</p>
                <p className="mt-1 text-2xl font-bold text-[#F2A15C]">{foodData.donations.length}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#090A0B] p-4">
                <p className="font-mono text-[10px] uppercase text-[#8F8D87]">Open Demands</p>
                <p className="mt-1 text-2xl font-bold text-[#F2A15C]">{foodData.demands.length}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#090A0B] p-4">
                <p className="font-mono text-[10px] uppercase text-[#8F8D87]">AI Match Pairs</p>
                <p className="mt-1 text-2xl font-bold text-emerald-400">{foodData.suggestions.length}</p>
              </div>
            </div>

            {foodData.suggestions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-[#090A0B] p-8 text-center text-sm text-[#8F8D87]">
                All current food demands and donations are balanced or awaiting new batch entries from coordinators.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {foodData.suggestions.map((s, idx) => (
                  <div key={`${s.demandRef}-${s.donationRef}-${idx}`} className="rounded-2xl border border-white/10 bg-[#090A0B] p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#F2A15C]">{s.donationRef} → {s.demandRef}</span>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                        Score {s.matchScore}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#F5F0E8]">
                      {s.donorName} → {s.centreName}
                    </p>
                    <p className="mt-1 text-xs text-[#A7A39B]">
                      {s.foodCategory} · {s.quantityAvailable} available / {s.quantityRequested} needed
                      {s.distanceKm !== null ? ` · ${s.distanceKm} km` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. SOCIAL IMPACT ANALYTICS */}
        {currentTab === 'analytics' && (
          <div className="space-y-8 rounded-3xl border border-white/10 bg-[#101214] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-[#F5F0E8]">
                  Social Impact Analytics
                </h2>
                <p className="mt-1 text-xs text-[#A7A39B]">
                  Live database telemetry across community members, assistance delivery, and 80G donations.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Activity className="h-3.5 w-3.5" /> Live DB Feed
              </span>
            </div>

            {analytics && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    ['Community Members', analytics.totals?.communityMembers ?? 0],
                    ['Total Requests', analytics.totals?.totalAssistanceRequests ?? 0],
                    ['People Assisted', analytics.totals?.peopleAssisted ?? 0],
                    ['Donations (₹)', `₹${Math.round(analytics.totals?.totalDonationsInr ?? 0).toLocaleString('en-IN')}`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-2xl border border-white/10 bg-[#090A0B] p-4">
                      <p className="font-mono text-[10px] uppercase text-[#8F8D87]">{k}</p>
                      <p className="mt-1.5 text-2xl font-bold text-[#F2A15C]">{v}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="rounded-2xl border border-white/10 bg-[#090A0B] p-5 lg:col-span-7">
                    <h3 className="mb-4 text-sm font-bold text-[#F5F0E8]">6-Month Activity Trend</h3>
                    <Bar
                      data={{
                        labels: (analytics.monthly || []).map((m) => m.month),
                        datasets: [
                          {
                            label: 'Assistance Requests',
                            data: (analytics.monthly || []).map((m) => m.assistance),
                            backgroundColor: 'rgba(232, 117, 50, 0.8)',
                            borderRadius: 8,
                          },
                          {
                            label: 'New Volunteers',
                            data: (analytics.monthly || []).map((m) => m.volunteers),
                            backgroundColor: 'rgba(242, 161, 92, 0.5)',
                            borderRadius: 8,
                          },
                        ],
                      }}
                      options={{
                        plugins: { legend: { labels: { color: '#C7C2B8' } } },
                        scales: {
                          x: { ticks: { color: '#8F8D87' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                          y: { ticks: { color: '#8F8D87' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                        },
                      }}
                    />
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#090A0B] p-5 lg:col-span-5">
                    <h3 className="mb-4 text-sm font-bold text-[#F5F0E8]">Requests by Category</h3>
                    <Doughnut
                      data={{
                        labels: Object.keys(analytics.categories || {}).length
                          ? Object.keys(analytics.categories)
                          : ['No Requests Yet'],
                        datasets: [
                          {
                            data: Object.keys(analytics.categories || {}).length
                              ? Object.values(analytics.categories)
                              : [1],
                            backgroundColor: [
                              '#E87532',
                              '#F2A15C',
                              '#D94E28',
                              '#82D6A8',
                              '#A8C6DF',
                              '#C45858',
                            ],
                            borderWidth: 0,
                          },
                        ],
                      }}
                      options={{
                        plugins: { legend: { position: 'bottom', labels: { color: '#C7C2B8', boxWidth: 12 } } },
                      }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
