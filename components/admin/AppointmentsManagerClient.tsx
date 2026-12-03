'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Loader2,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AdminSkeleton,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
  ToastBanner,
} from './AdminPrimitives';
import { cn } from '@/lib/utils';

interface AppointmentRow {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  propertyTitle: string;
  agentId: string;
  agentName: string;
  scheduledDate: string;
  timeSlot: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Rescheduled' | 'Cancelled';
  internalNotes: string;
}

export function AppointmentsManagerClient() {
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [agents, setAgents] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState<AppointmentRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AppointmentRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Modal fields
  const [editStatus, setEditStatus] = useState<AppointmentRow['status']>('Pending');
  const [editAgentId, setEditAgentId] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editSlot, setEditSlot] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: statusFilter });
      const res = await fetch(`/api/admin/appointments?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setAppointments(data.appointments || []);
      setAgents(data.agents || []);
    } catch {
      setToast({ type: 'error', message: 'Failed to load appointments.' });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  const openModal = (ap: AppointmentRow) => {
    setEditing(ap);
    setEditStatus(ap.status);
    setEditAgentId(ap.agentId || '');
    setEditDate(new Date(ap.scheduledDate).toISOString().slice(0, 10));
    setEditSlot(ap.timeSlot);
    setEditNotes(ap.internalNotes || '');
  };

  const quickStatus = async (ap: AppointmentRow, nextStatus: AppointmentRow['status']) => {
    const res = await fetch(`/api/admin/appointments/${ap.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: nextStatus,
        agentId: ap.agentId || '',
        internalNotes: ap.internalNotes || '',
      }),
    });
    if (res.ok) {
      setToast({ type: 'success', message: `Appointment marked ${nextStatus}.` });
      await loadAppointments();
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/appointments/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          agentId: editAgentId,
          scheduledDate: editDate,
          timeSlot: editSlot,
          internalNotes: editNotes,
        }),
      });
      if (!res.ok) throw new Error('Update failed');
      setEditing(null);
      setToast({ type: 'success', message: 'Appointment updated.' });
      await loadAppointments();
    } catch {
      setToast({ type: 'error', message: 'Unable to update appointment.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await fetch(`/api/admin/appointments/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setSaving(false);
    setDeleteTarget(null);
    if (res.ok) {
      setToast({ type: 'success', message: 'Appointment deleted.' });
      await loadAppointments();
    }
  };

  // Build calendar cells
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ day: number | null; items: AppointmentRow[] }> = [];
    for (let i = 0; i < firstDay; i += 1) cells.push({ day: null, items: [] });

    for (let d = 1; d <= totalDays; d += 1) {
      const dayItems = appointments.filter((ap) => {
        const dt = new Date(ap.scheduledDate);
        return (
          dt.getFullYear() === year &&
          dt.getMonth() === month &&
          dt.getDate() === d
        );
      });
      cells.push({ day: d, items: dayItems });
    }
    return cells;
  }, [appointments, calendarMonth]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Viewing Appointments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Approve, reschedule, cancel, and assign advisors to private property tours.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#102a56]"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rescheduled">Rescheduled</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                viewMode === 'list' ? 'bg-[#1769ff] text-white' : 'text-slate-600'
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                viewMode === 'calendar' ? 'bg-[#1769ff] text-white' : 'text-slate-600'
              )}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Calendar</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : viewMode === 'calendar' ? (
        <div className="rounded-3xl border border-white bg-white/95 p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#102a56]">
              {calendarMonth.toLocaleString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    (m) => new Date(m.getFullYear(), m.getMonth() - 1, 1)
                  )
                }
                className="rounded-xl border border-slate-200 p-2 hover:bg-[#f3f5f8]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    (m) => new Date(m.getFullYear(), m.getMonth() + 1, 1)
                  )
                }
                className="rounded-xl border border-slate-200 p-2 hover:bg-[#f3f5f8]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold uppercase text-slate-400">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cell, i) => (
              <div
                key={i}
                className={cn(
                  'min-h-[96px] rounded-2xl border p-2 text-xs',
                  cell.day
                    ? 'border-slate-100 bg-[#f8faff]'
                    : 'border-transparent bg-transparent'
                )}
              >
                {cell.day && (
                  <>
                    <p className="font-mono text-[11px] font-bold text-slate-500">
                      {cell.day}
                    </p>
                    <div className="mt-1 space-y-1">
                      {cell.items.map((ap) => (
                        <button
                          key={ap.id}
                          type="button"
                          onClick={() => openModal(ap)}
                          className="block w-full truncate rounded-lg bg-[#1769ff]/12 px-1.5 py-1 text-left text-[10px] font-bold text-[#102a56] hover:bg-[#1769ff] hover:text-white"
                        >
                          {ap.timeSlot} · {ap.customerName}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments scheduled"
          description="Private tour requests booked by clients will appear here."
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((ap) => (
            <div
              key={ap.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-white bg-white/95 p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-bold text-[#102a56]">
                    {ap.customerName}
                  </span>
                  <StatusBadge status={ap.status} />
                </div>
                <p className="text-xs font-semibold text-[#1769ff]">
                  {ap.propertyTitle}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#1769ff]" />
                    {new Date(ap.scheduledDate).toLocaleDateString()} · {ap.timeSlot}
                  </span>
                  <span className="flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-[#1769ff]" />
                    Advisor: {ap.agentName}
                  </span>
                  <span>{ap.customerEmail}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void quickStatus(ap, 'Approved')}
                  className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => void quickStatus(ap, 'Rejected')}
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => openModal(ap)}
                  className="rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 py-1.5 text-xs font-bold text-[#102a56] hover:border-[#1769ff]"
                >
                  Reschedule / Notes
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ap)}
                  className="rounded-xl border border-red-100 p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manage / Reschedule Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEditing(null)}
            className="fixed inset-0 bg-[#102a56]/50 backdrop-blur-sm"
          />
          <form
            onSubmit={handleSaveModal}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-white bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#102a56]">
                Manage Viewing — {editing.customerName}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as AppointmentRow['status'])
                  }
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm font-semibold"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rescheduled">Rescheduled</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Assign Agent</label>
                <select
                  value={editAgentId}
                  onChange={(e) => setEditAgentId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                >
                  <option value="">Unassigned</option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Date</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Time Slot</label>
                <input
                  value={editSlot}
                  onChange={(e) => setEditSlot(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Internal Notes</label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#f3f5f8] p-3 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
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
                <span>Save Appointment</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Appointment"
        description={`Delete appointment with ${deleteTarget?.customerName}?`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
