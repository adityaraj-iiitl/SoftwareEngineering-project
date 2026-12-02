import { useState } from 'react';
import { apiService } from '../services/api';
import PageHero from '../components/PageHero';
import { useToast } from '../components/Toast';

export default function VolunteerPage() {
  const { addToast } = useToast();
  const [assignmentId, setAssignmentId] = useState('');
  const [status, setStatus] = useState('Accepted');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const respond = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const res = await apiService.respondVolunteerAssignment(Number(assignmentId), { status });
      setMessage(`Assignment ${res.assignment.id}: ${res.assignment.status}`);
      addToast('Assignment response updated.', 'success');
    } catch (requestError) {
      setError(requestError.message || 'Could not update assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <PageHero
        variant="volunteer"
        eyebrow="Volunteer workspace"
        title="Make every commitment count."
        subtitle="Respond to an assignment from your coordinator and keep its progress up to date."
      />
      <section className="min-h-[55vh] bg-[#080909] px-4 py-12 text-[#F5F0E8] sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,.7fr)]">
          <form onSubmit={respond} className="rounded-3xl border border-white/10 bg-[#111313] p-6 shadow-[0_20px_70px_rgba(0,0,0,.24)] sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F2A15C]">Assignment response</p>
            <h2 className="mt-2 text-2xl font-semibold">Update your assignment</h2>
            <p className="mt-2 text-sm leading-6 text-[#858680]">Use the assignment ID shared by the Karunam team.</p>
            <label htmlFor="volunteer-assignment-id" className="mt-6 block text-xs font-semibold text-[#D3CEC5]">Assignment ID</label>
            <input id="volunteer-assignment-id" type="number" min="1" value={assignmentId}
              onChange={(event) => setAssignmentId(event.target.value)} required
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#080909] px-4 py-3 text-sm outline-none transition focus:border-[#E87532]" />
            <label htmlFor="volunteer-assignment-status" className="mt-5 block text-xs font-semibold text-[#D3CEC5]">Response</label>
            <select id="volunteer-assignment-status" value={status} onChange={(event) => setStatus(event.target.value)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#080909] px-4 py-3 text-sm">
              <option>Accepted</option>
              <option>Rejected</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
            {error && <p role="alert" className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">{error}</p>}
            {message && <p role="status" className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-200">{message}</p>}
            <button type="submit" disabled={submitting}
              className="mt-6 rounded-xl bg-[#E87532] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#080909] transition hover:bg-[#F2A15C] disabled:cursor-wait disabled:opacity-60 cursor-pointer">
              {submitting ? 'Updating assignment...' : 'Save response'}
            </button>
          </form>
          <aside className="rounded-3xl border border-white/10 bg-[#111313] p-6 sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F2A15C]">How it works</p>
            <ol className="mt-5 space-y-5">
              {[
                ['01', 'Enter your assignment ID', 'Find the reference in the message from your coordinator.'],
                ['02', 'Choose your current status', 'Accept, decline, or update your progress after starting.'],
                ['03', 'Keep the team informed', 'Your response is recorded with the assignment.'],
              ].map(([step, title, copy]) => (
                <li key={step} className="flex gap-4">
                  <span className="font-mono text-xs text-[#F2A15C]">{step}</span>
                  <div>
                    <h3 className="text-sm font-semibold">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-[#858680]">{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
    </main>
  );
}
