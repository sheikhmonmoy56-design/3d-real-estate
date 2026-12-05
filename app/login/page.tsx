'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, signOut } from 'next-auth/react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type AuthMode = 'signin' | 'signup';

interface CountryDialOption {
  iso: string;
  name: string;
  dialCode: string;
  placeholder: string;
}

const COUNTRY_DIAL_OPTIONS: CountryDialOption[] = [
  { iso: 'BD', name: 'Bangladesh', dialCode: '+880', placeholder: '1712 345678' },
  { iso: 'US', name: 'United States', dialCode: '+1', placeholder: '(310) 555-0140' },
  { iso: 'GB', name: 'United Kingdom', dialCode: '+44', placeholder: '7700 900123' },
  { iso: 'AE', name: 'United Arab Emirates', dialCode: '+971', placeholder: '50 123 4567' },
  { iso: 'IN', name: 'India', dialCode: '+91', placeholder: '98765 43210' },
  { iso: 'SA', name: 'Saudi Arabia', dialCode: '+966', placeholder: '50 123 4567' },
  { iso: 'QA', name: 'Qatar', dialCode: '+974', placeholder: '3312 3456' },
  { iso: 'MY', name: 'Malaysia', dialCode: '+60', placeholder: '12 345 6789' },
  { iso: 'SG', name: 'Singapore', dialCode: '+65', placeholder: '8123 4567' },
  { iso: 'CA', name: 'Canada', dialCode: '+1', placeholder: '(416) 555-0190' },
  { iso: 'AU', name: 'Australia', dialCode: '+61', placeholder: '412 345 678' },
  { iso: 'DE', name: 'Germany', dialCode: '+49', placeholder: '151 23456789' },
  { iso: 'FR', name: 'France', dialCode: '+33', placeholder: '6 12 34 56 78' },
  { iso: 'CH', name: 'Switzerland', dialCode: '+41', placeholder: '79 123 45 67' },
  { iso: 'IT', name: 'Italy', dialCode: '+39', placeholder: '312 345 6789' },
  { iso: 'ES', name: 'Spain', dialCode: '+34', placeholder: '612 34 56 78' },
  { iso: 'TR', name: 'Turkey', dialCode: '+90', placeholder: '532 123 45 67' },
  { iso: 'PK', name: 'Pakistan', dialCode: '+92', placeholder: '300 1234567' },
  { iso: 'JP', name: 'Japan', dialCode: '+81', placeholder: '90 1234 5678' },
  { iso: 'KR', name: 'South Korea', dialCode: '+82', placeholder: '10 1234 5678' },
];

interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: 'customer' | 'admin';
}

function getSafeRedirectTarget(rawUrl: string | null): string {
  if (!rawUrl || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) {
    return '/';
  }
  if (rawUrl === '/login' || rawUrl === '/register') {
    return '/';
  }
  return rawUrl;
}

function PasswordRulePill({ met, label }: { met: boolean; label: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors',
        met
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-slate-200 bg-slate-50 text-slate-500'
      )}
    >
      <CheckCircle2
        className={cn('h-3 w-3', met ? 'text-emerald-600' : 'text-slate-300')}
      />
      <span>{label}</span>
    </span>
  );
}

function ClientAuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode: AuthMode =
    searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const callbackUrl = getSafeRedirectTarget(searchParams.get('callbackUrl'));

  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [fieldsUnlocked, setFieldsUnlocked] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryIso, setCountryIso] = useState('BD');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const selectedCountry =
    COUNTRY_DIAL_OPTIONS.find((c) => c.iso === countryIso) ??
    COUNTRY_DIAL_OPTIONS[0];
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setSessionUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setSessionUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const unlockFields = () => {
    if (!fieldsUnlocked) setFieldsUnlocked(true);
  };

  const switchMode = (next: AuthMode) => {
    setErrorMsg(null);
    setInfoMsg(null);
    setName('');
    setEmail('');
    setCountryIso('BD');
    setPhone('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setFieldsUnlocked(false);

    const params = new URLSearchParams(searchParams.toString());
    if (next === 'signup') {
      params.set('mode', 'signup');
    } else {
      params.delete('mode');
    }
    const qs = params.toString();
    router.replace(qs ? `/login?${qs}` : '/login', { scroll: false });
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn('credentials', {
        email: normalizedEmail,
        password,
        rememberMe: String(rememberMe),
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMsg('Invalid email or password. Please check your credentials.');
        setSubmitting(false);
        return;
      }

      const sessionRes = await fetch('/api/auth/session', { cache: 'no-store' });
      const sessionData = (await sessionRes.json().catch(() => null)) as {
        user?: { role?: 'customer' | 'admin' };
      } | null;

      const target =
        sessionData?.user?.role === 'admin'
          ? callbackUrl.startsWith('/admin')
            ? callbackUrl
            : '/admin'
          : callbackUrl.startsWith('/admin')
            ? '/'
            : callbackUrl;

      router.push(target);
      router.refresh();
    } catch {
      setErrorMsg('Unable to reach authentication service. Please try again.');
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setErrorMsg('Full name must be at least 2 characters.');
      return;
    }
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMsg(
        'Password must be at least 8 characters and include an uppercase letter and a number.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const trimmedPhone = phone.trim();
      const formattedPhone = trimmedPhone
        ? trimmedPhone.startsWith('+')
          ? trimmedPhone
          : `${selectedCountry.dialCode} ${trimmedPhone}`
        : '';

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: normalizedEmail,
          phone: formattedPhone,
          password,
          confirmPassword,
        }),
      });

      const payload = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setErrorMsg(payload?.error || 'Could not create your account.');
        setSubmitting(false);
        return;
      }

      const signInRes = await signIn('credentials', {
        email: normalizedEmail,
        password,
        rememberMe: 'true',
        redirect: false,
      });

      if (!signInRes || signInRes.error) {
        setInfoMsg('Account created. You can now sign in with your credentials.');
        switchMode('signin');
        setSubmitting(false);
        return;
      }

      const safeClientTarget = callbackUrl.startsWith('/admin')
        ? '/'
        : callbackUrl;
      router.push(safeClientTarget);
      router.refresh();
    } catch {
      setErrorMsg('Unable to create account right now. Please try again.');
      setSubmitting(false);
    }
  };

  const hasMinLen = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#f8faff] via-[#edf3fc] to-[#e1ebfa] px-4 py-8 text-[#17243a] sm:py-12">
      <div
        aria-hidden="true"
        className="hero-architectural-grid pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 top-10 h-[420px] w-[420px] rounded-full bg-[#1769ff]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-10 h-[420px] w-[420px] rounded-full bg-sky-300/25 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[460px]"
      >
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 px-4 py-2 text-xs font-semibold text-[#102a56] shadow-sm backdrop-blur-md transition hover:border-[#1769ff]/40 hover:text-[#1769ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Properties</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1769ff]/20 bg-white/85 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1769ff] shadow-sm backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            ELITE ESTATES
          </span>
        </div>

        <div className="rounded-[30px] border border-white/90 bg-white/90 p-6 shadow-[0_32px_80px_-24px_rgba(16,42,86,0.22)] backdrop-blur-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1769ff] to-[#102a56] text-white shadow-md shadow-[#1769ff]/25">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-[0.16em] text-[#102a56]">
                ELITE <span className="text-[#1769ff]">ESTATES</span>
              </p>
              <p className="text-xs font-medium text-slate-500">
                Account Sign In & Registration
              </p>
            </div>
          </div>

          {!checkingSession && sessionUser ? (
            <div className="mt-6 space-y-5">
                <div className="rounded-3xl border border-[#1769ff]/20 bg-gradient-to-br from-[#f4f8ff] to-[#ebf2ff] p-5">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1769ff] to-[#102a56] text-base font-extrabold text-white shadow-md">
                      {(sessionUser.name || 'E').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1769ff]">
                        Active Session
                      </p>
                      <p className="truncate text-lg font-extrabold text-[#102a56]">
                        {sessionUser.name || 'ELITE ESTATES Member'}
                      </p>
                      {sessionUser.email && (
                        <p className="truncate text-xs text-slate-500">
                          {sessionUser.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Link
                    href="/"
                    className="btn-primary-blue flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white transition"
                  >
                    <span>Browse Residences</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {sessionUser.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#1769ff]/25 bg-[#1769ff]/8 text-sm font-bold text-[#1769ff] transition hover:bg-[#1769ff]/14"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>Open Admin Console</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void signOut({ callbackUrl: '/login' })}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-[#17243a] transition hover:bg-[#f3f5f8]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out & Switch Account</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-6 grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-[#f3f5f8]/90 p-1">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={cn(
                      'rounded-xl py-2.5 text-xs font-bold transition-all',
                      mode === 'signin'
                        ? 'bg-white text-[#102a56] shadow-sm ring-1 ring-slate-200/60'
                        : 'text-slate-500 hover:text-[#102a56]'
                    )}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={cn(
                      'rounded-xl py-2.5 text-xs font-bold transition-all',
                      mode === 'signup'
                        ? 'bg-white text-[#102a56] shadow-sm ring-1 ring-slate-200/60'
                        : 'text-slate-500 hover:text-[#102a56]'
                    )}
                  >
                    Create Account
                  </button>
                </div>

                <div className="mt-6">
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56] sm:text-[26px]">
                    {mode === 'signin' ? 'Welcome back' : 'Create your account'}
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    {mode === 'signin'
                      ? 'Enter your email and password to sign in.'
                      : 'Quick 30-second sign up for private viewing access.'}
                  </p>
                </div>

                <form
                  onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
                  autoComplete="off"
                  className="mt-5 space-y-4"
                >
                  {errorMsg && (
                    <div className="rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs font-semibold text-red-700">
                      {errorMsg}
                    </div>
                  )}
                  {infoMsg && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-700">
                      {infoMsg}
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="auth-name"
                          className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#102a56]"
                        >
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="auth-name"
                            name="auth_full_name"
                            type="text"
                            autoComplete="off"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            className="h-12 w-full rounded-2xl border border-slate-200 bg-[#f6f8fc] pl-10 pr-3.5 text-sm font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white focus:ring-4 focus:ring-[#1769ff]/10"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="auth-phone"
                          className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#102a56]"
                        >
                          Phone <span className="font-normal text-slate-400">(Optional)</span>
                        </label>
                        <div className="flex h-12 items-center overflow-hidden rounded-2xl border border-slate-200 bg-[#f6f8fc] transition focus-within:border-[#1769ff] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#1769ff]/10">
                          <div className="relative flex h-full shrink-0 items-center border-r border-slate-200 bg-white/75 pl-3 pr-7">
                            <span className="pointer-events-none whitespace-nowrap text-xs font-bold text-[#102a56]">
                              {selectedCountry.iso} {selectedCountry.dialCode}
                            </span>
                            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <select
                              aria-label="Country code"
                              value={countryIso}
                              onChange={(e) => setCountryIso(e.target.value)}
                              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            >
                              {COUNTRY_DIAL_OPTIONS.map((c) => (
                                <option key={c.iso} value={c.iso}>
                                  {c.iso} ({c.dialCode}) — {c.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="relative flex h-full flex-1 items-center">
                            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                              id="auth-phone"
                              name="auth_phone"
                              type="tel"
                              autoComplete="off"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder={selectedCountry.placeholder}
                              className="h-full w-full bg-transparent pl-9 pr-3.5 text-sm font-medium text-[#102a56] outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#102a56]"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-email"
                        name="auth_identifier"
                        type="email"
                        autoComplete="off"
                        readOnly={!fieldsUnlocked}
                        onFocus={unlockFields}
                        onPointerDown={unlockFields}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="h-12 w-full cursor-text rounded-2xl border border-slate-200 bg-[#f6f8fc] pl-10 pr-4 text-sm font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white focus:ring-4 focus:ring-[#1769ff]/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#102a56]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-password"
                        name="auth_secret"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        readOnly={!fieldsUnlocked}
                        onFocus={unlockFields}
                        onPointerDown={unlockFields}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          mode === 'signin'
                            ? 'Enter your password'
                            : 'Create a strong password'
                        }
                        className="h-12 w-full cursor-text rounded-2xl border border-slate-200 bg-[#f6f8fc] pl-10 pr-11 text-sm font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white focus:ring-4 focus:ring-[#1769ff]/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/60 hover:text-[#102a56]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {mode === 'signup' && (
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="auth-confirm-password"
                          className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#102a56]"
                        >
                          Confirm Password
                        </label>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="auth-confirm-password"
                            name="auth_secret_confirm"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            readOnly={!fieldsUnlocked}
                            onFocus={unlockFields}
                            onPointerDown={unlockFields}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                            className="h-12 w-full cursor-text rounded-2xl border border-slate-200 bg-[#f6f8fc] pl-10 pr-4 text-sm font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white focus:ring-4 focus:ring-[#1769ff]/10"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <PasswordRulePill met={hasMinLen} label="8+ chars" />
                        <PasswordRulePill met={hasUppercase} label="Uppercase" />
                        <PasswordRulePill met={hasNumber} label="Number" />
                        <PasswordRulePill met={passwordsMatch} label="Match" />
                      </div>
                    </div>
                  )}

                  {mode === 'signin' && (
                    <div className="flex items-center justify-between pt-0.5 text-xs">
                      <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-600">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-[#1769ff] focus:ring-[#1769ff]"
                        />
                        <span>Keep me signed in</span>
                      </label>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary-blue mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white transition active:scale-[0.99] disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>
                          {mode === 'signin'
                            ? 'Signing In...'
                            : 'Creating Account...'}
                        </span>
                      </>
                    ) : mode === 'signin' ? (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>Create Account</span>
                      </>
                    )}
                  </button>
                </form>

                <p className="mt-5 text-center text-xs text-slate-500">
                  {mode === 'signin' ? (
                    <>
                      New to ELITE ESTATES?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="font-bold text-[#1769ff] hover:underline"
                      >
                        Create an account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="font-bold text-[#1769ff] hover:underline"
                      >
                        Sign in instead
                      </button>
                    </>
                  )}
                </p>
              </>
            )}
        </div>
      </motion.div>
    </div>
  );
}

export default function ClientLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f3f5f8]">
          <Loader2 className="h-7 w-7 animate-spin text-[#1769ff]" />
        </div>
      }
    >
      <ClientAuthForm />
    </Suspense>
  );
}
