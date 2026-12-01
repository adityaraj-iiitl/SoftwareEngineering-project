import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { apiService } from '../services/api';
import { useToast } from '../components/Toast';

function getTokenFromHash() {
  const hash = window.location.hash || '';
  const queryPart = hash.includes('?') ? hash.split('?')[1] : window.location.search.replace(/^\?/, '');
  if (!queryPart) return '';
  return new URLSearchParams(queryPart).get('token') || '';
}

export default function ResetPasswordPage({ onNavigate }) {
  const { addToast } = useToast();
  const [token, setToken] = useState(getTokenFromHash);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const syncToken = () => setToken(getTokenFromHash());
    window.addEventListener('hashchange', syncToken);
    return () => window.removeEventListener('hashchange', syncToken);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    if (!token.trim()) {
      setServerError('Please provide the reset token from your recovery link.');
      return;
    }
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setServerError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setServerError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await apiService.confirmPasswordReset(token.trim(), password);
      setSuccess(true);
      addToast('Password reset successfully!', 'success');
    } catch (err) {
      setServerError(err.message || 'Reset failed. The token may have expired or already been used.');
    } finally {
      setLoading(false);
    }
  };

  const goLogin = () => {
    if (onNavigate) onNavigate('login');
    else window.location.hash = '/login';
  };

  return (
    <main className="relative isolate min-h-[calc(100vh-120px)] overflow-hidden bg-[#070808] px-4 py-16 text-[#F5F0E8] sm:px-6 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, rgba(232,117,50,0.20), transparent 48%), linear-gradient(180deg, rgba(7,8,8,0.9), #070808)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 cinematic-grid-bg opacity-40" />

      <div className="relative mx-auto max-w-md rounded-3xl border border-white/12 bg-[#101214]/90 p-7 backdrop-blur-xl shadow-[0_28px_90px_rgba(0,0,0,0.65)] sm:p-9">
        {success ? (
          <div className="py-4 text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="font-editorial text-3xl font-semibold text-[#F5F0E8]">Password Updated</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#A7A39B]">
              Your password has been securely updated and prior sessions invalidated. You can now sign in.
            </p>
            <button
              type="button"
              onClick={goLogin}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] py-3.5 text-sm font-bold text-[#070808] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Sign In Now
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E87532]/30 bg-[#E87532]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F2A15C]">
                <KeyRound className="h-3.5 w-3.5" /> Account Recovery
              </div>
              <h1 className="font-editorial text-3xl font-semibold text-[#F5F0E8]">Set a new password</h1>
              <p className="mt-2 text-xs leading-relaxed text-[#8F8D87]">
                Single-use reset tokens expire 1 hour after issuance.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="reset-token" className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                  Reset Token
                </label>
                <input
                  id="reset-token"
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste reset token"
                  className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 px-4 py-3 font-mono text-xs text-[#F5F0E8] outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="reset-password" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                    New Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-xs font-medium text-[#F2A15C] cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                  <input
                    id="reset-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 chars, upper, lower, digit"
                    className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-11 text-sm text-[#F5F0E8] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F8D87] hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="reset-confirm" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                    Confirm New Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="text-xs font-medium text-[#F2A15C] cursor-pointer"
                  >
                    {showConfirm ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                  <input
                    id="reset-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-11 text-sm text-[#F5F0E8] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F8D87] hover:text-white cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {serverError && (
                <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-950/35 px-4 py-3 text-xs text-rose-200">
                  {serverError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] py-3.5 text-sm font-bold text-[#070808] shadow-lg transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Updating password…' : 'Update Password'}
              </button>
            </form>

            <button
              type="button"
              onClick={goLogin}
              className="mt-6 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#F2A15C] hover:text-[#E87532] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Sign In
            </button>
          </>
        )}
      </div>
    </main>
  );
}
