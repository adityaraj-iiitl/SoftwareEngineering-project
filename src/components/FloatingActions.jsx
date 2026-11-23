import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, ArrowUp, Sparkles } from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';

export default function FloatingActions({ onOpenCounseling, onOpenAiChat }) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-6 right-5 z-40 flex flex-col items-end gap-3 pointer-events-none">
      
      {/* Karunam AI Assistant Pill */}
      {onOpenAiChat && (
        <button
          type="button"
          onClick={onOpenAiChat}
          className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 hover:from-indigo-600 hover:to-purple-700 text-white shadow-xl shadow-indigo-900/30 hover:shadow-indigo-900/50 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group border border-indigo-400/30 ring-2 ring-indigo-400/20"
          title="Chat with Karunam AI — Community Engagement Manager"
          aria-label="Open Karunam AI Assistant"
        >
          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-400 to-rose-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-3 h-3 text-white fill-white animate-spin-slow" />
          </div>
          <span className="text-xs font-extrabold tracking-tight">
            Ask Karunam AI
          </span>
          <span className="hidden sm:inline-block text-[9px] font-bold bg-white/20 px-1.5 py-0.5 rounded text-indigo-100">
            80G
          </span>
        </button>
      )}

      {/* 24/7 Helpline Pill */}
      <button
        type="button"
        onClick={onOpenCounseling}
        className="pointer-events-auto flex items-center gap-2.5 px-4 py-2 rounded-full bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white shadow-lg shadow-rose-900/25 hover:shadow-rose-900/40 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group text-xs font-bold"
        title="Youth Distress & Counseling Helpline"
        aria-label="Open Youth Counseling Helpline"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-200" />
        </span>
        <Heart className="w-3.5 h-3.5 fill-white text-white group-hover:scale-110 transition-transform" />
        <span className="hidden sm:inline">
          Helpline
        </span>
      </button>

      {/* WhatsApp Direct Chat Button */}
      <a
        href={FOUNDATION_INFO.socialLinks.directWhatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-900/20 hover:shadow-emerald-900/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200"
        title="Chat with Karunam on WhatsApp"
        aria-label="Chat with Karunam on WhatsApp"
      >
        <MessageCircle className="w-5 h-5 fill-white text-white" />
      </a>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="pointer-events-auto w-9 h-9 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white shadow-md border border-slate-700 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer animate-fadeIn"
          title="Scroll back to top"
          aria-label="Scroll back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

    </div>
  );
}
