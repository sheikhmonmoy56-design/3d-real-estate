'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowUpRight,
  Bath,
  BedDouble,
  Box,
  Building2,
  Calendar,
  Car,
  Check,
  Compass,
  Heart,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Share2,
} from 'lucide-react';
import type { LuxuryProperty } from '@/lib/properties-catalog';
import type { PublicSiteSettings } from '@/lib/public-site-data';
import { PropertyCard } from '@/components/hero/PropertyCard';
import { AdvisorContactCard } from '@/components/property/AdvisorContactCard';
import { cn } from '@/lib/utils';

export function PropertyDetailView({
  property,
  similarProperties,
  settings,
}: {
  property: LuxuryProperty;
  similarProperties: LuxuryProperty[];
  settings: PublicSiteSettings;
}) {
  const images = property.images.length
    ? property.images
    : ['/images/villa-azure.jpg'];
  const contactHref = `/properties/${encodeURIComponent(property.slug || property.id)}/contact`;

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [imgFallback, setImgFallback] = useState<Record<number, string>>({});
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (/^[a-f0-9]{24}$/i.test(property.id)) {
      void fetch(`/api/properties/${property.id}/view`, { method: 'POST' }).catch(
        () => undefined
      );
    }
  }, [property.id]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const activeImageSrc =
    imgFallback[activeImageIdx] || images[activeImageIdx] || images[0];
  const isCurrentSaved = savedIds.includes(property.id);
  const fullLocationLine = [
    property.address,
    property.neighborhood,
    property.location,
    property.state,
  ]
    .filter(Boolean)
    .filter((v, idx, arr) => arr.indexOf(v) === idx)
    .join(' · ');

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#eef4fd] via-[#f6f9ff] to-[#ffffff] pt-24 text-[#17243a]">
      <div
        aria-hidden="true"
        className="hero-architectural-grid pointer-events-none absolute inset-0 opacity-55"
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {/* Breadcrumb & Actions */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#properties"
            className="inline-flex items-center gap-2 rounded-full border border-[#c7daf8] bg-white/90 px-4 py-2 text-xs font-semibold text-[#102a56] shadow-sm backdrop-blur-md transition hover:border-[#1769ff]/40 hover:text-[#1769ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Properties</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggleSave(property.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition',
                isCurrentSaved
                  ? 'border-[#1769ff] bg-[#1769ff] text-white shadow-sm'
                  : 'border-[#c7daf8] bg-white/90 text-[#102a56] hover:border-[#1769ff]/40 hover:text-[#1769ff]'
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', isCurrentSaved && 'fill-current')} />
              <span>{isCurrentSaved ? 'Saved' : 'Save Residence'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c7daf8] bg-white/90 px-4 py-2 text-xs font-semibold text-[#102a56] shadow-sm transition hover:border-[#1769ff]/40 hover:text-[#1769ff]"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
            </button>
          </div>
        </div>

        {/* Main Gallery + Sidebar */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Gallery, Property Header, Mobile Contact CTA, Specs & Amenities */}
          <div className="space-y-8 lg:col-span-8">
            {/* Gallery */}
            <div className="rounded-[28px] border border-[#d5e3f8] bg-white p-3 shadow-[0_20px_50px_-24px_rgba(16,42,86,0.16)] sm:p-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#f3f5f8]">
                <Image
                  src={activeImageSrc}
                  alt={`${property.title} photo ${activeImageIdx + 1}`}
                  fill
                  priority
                  quality={85}
                  sizes="(max-width: 1024px) 100vw, 820px"
                  onError={() =>
                    setImgFallback((prev) => ({
                      ...prev,
                      [activeImageIdx]: '/images/estate-sovereign.jpg',
                    }))
                  }
                  className="object-cover"
                />
              </div>

              {images.length > 1 && (
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {images.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveImageIdx(i)}
                      className={cn(
                        'relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition',
                        activeImageIdx === i
                          ? 'border-[#1769ff] shadow-sm'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      )}
                    >
                      <Image
                        src={imgFallback[i] || img}
                        alt={`${property.title} thumbnail ${i + 1}`}
                        fill
                        sizes="200px"
                        onError={() =>
                          setImgFallback((prev) => ({
                            ...prev,
                            [i]: '/images/estate-sovereign.jpg',
                          }))
                        }
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Contact Us CTA (navigates to dedicated Agent & Booking page) */}
            <div className="flex flex-col gap-3 rounded-[24px] border border-[#c7daf8] bg-white/95 p-4 shadow-[0_16px_38px_-20px_rgba(16,42,86,0.18)] sm:flex-row sm:items-center sm:justify-between lg:hidden">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-slate-200">
                  <Image
                    src={property.agent.image}
                    alt={property.agent.name}
                    fill
                    sizes="44px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1769ff]">
                    Listing Advisor
                  </p>
                  <p className="truncate text-sm font-bold text-[#102a56]">
                    {property.agent.name}
                  </p>
                </div>
              </div>

              <Link
                href={contactHref}
                className="btn-primary-blue inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-xs font-bold text-white transition active:scale-[0.98] sm:w-auto"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Contact Us</span>
              </Link>
            </div>

            {/* Property Header */}
            <div className="flex flex-col justify-between gap-5 rounded-[28px] border border-[#d5e3f8] bg-white/90 p-6 shadow-[0_20px_50px_-24px_rgba(16,42,86,0.16)] backdrop-blur-xl sm:p-8 lg:flex-row lg:items-end">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider',
                      property.mode === 'Buy'
                        ? 'bg-[#1769ff] text-white'
                        : 'bg-[#102a56] text-sky-200'
                    )}
                  >
                    {property.mode}
                  </span>
                  <span className="rounded-full border border-[#c7daf8] bg-[#f3f7ff] px-3 py-1 text-[11px] font-semibold text-[#102a56]">
                    {property.propertyType}
                  </span>
                  {property.location && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769ff]">
                      <MapPin className="h-3.5 w-3.5" />
                      {property.location}
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-[#102a56] sm:text-4xl">
                  {property.title}
                </h1>
                {property.subtitle && (
                  <p className="max-w-2xl text-sm leading-relaxed text-[#17243a]/75 sm:text-base">
                    {property.subtitle}
                  </p>
                )}
                {fullLocationLine && (
                  <p className="text-xs font-medium text-slate-500">
                    {fullLocationLine}
                  </p>
                )}
              </div>

              <div className="shrink-0 lg:text-right">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769ff]">
                  Asking Representation
                </p>
                <p className="mt-1 font-mono text-3xl font-extrabold tracking-tight text-[#102a56] sm:text-4xl">
                  {property.priceDisplay}
                </p>
              </div>
            </div>

            {/* Key Architectural Specs */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#d5e3f8] bg-white p-4 shadow-sm">
                <BedDouble className="h-4.5 w-4.5 text-[#1769ff]" />
                <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                  {property.beds}
                </p>
                <p className="text-xs text-slate-500">Bedrooms</p>
              </div>

              <div className="rounded-2xl border border-[#d5e3f8] bg-white p-4 shadow-sm">
                <Bath className="h-4.5 w-4.5 text-[#1769ff]" />
                <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                  {property.baths}
                </p>
                <p className="text-xs text-slate-500">Bathrooms</p>
              </div>

              <div className="rounded-2xl border border-[#d5e3f8] bg-white p-4 shadow-sm">
                <Maximize2 className="h-4.5 w-4.5 text-[#1769ff]" />
                <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                  {property.areaSqFt.toLocaleString('en-US')}
                </p>
                <p className="text-xs text-slate-500">Living Sq Ft</p>
              </div>

              <div className="rounded-2xl border border-[#d5e3f8] bg-white p-4 shadow-sm">
                <Calendar className="h-4.5 w-4.5 text-[#1769ff]" />
                <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                  {property.yearBuilt}
                </p>
                <p className="text-xs text-slate-500">Year Built</p>
              </div>

              <div className="rounded-2xl border border-[#d5e3f8] bg-white p-4 shadow-sm">
                <Compass className="h-4.5 w-4.5 text-[#1769ff]" />
                <p className="mt-2 truncate text-sm font-bold text-[#102a56]">
                  {property.architect}
                </p>
                <p className="text-xs text-slate-500">Lead Architect</p>
              </div>

              {typeof property.parking === 'number' && (
                <div className="rounded-2xl border border-[#d5e3f8] bg-white p-4 shadow-sm">
                  <Car className="h-4.5 w-4.5 text-[#1769ff]" />
                  <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                    {property.parking}
                  </p>
                  <p className="text-xs text-slate-500">Garage Bays</p>
                </div>
              )}
            </div>

            {/* Description & Amenities */}
            <div className="space-y-6 rounded-[28px] border border-[#d5e3f8] bg-white p-6 shadow-[0_18px_45px_-24px_rgba(16,42,86,0.14)] sm:p-8">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-[#102a56]">
                  Architectural Overview
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#17243a]/85 sm:text-base">
                  {property.description}
                </p>
              </div>

              {property.features.length > 0 && (
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#1769ff]">
                    Signature Amenities & Highlights
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {property.features.map((feat) => (
                      <div
                        key={feat}
                        className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-[#f7fafe] px-4 py-3 text-xs font-semibold text-[#102a56]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#1769ff]" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {property.modelUrl && (
                <div className="border-t border-slate-100 pt-6">
                  <a
                    href={property.modelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#1769ff]/25 bg-[#1769ff]/8 px-5 py-2.5 text-xs font-bold text-[#1769ff] transition hover:bg-[#1769ff]/15"
                  >
                    <Box className="h-4 w-4" />
                    <span>Open Interactive 3D Spatial Tour</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (Desktop): Sticky Advisor & Private Viewing / Inquiry */}
          <aside
            id="advisor-panel"
            className="hidden lg:col-span-4 lg:block"
          >
            <div className="sticky top-24 rounded-[28px] border border-[#d5e3f8] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,42,86,0.18)]">
              <AdvisorContactCard property={property} />
            </div>
          </aside>
        </div>

        {/* Similar Properties Section */}
        {similarProperties.length > 0 && (
          <section
            aria-label="Similar Properties"
            className="mt-20 border-t border-[#c7daf8] pt-14"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#1769ff]/20 bg-[#1769ff]/8 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769ff]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1769ff]" />
                  Related Residences
                </span>
                <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.02em] text-[#102a56] sm:text-3xl">
                  Similar Properties You May Like
                </h2>
                <p className="mt-1.5 text-sm text-[#17243a]/75">
                  Handpicked listings matching {property.propertyType} style and
                  market positioning.
                </p>
              </div>

              <Link
                href="/#properties"
                className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#c7daf8] bg-white px-4 py-2 text-xs font-semibold text-[#102a56] shadow-sm transition hover:border-[#1769ff]/40 hover:text-[#1769ff] sm:self-auto"
              >
                <span>View All Residences</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {similarProperties.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  isSaved={savedIds.includes(item.id)}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Brand Footer */}
      <footer className="relative z-10 border-t border-[#c7daf8] bg-[#e9f1fe]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 text-xs text-[#17243a]/75 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1769ff] to-[#102a56] text-white">
              <Building2 className="h-4 w-4" />
            </span>
            <span className="font-extrabold tracking-[0.14em] text-[#102a56]">
              {settings.websiteName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#1769ff]" />
              {settings.officeAddress}
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#1769ff]" />
              {settings.phoneNumber}
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#1769ff]" />
              {settings.contactEmail}
            </span>
          </div>

          <p className="font-mono text-[11px] text-[#17243a]/55">
            {settings.footerContent}
          </p>
        </div>
      </footer>
    </div>
  );
}
