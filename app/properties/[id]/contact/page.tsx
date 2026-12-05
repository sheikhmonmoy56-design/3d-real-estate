import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, Building2, Mail, MapPin, Phone } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { AdvisorContactCard } from '@/components/property/AdvisorContactCard';
import { getPublicPropertyDetailData } from '@/lib/public-site-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { settings, property } = await getPublicPropertyDetailData(id);

  if (!property) {
    return {
      title: `Residence Not Found | ${settings.websiteName}`,
    };
  }

  return {
    title: `Contact & Book Viewing · ${property.title} | ${settings.websiteName}`,
    description: `Connect with ${property.agent.name} to arrange a private viewing or submit an inquiry for ${property.title}.`,
  };
}

async function PropertyContactContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { settings, property } = await getPublicPropertyDetailData(id);

  if (!property) {
    notFound();
  }

  const propertyHref = `/properties/${encodeURIComponent(property.slug || property.id)}`;
  const previewImg = property.images[0] || '/images/villa-azure.jpg';

  return (
    <>
      <Navbar solid />
      <div className="relative min-h-screen bg-gradient-to-b from-[#eef4fd] via-[#f6f9ff] to-[#ffffff] pt-24 text-[#17243a]">
        <div
          aria-hidden="true"
          className="hero-architectural-grid pointer-events-none absolute inset-0 opacity-55"
        />

        <main className="relative z-10 mx-auto max-w-2xl px-4 pb-20 sm:px-6">
          <div className="mb-6">
            <Link
              href={propertyHref}
              className="inline-flex items-center gap-2 rounded-full border border-[#c7daf8] bg-white/90 px-4 py-2 text-xs font-semibold text-[#102a56] shadow-sm backdrop-blur-md transition hover:border-[#1769ff]/40 hover:text-[#1769ff]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Property</span>
            </Link>
          </div>

          {/* Selected Property Summary */}
          <div className="mb-6 flex items-center gap-4 rounded-[24px] border border-[#d5e3f8] bg-white/95 p-4 shadow-[0_18px_42px_-22px_rgba(16,42,86,0.16)]">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#f3f5f8]">
              <Image
                src={previewImg}
                alt={property.title}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-[#1769ff] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {property.mode}
                </span>
                <span className="rounded-full border border-[#c7daf8] bg-[#f3f7ff] px-2.5 py-0.5 text-[10px] font-semibold text-[#102a56]">
                  {property.propertyType}
                </span>
              </div>
              <h1 className="mt-1.5 truncate text-base font-extrabold text-[#102a56] sm:text-lg">
                {property.title}
              </h1>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <MapPin className="h-3 w-3 text-[#1769ff]" />
                  {property.location || property.neighborhood}
                </span>
                <span className="font-mono text-sm font-extrabold text-[#102a56]">
                  {property.priceDisplay}
                </span>
              </div>
            </div>
          </div>

          {/* Agent Details & Booking Section */}
          <section
            aria-label="Listing Advisor and Private Booking"
            className="rounded-[28px] border border-[#d5e3f8] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,42,86,0.18)] sm:p-8"
          >
            <AdvisorContactCard property={property} />
          </section>
        </main>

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
    </>
  );
}

export default function PropertyContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#eef4fd] pt-24">
          <div className="mx-auto max-w-2xl animate-pulse space-y-6 px-4 sm:px-6">
            <div className="h-9 w-36 rounded-full bg-slate-200" />
            <div className="h-28 rounded-[24px] bg-white/80" />
            <div className="h-[460px] rounded-[28px] bg-white/80" />
          </div>
        </div>
      }
    >
      <PropertyContactContent params={params} />
    </Suspense>
  );
}
