'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Calendar,
  Eye,
  Heart,
  Mail,
  MessageSquare,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AdminSkeleton, EmptyState, StatusBadge, ToastBanner } from './AdminPrimitives';

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  status: 'active' | 'suspended';
  lastLoginAt?: string;
  createdAt: string;
  savedProperties: Array<{
    id: string;
    title: string;
    priceDisplay: string;
    featuredImage: string;
  }>;
  inquiries: Array<{
    id: string;
    propertyTitle: string;
    status: string;
    createdAt: string;
  }>;
  appointments: Array<{
    id: string;
    propertyTitle: string;
    scheduledDate: string;
    timeSlot: string;
    status: string;
  }>;
}

export function CustomersManagerClient() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<CustomerRow | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ q, status: statusFilter });
      const res = await fetch(`/api/admin/customers?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setCustomers(data.customers || []);
    } catch {
      setToast({ type: 'error', message: 'Failed to load customers.' });
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const toggleStatus = async (c: CustomerRow) => {
    const nextStatus = c.status === 'active' ? 'suspended' : 'active';
    const res = await fetch(`/api/admin/customers/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setToast({
        type: 'success',
        message: `${c.name} is now ${nextStatus}.`,
      });
      if (selected?.id === c.id) {
        setSelected({ ...c, status: nextStatus });
      }
      await loadCustomers();
    } else {
      setToast({ type: 'error', message: 'Unable to update status.' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
          Customer Directory ({customers.length})
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect registered buyers, saved residences, inquiry history, and account access.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-white bg-white/90 p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customers by name, email, or phone..."
            className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 pl-10 pr-4 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 px-4 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No matching customers"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white bg-white/95 shadow-[0_14px_38px_-18px_rgba(16,42,86,0.14)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-[#f3f5f8]/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Saved</th>
                  <th className="p-4">Inquiries</th>
                  <th className="p-4">Appointments</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#f8faff]">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 overflow-hidden rounded-full border border-slate-200">
                          <Image src={c.avatar} alt={c.name} fill className="object-cover" sizes="40px" />
                        </div>
                        <div>
                          <p className="font-bold text-[#102a56]">{c.name}</p>
                          <p className="text-[11px] text-slate-400">
                            Joined {new Date(c.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-slate-700">{c.email}</p>
                      <p className="text-[11px] text-slate-400">{c.phone || '—'}</p>
                    </td>
                    <td className="p-4 font-mono font-bold text-[#1769ff]">
                      {c.savedProperties.length}
                    </td>
                    <td className="p-4 font-mono font-bold text-[#102a56]">
                      {c.inquiries.length}
                    </td>
                    <td className="p-4 font-mono font-bold text-[#102a56]">
                      {c.appointments.length}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelected(c)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-[#102a56] hover:border-[#1769ff] hover:text-[#1769ff]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleStatus(c)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-[#f3f5f8]"
                        >
                          {c.status === 'active' ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                              <span>Suspend</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Profile Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setSelected(null)}
            className="fixed inset-0 bg-[#102a56]/50 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="relative h-14 w-14 overflow-hidden rounded-2xl border border-slate-200">
                  <Image src={selected.avatar} alt={selected.name} fill className="object-cover" sizes="56px" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#102a56]">{selected.name}</h2>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Mail className="h-3.5 w-3.5 text-[#1769ff]" /> {selected.email}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Phone className="h-3.5 w-3.5 text-[#1769ff]" /> {selected.phone || 'Not provided'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1769ff]">
                <Heart className="h-3.5 w-3.5" /> Saved Residences ({selected.savedProperties.length})
              </h3>
              {selected.savedProperties.length === 0 ? (
                <p className="text-xs text-slate-400">No saved properties.</p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {selected.savedProperties.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-[#f3f5f8] p-2.5"
                    >
                      <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl">
                        <Image src={p.featuredImage} alt={p.title} fill className="object-cover" sizes="56px" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#102a56]">{p.title}</p>
                        <p className="font-mono text-[11px] text-[#1769ff]">{p.priceDisplay}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1769ff]">
                <MessageSquare className="h-3.5 w-3.5" /> Inquiry History ({selected.inquiries.length})
              </h3>
              {selected.inquiries.length === 0 ? (
                <p className="text-xs text-slate-400">No inquiries submitted.</p>
              ) : (
                <div className="space-y-2">
                  {selected.inquiries.map((i) => (
                    <div
                      key={i.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#f3f5f8] px-3.5 py-2 text-xs"
                    >
                      <span className="font-semibold text-[#102a56]">{i.propertyTitle}</span>
                      <StatusBadge status={i.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1769ff]">
                <Calendar className="h-3.5 w-3.5" /> Appointment History ({selected.appointments.length})
              </h3>
              {selected.appointments.length === 0 ? (
                <p className="text-xs text-slate-400">No appointments booked.</p>
              ) : (
                <div className="space-y-2">
                  {selected.appointments.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#f3f5f8] px-3.5 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#102a56]">{a.propertyTitle}</p>
                        <p className="text-[11px] text-slate-500">
                          {new Date(a.scheduledDate).toLocaleDateString()} · {a.timeSlot}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
