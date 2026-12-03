import { Suspense } from 'react';
import { connection } from 'next/server';
import Link from 'next/link';
import { ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { auth } from '@/lib/auth';
import {
  getCategoryCounts,
  getFeaturedProperties,
  getProperties,
  getUserFavoriteIds,
} from '@/lib/data';
import { HeroSection } from '@/components/home/HeroSection';
import { PropertySearchBar } from '@/components/home/PropertySearchBar';
import { FeaturedProperties } from '@/components/home/FeaturedProperties';
import { PropertyCategories } from '@/components/home/PropertyCategories';
import { AgentsSection } from '@/components/home/AgentsSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { ContactFormClient } from '@/components/home/ContactFormClient';

function PortfolioStreamFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-24 animate-pulse rounded-3xl bg-slate-100" />
      <div className="mt-12 grid gap-7 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-96 animate-pulse rounded-3xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    </div>
  );
}

async function HomePortfolioStream() {
  await connection();
  const [session, featured, catalogSummary, categoryCounts] = await Promise.all([
    auth(),
    getFeaturedProperties(6),
    getProperties({ limit: 1 }),
    getCategoryCounts(),
  ]);

  const favoriteIds = await getUserFavoriteIds(session?.user?.id);

  return (
    <>
      <PropertySearchBar cities={catalogSummary.cities} />
      <FeaturedProperties properties={featured} favoriteIds={favoriteIds} />
      <PropertyCategories counts={categoryCounts} />
    </>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* 1. Interactive 3D Hero */}
      <HeroSection />

      {/* 2-4. Search Console, Featured 3D Estates, Architectural Categories */}
      <Suspense fallback={<PortfolioStreamFallback />}>
        <HomePortfolioStream />
      </Suspense>

      {/* Architectural Advantage Banner */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-[#0b172a] px-6 py-14 text-white shadow-2xl sm:px-12 lg:px-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Spatial Transparency Standard
              </div>
              <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                Every Listing Verified in Real-Time Interactive 3D
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Test sun-angle exposure from daylight through blue twilight,
                inspect structural cantilevers in wireframe mode, and book live
                virtual or on-site tours with complete architectural clarity.
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/80 px-5 py-3.5 text-xs text-slate-300">
                <ShieldCheck className="h-5 w-5 shrink-0 text-sky-400" />
                <span>
                  Direct representation with verified architectural dossiers &amp;
                  instant scheduling.
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/buy"
                  className="blue-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
                >
                  Browse Sales
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/rent"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-600 bg-slate-800/80 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Executive Leases
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Senior Advisory Profiles */}
      <AgentsSection />

      {/* 6. Global Collector Testimonials */}
      <TestimonialsSection />

      {/* 7. Private Consultation Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-blue-700">
              Concierge Desk
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Commission a Private Acquisition or 3D Briefing
            </h2>
            <p className="text-sm leading-7 text-slate-600 sm:text-base">
              Whether acquiring an off-market oceanfront compound or leasing a
              furnished Tribeca penthouse, our managing partners tailor every
              search with discretion and architectural rigor.
            </p>
            <div className="space-y-3 border-t border-slate-200 pt-5 text-sm text-slate-700">
              <p>
                <strong className="font-semibold text-slate-950">
                  Private Offices:
                </strong>{' '}
                Beverly Hills · Tribeca NYC · Miami Beach · Aspen
              </p>
              <p>
                <strong className="font-semibold text-slate-950">
                  Direct Advisory:
                </strong>{' '}
                +1 (310) 555-0194 · concierge@eliteestates.com
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </section>
    </div>
  );
}
