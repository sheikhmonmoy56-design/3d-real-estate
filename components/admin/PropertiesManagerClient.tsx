'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckSquare,
  Edit3,
  Eye,
  PlusCircle,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import {
  AdminSkeleton,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
  ToastBanner,
} from './AdminPrimitives';
import { cn } from '@/lib/utils';

interface AdminPropertyRow {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  propertyType: string;
  categoryName: string;
  listingType: string;
  status: string;
  featured: boolean;
  price: number;
  priceDisplay: string;
  city: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  yearBuilt: number;
  parking: number;
  featuredImage: string;
  images: string[];
  modelUrl: string;
  views: number;
  agentName: string;
  createdAt: string;
}

export function PropertiesManagerClient() {
  const [properties, setProperties] = useState<AdminPropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [listingFilter, setListingFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<AdminPropertyRow | null>(null);
  const [bulkConfirmDelete, setBulkConfirmDelete] = useState(false);
  const [previewProperty, setPreviewProperty] = useState<AdminPropertyRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        status: statusFilter,
        listingType: listingFilter,
        sort: sortBy,
        page: String(page),
        limit: '8',
      });
      const res = await fetch(`/api/admin/properties?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Unable to load listings');
      const data = await res.json();
      setProperties(data.properties || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load properties',
      });
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, listingFilter, sortBy, page]);

  useEffect(() => {
    void fetchProperties();
  }, [fetchProperties]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === properties.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(properties.map((p) => p.id));
    }
  };

  const quickPatch = async (
    id: string,
    payload: { status?: string; featured?: boolean },
    successMsg: string
  ) => {
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Update failed');
      setToast({ type: 'success', message: successMsg });
      await fetchProperties();
    } catch {
      setToast({ type: 'error', message: 'Could not update listing' });
    }
  };

  const handleDeleteSingle = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/properties/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      setDeleteTarget(null);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
      setToast({ type: 'success', message: 'Property deleted permanently.' });
      await fetchProperties();
    } catch {
      setToast({ type: 'error', message: 'Failed to delete property.' });
    } finally {
      setBusy(false);
    }
  };

  const handleBulkAction = async (
    action: 'publish' | 'unpublish' | 'feature' | 'mark_sold' | 'mark_rented' | 'delete'
  ) => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/properties', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, action }),
      });
      if (!res.ok) throw new Error('Bulk operation failed');
      setSelectedIds([]);
      setBulkConfirmDelete(false);
      setToast({ type: 'success', message: `Bulk action "${action}" completed.` });
      await fetchProperties();
    } catch {
      setToast({ type: 'error', message: 'Bulk action failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Property Portfolio ({total})
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, curate, publish, feature, and manage all ELITE ESTATES listings.
          </p>
        </div>

        <Link
          href="/admin/properties/new"
          className="btn-primary-blue inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs font-bold text-white"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add New Property</span>
        </Link>
      </div>

      {/* Filters & Search Bar */}
      <div className="grid gap-3 rounded-3xl border border-white bg-white/90 p-4 shadow-[0_14px_38px_-18px_rgba(16,42,86,0.12)] sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, slug, city, or address..."
            className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 pl-10 pr-4 text-xs font-medium text-[#102a56] outline-none focus:border-[#1769ff] focus:bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-11 rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 px-3.5 text-xs font-semibold text-[#102a56] lg:col-span-2"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="sold">Sold</option>
          <option value="rented">Rented</option>
        </select>

        <select
          value={listingFilter}
          onChange={(e) => {
            setListingFilter(e.target.value);
            setPage(1);
          }}
          className="h-11 rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 px-3.5 text-xs font-semibold text-[#102a56] lg:col-span-2"
        >
          <option value="all">All Listing Types</option>
          <option value="Buy">Buy</option>
          <option value="Rent">Rent</option>
          <option value="Private Lease">Private Lease</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="h-11 rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 px-3.5 text-xs font-semibold text-[#102a56] lg:col-span-3"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="views-desc">Most Viewed</option>
          <option value="title-asc">Title A–Z</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1769ff]/25 bg-[#1769ff]/8 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#102a56]">
            <CheckSquare className="h-4 w-4 text-[#1769ff]" />
            <span>{selectedIds.length} listing(s) selected</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleBulkAction('publish')}
              className="rounded-xl bg-white px-3 py-1.5 font-semibold text-emerald-700 shadow-sm hover:bg-emerald-50"
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => void handleBulkAction('unpublish')}
              className="rounded-xl bg-white px-3 py-1.5 font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
            >
              Unpublish
            </button>
            <button
              type="button"
              onClick={() => void handleBulkAction('feature')}
              className="rounded-xl bg-white px-3 py-1.5 font-semibold text-[#1769ff] shadow-sm hover:bg-blue-50"
            >
              Mark Featured
            </button>
            <button
              type="button"
              onClick={() => void handleBulkAction('mark_sold')}
              className="rounded-xl bg-white px-3 py-1.5 font-semibold text-[#102a56] shadow-sm"
            >
              Mark Sold
            </button>
            <button
              type="button"
              onClick={() => void handleBulkAction('mark_rented')}
              className="rounded-xl bg-white px-3 py-1.5 font-semibold text-[#102a56] shadow-sm"
            >
              Mark Rented
            </button>
            <button
              type="button"
              onClick={() => setBulkConfirmDelete(true)}
              className="rounded-xl bg-red-600 px-3 py-1.5 font-bold text-white shadow-sm hover:bg-red-700"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Table / Cards */}
      {loading ? (
        <AdminSkeleton rows={5} />
      ) : properties.length === 0 ? (
        <EmptyState
          title="No matching properties"
          description="Try adjusting your filters or create a new luxury residence listing."
          action={
            <Link
              href="/admin/properties/new"
              className="btn-primary-blue rounded-full px-5 py-2.5 text-xs font-bold text-white"
            >
              Add Property
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white bg-white/95 shadow-[0_18px_48px_-20px_rgba(16,42,86,0.14)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-xs">
              <thead className="border-b border-slate-200/80 bg-[#f3f5f8]/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === properties.length && properties.length > 0}
                      onChange={toggleSelectAll}
                      aria-label="Select all listings"
                      className="h-4 w-4 rounded border-slate-300 text-[#1769ff]"
                    />
                  </th>
                  <th className="p-4">Property</th>
                  <th className="p-4">Type & Mode</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Agent</th>
                  <th className="p-4">Views</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.map((p) => (
                  <tr key={p.id} className="transition hover:bg-[#f8faff]">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        aria-label={`Select ${p.title}`}
                        className="h-4 w-4 rounded border-slate-300 text-[#1769ff]"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          <Image
                            src={p.featuredImage || '/images/villa-azure.jpg'}
                            alt={p.title}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#102a56]">
                            {p.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {p.city} · {p.bedrooms} bd · {p.bathrooms} ba ·{' '}
                            {p.areaSqFt.toLocaleString()} ft²
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-[#102a56]">{p.propertyType}</p>
                      <p className="text-[11px] text-slate-500">{p.listingType}</p>
                    </td>
                    <td className="p-4 font-mono font-bold text-[#102a56]">
                      {p.priceDisplay}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={p.status} />
                        <button
                          type="button"
                          onClick={() =>
                            void quickPatch(
                              p.id,
                              { featured: !p.featured },
                              p.featured ? 'Removed featured badge' : 'Marked as Featured'
                            )
                          }
                          title={p.featured ? 'Featured listing' : 'Mark as Featured'}
                          className={cn(
                            'rounded-full p-1 transition',
                            p.featured
                              ? 'bg-amber-50 text-amber-500'
                              : 'text-slate-300 hover:text-amber-500'
                          )}
                        >
                          <Star className={cn('h-3.5 w-3.5', p.featured && 'fill-current')} />
                        </button>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-600">{p.agentName}</td>
                    <td className="p-4 font-mono font-semibold text-slate-600">
                      {p.views.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewProperty(p)}
                          title="View Details"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#1769ff] hover:text-[#1769ff]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/admin/properties/${p.id}`}
                          title="Edit Property"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#1769ff] hover:text-[#1769ff]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Link>
                        <select
                          aria-label={`Change status for ${p.title}`}
                          value={p.status}
                          onChange={(e) =>
                            void quickPatch(
                              p.id,
                              { status: e.target.value },
                              `Updated status to ${e.target.value}`
                            )
                          }
                          className="h-7 rounded-lg border border-slate-200 bg-[#f3f5f8] px-1.5 text-[11px] font-semibold text-[#102a56]"
                        >
                          <option value="active">Publish</option>
                          <option value="draft">Draft</option>
                          <option value="pending">Pending</option>
                          <option value="sold">Sold</option>
                          <option value="rented">Rented</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete Property"
                          className="rounded-lg border border-red-100 bg-red-50/70 p-1.5 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs">
              <span className="text-slate-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detail Quick-View Modal */}
      {previewProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setPreviewProperty(null)}
            className="fixed inset-0 bg-[#102a56]/50 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl">
            <div className="relative h-64 w-full bg-slate-100">
              <Image
                src={previewProperty.featuredImage}
                alt={previewProperty.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <StatusBadge status={previewProperty.status} />
                <span className="font-mono text-xl font-extrabold text-[#1769ff]">
                  {previewProperty.priceDisplay}
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#102a56]">
                {previewProperty.title}
              </h3>
              <p className="text-sm text-slate-600">{previewProperty.address}</p>
              <div className="grid grid-cols-4 gap-2 rounded-2xl bg-[#f3f5f8] p-3 text-center text-xs">
                <div>
                  <p className="text-slate-400">Beds</p>
                  <p className="font-bold text-[#102a56]">{previewProperty.bedrooms}</p>
                </div>
                <div>
                  <p className="text-slate-400">Baths</p>
                  <p className="font-bold text-[#102a56]">{previewProperty.bathrooms}</p>
                </div>
                <div>
                  <p className="text-slate-400">Area</p>
                  <p className="font-bold text-[#102a56]">{previewProperty.areaSqFt} ft²</p>
                </div>
                <div>
                  <p className="text-slate-400">Views</p>
                  <p className="font-bold text-[#102a56]">{previewProperty.views}</p>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewProperty(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
                >
                  Close
                </button>
                <Link
                  href={`/admin/properties/${previewProperty.id}`}
                  className="btn-primary-blue rounded-xl px-4 py-2 text-xs font-bold text-white"
                >
                  Edit Listing
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Property Listing"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title}" from MongoDB? This cannot be undone.`}
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteSingle()}
      />

      <ConfirmDialog
        open={bulkConfirmDelete}
        title={`Delete ${selectedIds.length} Selected Listings`}
        description="Selected listings will be permanently deleted from the MongoDB catalog."
        busy={busy}
        onCancel={() => setBulkConfirmDelete(false)}
        onConfirm={() => void handleBulkAction('delete')}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
