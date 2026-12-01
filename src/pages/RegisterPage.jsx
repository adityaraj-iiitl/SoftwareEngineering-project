import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PASSWORD_REQUIREMENTS = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { label: 'One number (0-9)', test: (p) => /[0-9]/.test(p) },
];

const ACCOUNT_ROLES = [
  { value: 'user', label: 'Community Member' },
  { value: 'volunteer', label: 'Volunteer' },
  { value: 'beneficiary', label: 'Beneficiary (Seeking Support)' },
  { value: 'donor', label: 'Donor / Institutional Partner' },
];

function passwordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 5);
}

function getStrengthMeta(score) {
  if (score <= 1) return { label: 'Too weak', textClass: 'text-rose-400', barClass: 'bg-rose-500' };
  if (score === 2) return { label: 'Weak', textClass: 'text-orange-400', barClass: 'bg-orange-500' };
  if (score === 3) return { label: 'Fair', textClass: 'text-amber-400', barClass: 'bg-amber-400' };
  if (score === 4) return { label: 'Strong', textClass: 'text-emerald-400', barClass: 'bg-emerald-500' };
  return { label: 'Very strong', textClass: 'text-emerald-300', barClass: 'bg-emerald-400' };
}

export default function RegisterPage({ onNavigate, returnTo }) {
  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'user',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const resolvedReturnTo =
    returnTo || sessionStorage.getItem('karunam_return_to') || 'ai-solutions/assistance';

  useEffect(() => {
    if (isAuthenticated && !authLoading && !successMessage) {
      sessionStorage.removeItem('karunam_return_to');
      if (onNavigate) {
        const [r, sub] = resolvedReturnTo.split('/');
        onNavigate(r || 'home', sub || null);
      } else {
        window.location.hash = `/${resolvedReturnTo}`;
      }
    }
  }, [isAuthenticated, authLoading, resolvedReturnTo, onNavigate, successMessage]);

  const strength = useMemo(() => passwordStrength(form.password), [form.password]);
  const strengthMeta = useMemo(() => getStrengthMeta(strength), [strength]);
  const requirementsMet = useMemo(
    () => PASSWORD_REQUIREMENTS.map((req) => req.test(form.password)),
    [form.password]
  );
  const passwordsMatch = form.password.length > 0 && form.password === form.confirmPassword;
  const isFormValid =
    form.fullName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) &&
    requirementsMet.every(Boolean) &&
    passwordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    if (form.fullName.trim().length < 2) {
      setServerError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setServerError('Please enter a valid email address.');
      return;
    }
    if (!requirementsMet.every(Boolean)) {
      setServerError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (!passwordsMatch) {
      setServerError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || undefined,
        role: form.role,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      setSuccessMessage('Account created and secured! Redirecting you to your destination…');
      sessionStorage.removeItem('karunam_return_to');
      setTimeout(() => {
        const [r, sub] = resolvedReturnTo.split('/');
        if (onNavigate) {
          onNavigate(r || 'home', sub || null);
        } else {
          window.location.hash = `/${resolvedReturnTo}`;
        }
      }, 650);
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative isolate min-h-[calc(100vh-120px)] overflow-hidden bg-[#070808] px-4 py-12 text-[#F5F0E8] sm:px-6 sm:py-16 lg:px-8">
      {/* Cinematic Backdrop */}
      <img
        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=80"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 75% 20%, rgba(232,117,50,0.24), transparent 44%), radial-gradient(circle at 18% 82%, rgba(217,78,40,0.16), transparent 44%), linear-gradient(180deg, rgba(7,8,8,0.88), #070808)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 cinematic-grid-bg opacity-40" />

      <div className="relative mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Left Editorial Info */}
        <div className="space-y-6 lg:sticky lg:top-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E87532]/35 bg-[#E87532]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A15C]">
            <Sparkles className="h-3.5 w-3.5" /> Create Karunam ID
          </div>
          <h1 className="font-editorial text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-[#F5F0E8] sm:text-5xl">
            Join an intelligent{' '}
            <span className="bg-gradient-to-r from-[#F2A15C] to-[#E87532] bg-clip-text italic text-transparent">
              compassion network.
            </span>
          </h1>
          <p className="text-sm leading-7 text-[#BEB8AE] sm:text-base">
            Create your account with your own password to unlock Karunam AI Solutions, submit and track
            assistance requests, match with volunteers or mentors, and view verified social impact.
          </p>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0E1011]/80 p-5 backdrop-blur-md">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F2A15C]" />
              <div className="text-xs leading-relaxed text-[#A7A39B]">
                <p className="font-semibold text-[#F5F0E8]">Password Security by Design</p>
                <p className="mt-1">
                  Your password is hashed server-side using Werkzeug&apos;s salted cryptographic hash
                  before being committed to our database. Plaintext passwords are never stored or logged.
                </p>
              </div>
            </div>
            {returnTo && (
              <div className="flex items-center gap-2 border-t border-white/10 pt-3 font-mono text-[11px] text-[#F2A15C]">
                <ArrowRight className="h-3.5 w-3.5" />
                <span>You will return to #{returnTo} after registration</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Registration Card */}
        <div className="relative rounded-3xl border border-white/12 bg-[#101214]/90 p-7 backdrop-blur-xl shadow-[0_28px_90px_rgba(0,0,0,0.65)] sm:p-9">
          <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#F5F0E8]">Create Account</h2>
              <p className="text-xs text-[#8F8D87]">Choose your role and set a strong password</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E87532]/30 bg-[#E87532]/10 text-[#F2A15C]">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Aarti Mehta"
                    className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-4 text-sm text-[#F5F0E8] outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-phone" className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                  <input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 91234 56780"
                    className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-4 text-sm text-[#F5F0E8] outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-4 text-sm text-[#F5F0E8] outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-role" className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                  Account Role
                </label>
                <select
                  id="reg-role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 px-4 py-3 text-sm text-[#F5F0E8] outline-none"
                >
                  {ACCOUNT_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="reg-password" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-xs font-medium text-[#F2A15C] hover:text-[#E87532] cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password"
                  className="w-full rounded-2xl border border-white/12 bg-[#070808]/80 py-3 pl-10 pr-11 text-sm text-[#F5F0E8] outline-none"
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

              {/* Password Strength Feedback */}
              <div className="mt-2.5 rounded-2xl border border-white/[0.07] bg-[#090A0B] p-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-[#8F8D87]">Password strength</span>
                  <span className={`font-bold uppercase tracking-wider ${strengthMeta.textClass}`}>
                    {form.password ? strengthMeta.label : 'Awaiting input'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full transition-all duration-300 ${strengthMeta.barClass}`}
                    style={{ width: `${(strength / 5) * 100}%` }}
                  />
                </div>
                <ul className="mt-2.5 grid gap-1.5 text-[11px] sm:grid-cols-2">
                  {PASSWORD_REQUIREMENTS.map((req, idx) => (
                    <li key={req.label} className="flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          requirementsMet[idx] ? 'bg-emerald-400' : 'bg-white/20'
                        }`}
                      />
                      <span className={requirementsMet[idx] ? 'text-emerald-300' : 'text-[#8F8D87]'}>
                        {req.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="reg-confirm" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#BEB8AE]">
                  Confirm Password *
                </label>
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="text-xs font-medium text-[#F2A15C] hover:text-[#E87532] cursor-pointer"
                >
                  {showConfirm ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74736E]" />
                <input
                  id="reg-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Re-enter your password"
                  className={`w-full rounded-2xl border bg-[#070808]/80 py-3 pl-10 pr-11 text-sm text-[#F5F0E8] outline-none ${
                    form.confirmPassword
                      ? passwordsMatch
                        ? 'border-emerald-500/60'
                        : 'border-rose-500/60'
                      : 'border-white/12'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8F8D87] hover:text-[#F5F0E8] cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.confirmPassword && !passwordsMatch && (
                <p className="mt-1.5 text-xs text-rose-400">Confirm password does not match.</p>
              )}
            </div>

            {serverError && (
              <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-950/35 px-4 py-3 text-xs leading-relaxed text-rose-200">
                {serverError}
              </div>
            )}

            {successMessage && (
              <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-950/35 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E87532] to-[#F2A15C] py-3.5 text-sm font-bold text-[#070808] shadow-[0_10px_30px_rgba(232,117,50,0.3)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <span>Creating secure account…</span>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-white/10 pt-6">
            <p className="mb-3 text-center text-xs text-[#8F8D87]">Already registered?</p>
            <button
              type="button"
              onClick={() => (onNavigate ? onNavigate('login') : (window.location.hash = '/login'))}
              className="w-full rounded-2xl border border-white/15 bg-white/[0.03] py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F5F0E8] transition-all hover:border-[#E87532]/60 hover:text-[#F2A15C] cursor-pointer"
            >
              Sign in with existing account
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
