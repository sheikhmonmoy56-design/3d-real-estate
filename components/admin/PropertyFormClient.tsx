'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  Box,
  Check,
  Eye,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Send,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { propertyFormSchema, type PropertyFormValues } from '@/lib/validations';
import { ToastBanner } from './AdminPrimitives';
import { cn } from '@/lib/utils';

const PRESET_AMENITIES = [
  'Zero-Edge Infinity Pool',
  'Smart KNX Home Automation',
  'Private Yacht Dock',
  'Thermal Wellness Spa & Sauna',
  'Subterranean Garage Gallery',
  '24/7 White-Glove Concierge',
  'Private Cinema Lounge',
  'Acoustic Curtain Glazing',
];

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function uploadFileWithProgress(
  file: File,
  folder: string,
  onProgress: (pct: number) => void
): Promise<{ url: string; filename: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/media');

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.asset?.url) {
          resolve({ url: res.asset.url, filename: res.asset.filename });
        } else {
          reject(new Error(res.error || 'Upload failed'));
        }
      } catch {
        reject(new Error('Invalid upload response'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));

    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    xhr.send(fd);
  });
}

export function PropertyFormClient({
  mode,
  propertyId,
  initialValues,
  categories,
  agents,
}: {
  mode: 'create' | 'edit';
  propertyId?: string;
  initialValues?: Partial<PropertyFormValues>;
  categories: Array<{ id: string; name: string }>;
  agents: Array<{ id: string; name: string; title: string }>;
}) {
  const router = useRouter();
  const [customAmenity, setCustomAmenity] = useState('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [modelPct, setModelPct] = useState<number | null>(null);
  const [dragOverImg, setDragOverImg] = useState(false);
  const [dragOverModel, setDragOverModel] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      slug: initialValues?.slug ?? '',
      subtitle: initialValues?.subtitle ?? '',
      description: initialValues?.description ?? '',
      propertyType: initialValues?.propertyType ?? 'Modern Villa',
      categoryId: initialValues?.categoryId ?? (categories[0]?.id || ''),
      listingType: initialValues?.listingType ?? 'Buy',
      status: initialValues?.status ?? 'active',
      featured: initialValues?.featured ?? false,
      price: initialValues?.price ?? 2500000,
      priceDisplay: initialValues?.priceDisplay ?? '',
      city: initialValues?.city ?? 'Malibu Coast, CA',
      state: initialValues?.state ?? 'CA',
      country: initialValues?.country ?? 'United States',
      neighborhood: initialValues?.neighborhood ?? '',
      address: initialValues?.address ?? '',
      bedrooms: initialValues?.bedrooms ?? 4,
      bathrooms: initialValues?.bathrooms ?? 4,
      areaSqFt: initialValues?.areaSqFt ?? 4200,
      yearBuilt: initialValues?.yearBuilt ?? 2025,
      parking: initialValues?.parking ?? 2,
      amenities: initialValues?.amenities ?? ['Zero-Edge Infinity Pool', 'Smart KNX Home Automation'],
      images: initialValues?.images ?? ['/images/villa-azure.jpg'],
      featuredImage: initialValues?.featuredImage ?? '/images/villa-azure.jpg',
      modelUrl: initialValues?.modelUrl ?? '',
      agentId: initialValues?.agentId ?? (agents[0]?.id || ''),
      architectName: initialValues?.architectName ?? 'Atelier Valois & Partners',
      metaTitle: initialValues?.metaTitle ?? '',
      metaDescription: initialValues?.metaDescription ?? '',
      keywords: initialValues?.keywords ?? '',
    },
  });

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = form;

  const watchedValues = watch();
  const images = watchedValues.images || [];
  const amenities = watchedValues.amenities || [];
  const featuredImage = watchedValues.featuredImage || images[0] || '';

  const handleImageFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      for (const file of Array.from(files)) {
        setUploadPct(0);
        const uploaded = await uploadFileWithProgress(file, 'properties', setUploadPct);
        const current = form.getValues('images') || [];
        const nextImages = [...current, uploaded.url];
        setValue('images', nextImages, { shouldDirty: true });
        if (!form.getValues('featuredImage')) {
          setValue('featuredImage', uploaded.url, { shouldDirty: true });
        }
      }
      setToast({ type: 'success', message: 'Image uploaded and saved to Media Library.' });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Image upload failed',
      });
    } finally {
      setUploadPct(null);
    }
  };

  const handleModelFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    try {
      setModelPct(0);
      const uploaded = await uploadFileWithProgress(file, 'models', setModelPct);
      setValue('modelUrl', uploaded.url, { shouldDirty: true });
      setToast({ type: 'success', message: `3D model "${uploaded.filename}" uploaded.` });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : '3D model upload failed',
      });
    } finally {
      setModelPct(null);
    }
  };

  const toggleAmenity = (item: string) => {
    const next = amenities.includes(item)
      ? amenities.filter((a) => a !== item)
      : [...amenities, item];
    setValue('amenities', next, { shouldDirty: true });
  };

  const addCustomAmenity = () => {
    const trimmed = customAmenity.trim();
    if (!trimmed || amenities.includes(trimmed)) return;
    setValue('amenities', [...amenities, trimmed], { shouldDirty: true });
    setCustomAmenity('');
  };

  const submitForm = async (
    values: PropertyFormValues,
    overrideStatus?: PropertyFormValues['status']
  ) => {
    setSubmitting(true);
    try {
      const payload: PropertyFormValues = {
        ...values,
        status: overrideStatus ?? values.status,
      };
      const url =
        mode === 'create'
          ? '/api/admin/properties'
          : `/api/admin/properties/${propertyId}`;
      const method = mode === 'create' ? 'POST' : 'PATCH';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to save property');
      }

      setToast({
        type: 'success',
        message:
          overrideStatus === 'draft'
            ? 'Saved property as draft.'
            : mode === 'create'
              ? 'Property published successfully.'
              : 'Property changes saved.',
      });
      router.push('/admin/properties');
      router.refresh();
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Save failed',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/properties"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-[#102a56] shadow-sm hover:border-[#1769ff]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#102a56]">
              {mode === 'create' ? 'Add New Luxury Property' : 'Edit Property Listing'}
            </h1>
            <p className="text-xs text-slate-500">
              Complete all 10 architectural, media, agent, and SEO sections below.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#102a56] shadow-sm hover:border-[#1769ff]"
          >
            <Eye className="h-3.5 w-3.5 text-[#1769ff]" />
            <span>Preview Property</span>
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit((v) => submitForm(v, 'draft'))}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#f3f5f8] px-4 py-2 text-xs font-bold text-[#102a56] hover:bg-slate-200/70 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save as Draft</span>
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit((v) =>
              submitForm(v, mode === 'create' ? 'active' : undefined)
            )}
            className="btn-primary-blue inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-white disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{mode === 'create' ? 'Publish Property' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      <form className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Basic Information */}
          <section className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              1. Basic Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Property Title *
                </label>
                <input
                  {...register('title', {
                    onChange: (e) => {
                      if (mode === 'create') {
                        setValue('slug', slugifyTitle(e.target.value), {
                          shouldValidate: true,
                        });
                      }
                    },
                  })}
                  placeholder="e.g., Villa Azure Cantilever"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm font-medium outline-none focus:border-[#1769ff] focus:bg-white"
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Unique Slug *
                </label>
                <input
                  {...register('slug')}
                  placeholder="villa-azure-cantilever"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-xs outline-none focus:border-[#1769ff] focus:bg-white"
                />
                {errors.slug && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {errors.slug.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Property Type *
                </label>
                <select
                  {...register('propertyType')}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm font-medium"
                >
                  <option value="Modern Villa">Modern Villa</option>
                  <option value="Sky Penthouse">Sky Penthouse</option>
                  <option value="Waterfront Estate">Waterfront Estate</option>
                  <option value="Glass Pavilion">Glass Pavilion</option>
                  <option value="Luxury Apartment">Luxury Apartment</option>
                  <option value="Commercial Property">Commercial Property</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Category
                </label>
                <select
                  {...register('categoryId')}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm font-medium"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Editorial Subtitle
                </label>
                <input
                  {...register('subtitle')}
                  placeholder="Architectural Limestone & Glass Sanctuary"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm outline-none focus:border-[#1769ff] focus:bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Full Architectural Description *
                </label>
                <textarea
                  rows={4}
                  {...register('description')}
                  placeholder="Describe the residence, architectural materials, vistas, and lifestyle..."
                  className="w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 p-4 text-sm outline-none focus:border-[#1769ff] focus:bg-white"
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 2. Property Pricing & 3. Location Information */}
          <section className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              2. Property Pricing
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Listing Type *
                </label>
                <select
                  {...register('listingType')}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm font-medium"
                >
                  <option value="Buy">Buy</option>
                  <option value="Rent">Rent</option>
                  <option value="Private Lease">Private Lease</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Numeric Price (USD) *
                </label>
                <input
                  type="number"
                  {...register('price', { valueAsNumber: true })}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-sm outline-none focus:border-[#1769ff] focus:bg-white"
                />
                {errors.price && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {errors.price.message}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Display Label (Optional)
                </label>
                <input
                  {...register('priceDisplay')}
                  placeholder="$18,500,000"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-sm outline-none focus:border-[#1769ff] focus:bg-white"
                />
              </div>
            </div>

            <h2 className="pt-3 text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              3. Location Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  City / Market *
                </label>
                <input
                  {...register('city')}
                  placeholder="Malibu Coast, CA"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm"
                />
                {errors.city && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {errors.city.message}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Neighborhood
                </label>
                <input
                  {...register('neighborhood')}
                  placeholder="Point Dume · Malibu"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  State / Region
                </label>
                <input
                  {...register('state')}
                  placeholder="CA"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Country *
                </label>
                <input
                  {...register('country')}
                  placeholder="United States"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Street Address *
                </label>
                <input
                  {...register('address')}
                  placeholder="29400 Pacific Coast Crest, Malibu, CA"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm"
                />
                {errors.address && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {errors.address.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 4. Property Specifications & 5. Amenities */}
          <section className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              4. Property Specifications
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Bedrooms *
                </label>
                <input
                  type="number"
                  {...register('bedrooms', { valueAsNumber: true })}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Bathrooms *
                </label>
                <input
                  type="number"
                  step="0.5"
                  {...register('bathrooms', { valueAsNumber: true })}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Area (sq ft) *
                </label>
                <input
                  type="number"
                  {...register('areaSqFt', { valueAsNumber: true })}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Year Built *
                </label>
                <input
                  type="number"
                  {...register('yearBuilt', { valueAsNumber: true })}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Parking Spaces
                </label>
                <input
                  type="number"
                  {...register('parking', { valueAsNumber: true })}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 font-mono text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                  Architect Studio
                </label>
                <input
                  {...register('architectName')}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm"
                />
              </div>
            </div>

            <h2 className="pt-3 text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              5. Amenities
            </h2>
            <div className="flex flex-wrap gap-2">
              {PRESET_AMENITIES.map((item) => {
                const selected = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                      selected
                        ? 'bg-[#1769ff] text-white shadow-sm'
                        : 'border border-slate-200 bg-[#f3f5f8] text-slate-700 hover:border-[#1769ff]/40'
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomAmenity();
                  }
                }}
                placeholder="Add custom architectural amenity..."
                className="h-10 flex-1 rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-xs"
              />
              <button
                type="button"
                onClick={addCustomAmenity}
                className="inline-flex items-center gap-1 rounded-2xl bg-[#102a56] px-4 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </section>

          {/* 6. Image Gallery & 7. 3D Model Upload */}
          <section className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              6. Image Gallery
            </h2>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverImg(true);
              }}
              onDragLeave={() => setDragOverImg(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverImg(false);
                void handleImageFiles(e.dataTransfer.files);
              }}
              className={cn(
                'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition',
                dragOverImg
                  ? 'border-[#1769ff] bg-[#1769ff]/6'
                  : 'border-slate-300 bg-[#f3f5f8]/60'
              )}
            >
              <ImagePlus className="h-8 w-8 text-[#1769ff]" />
              <p className="mt-2 text-xs font-bold text-[#102a56]">
                Drag & drop luxury photography here, or browse files
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Supports JPEG, PNG, WebP, AVIF up to 10 MB
              </p>
              <label className="btn-primary-blue mt-3 cursor-pointer rounded-full px-4 py-2 text-xs font-bold text-white">
                <span>Upload Images</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => void handleImageFiles(e.target.files)}
                  className="hidden"
                />
              </label>
              {uploadPct !== null && (
                <div className="mt-4 w-full max-w-xs">
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full bg-[#1769ff] transition-all"
                      style={{ width: `${uploadPct}%` }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#1769ff]">
                    Uploading {uploadPct}%
                  </p>
                </div>
              )}
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((img, i) => {
                  const isFeatured = featuredImage === img;
                  return (
                    <div
                      key={`${img}-${i}`}
                      className={cn(
                        'group relative aspect-[16/10] overflow-hidden rounded-2xl border-2 bg-slate-100',
                        isFeatured ? 'border-[#1769ff]' : 'border-transparent'
                      )}
                    >
                      <Image
                        src={img}
                        alt={`Gallery ${i + 1}`}
                        fill
                        className="object-cover"
                        sizes="200px"
                      />
                      <div className="absolute inset-x-2 top-2 flex justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => setValue('featuredImage', img)}
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm',
                            isFeatured
                              ? 'bg-[#1769ff] text-white'
                              : 'bg-white/90 text-[#102a56]'
                          )}
                        >
                          {isFeatured ? 'Featured' : 'Set Cover'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = images.filter((_, idx) => idx !== i);
                            setValue('images', next);
                            if (isFeatured) setValue('featuredImage', next[0] || '');
                          }}
                          className="rounded-full bg-red-600 p-1 text-white shadow-sm"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <h2 className="pt-3 text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              7. 3D Model Upload (GLB / GLTF)
            </h2>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverModel(true);
              }}
              onDragLeave={() => setDragOverModel(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverModel(false);
                void handleModelFile(e.dataTransfer.files);
              }}
              className={cn(
                'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-6 text-center transition',
                dragOverModel
                  ? 'border-[#1769ff] bg-[#1769ff]/6'
                  : 'border-slate-300 bg-[#f3f5f8]/60'
              )}
            >
              <Box className="h-7 w-7 text-[#1769ff]" />
              <p className="mt-2 text-xs font-bold text-[#102a56]">
                {watchedValues.modelUrl
                  ? `Linked 3D Model: ${watchedValues.modelUrl}`
                  : 'Drag & drop .glb or .gltf architectural model (max 50 MB)'}
              </p>
              <label className="mt-3 cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-[#102a56] shadow-sm hover:border-[#1769ff]">
                <UploadCloud className="mr-1.5 inline h-3.5 w-3.5 text-[#1769ff]" />
                <span>Select GLB / GLTF</span>
                <input
                  type="file"
                  accept=".glb,.gltf"
                  onChange={(e) => void handleModelFile(e.target.files)}
                  className="hidden"
                />
              </label>
              {modelPct !== null && (
                <p className="mt-2 font-mono text-[11px] text-[#1769ff]">
                  Uploading 3D asset: {modelPct}%
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Right Sidebar Sections 8, 9, 10 */}
        <div className="space-y-6 lg:col-span-4">
          {/* 8. Agent Assignment */}
          <section className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              8. Agent Assignment
            </h2>
            <select
              {...register('agentId')}
              className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm font-medium"
            >
              <option value="">Unassigned</option>
              {agents.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.name} — {ag.title}
                </option>
              ))}
            </select>
          </section>

          {/* 9. SEO Settings */}
          <section className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              9. SEO Settings
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                Meta Title
              </label>
              <input
                {...register('metaTitle')}
                placeholder="Property Title | ELITE ESTATES"
                className="h-10 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-3.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                Meta Description
              </label>
              <textarea
                rows={3}
                {...register('metaDescription')}
                placeholder="Search engine summary..."
                className="w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 p-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                Keywords (comma separated)
              </label>
              <input
                {...register('keywords')}
                placeholder="malibu villa, luxury estate, infinity pool"
                className="h-10 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-3.5 text-xs"
              />
            </div>
          </section>

          {/* 10. Publish Settings */}
          <section className="rounded-3xl border border-white bg-white/95 p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1769ff]">
              10. Publish Settings
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#102a56]">
                Listing Status
              </label>
              <select
                {...register('status')}
                className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f3f5f8]/60 px-4 text-sm font-semibold"
              >
                <option value="active">Active (Published)</option>
                <option value="draft">Draft</option>
                <option value="pending">Pending Review</option>
                <option value="sold">Sold</option>
                <option value="rented">Rented</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200/90 bg-[#f3f5f8]/70 px-4 py-3">
              <span className="flex items-center gap-2 text-xs font-bold text-[#102a56]">
                <Star className="h-4 w-4 text-[#1769ff]" />
                <span>Feature on Homepage</span>
              </span>
              <input
                type="checkbox"
                {...register('featured')}
                className="h-4 w-4 rounded text-[#1769ff]"
              />
            </label>
          </section>
        </div>
      </form>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setPreviewOpen(false)}
            className="fixed inset-0 bg-[#102a56]/55 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl">
            <div className="relative h-64 w-full bg-slate-100">
              <Image
                src={featuredImage || '/images/villa-azure.jpg'}
                alt={watchedValues.title || 'Preview'}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-[#102a56] shadow"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1769ff]/10 px-3 py-1 text-xs font-bold text-[#1769ff]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {watchedValues.listingType} · {watchedValues.propertyType}
                </span>
                <span className="font-mono text-2xl font-extrabold text-[#102a56]">
                  {watchedValues.priceDisplay ||
                    `$${Number(watchedValues.price || 0).toLocaleString('en-US')}`}
                </span>
              </div>
              <h3 className="text-2xl font-extrabold text-[#102a56]">
                {watchedValues.title || 'Untitled Residence'}
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                {watchedValues.address || watchedValues.city}
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                {watchedValues.description}
              </p>
            </div>
          </div>
        </div>
      )}

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
