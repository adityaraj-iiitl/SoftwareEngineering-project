import { useState } from 'react';
import { CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import PageHero from '../components/PageHero';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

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

export default function AssistancePage() {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', category: CATEGORIES[0],
    description: '', city: '', area: '', urgency: 'standard',
  });
  const [submitted, setSubmitted] = useState(null);
  const [trackRef, setTrackRef] = useState('');
  const [tracked, setTracked] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => setForm((current) => ({
    ...current, [field]: event.target.value,
  }));

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiService.submitAssistanceRequest(form);
      setSubmitted(res.request);
      addToast('Assistance request submitted.', 'success');
    } catch (error) {
      addToast(error.message || 'Could not submit the request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const track = async (event) => {
    event.preventDefault();
    setTracked(null);
    try {
      const res = await apiService.trackAssistanceRequest(trackRef);
      setTracked(res.request);
    } catch (error) {
      addToast(error.message || 'Request reference not found.', 'error');
    }
  };

  return (
    <main>
      <PageHero
        variant="assistance"
        eyebrow="Social Assistance"
        title="Request Help and Track Your Assistance"
        subtitle="Submit a verified support request and follow every status change through a secure request reference."
      />
      <section className="py-16 bg-stone-50">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                <h2 className="mt-3 text-xl font-black text-slate-900">Request submitted</h2>
                <p className="mt-2 text-sm text-slate-700">Reference:</p>
                <p className="mt-1 font-mono text-lg font-black text-emerald-800">{submitted.requestRef}</p>
                <button type="button" onClick={() => { setSubmitted(null); setForm((current) => ({ ...current, description: '' })); }}
                  className="mt-5 text-sm font-bold text-indigo-700 underline cursor-pointer">
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
                <h2 className="sm:col-span-2 text-2xl font-black text-slate-900">Assistance request form</h2>
                {[
                  ['Full name', 'name', 'text', 'e.g. Priya Sharma'],
                  ['Email address', 'email', 'email', 'priya@example.com'],
                  ['Phone number', 'phone', 'tel', '9876543210'],
                  ['City', 'city', 'text', 'Kanpur'],
                  ['Area / locality', 'area', 'text', 'Civil Lines'],
                ].map(([label, field, type, placeholder]) => (
                  <div key={field}>
                    <label className="block text-xs font-bold text-slate-700 mb-1">{label}</label>
                    <input required={field === 'name' || field === 'phone'} type={type} value={form[field]}
                      onChange={update(field)} placeholder={placeholder}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-600" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Assistance category</label>
                  <select value={form.category} onChange={update('category')}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
                    {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Urgency</label>
                  <select value={form.urgency} onChange={update('urgency')}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
                    <option value="standard">Standard</option>
                    <option value="high">High priority</option>
                    <option value="crisis">Immediate emergency</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Describe the assistance needed</label>
                  <textarea required minLength={10} rows={5} value={form.description} onChange={update('description')}
                    placeholder="Describe the situation, people affected, and any urgent deadline."
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-600" />
                </div>
                <button type="submit" disabled={submitting}
                  className="sm:col-span-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit assistance request'}
                </button>
              </form>
            )}
          </div>

          <aside className="lg:col-span-2 space-y-5">
            <div className="bg-slate-900 text-white rounded-3xl p-6">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-amber-400" />
                <h3 className="font-black">Track existing request</h3>
              </div>
              <form onSubmit={track} className="mt-4 space-y-3">
                <input value={trackRef} onChange={(event) => setTrackRef(event.target.value)}
                  placeholder="REQ-XXXXXXXXXX" required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm font-mono" />
                <button type="submit" className="w-full rounded-xl bg-[#E87532] py-2.5 text-sm font-bold text-[#080909] transition-colors hover:bg-[#F2A15C] cursor-pointer">
                  Track request
                </button>
              </form>
              {tracked && (
                <div className="mt-4 p-4 rounded-2xl bg-slate-800 border border-slate-700">
                  <p className="text-xs text-slate-400">Current status</p>
                  <p className="mt-1 font-black text-emerald-300">{tracked.status}</p>
                  <p className="mt-2 text-xs text-slate-300">{tracked.category}</p>
                  <p className="mt-3 text-[11px] text-slate-400">{tracked.history?.length || 0} recorded status updates</p>
                </div>
              )}
              <a
                href="#/beneficiary"
                className="mt-4 block text-center text-xs font-semibold text-[#F2A15C] hover:underline"
              >
                Open Beneficiary Portal for full history &amp; feedback →
              </a>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <ShieldCheck className="w-6 h-6 text-indigo-600" />
              <h3 className="mt-3 font-black text-slate-900">Privacy and verification</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Precise addresses are restricted. Staff verify requests before approval or assignment.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
