import fs from 'node:fs';
import path from 'node:path';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { Building2, Mail, MapPin, Phone } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { CinematicVideoHero } from '@/components/hero/CinematicVideoHero';
import { HeroSearchAndProperties } from '@/components/hero/HeroSearchAndProperties';
import { AboutSection } from '@/components/hero/AboutSection';
import { getPublicStorefrontData } from '@/lib/public-site-data';
import { LUXURY_PROPERTIES } from '@/lib/properties-catalog';

async function LiveStorefront({
  hasMp4,
  hasWebm,
}: {
  hasMp4: boolean;
  hasWebm: boolean;
}) {
  await connection();
  const { settings, properties } = await getPublicStorefrontData();

  return (
    <div className="relative min-h-screen bg-white text-[#17243a]">
      {/* Transparent Floating Glass Navigation Bar */}
      <Navbar />

      {/* Full-Screen Cinematic Video Hero (100% First Viewport) */}
      <CinematicVideoHero
        hasMp4={hasMp4}
        hasWebm={hasWebm}
        heroBadge={settings.heroBadge}
        heroHeading={settings.heroHeading}
        heroHighlight={settings.heroHighlight}
        heroDescription={settings.heroDescription}
      />

      {/* Preserved Search Console + Featured Luxury Properties + Bottom About Section */}
      <div className="relative overflow-x-clip bg-gradient-to-b from-[#dce8fb] via-[#eef4fd] to-[#f7fafe]">
        {/* Subtle top edge blend from hero ocean navy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0b1f42]/18 via-[#b8d1f8]/35 to-transparent"
        />
        {/* Subtle Architectural Grid & Ambient Hero-Matched Blue Backdrops */}
        <div
          aria-hidden="true"
          className="hero-architectural-grid pointer-events-none absolute inset-0 opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-8 h-[420px] w-[420px] rounded-full bg-[#1769ff]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-24 h-[480px] w-[480px] rounded-full bg-[#102a56]/8 blur-3xl"
        />

        <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pb-28 sm:pt-14 lg:px-8 lg:pt-16">
          <HeroSearchAndProperties initialProperties={properties} />
          <AboutSection />
        </main>

        {/* Clean Luxury Brand Footer */}
        <footer
          id="footer-contact"
          className="relative z-10 scroll-mt-24 border-t border-[#c7daf8] bg-[#e9f1fe]/85 backdrop-blur-md"
        >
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
    </div>
  );
}

export default function HomePage() {
  const videosDir = path.join(process.cwd(), 'public', 'videos');
  const hasMp4 = fs.existsSync(path.join(videosDir, 'luxury-villa.mp4'));
  const hasWebm = fs.existsSync(path.join(videosDir, 'luxury-villa.webm'));

  return (
    <Suspense
      fallback={
        <div className="relative min-h-screen bg-white text-[#17243a]">
          <Navbar />
          <CinematicVideoHero hasMp4={hasMp4} hasWebm={hasWebm} />
          <div className="bg-gradient-to-b from-[#dce8fb] via-[#eef4fd] to-[#f7fafe]">
            <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16">
              <HeroSearchAndProperties initialProperties={LUXURY_PROPERTIES} />
              <AboutSection />
            </main>
          </div>
        </div>
      }
    >
      <LiveStorefront hasMp4={hasMp4} hasWebm={hasWebm} />
    </Suspense>
  );
}
