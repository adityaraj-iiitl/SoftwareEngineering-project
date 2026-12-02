import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

export default function LoginPage({ onNavigate, returnTo }) {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [showResetPanel, setShowResetPanel] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const resolvedReturnTo =
    returnTo || sessionStorage.getItem('karunam_return_to') || 'ai-solutions/assistance';

  useEffect(() => {
    if (isAuthenticated && !authLoading && !successMsg) {
      sessionStorage.removeItem('karunam_return_to');
      if (onNavigate) {
        const [r, sub] = resolvedReturnTo.split('/');
        onNavigate(r || 'home', sub || null);
      } else {
        window.location.hash = `/${resolvedReturnTo}`;
      }
    }
  }, [isAuthenticated, authLoading, resolvedReturnTo, onNavigate, successMsg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setServerError('Please enter both your email address and password.');
      return;
    }
    setLoading(true);
    try {
      await login(cleanEmail, password);
      setSuccessMsg('Authenticated! Redirecting you to your workspace...');
      sessionStorage.removeItem('karunam_return_to');
      setTimeout(() => {
        const [r, sub] = resolvedReturnTo.split('/');
        if (onNavigate) {
          onNavigate(r || 'home', sub || null);
        } else {
          window.location.hash = `/${resolvedReturnTo}`;
        }
      }, 450);
    } catch (err) {
      setServerError(err.message || 'Invalid email or password. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async (e) => {
    e.preventDefault();
    const targetEmail = (resetEmail || email).trim().toLowerCase();
    if (!targetEmail) {
      setServerError('Please enter your email address to request a password reset.');
      return;
    }
    setResetLoading(true);
    try {
      await apiService.requestPasswordReset(targetEmail);
      setResetSent(true);
      addToast('If an account exists for that address, a reset link has been sent.', 'success');
    } catch (err) {
      setResetSent(false);
      addToast(err.message || 'Could not reach the password reset service. Please try again.', 'error');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <main className="relative isolate min-h-[calc(100vh-120px)] overflow-hidden bg-[#070808] px-4 py-14 text-[#F5F0E8] sm:px-6 sm:py-20 lg:px-8">
      {/* Cinematic backdrop */}
      <img
        src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1800&q=80"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 20%, rgba(232,117,50,0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(217,78,40,0.16), transparent 45%), linear-gradient(180deg, rgba(7,8,8,0.88), #070808)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 cinematic-grid-bg opacity-40" />

      <div className="relative mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Left Editorial Column */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E87532]/35 bg-[#E87532]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A15C]">
            <Sparkles className="h-3.5 w-3.5" /> Karunam Intelligence Access
          </div>
          <h1 className="font-editorial text-4xl font-semibold leading-[1.0] tracking-[-0.03em] text-[#F5F0E8] sm:text-5xl lg:text-6xl">
            Welcome back to{' '}
            <span className="bg-gradient-to-r from-[#F2A15C] to-[#E87532] bg-clip-text italic text-transparent">
              Karunam.
            </span>
          </h1>
          <p className="max-w-md text-sm leading-7 text-[#BEB8AE] sm:text-base">
            Sign in with your verified Karunam ID to access AI Social Assistance, Document Verification,
            Crisis Intelligence, Smart Volunteer Matching, and Live Impact Analytics.
          </p>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0E1011]/75 p-5 backdrop-blur-md">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F2A15C]" />
              <p className="text-xs leading-relaxed text-[#A7A39B]">
                <strong className="text-[#F5F0E8]">Encrypted Authentication:</strong> Passwords are verified against salted cryptographic hashes. Sessions persist safely across reloads and revoke immediately on sign out.
              </p>
            </div>
            {returnTo && (
              <div className="flex items-center gap-2 border-t border-white/10 pt-3 font-mono text-[11px] text-[#F2A15C]">
                <ArrowRight className="h-3.5 w-3.5" />
                <span>Destination after sign in: #{returnTo}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="relative rounded-3xl border border-white/12 bg-[#101214]/90 p-7 backdrop-blur-xl shadow-[0_28px_90px_rgba(0,0,0,0.65)] sm:p-9">
          <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#F5F0E8]">Sign In</h2>
              <p className="text-xs text-[#8F8D87]">Enter your registered email and password</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E87532]/30 bg-[#E87532]/10 text-[#F2A15C]">
              <LogIn className="h-5 w-5" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.16em] text-[#BEB8AE]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-4 text-sm text-[#F5F0E8] outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="login-password" className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#BEB8AE]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowResetPanel((v) => {
                      const next = !v;
                      if (next && !resetEmail && email) {
                        setResetEmail(email);
                      }
                      return next;
                    });
                  }}
                  className="text-xs font-medium text-[#F2A15C] hover:text-[#E87532] cursor-pointer"
                >
                  {showResetPanel ? 'Hide reset' : 'Forgot password?'}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-11 text-sm text-[#F5F0E8] outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8F8D87] hover:text-[#F5F0E8] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {serverError && (
              <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-950/35 px-4 py-3 text-xs leading-relaxed text-rose-200">
                {serverError}
              </div>
            )}

            {successMsg && (
              <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-950/35 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] py-3.5 text-sm font-bold text-[#070808] shadow-[0_10px_30px_rgba(232,117,50,0.3)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <span>Signing in…</span>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Sign In to Karunam</span>
                </>
              )}
            </button>
          </form>

          {/* Password Reset Recovery Panel */}
          {showResetPanel && (
            <div className="mt-6 rounded-2xl border border-[#E87532]/25 bg-[#0A0B0C] p-4 animate-fadeIn">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#F2A15C]">
                <KeyRound className="h-3.5 w-3.5" />
                <span>Password Recovery</span>
              </div>
              <p className="mb-3 text-[11px] leading-relaxed text-[#8F8D87]">
                Enter your email to receive a single-use reset link (valid for 1 hour).
              </p>
              <form onSubmit={handleResetRequest} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="flex-1 rounded-xl border border-white/12 bg-[#070808] px-3 py-2 text-xs text-[#F5F0E8] outline-none"
                />
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="rounded-xl bg-[#E87532] px-4 py-2 text-xs font-bold text-[#070808] hover:bg-[#F2A15C] disabled:opacity-60 cursor-pointer"
                >
                  {resetLoading ? 'Sending…' : 'Send Reset Link'}
                </button>
              </form>
              {resetSent && (
                <p className="mt-2 text-[11px] text-emerald-300">
                  If an account exists for that email, a single-use reset link has been dispatched.
                </p>
              )}
            </div>
          )}

          <div className="mt-7 border-t border-white/10 pt-6">
            <p className="mb-3 text-center text-xs text-[#8F8D87]">New to Karunam Intelligence?</p>
            <button
              type="button"
              onClick={() => (onNavigate ? onNavigate('register') : (window.location.hash = '/register'))}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.03] py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F5F0E8] transition-all hover:border-[#E87532]/60 hover:text-[#F2A15C] cursor-pointer"
            >
              <span>Create Karunam Account</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#74736E]">
            <Heart className="h-3 w-3 text-[#E87532]" />
            <span>24/7 Youth Helpline: +91 76077 70942</span>
          </p>
        </div>
      </div>
    </main>
  );
}
