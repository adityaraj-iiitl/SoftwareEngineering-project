import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  Maximize2, 
  Minimize2, 
  Heart, 
  Phone, 
  UserCheck, 
  RefreshCw, 
  BookOpen, 
  ArrowRight, 
  User 
} from 'lucide-react';
import { apiService } from '../services/api';

export default function KarunamAIAssistant({ 
  isOpen, 
  onClose, 
  onNavigate, 
  onOpenDonate, 
  onOpenCounseling,
  currentMember,
  onOpenMemberModal 
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [sessionToken, setSessionToken] = useState(null);
  const messagesEndRef = useRef(null);
  const requestInProgressRef = useRef(false);

  // Initialize session token and suggestions
  useEffect(() => {
    const savedToken = localStorage.getItem('karunam_ai_session') || `sess_${Math.random().toString(36).substring(2, 10)}`;
    localStorage.setItem('karunam_ai_session', savedToken);
    setSessionToken(savedToken);

    apiService.getAiSuggestions().then((res) => {
      if (res && res.suggestions) {
        setSuggestions(res.suggestions);
      }
    }).catch(() => {});
  }, []);

  // Set initial welcome message when opened
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = currentMember 
        ? `Namaste **${currentMember.name}**! 🙏 I am Karunam AI, the Youth Support Guide. I can help you find counseling, understand a support option, or connect you to the right foundation service. What would you like help with today?`
        : `Namaste! 🙏 I am **Karunam AI**, your Youth Support Guide.\n\nI help students and young people find **confidential counseling**, understand when to seek urgent help, and navigate relevant volunteer or donation options.\n\nWhat is the most useful next step for you today?`;

      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          text: greeting,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          citations: [{ title: 'Karunam Foundation Overview', category: 'Governance' }]
        }
      ]);
    }
  }, [currentMember, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (customText = null) => {
    const textToSend = (customText || input).trim();
    if (!textToSend || requestInProgressRef.current) return;
    requestInProgressRef.current = true;

    const userMsg = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const res = await apiService.sendAiMessage({
        message: textToSend,
        sessionToken,
        memberEmail: currentMember?.email,
        context: { isReturning: Boolean(currentMember) }
      });

      if (!res?.success || typeof res.content !== 'string' || !res.content.trim()) {
        throw new Error(res?.message || 'The AI service returned no response. Please try again.');
      }

      if (res.session_token) {
        setSessionToken(res.session_token);
        localStorage.setItem('karunam_ai_session', res.session_token);
      }

      const assistantMsg = {
        id: `ai_${Date.now()}`,
        sender: 'assistant',
        text: res.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: res.citations || [],
        actions: res.actions || [],
        toolCalls: res.tool_calls || []
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Automatically process any UI triggers returned by function calling
      if (res.actions && res.actions.length > 0) {
        for (const act of res.actions) {
          if (act.action === 'open_donate' || (act.action === 'navigate' && act.targetPage === 'donate_modal')) {
            onOpenDonate?.(null, act.amount || null);
          } else if (act.action === 'open_counseling' || (act.action === 'navigate' && act.targetPage === 'counseling_modal')) {
            onOpenCounseling?.();
          } else if (act.action === 'navigate' && onNavigate) {
            onNavigate(act.targetPage, act.subTab);
          }
        }
      }
    } catch (error) {
      const errorCode = error?.code ? ` [${error.code}]` : '';
      const requestReference = error?.requestId ? ` (Reference: ${error.requestId})` : '';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'assistant',
          text: `I could not complete that request. ${error?.message || 'Please check that the backend is running and try again.'}${errorCode}${requestReference}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      requestInProgressRef.current = false;
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Helper to render bold and lists in Markdown
  const renderFormattedText = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Heading
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="font-extrabold text-slate-900 mt-2 mb-1 text-sm">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="font-extrabold text-slate-900 mt-2 mb-1 text-base">{line.replace('## ', '')}</h3>;
      }
      // List item
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const itemText = line.substring(2);
        return (
          <li key={idx} className="ml-4 list-disc text-slate-700 leading-relaxed text-sm sm:text-base">
            {formatInline(itemText)}
          </li>
        );
      }
      // Numbered list
      const numMatch = line.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        return (
          <li key={idx} className="ml-4 list-decimal text-slate-700 leading-relaxed text-sm sm:text-base">
            {formatInline(numMatch[2])}
          </li>
        );
      }
      // Empty line
      if (!line.trim()) {
        return <div key={idx} className="h-1.5" />;
      }
      return (
        <p key={idx} className="text-slate-800 leading-relaxed text-sm sm:text-base my-0.5">
          {formatInline(line)}
        </p>
      );
    });
  };

  const formatInline = (str) => {
    const parts = str.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold text-slate-950">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} className="bg-slate-100 text-indigo-700 px-1 py-0.5 rounded font-mono text-[11px]">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  if (!isOpen) return null;

  return (
    <div 
      className={`fixed z-[65] transition-all duration-300 shadow-2xl flex flex-col bg-[#111314] text-[#F5F0E8] border border-white/15 overflow-hidden ${
        isExpanded
          ? 'inset-3 sm:inset-6 sm:rounded-3xl'
          : 'bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 sm:w-[500px] h-[680px] max-h-[90vh] rounded-3xl'
      }`}
    >
      {/* Header */}
      <div className="bg-[#0B0C0D] border-b border-[#E87532]/30 text-white px-5 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E87532] text-[#070808] flex items-center justify-center shadow-md shadow-[#E87532]/20">
            <Sparkles className="w-5 h-5 text-[#070808]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white">
                Karunam AI
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/30 text-emerald-300 border border-emerald-400/30">
                80G Verified
              </span>
            </div>
            <p className="text-[11px] text-indigo-200 font-medium">
              Community Engagement Manager • IIT BHU & MNNIT
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Member button */}
          <button
            type="button"
            onClick={onOpenMemberModal}
            className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-indigo-100 border border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
            title={currentMember ? `Signed in as ${currentMember.name}` : "Sign in / Register profile"}
          >
            {currentMember ? (
              <>
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="max-w-[70px] truncate text-[11px]">{currentMember.name.split(' ')[0]}</span>
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5 text-indigo-300" />
                <span className="text-[11px] hidden sm:inline">Member</span>
              </>
            )}
          </button>

          {/* Expand/Collapse */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-indigo-200 hover:text-white hover:bg-white/10 transition-colors"
            title={isExpanded ? "Collapse" : "Expand window"}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-indigo-200 hover:text-white hover:bg-white/10 transition-colors"
            title="Close Assistant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Member Recognition Banner if signed in */}
      {currentMember && (
        <div className="bg-emerald-500/12 border-b border-emerald-500/25 px-4 py-1.5 flex items-center justify-between text-[11px] text-emerald-200">
          <span className="font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            Recognized Supporter: <strong>{currentMember.name}</strong> ({currentMember.city || 'UP Chapter'})
          </span>
          <button 
            type="button" 
            onClick={onOpenMemberModal}
            className="text-emerald-300 underline font-semibold hover:text-emerald-200 cursor-pointer"
          >
            Preferences
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/60">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div 
              className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-xs ${
                msg.sender === 'user'
                  ? 'bg-[#E87532] text-[#080909] rounded-tr-none'
                  : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-none'
              }`}
            >
              {msg.sender === 'user' ? (
                <p className="text-sm sm:text-base font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="space-y-1">
                  {renderFormattedText(msg.text)}

                  {/* RAG Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-indigo-500" />
                        Verified Source:
                      </span>
                      {msg.citations.map((c, i) => (
                        <span key={i} className="text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium border border-indigo-100">
                          {c.title}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Directives */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                      {msg.actions.map((act, i) => {
                        if (act.action === 'open_donate' || (act.action === 'navigate' && act.targetPage === 'donate_modal')) {
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={() => onOpenDonate && onOpenDonate(null, act.amount || null)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E87532] hover:bg-[#F2A15C] text-[#070808] font-bold text-xs shadow-xs cursor-pointer"
                            >
                              <Heart className="w-3.5 h-3.5 fill-[#070808] text-[#070808]" />
                              Proceed to 80G Donation {act.amount ? `(₹${act.amount})` : ''}
                            </button>
                          );
                        }
                        if (act.action === 'open_counseling' || (act.action === 'navigate' && act.targetPage === 'counseling_modal')) {
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={onOpenCounseling}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs shadow-xs cursor-pointer"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              Book Confidential Counseling
                            </button>
                          );
                        }
                        if (act.action === 'navigate') {
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={() => onNavigate && onNavigate(act.targetPage, act.subTab)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E87532]/15 hover:bg-[#E87532]/25 text-[#F2A15C] font-bold text-xs border border-[#E87532]/35 cursor-pointer"
                            >
                              Go to {act.targetPage.toUpperCase()}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          );
                        }
                        return null;
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-indigo-700 bg-indigo-50/80 border border-indigo-100 px-4 py-2.5 rounded-2xl w-fit animate-pulse">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
            <span>Karunam AI is formulating verified response...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Chips */}
      {suggestions.length > 0 && (
        <div className="px-4 py-2 bg-[#0B0C0D] border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-bold text-[#A5A39C] whitespace-nowrap">Suggested:</span>
          {suggestions.slice(0, 4).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSend(s.query)}
              disabled={loading}
              className="text-xs whitespace-nowrap px-3 py-1 rounded-full bg-[#181A1C] hover:bg-[#E87532]/20 hover:text-[#F2A15C] text-[#D3CEC5] font-medium transition-colors border border-white/12 cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <div className="p-3.5 bg-[#0B0C0D] border-t border-white/12 flex items-end gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Message Karunam AI"
          placeholder="Ask anything about 80G, volunteering, 4 Quotients, or donation..."
          rows={1}
          className="flex-1 resize-none bg-[#111314] border border-white/15 rounded-2xl px-4 py-2.5 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#E87532] transition-all max-h-24"
        />

        <button
          type="button"
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="w-10 h-10 rounded-2xl bg-[#E87532] hover:bg-[#F2A15C] disabled:opacity-40 text-[#080909] flex items-center justify-center shadow-md shadow-[#E87532]/20 transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed"
          title="Send Message"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
