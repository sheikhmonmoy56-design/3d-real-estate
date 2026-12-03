'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Check, Loader2, Save, UploadCloud } from 'lucide-react';
import { AdminSkeleton, ToastBanner } from './AdminPrimitives';
import { cn } from '@/lib/utils';

interface SettingsFormState {
  websiteName: string;
  logoText: string;
  logoUrl: string;
  contactEmail: string;
  phoneNumber: string;
  officeAddress: string;
  instagram: string;
  linkedin: string;
  twitter: string;
  youtube: string;
  heroBadge: string;
  heroHeading: string;
  heroHighlight: string;
  heroDescription: string;
  featuredPropertyIds: string[];
  footerContent: string;
  seoTitle: string;
  seoDescription: string;
}

export function WebsiteSettingsClient() {
  const [form, setForm] = useState<SettingsFormState | null>(null);
  const [availableProps, setAvailableProps] = useState<
    Array<{ id: string; title: string; priceDisplay: string; featuredImage: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/admin/settings', { cache: 'no-store' });
        const json = await res.json();
        if (json.settings) setForm(json.settings);
        setAvailableProps(json.availableProperties || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file || !form) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'branding');
    const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
    const json = await res.json();
    if (res.ok) {
      setForm({ ...form, logoUrl: json.asset.url });
      setToast({ type: 'success', message: 'Logo image uploaded.' });
    }
  };

  const toggleFeatured = (id: string) => {
    if (!form) return;
    const exists = form.featuredPropertyIds.includes(id);
    setForm({
      ...form,
      featuredPropertyIds: exists
        ? form.featuredPropertyIds.filter((p) => p !== id)
        : [...form.featuredPropertyIds, id],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Unable to save settings');
      setToast({
        type: 'success',
        message: 'Website settings saved and synced to the public storefront.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Save failed',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <AdminSkeleton rows={5} />;

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
            Website Settings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure global branding, hero copy, contact channels, featured properties, and SEO defaults.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-primary-blue inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-white"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Publish Settings</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Branding & Contact */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
            Brand Identity & Contact
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Website Name</label>
              <input
                value={form.websiteName}
                onChange={(e) => setForm({ ...form, websiteName: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Logo Text</label>
              <input
                value={form.logoText}
                onChange={(e) => setForm({ ...form, logoText: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Contact Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone Number</label>
              <input
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Office Address</label>
            <input
              value={form.officeAddress}
              onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>

          <div className="flex items-center gap-4 pt-1">
            {form.logoUrl && (
              <div className="relative h-12 w-24 overflow-hidden rounded-xl border border-slate-200 bg-[#f3f5f8]">
                <Image src={form.logoUrl} alt="Logo" fill className="object-contain p-1" />
              </div>
            )}
            <label className="cursor-pointer rounded-xl border border-slate-200 bg-[#f3f5f8] px-3.5 py-2 text-xs font-bold text-[#102a56]">
              <UploadCloud className="mr-1.5 inline h-3.5 w-3.5 text-[#1769ff]" />
              <span>Upload Custom Logo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleLogoUpload(e.target.files?.[0])}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
            Homepage Cinematic Hero Copy
          </h2>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Badge</label>
            <input
              value={form.heroBadge}
              onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Hero Heading Line 1</label>
              <input
                value={form.heroHeading}
                onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Gradient Highlight</label>
              <input
                value={form.heroHighlight}
                onChange={(e) => setForm({ ...form, heroHighlight: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Hero Description</label>
            <textarea
              rows={3}
              value={form.heroDescription}
              onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-[#f3f5f8] p-3 text-xs"
            />
          </div>
        </div>

        {/* Social Links & Footer & SEO */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
            Social Links, Footer & SEO Defaults
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              placeholder="Instagram URL"
              className="h-9 rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
            />
            <input
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              placeholder="LinkedIn URL"
              className="h-9 rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
            />
            <input
              value={form.twitter}
              onChange={(e) => setForm({ ...form, twitter: e.target.value })}
              placeholder="X / Twitter URL"
              className="h-9 rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
            />
            <input
              value={form.youtube}
              onChange={(e) => setForm({ ...form, youtube: e.target.value })}
              placeholder="YouTube URL"
              className="h-9 rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Footer Copyright / Text</label>
            <input
              value={form.footerContent}
              onChange={(e) => setForm({ ...form, footerContent: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Default SEO Title</label>
            <input
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#f3f5f8] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Default SEO Description</label>
            <textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-[#f3f5f8] p-3 text-xs"
            />
          </div>
        </div>

        {/* Featured Properties Selector */}
        <div className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
            Featured Homepage Properties
          </h2>
          <p className="text-xs text-slate-500">
            Select which active listings are prioritized first on the public website.
          </p>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {availableProps.map((prop) => {
              const selected = form.featuredPropertyIds.includes(prop.id);
              return (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => toggleFeatured(prop.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-2xl border p-2.5 text-left transition',
                    selected
                      ? 'border-[#1769ff] bg-[#1769ff]/8'
                      : 'border-slate-200 bg-[#f3f5f8]/60 hover:bg-white'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-xl">
                      <Image src={prop.featuredImage} alt={prop.title} fill className="object-cover" sizes="56px" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#102a56]">
                        {prop.title}
                      </p>
                      <p className="font-mono text-[11px] text-[#1769ff]">
                        {prop.priceDisplay}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                      selected ? 'bg-[#1769ff] text-white' : 'bg-white border border-slate-200'
                    )}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </form>
  );
}
