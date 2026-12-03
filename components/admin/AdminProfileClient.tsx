'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { signOut } from 'next-auth/react';
import {
  Clock,
  KeyRound,
  Loader2,
  LogOut,
  Save,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { AdminSkeleton, ToastBanner } from './AdminPrimitives';

interface AdminProfileData {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: string;
  lastLoginAt?: string;
  loginHistory: Array<{
    ip: string;
    userAgent: string;
    loggedInAt: string;
  }>;
}

export function AdminProfileClient() {
  const [profile, setProfile] = useState<AdminProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/admin/profile', { cache: 'no-store' });
        const json = await res.json();
        if (json.profile) {
          setProfile(json.profile);
          setName(json.profile.name);
          setEmail(json.profile.email);
          setPhone(json.profile.phone || '');
          setAvatar(json.profile.avatar || '/images/agent-elena.jpg');
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'agents');
    const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
    const json = await res.json();
    if (res.ok) {
      setAvatar(json.asset.url);
      setToast({ type: 'success', message: 'Profile picture uploaded.' });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, avatar }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setToast({ type: 'success', message: 'Admin profile saved.' });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save profile',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'password',
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setToast({ type: 'success', message: 'Password updated securely.' });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to change password',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading || !profile) return <AdminSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Admin Profile & Security
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage administrator identity, credentials, and inspect recent sign-in sessions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void signOut({ callbackUrl: '/admin/login' })}
          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-xs font-bold text-red-600 hover:bg-red-100"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Details */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              Profile Information
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Administrator
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-slate-200">
              <Image src={avatar} alt={name} fill className="object-cover" sizes="64px" />
            </div>
            <label className="cursor-pointer rounded-xl border border-slate-200 bg-[#f3f5f8] px-3.5 py-2 text-xs font-bold text-[#102a56]">
              <UploadCloud className="mr-1.5 inline h-3.5 w-3.5 text-[#1769ff]" />
              <span>Change Picture</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Direct Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
          >
            {savingProfile ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Update Profile</span>
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#1769ff]" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              Change Password
            </h2>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Current Password</label>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              New Password (min 8 chars, 1 uppercase, 1 number)
            </label>
            <input
              required
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Confirm New Password</label>
            <input
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102a56] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1769ff] transition"
          >
            {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Rotate Password</span>
          </button>
        </form>
      </div>

      {/* Login History */}
      <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#1769ff]" />
          <h2 className="text-base font-bold text-[#102a56]">
            Recent Login History
          </h2>
        </div>

        {profile.loginHistory.length === 0 ? (
          <p className="text-xs text-slate-400">No recorded sign-in events yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-[11px] font-bold uppercase text-slate-400">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">IP Address</th>
                  <th className="py-2">Device / User Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profile.loginHistory.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-4 font-mono text-[#102a56]">
                      {new Date(item.loggedInAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-600">{item.ip}</td>
                    <td className="py-2.5 text-slate-500 truncate max-w-md">
                      {item.userAgent}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
