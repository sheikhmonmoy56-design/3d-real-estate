'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Briefcase,
  Edit3,
  Eye,
  Loader2,
  Mail,
  Phone,
  Trash2,
  UploadCloud,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AdminSkeleton,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
  ToastBanner,
} from './AdminPrimitives';

interface AgentRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  photo: string;
  biography: string;
  experienceYears: number;
  specialization: string;
  socialLinks: {
    linkedin?: string;
    instagram?: string;
    twitter?: string;
    website?: string;
  };
  status: 'active' | 'inactive';
  performance: {
    assignedListings: number;
    totalViews: number;
    soldCount: number;
    tourCount: number;
  };
}

export function AgentsManagerClient() {
  const [agents, setAgents] = useState<AgentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AgentRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AgentRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [title, setTitle] = useState('Senior Luxury Property Advisor');
  const [photo, setPhoto] = useState('/images/agent-elena.jpg');
  const [biography, setBiography] = useState('');
  const [experienceYears, setExperienceYears] = useState(5);
  const [specialization, setSpecialization] = useState('Architectural Villas');
  const [linkedin, setLinkedin] = useState('');
  const [instagram, setInstagram] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const loadAgents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/agents', { cache: 'no-store' });
      const data = await res.json();
      setAgents(data.agents || []);
    } catch {
      setToast({ type: 'error', message: 'Failed to load agents.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAgents();
  }, [loadAgents]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setPhone('');
    setTitle('Senior Luxury Property Advisor');
    setPhoto('/images/agent-elena.jpg');
    setBiography('');
    setExperienceYears(5);
    setSpecialization('Architectural Villas');
    setLinkedin('');
    setInstagram('');
    setStatus('active');
    setModalOpen(true);
  };

  const openEdit = (ag: AgentRow) => {
    setEditing(ag);
    setName(ag.name);
    setEmail(ag.email);
    setPhone(ag.phone);
    setTitle(ag.title);
    setPhoto(ag.photo);
    setBiography(ag.biography);
    setExperienceYears(ag.experienceYears);
    setSpecialization(ag.specialization);
    setLinkedin(ag.socialLinks?.linkedin || '');
    setInstagram(ag.socialLinks?.instagram || '');
    setStatus(ag.status);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'agents');
    try {
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setPhoto(json.asset.url);
      setToast({ type: 'success', message: 'Agent photo uploaded.' });
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed' });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/agents/${editing.id}` : '/api/admin/agents';
      const method = editing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          title,
          photo,
          biography,
          experienceYears: Number(experienceYears),
          specialization,
          linkedin,
          instagram,
          status,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save agent');
      setModalOpen(false);
      setToast({ type: 'success', message: editing ? 'Agent updated.' : 'Agent added.' });
      await loadAgents();
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await fetch(`/api/admin/agents/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setSaving(false);
    setDeleteTarget(null);
    if (res.ok) {
      setToast({ type: 'success', message: 'Agent removed.' });
      await loadAgents();
    } else {
      setToast({ type: 'error', message: 'Unable to delete agent.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Advisor & Agent Roster
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage senior estate advisors, specializations, and live listing performance.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-primary-blue inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Agent</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : agents.length === 0 ? (
        <EmptyState
          title="No agents configured"
          description="Add your luxury brokerage advisors to assign properties and viewings."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((ag) => (
            <div
              key={ag.id}
              className="flex flex-col justify-between rounded-3xl border border-white bg-white/95 p-6 shadow-[0_14px_38px_-18px_rgba(16,42,86,0.14)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200">
                      <Image
                        src={ag.photo || '/images/agent-elena.jpg'}
                        alt={ag.name}
                        fill
                        className="object-cover object-top"
                        sizes="56px"
                      />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#102a56]">{ag.name}</h3>
                      <p className="text-xs font-medium text-[#1769ff]">{ag.title}</p>
                    </div>
                  </div>
                  <StatusBadge status={ag.status} />
                </div>

                <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-slate-600">
                  {ag.biography || 'Senior ELITE ESTATES advisor.'}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Briefcase className="h-3.5 w-3.5 text-[#1769ff]" />
                    <span>
                      {ag.experienceYears} yrs · {ag.specialization}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#1769ff]" />
                    <span className="truncate">{ag.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#1769ff]" />
                    <span>{ag.phone}</span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-[#f3f5f8] p-3 text-center text-[11px]">
                  <div>
                    <p className="text-slate-400">Listings</p>
                    <p className="font-mono text-sm font-bold text-[#102a56]">
                      {ag.performance.assignedListings}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Views</p>
                    <p className="font-mono text-sm font-bold text-[#1769ff] flex items-center justify-center gap-1">
                      <Eye className="h-3 w-3" />
                      {ag.performance.totalViews}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Tours</p>
                    <p className="font-mono text-sm font-bold text-[#102a56]">
                      {ag.performance.tourCount}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(ag)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#102a56] hover:border-[#1769ff] hover:text-[#1769ff]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ag)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 bg-red-50/70 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-[#102a56]/50 backdrop-blur-sm"
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#102a56]">
                {editing ? 'Edit Agent Profile' : 'Add New Agent'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-2xl bg-slate-100">
                <Image src={photo} alt="Agent photo" fill className="object-cover" sizes="64px" />
              </div>
              <label className="cursor-pointer rounded-xl border border-slate-200 bg-[#f3f5f8] px-3.5 py-2 text-xs font-bold text-[#102a56] hover:border-[#1769ff]">
                <UploadCloud className="mr-1.5 inline h-3.5 w-3.5 text-[#1769ff]" />
                <span>Upload Profile Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handlePhotoUpload(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Title / Role</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Experience (Years)</label>
                <input
                  type="number"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Specialization</label>
              <input
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Biography</label>
              <textarea
                rows={3}
                value={biography}
                onChange={(e) => setBiography(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#f3f5f8] p-3 text-xs"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">LinkedIn URL</label>
                <input
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Instagram URL</label>
                <input
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="https://instagram.com/..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary-blue inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Save Agent</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Agent"
        description={`Remove "${deleteTarget?.name}" from the agent roster?`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
