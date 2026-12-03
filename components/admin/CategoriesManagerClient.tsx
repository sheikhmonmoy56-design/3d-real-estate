'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Edit3, FolderPlus, Loader2, Power, Trash2, UploadCloud, X } from 'lucide-react';
import { AdminSkeleton, ConfirmDialog, EmptyState, ToastBanner } from './AdminPrimitives';
import { cn } from '@/lib/utils';

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  displayOrder: number;
  propertyCount: number;
}

function toSlug(v: string) {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function CategoriesManagerClient() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/villa-azure.jpg');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/categories', { cache: 'no-store' });
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      setToast({ type: 'error', message: 'Failed to load categories.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setImage('/images/villa-azure.jpg');
    setDisplayOrder(categories.length + 1);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryRow) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setImage(cat.image);
    setDisplayOrder(cat.displayOrder);
    setIsActive(cat.isActive);
    setModalOpen(true);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'categories');
    try {
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setImage(json.asset.url);
      setToast({ type: 'success', message: 'Category image uploaded.' });
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed' });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/categories/${editing.id}`
        : '/api/admin/categories';
      const method = editing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug: slug || toSlug(name),
          description,
          image,
          isActive,
          displayOrder: Number(displayOrder),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Save failed');
      setModalOpen(false);
      setToast({
        type: 'success',
        message: editing ? 'Category updated.' : 'Category created.',
      });
      await loadCategories();
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat: CategoryRow) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    if (res.ok) {
      setToast({
        type: 'success',
        message: `${cat.name} ${cat.isActive ? 'disabled' : 'enabled'}.`,
      });
      await loadCategories();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setSaving(false);
    setDeleteTarget(null);
    if (res.ok) {
      setToast({ type: 'success', message: 'Category deleted.' });
      await loadCategories();
    } else {
      setToast({ type: 'error', message: 'Unable to delete category.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Property Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize portfolio segments such as Luxury Villas, Penthouses, and Waterfront Estates.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-primary-blue inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
        >
          <FolderPlus className="h-4 w-4" />
          <span>New Category</span>
        </button>
      </div>

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Create architectural property categories to organize listings."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="overflow-hidden rounded-3xl border border-white bg-white/95 shadow-[0_14px_38px_-18px_rgba(16,42,86,0.14)]"
            >
              <div className="relative h-40 w-full bg-slate-100">
                <Image
                  src={cat.image || '/images/villa-azure.jpg'}
                  alt={cat.name}
                  fill
                  className="object-cover"
                  sizes="400px"
                />
                <div className="absolute right-3 top-3">
                  <span
                    className={cn(
                      'rounded-full px-3 py-1 text-[10px] font-bold uppercase shadow-sm',
                      cat.isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-700 text-slate-200'
                    )}
                  >
                    {cat.isActive ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#102a56]">{cat.name}</h3>
                    <p className="font-mono text-[11px] text-[#1769ff]">/{cat.slug}</p>
                  </div>
                  <span className="rounded-full bg-[#f3f5f8] px-2.5 py-1 font-mono text-[11px] font-bold text-[#102a56]">
                    {cat.propertyCount} listings
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {cat.description || 'No description provided.'}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => void toggleActive(cat)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1769ff]"
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>{cat.isActive ? 'Disable' : 'Enable'}</span>
                  </button>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#1769ff] hover:text-[#1769ff]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="rounded-lg border border-red-100 bg-red-50/70 p-1.5 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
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
            className="relative z-10 w-full max-w-lg rounded-3xl border border-white bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#102a56]">
                {editing ? 'Edit Category' : 'Create Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Category Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editing) setSlug(toSlug(e.target.value));
                  }}
                  placeholder="Luxury Villas"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Slug *</label>
                <input
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="luxury-villas"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#f3f5f8] p-3 text-xs"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <Image src={image} alt="Category" fill className="object-cover" sizes="96px" />
              </div>
              <label className="cursor-pointer rounded-xl border border-slate-200 bg-[#f3f5f8] px-3.5 py-2 text-xs font-bold text-[#102a56] hover:border-[#1769ff]">
                <UploadCloud className="mr-1.5 inline h-3.5 w-3.5 text-[#1769ff]" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
              <div className="flex-1">
                <label className="mb-1 block text-[11px] font-semibold">Order</label>
                <input
                  type="number"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 font-mono text-xs"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>Category Enabled</span>
            </label>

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
                <span>Save Category</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Existing properties will keep their property type label.`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
