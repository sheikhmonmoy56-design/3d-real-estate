'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Mail, Phone, Search, Trash2 } from 'lucide-react';
import {
  AdminSkeleton,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
  ToastBanner,
} from './AdminPrimitives';

interface InquiryRow {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  propertyTitle: string;
  message: string;
  status: 'New' | 'Contacted' | 'In Progress' | 'Completed' | 'Cancelled';
  internalNotes: string;
  createdAt: string;
}

const INQUIRY_STATUSES: InquiryRow['status'][] = [
  'New',
  'Contacted',
  'In Progress',
  'Completed',
  'Cancelled',
];

export function InquiriesManagerClient() {
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeInquiry, setActiveInquiry] = useState<InquiryRow | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<InquiryRow['status']>('New');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InquiryRow | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ q, status: statusFilter });
      const res = await fetch(`/api/admin/inquiries?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setInquiries(data.inquiries || []);
    } catch {
      setToast({ type: 'error', message: 'Unable to load inquiries.' });
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  const openEditor = (inq: InquiryRow) => {
    setActiveInquiry(inq);
    setStatusDraft(inq.status);
    setNoteDraft(inq.internalNotes || '');
  };

  const handleSave = async () => {
    if (!activeInquiry) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${activeInquiry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: statusDraft,
          internalNotes: noteDraft,
        }),
      });
      if (!res.ok) throw new Error('Update failed');
      setToast({ type: 'success', message: 'Inquiry status and CRM notes saved.' });
      setActiveInquiry(null);
      await loadInquiries();
    } catch {
      setToast({ type: 'error', message: 'Failed to update inquiry.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await fetch(`/api/admin/inquiries/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setSaving(false);
    setDeleteTarget(null);
    if (res.ok) {
      setToast({ type: 'success', message: 'Inquiry deleted.' });
      if (activeInquiry?.id === deleteTarget.id) setActiveInquiry(null);
      await loadInquiries();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
          Buyer Inquiries CRM
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track client questions, update lead pipeline status, and record private advisor notes.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-white bg-white/90 p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by client name, email, property, or message..."
            className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 pl-10 pr-4 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 px-4 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          {INQUIRY_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : inquiries.length === 0 ? (
        <EmptyState
          title="No inquiries found"
          description="Incoming buyer inquiries from the website will appear here automatically."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                onClick={() => openEditor(inq)}
                className="cursor-pointer rounded-3xl border border-white bg-white/95 p-5 shadow-sm transition hover:border-[#1769ff]/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#102a56]">
                      {inq.customerName}
                    </p>
                    <p className="text-xs font-semibold text-[#1769ff]">
                      {inq.propertyTitle}
                    </p>
                  </div>
                  <StatusBadge status={inq.status} />
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {inq.message}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-400">
                  <span>{new Date(inq.createdAt).toLocaleString()}</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {inq.customerEmail}
                    </span>
                    {inq.customerPhone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {inq.customerPhone}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CRM Inspector */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-white bg-white/95 p-6 shadow-sm">
              {activeInquiry ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1769ff]">
                        CRM Lead Details
                      </p>
                      <h2 className="mt-0.5 text-lg font-bold text-[#102a56]">
                        {activeInquiry.customerName}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {activeInquiry.customerEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(activeInquiry)}
                      className="rounded-xl border border-red-100 bg-red-50/70 p-2 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="rounded-2xl bg-[#f3f5f8] p-3.5 text-xs text-slate-700">
                    <p className="font-bold text-[#102a56]">
                      Interested Property: {activeInquiry.propertyTitle}
                    </p>
                    <p className="mt-1.5 leading-relaxed">{activeInquiry.message}</p>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                      Pipeline Status
                    </label>
                    <select
                      value={statusDraft}
                      onChange={(e) =>
                        setStatusDraft(e.target.value as InquiryRow['status'])
                      }
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm font-semibold"
                    >
                      {INQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                      Internal Advisor Notes
                    </label>
                    <textarea
                      rows={4}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Log follow-up calls, financing notes, or viewing details..."
                      className="w-full rounded-2xl border border-slate-200 bg-[#f3f5f8] p-3 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSave()}
                    className="btn-primary-blue flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-xs font-bold text-white"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Save Lead Update</span>
                  </button>
                </div>
              ) : (
                <p className="py-12 text-center text-xs text-slate-500">
                  Select any inquiry on the left to update status or add internal CRM notes.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Inquiry"
        description={`Delete inquiry from "${deleteTarget?.customerName}"?`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
