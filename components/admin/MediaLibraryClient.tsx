'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Box,
  Check,
  Copy,
  Eye,
  Folder,
  Loader2,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  AdminSkeleton,
  ConfirmDialog,
  EmptyState,
  ToastBanner,
} from './AdminPrimitives';
import { cn } from '@/lib/utils';

interface MediaRow {
  id: string;
  filename: string;
  url: string;
  storageProvider: 'cloudinary' | 'local';
  mediaType: 'image' | 'model3d';
  folder: string;
  mimeType: string;
  sizeBytes: number;
  inUse: boolean;
  createdAt: string;
}

export function MediaLibraryClient() {
  const [assets, setAssets] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [uploadFolder, setUploadFolder] = useState('properties');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<MediaRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaRow | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        folder: folderFilter,
        mediaType: typeFilter,
      });
      const res = await fetch(`/api/admin/media?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setAssets(data.assets || []);
    } catch {
      setToast({ type: 'error', message: 'Failed to load media library.' });
    } finally {
      setLoading(false);
    }
  }, [q, folderFilter, typeFilter]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', uploadFolder);
        const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Upload failed');
      }
      setToast({ type: 'success', message: 'Uploaded asset(s) to Media Library.' });
      await loadAssets();
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Upload failed',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/media/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    setDeleteTarget(null);
    if (!res.ok) {
      setToast({ type: 'error', message: json.error || 'Unable to delete asset' });
      return;
    }
    setToast({ type: 'success', message: 'Unused media deleted.' });
    await loadAssets();
  };

  const copyUrl = (asset: MediaRow) => {
    void navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Media Library ({assets.length})
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage luxury photography (Cloudinary / Local) and GLB/GLTF 3D architectural models.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#102a56]"
          >
            <option value="properties">Folder: properties</option>
            <option value="agents">Folder: agents</option>
            <option value="categories">Folder: categories</option>
            <option value="branding">Folder: branding</option>
            <option value="models">Folder: models (3D)</option>
          </select>

          <label className="btn-primary-blue inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif,.glb,.gltf"
              onChange={(e) => void handleUpload(e.target.files)}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-3xl border border-white bg-white/90 p-4 shadow-sm sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search filename..."
            className="h-10 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 pl-10 pr-4 text-xs"
          />
        </div>
        <select
          value={folderFilter}
          onChange={(e) => setFolderFilter(e.target.value)}
          className="h-10 rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 px-4 text-xs font-semibold"
        >
          <option value="all">All Folders</option>
          <option value="properties">properties</option>
          <option value="agents">agents</option>
          <option value="categories">categories</option>
          <option value="branding">branding</option>
          <option value="models">models</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-2xl border border-slate-200 bg-[#f3f5f8]/70 px-4 text-xs font-semibold"
        >
          <option value="all">All File Types</option>
          <option value="image">Images</option>
          <option value="model3d">3D Models (GLB/GLTF)</option>
        </select>
      </div>

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : assets.length === 0 ? (
        <EmptyState
          title="No media assets found"
          description="Upload images or 3D GLB/GLTF models to populate your library."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="group overflow-hidden rounded-3xl border border-white bg-white/95 shadow-sm transition hover:border-[#1769ff]/40"
            >
              <div className="relative aspect-[16/10] w-full bg-[#f3f5f8]">
                {asset.mediaType === 'image' ? (
                  <Image
                    src={asset.url}
                    alt={asset.filename}
                    fill
                    className="object-cover"
                    sizes="300px"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-[#1769ff]">
                    <Box className="h-9 w-9" />
                    <span className="mt-1 font-mono text-[11px] font-bold">
                      3D ASSET
                    </span>
                  </div>
                )}

                <span
                  className={cn(
                    'absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                    asset.inUse
                      ? 'bg-[#102a56]/85 text-white'
                      : 'bg-white/90 text-slate-600'
                  )}
                >
                  {asset.inUse ? 'In Use' : 'Unused'}
                </span>
              </div>

              <div className="p-3.5 space-y-2">
                <p className="truncate text-xs font-bold text-[#102a56]">
                  {asset.filename}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Folder className="h-3 w-3 text-[#1769ff]" />
                    {asset.folder}
                  </span>
                  <span className="font-mono">
                    {(asset.sizeBytes / 1024).toFixed(0)} KB
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setPreview(asset)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#1769ff] hover:text-[#1769ff]"
                      title="Preview"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => copyUrl(asset)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#1769ff] hover:text-[#1769ff]"
                      title="Copy asset URL"
                    >
                      {copiedId === asset.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={asset.inUse}
                    onClick={() => setDeleteTarget(asset)}
                    title={
                      asset.inUse
                        ? 'Currently attached to an active item'
                        : 'Delete unused media'
                    }
                    className="rounded-lg border border-red-100 bg-red-50/70 p-1.5 text-red-600 hover:bg-red-100 disabled:opacity-35"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setPreview(null)}
            className="fixed inset-0 bg-[#102a56]/55 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-white bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="truncate text-sm font-bold text-[#102a56]">
                {preview.filename}
              </h3>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {preview.mediaType === 'image' ? (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                <Image src={preview.url} alt={preview.filename} fill className="object-contain" />
              </div>
            ) : (
              <div className="rounded-2xl bg-[#f3f5f8] p-8 text-center">
                <Box className="mx-auto h-10 w-10 text-[#1769ff]" />
                <p className="mt-2 font-mono text-xs font-bold text-[#102a56]">
                  {preview.url}
                </p>
              </div>
            )}
            <p className="break-all rounded-xl bg-[#f3f5f8] px-3 py-2 font-mono text-[11px] text-slate-600">
              {preview.url} · {preview.storageProvider.toUpperCase()} · {preview.mimeType}
            </p>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        description={`Delete "${deleteTarget?.filename}" permanently?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
