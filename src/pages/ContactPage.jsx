import { useState } from 'react';
import { 
  CheckCircle2, 
  Mail, 
  MapPin, 
  MessageCircle, 
  Phone, 
  Send,
  ExternalLink
} from 'lucide-react';
import PageHero from '../components/PageHero';
import FaqList from '../components/FaqList';
import { FAQS, FOUNDATION_INFO } from '../data/foundationData';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

export default function ContactPage({ onOpenCounseling }) {
  const { addToast } = useToast();
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    subject: 'General enquiry', 
    message: '' 
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiService.submitContact(form);
      setSubmittedData(res);
      addToast('Message sent! Our team will reply shortly.', 'success');
    } catch (error) {
      addToast(error.message || 'Could not send your message. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <PageHero
        variant="contact"
        eyebrow="Contact & Connect"
        title="We Are Here to Listen, Partner, and Support"
        subtitle={`Registered headquarters in Bithoor, Kanpur. Active chapters in Varanasi and Prayagraj. Hours: ${FOUNDATION_INFO.contact.hours}`}
      />

      <section className="py-16 bg-stone-50">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Main 2-Col Grid: Info Cards + Contact Form */}
          <div className="grid lg:grid-cols-5 gap-8">
            
            {/* Left 2 Cols: Contact Info Cards */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* Emergency Youth Helpline Highlight */}
              <div className="bg-gradient-to-r from-rose-900 to-indigo-950 text-white rounded-3xl p-5 shadow-md border border-rose-800/40 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                    24/7 Youth Emotional Support
                  </span>
                </div>
                <h4 className="text-base font-extrabold text-white">
                  Feeling Overwhelmed or Need to Talk?
                </h4>
                <p className="text-xs text-rose-100/90 leading-relaxed">
                  Confidential psychological support & peer counseling for students battling exam stress or anxiety.
                </p>
                <div className="flex gap-2 pt-1">
                  <a
                    href={`tel:${FOUNDATION_INFO.contact.phone}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs text-center transition-colors"
                  >
                    Call Helpline
                  </a>
                  {onOpenCounseling && (
                    <button
                      type="button"
                      onClick={onOpenCounseling}
                      className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs text-center transition-colors border border-white/20 cursor-pointer"
                    >
                      Book Session
                    </button>
                  )}
                </div>
              </div>

              {/* Call card */}
              <a 
                href={`tel:${FOUNDATION_INFO.contact.phone}`} 
                className="flex items-start gap-3.5 bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition-colors shadow-xs"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Official Helpline</div>
                  <div className="font-extrabold text-slate-900 text-sm mt-0.5">{FOUNDATION_INFO.contact.displayPhone}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{FOUNDATION_INFO.contact.hours}</div>
                </div>
              </a>

              {/* Email card */}
              <a 
                href={`mailto:${FOUNDATION_INFO.contact.email}`} 
                className="flex items-start gap-3.5 bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition-colors shadow-xs"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Email Addresses</div>
                  <div className="mt-0.5 break-all text-sm font-extrabold text-slate-900">{FOUNDATION_INFO.contact.email}</div>
                  <div className="mt-0.5 break-all text-[11px] text-slate-500">{FOUNDATION_INFO.contact.supportEmail}</div>
                </div>
              </a>

              {/* Physical Address */}
              <div className="flex items-start gap-3.5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Registered Office</div>
                  <p className="text-xs text-slate-800 leading-relaxed mt-0.5">{FOUNDATION_INFO.address.full}</p>
                </div>
              </div>

              {/* WhatsApp direct connect button */}
              <a
                href={FOUNDATION_INFO.socialLinks.directWhatsapp}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-700/20 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat with Karunam on WhatsApp</span>
              </a>
            </div>

            {/* Right 3 Cols: Message Form */}
            <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                Reach Out
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-2">Send us a direct message</h2>
              <p className="text-xs text-slate-500 mt-1">
                Whether you have questions on Section 80G receipts, volunteering, or want to invite Karunam to your college campus.
              </p>

              {submittedData ? (
                <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950 space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold">Message Received Successfully!</h3>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    Message Reference: <span className="font-mono font-bold">{submittedData.id}</span>. {submittedData.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="text-xs font-bold text-emerald-900 underline cursor-pointer mt-1"
                  >
                    Send another query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 grid sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Your Name</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      value={form.name}
                      onChange={update('name')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
                    <input
                      required
                      type="email"
                      placeholder="rahul@example.com"
                      value={form.email}
                      onChange={update('email')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={form.phone}
                      onChange={update('phone')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Subject</label>
                    <select
                      value={form.subject}
                      onChange={update('subject')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600 bg-white"
                    >
                      <option>General enquiry</option>
                      <option>Donation & 80G tax receipt assistance</option>
                      <option>Volunteering in Kanpur / Varanasi</option>
                      <option>Youth distress & counseling query</option>
                      <option>Corporate CSR & media partnerships</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-semibold mb-1">Message</label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Type your message or query here..."
                      value={form.message}
                      onChange={update('message')}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-600 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 cursor-pointer transition-all flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Sending...' : 'Send Message to Team'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Location Map View Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-700">
                  Headquarters Map
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  Visit Our Central Office in Bithoor, Kanpur
                </h3>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(FOUNDATION_INFO.address.full)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E87532]/15 border border-[#E87532]/30 hover:bg-[#E87532]/25 text-[#F2A15C] text-xs font-bold transition-colors shrink-0"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="mt-4 rounded-2xl overflow-hidden border border-slate-200 h-64 sm:h-72 bg-slate-100 relative flex items-center justify-center">
              <iframe
                title="Karunam Foundation Location"
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                marginHeight="0"
                marginWidth="0"
                src="https://maps.google.com/maps?q=Bithoor,%20Kanpur,%20Uttar%20Pradesh%20209217&t=&z=13&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0 filter contrast-105"
              />
            </div>
          </div>

          {/* FAQ Accordion Section */}
          <div className="max-w-3xl mx-auto pt-6">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                FAQ Center
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Frequently Asked Questions
              </h2>
            </div>
            <FaqList items={FAQS} />
          </div>

        </div>
      </section>
    </main>
  );
}
