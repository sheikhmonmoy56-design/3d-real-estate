'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/admin';
  const authErrorParam = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    authErrorParam === 'unauthorized'
      ? 'This account does not have active Administrator privileges.'
      : null
  );
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid administrator email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        rememberMe: String(rememberMe),
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMsg('Invalid email or password, or account lacks admin access.');
        setSubmitting(false);
        return;
      }

      const target =
        callbackUrl.startsWith('/admin') && callbackUrl !== '/admin/login'
          ? callbackUrl
          : '/admin';
      router.push(target);
      router.refresh();
    } catch {
      setErrorMsg('Unable to reach authentication service. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#f8faff] via-[#eef3fb] to-[#e4ecf9] px-4 py-12 text-[#17243a]">
      {/* Ambient architectural background accents */}
      <div
        aria-hidden="true"
        className="hero-architectural-grid pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-96 w-96 rounded-full bg-[#1769ff]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/80 px-4 py-2 text-xs font-semibold text-[#102a56] shadow-sm backdrop-blur-md transition hover:border-[#1769ff]/40 hover:text-[#1769ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to ELITE ESTATES</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1769ff]/20 bg-[#1769ff]/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1769ff]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </span>
        </div>

        <div className="rounded-[28px] border border-white/90 bg-white/85 p-7 shadow-[0_28px_70px_-20px_rgba(16,42,86,0.2)] backdrop-blur-2xl sm:p-9">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1769ff] to-[#102a56] text-white shadow-lg shadow-[#1769ff]/25">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-[0.16em] text-[#102a56]">
                ELITE <span className="text-[#1769ff]">ESTATES</span>
              </p>
              <p className="text-xs font-medium text-slate-500">
                Executive Real Estate Management
              </p>
            </div>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-[#102a56]">
            Administrator Sign In
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Authorized executives only. All actions are encrypted and audit-logged.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs font-semibold text-red-700"
              >
                {errorMsg}
              </motion.div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#102a56]"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@eliteestates.com"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 pl-10 pr-4 text-sm font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white focus:ring-4 focus:ring-[#1769ff]/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#102a56]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 pl-10 pr-11 text-sm font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white focus:ring-4 focus:ring-[#1769ff]/10"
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

            <div className="flex items-center justify-between pt-1 text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#1769ff] focus:ring-[#1769ff]"
                />
                <span>Remember me for 30 days</span>
              </label>

              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-semibold text-[#1769ff] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-blue mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white transition active:scale-[0.99] disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>
        </div>
      </motion.div>

      <AnimatePresence>
        {forgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setForgotOpen(false)}
              className="fixed inset-0 bg-[#102a56]/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-3xl border border-white bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-[#102a56]">
                  <KeyRound className="h-5 w-5 text-[#1769ff]" />
                  <h2 className="text-lg font-bold">Admin Credential Recovery</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                For security, administrator passwords cannot be reset from public
                web forms. To rotate an admin password:
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
                <li>
                  Signed-in administrators can update their password directly under{' '}
                  <strong>Admin Profile</strong>.
                </li>
                <li>
                  For emergency recovery, contact your infrastructure owner to update
                  the hashed credential in the MongoDB <code className="rounded bg-slate-100 px-1 py-0.5">users</code> collection.
                </li>
              </ul>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="btn-primary-blue mt-5 h-10 w-full rounded-xl text-xs font-bold text-white"
              >
                Got It
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f3f5f8]">
          <Loader2 className="h-7 w-7 animate-spin text-[#1769ff]" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
