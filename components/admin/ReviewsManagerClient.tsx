'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Sparkles, Star, Trash2, XCircle } from 'lucide-react';
import {
  AdminSkeleton,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
  ToastBanner,
} from './AdminPrimitives';
import { cn } from '@/lib/utils';

interface ReviewRow {
  id: string;
  authorName: string;
  authorEmail: string;
  authorLocation: string;
  propertyTitle: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  featured: boolean;
  createdAt: string;
}

export function ReviewsManagerClient() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<ReviewRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: statusFilter });
      const res = await fetch(`/api/admin/reviews?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch {
      setToast({ type: 'error', message: 'Failed to load reviews.' });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const moderate = async (
    id: string,
    payload: { status?: ReviewRow['status']; featured?: boolean },
    msg: string
  ) => {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setToast({ type: 'error', message: json.error || 'Moderation failed' });
      return;
    }
    setToast({ type: 'success', message: msg });
    await loadReviews();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    const res = await fetch(`/api/admin/reviews/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setBusy(false);
    setDeleteTarget(null);
    if (res.ok) {
      setToast({ type: 'success', message: 'Review deleted.' });
      await loadReviews();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Client Reviews Moderation
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Unapproved testimonials remain hidden from the public platform until verified.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#102a56]"
        >
          <option value="all">All Reviews</option>
          <option value="pending">Pending Moderation</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews in queue"
          description="Submitted client testimonials will appear here for moderation."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between rounded-3xl border border-white bg-white/95 p-6 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#102a56]">
                      {rev.authorName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {rev.authorLocation || rev.authorEmail} ·{' '}
                      <span className="font-semibold text-[#1769ff]">
                        {rev.propertyTitle}
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={rev.status} />
                </div>

                <div className="mt-3 flex items-center gap-1 text-[#1769ff]">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void moderate(rev.id, { status: 'approved' }, 'Review approved for publishing.')
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void moderate(rev.id, { status: 'rejected' }, 'Review rejected.')
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    disabled={rev.status !== 'approved'}
                    onClick={() =>
                      void moderate(
                        rev.id,
                        { featured: !rev.featured },
                        rev.featured ? 'Removed from featured testimonials.' : 'Featured on website.'
                      )
                    }
                    className={cn(
                      'inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-40',
                      rev.featured
                        ? 'border-[#1769ff] bg-[#1769ff] text-white'
                        : 'border-slate-200 bg-white text-[#102a56]'
                    )}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{rev.featured ? 'Featured' : 'Feature'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  className="rounded-xl border border-red-100 bg-red-50/70 p-2 text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Review"
        description={`Permanently delete the review by "${deleteTarget?.authorName}"?`}
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
