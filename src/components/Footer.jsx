import React, { useState } from 'react';
import { 
  Heart, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Send, 
  ExternalLink,
  MessageCircle,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';
import { apiService } from '../services/api';

export default function Footer({ onNavigate, onOpenDonate }) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      try {
        await apiService.subscribeNewsletter(newsletterEmail);
        setSubscribed(true);
      } catch (error) {
        setSubscribed(false);
        window.alert(error.message || 'Could not subscribe. Please try again.');
      }
      setTimeout(() => {
        setNewsletterEmail('');
        setSubscribed(false);
      }, 4000);
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#070808] text-[#C7C2B8]">
      {/* Decorative gradient glow */}
      <div className="pointer-events-none absolute left-1/4 top-0 h-96 w-96 rounded-full bg-[#E87532]/[0.08] blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#F2A15C]/[0.05] blur-3xl" />

      {/* Pre-footer Call to Action Banner */}
      <div className="border-b border-white/10 bg-[#0B0C0D]/80 py-12 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col xl:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl text-center xl:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#E87532]/10 text-[#F2A15C] border border-[#E87532]/30 mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F2A15C]" />
              Tax Benefits Under Section 80G
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Every Change We Create Is Because Of Your Unwavering Support
            </h3>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Founded by IIT BHU & MNNIT alumni, we work relentlessly to heal emotional distress, eradicate hunger, educate underprivileged children, and uplift rural communities.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onOpenDonate}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm text-[#080909] bg-[#E87532] hover:bg-[#F2A15C] shadow-lg shadow-[#E87532]/15 transition-all duration-200 cursor-pointer"
            >
              <Heart className="w-4 h-4 text-rose-300 fill-rose-300" />
              <span>Donate Now (80G Eligible)</span>
            </button>
            <button
              onClick={() => onNavigate('get-involved')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm text-slate-200 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 transition-all duration-200"
            >
              <span>Join as a Volunteer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-10">
          
          {/* Col 1: Brand & Mission */}
          <div className="xl:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#E87532] flex items-center justify-center shadow-md shadow-[#E87532]/20">
                <Heart className="w-5 h-5 text-white fill-white/20" />
              </div>
              <div>
                <span className="text-xl font-extrabold text-white tracking-tight">
                  Karunam Foundation
                </span>
                <p className="text-[11px] text-[#F2A15C] font-medium">Compassion in Action</p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed">
              A youth-driven non-profit movement dedicated to bridging critical gaps in mental wellness, hunger relief, value education, and rural economic empowerment.
            </p>

            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                Connect With Our Movement
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={FOUNDATION_INFO.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white flex items-center justify-center transition-all duration-200 text-[11px] font-bold"
                  aria-label="Facebook"
                >
                  f
                </a>
                <a
                  href={FOUNDATION_INFO.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white flex items-center justify-center transition-all duration-200 text-[11px] font-bold"
                  aria-label="LinkedIn"
                >
                  in
                </a>
                <a
                  href={FOUNDATION_INFO.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white flex items-center justify-center transition-all duration-200 text-[11px] font-bold"
                  aria-label="YouTube"
                >
                  ▶
                </a>
                <a
                  href={FOUNDATION_INFO.socialLinks.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-emerald-600 text-slate-400 hover:text-white flex items-center justify-center transition-all duration-200"
                  aria-label="WhatsApp Channel"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="xl:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button 
                  onClick={() => onNavigate('home')} 
                  className="hover:text-indigo-400 transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('about', 'story')} 
                  className="hover:text-indigo-400 transition-colors"
                >
                  About Us & Story
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('about', 'vision')} 
                  className="hover:text-indigo-400 transition-colors"
                >
                  Vision & Mission
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('about', 'transparency')} 
                  className="hover:text-indigo-400 transition-colors"
                >
                  80G & Financial Transparency
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('activities')} 
                  className="hover:text-indigo-400 transition-colors"
                >
                  Our Activities
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('get-involved')} 
                  className="hover:text-indigo-400 transition-colors"
                >
                  Get Involved / Volunteer
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('contact')} 
                  className="hover:text-indigo-400 transition-colors"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: The 4 Quotients (Core Pillars) */}
          <div className="xl:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Our 4 Pillars
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                  PQ
                </span>
                <span className="text-slate-300">
                  Physical Quotient (Feed Poor & Cloth Aid)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                  IQ
                </span>
                <span className="text-slate-300">
                  Intelligence Quotient (Education & Skills)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                  EQ
                </span>
                <span className="text-slate-300">
                  Emotional Quotient (Mental Wellness & Therapy)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                  SQ
                </span>
                <span className="text-slate-300">
                  Spiritual Quotient (Value Living & Retreats)
                </span>
              </li>
            </ul>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
              <div className="font-semibold text-slate-200 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Verified Non-Profit
              </div>
              Registered Section 80G compliant organization. 100% of your contributions go to genuine ground causes.
            </div>
          </div>

          {/* Col 4: Registered Address & Newsletter */}
          <div className="xl:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Headquarters
            </h4>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {FOUNDATION_INFO.address.full}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href={`tel:${FOUNDATION_INFO.contact.phone}`} className="hover:text-white transition-colors">
                  {FOUNDATION_INFO.contact.displayPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`mailto:${FOUNDATION_INFO.contact.email}`} className="hover:text-white transition-colors">
                  {FOUNDATION_INFO.contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>{FOUNDATION_INFO.contact.hours}</span>
              </div>
            </div>

            {/* Newsletter Subscription */}
            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-200 mb-2">
                Subscribe to Impact Newsletter
              </div>
              {subscribed ? (
                <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Thank you for subscribing!</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-1.5">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 bg-[#080909] border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#E87532]"
                  />
                  <button
                    type="submit"
                    className="bg-[#E87532] hover:bg-[#F2A15C] text-[#080909] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} Karunam Welfare Foundation. All Rights Reserved.
          </div>

          <div className="flex flex-wrap items-center gap-4 text-slate-400">
            <a
              href={FOUNDATION_INFO.donation.termsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-400 transition-colors flex items-center gap-1"
            >
              Terms & Conditions
              <ExternalLink className="w-3 h-3 text-slate-600" />
            </a>
            <span>•</span>
            <a
              href={FOUNDATION_INFO.donation.privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-400 transition-colors flex items-center gap-1"
            >
              Privacy Policy
              <ExternalLink className="w-3 h-3 text-slate-600" />
            </a>
            <span>•</span>
            <a
              href={FOUNDATION_INFO.donation.refundUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-400 transition-colors flex items-center gap-1"
            >
              Cancellation & Refund Policy
              <ExternalLink className="w-3 h-3 text-slate-600" />
            </a>
            <span>•</span>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('admin')}
              className="hover:text-indigo-400 transition-colors cursor-pointer text-slate-500 hover:text-indigo-300"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
