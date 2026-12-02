import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, ArrowUp, Sparkles } from 'lucide-react';
import { FOUNDATION_INFO } from '../data/foundationData';

export default function FloatingActions({ onOpenCounseling, onOpenAiChat }) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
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
          className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] shadow-xl shadow-[#E87532]/25 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group border border-[#F2A15C]/50"
          title="Chat with Karunam AI — Community Engagement Manager"
          aria-label="Open Karunam AI Assistant"
        >
          <div className="w-5 h-5 rounded-full bg-[#070808]/15 flex items-center justify-center shrink-0">
            <Sparkles className="w-3 h-3 text-[#070808]" />
          </div>
          <span className="text-xs font-extrabold tracking-tight">
            Ask Karunam AI
          </span>
          <span className="hidden sm:inline-block text-[9px] font-bold bg-[#070808]/15 px-1.5 py-0.5 rounded text-[#070808]">
            80G
          </span>
        </button>
      )}

      {/* 24/7 Helpline Pill */}
      <button
        type="button"
        onClick={onOpenCounseling}
        className="pointer-events-auto flex items-center gap-2.5 px-4 py-2 rounded-full bg-rose-700 hover:bg-rose-600 text-white border border-rose-400/30 shadow-lg shadow-rose-950/40 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group text-xs font-bold"
        title="Youth Distress & Counseling Helpline"
        aria-label="Open Youth Counseling Helpline"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-200 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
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
        className="pointer-events-auto w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200"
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
          className="pointer-events-auto w-9 h-9 rounded-full bg-[#111314] hover:bg-[#1c1f22] text-[#F5F0E8] shadow-md border border-white/15 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer animate-fadeIn"
          title="Scroll back to top"
          aria-label="Scroll back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
