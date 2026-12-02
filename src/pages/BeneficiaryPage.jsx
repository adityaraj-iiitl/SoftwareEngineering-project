import { useState } from 'react';
import { apiService } from '../services/api';
import PageHero from '../components/PageHero';
import { useToast } from '../components/Toast';

export default function BeneficiaryPage() {
  const { addToast } = useToast();
  const [reference, setReference] = useState('');
  const [request, setRequest] = useState(null);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const track = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const res = await apiService.trackAssistanceRequest(reference);
      setRequest(res.request);
    } catch (err) {
      setRequest(null);
      setError(err.message || 'Request not found.');
    }
  };

  const sendFeedback = async () => {
    if (!request) return;
    try {
      const response = await apiService.submitAssistanceFeedback(request.id, { rating, comment });
      setRequest(response.request);
      setComment('');
      setError('');
      addToast('Thank you. Your feedback has been recorded.', 'success');
    } catch (err) {
      setError(err.message || 'Could not save feedback.');
    }
  };

  const confirmDelivery = async () => {
    if (!request) return;
    try {
      const response = await apiService.confirmAssistanceDelivery(request.id, { confirmed: true });
      setRequest(response.request);
      setError('');
      addToast('Delivery confirmation recorded.', 'success');
    } catch (err) {
      setError(err.message || 'Could not confirm delivery.');
    }
  };

  return (
    <main>
      <PageHero
        variant="beneficiary"
        eyebrow="Beneficiary workspace"
        title="Your support journey, clearly tracked."
        subtitle="Use the private reference shared after your request to review its current status and recorded updates."
      />
      <section className="min-h-[55vh] bg-[#080909] px-4 py-12 text-[#F5F0E8] sm:px-6 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <form onSubmit={track} className="rounded-3xl border border-white/10 bg-[#111313] p-5 shadow-[0_20px_70px_rgba(0,0,0,.24)] sm:p-7">
            <label htmlFor="beneficiary-reference" className="block text-xs font-bold uppercase tracking-[0.14em] text-[#A5A5A0]">Request reference</label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input id="beneficiary-reference" value={reference} onChange={(event) => setReference(event.target.value)}
                placeholder="REQ-XXXXXXXXXX" required autoComplete="off"
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#080909] px-4 py-3 text-sm outline-none transition focus:border-[#E87532]" />
              <button
                type="submit"
                className="rounded-xl bg-[#E87532] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#080909] transition hover:bg-[#F2A15C] cursor-pointer"
              >
                Track request
              </button>
            </div>
          </form>
          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">{error}</p>}
          {request && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-3">
                <div className="bg-[#111313] p-5 sm:p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#858680]">Current status</p>
                  <p className="mt-3 text-lg font-semibold text-[#F2A15C]">{request.status}</p>
                </div>
                <div className="bg-[#111313] p-5 sm:p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#858680]">Category</p>
                  <p className="mt-3 text-base font-semibold">{request.category}</p>
                </div>
                <div className="bg-[#111313] p-5 sm:p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#858680]">Reference</p>
                  <p className="mt-3 break-all font-mono text-sm font-semibold">{request.requestRef}</p>
                </div>
              </div>

              <section className="rounded-3xl border border-white/10 bg-[#111313] p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#F2A15C]">Request history</p>
                    <h2 className="mt-2 text-xl font-semibold">Status updates</h2>
                  </div>
                  {request.status?.toLowerCase().includes('progress') && !request.deliveredConfirmed && (
                    <button type="button" onClick={confirmDelivery}
                      className="rounded-xl border border-[#E87532]/50 px-4 py-2.5 text-xs font-semibold text-[#F2A15C] transition hover:bg-[#E87532]/10 cursor-pointer">
                      Confirm delivery
                    </button>
                  )}
                  {request.deliveredConfirmed && <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">Delivery confirmed</span>}
                </div>
                {request.history?.length ? (
                  <ol className="mt-5 space-y-4 border-l border-[#E87532]/30 pl-5">
                    {request.history.map((item) => (
                      <li key={item.id} className="relative">
                        <span className="absolute -left-[1.58rem] top-1.5 h-2 w-2 rounded-full bg-[#E87532] shadow-[0_0_12px_rgba(232,117,50,.55)]" />
                        <p className="text-sm font-semibold">{item.toStatus}</p>
                        <p className="mt-1 text-xs text-[#858680]">{item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Status update'}</p>
                        {item.notes && <p className="mt-2 text-sm leading-6 text-[#A5A5A0]">{item.notes}</p>}
                      </li>
                    ))}
                  </ol>
                ) : <p className="mt-5 text-sm text-[#858680]">No status updates have been recorded yet.</p>}
              </section>

              <section className="rounded-3xl border border-white/10 bg-[#111313] p-5 sm:p-7">
                <h2 className="text-lg font-semibold">Share feedback</h2>
                <p className="mt-1 text-sm text-[#858680]">Your feedback helps the team improve future assistance.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)_auto]">
                  <label className="sr-only" htmlFor="beneficiary-rating">Rating</label>
                  <select id="beneficiary-rating" value={rating} onChange={(event) => setRating(Number(event.target.value))}
                    className="rounded-xl border border-white/15 bg-[#080909] px-4 py-3 text-sm">
                    {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} / 5</option>)}
                  </select>
                  <label className="sr-only" htmlFor="beneficiary-feedback">Optional feedback</label>
                  <input id="beneficiary-feedback" value={comment} onChange={(event) => setComment(event.target.value)}
                    placeholder="Optional feedback" className="min-w-0 rounded-xl border border-white/15 bg-[#080909] px-4 py-3 text-sm" />
                  <button type="button" onClick={sendFeedback} className="rounded-xl bg-[#E87532] px-5 py-3 text-xs font-bold text-[#080909] transition hover:bg-[#F2A15C] cursor-pointer">
                    Submit feedback
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
