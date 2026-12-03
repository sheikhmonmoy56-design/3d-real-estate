import fs from 'node:fs';
import path from 'node:path';
import { Building2, Mail, MapPin, Phone } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { CinematicVideoHero } from '@/components/hero/CinematicVideoHero';
import { HeroSearchAndProperties } from '@/components/hero/HeroSearchAndProperties';

export default function HomePage() {
  const videosDir = path.join(process.cwd(), 'public', 'videos');
  const hasMp4 = fs.existsSync(path.join(videosDir, 'luxury-villa.mp4'));
  const hasWebm = fs.existsSync(path.join(videosDir, 'luxury-villa.webm'));

  return (
    <div className="relative min-h-screen bg-white text-[#17243a]">
      {/* Transparent Floating Glass Navigation Bar */}
      <Navbar />

      {/* Full-Screen Cinematic Video Hero (100% First Viewport) */}
      <CinematicVideoHero hasMp4={hasMp4} hasWebm={hasWebm} />

      {/* Preserved Search Console + Featured Luxury Properties Section */}
      <div
        id="about"
        className="relative overflow-hidden bg-gradient-to-b from-white via-[#f3f5f8]/70 to-[#f3f5f8]"
      >
        {/* Subtle Architectural Grid & Ambient Silver/Blue Backdrops */}
        <div
          aria-hidden="true"
          className="hero-architectural-grid pointer-events-none absolute inset-0 opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-[#1769ff]/8 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-24 h-[480px] w-[480px] rounded-full bg-sky-200/45 blur-3xl"
        />

        <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-2 sm:px-6 sm:pb-28 sm:pt-4 lg:px-8">
          <HeroSearchAndProperties />
        </main>

        {/* Clean Luxury Brand Footer */}
        <footer
          id="footer-contact"
          className="relative z-10 border-t border-slate-200/80 bg-white/80 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 text-xs text-[#17243a]/75 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1769ff] to-[#102a56] text-white">
                <Building2 className="h-4 w-4" />
              </span>
              <span className="font-extrabold tracking-[0.14em] text-[#102a56]">
                ELITE <span className="text-[#1769ff]">ESTATES</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#1769ff]" />
                Beverly Hills · Malibu · Tribeca · Miami
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#1769ff]" />
                +1 (310) 555-0194
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#1769ff]" />
                concierge@eliteestates.com
              </span>
            </div>

            <p className="font-mono text-[11px] text-[#17243a]/55">
              &copy; 2026 ELITE ESTATES
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
