import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { PropertyDetailView } from '@/components/property/PropertyDetailView';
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
    title: `${property.title} | ${settings.websiteName}`,
    description: property.subtitle || property.description.slice(0, 155),
  };
}

async function PropertyDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { settings, property, similarProperties } =
    await getPublicPropertyDetailData(id);

  if (!property) {
    notFound();
  }

  return (
    <>
      <Navbar solid />
      <PropertyDetailView
        property={property}
        similarProperties={similarProperties}
        settings={settings}
      />
    </>
  );
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#eef4fd] pt-24">
          <div className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 sm:px-6 lg:px-8">
            <div className="h-9 w-40 rounded-full bg-slate-200" />
            <div className="h-32 rounded-[28px] bg-white/80" />
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="h-[420px] rounded-[28px] bg-white/80 lg:col-span-8" />
              <div className="h-[420px] rounded-[28px] bg-white/80 lg:col-span-4" />
            </div>
          </div>
        </div>
      }
    >
      <PropertyDetailContent params={params} />
    </Suspense>
  );
}
