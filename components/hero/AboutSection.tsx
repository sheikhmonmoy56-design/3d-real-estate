import Image from 'next/image';
import { Award, Building2, MapPin, ShieldCheck } from 'lucide-react';

const PARTNERS = [
  {
    name: 'Elena Vance',
    role: 'Managing Partner · California',
    image: '/images/agent-elena.jpg',
  },
  {
    name: 'Marcus Sterling',
    role: 'Director · Waterfront Estates',
    image: '/images/agent-marcus.jpg',
  },
  {
    name: 'Sophia Laurent',
    role: 'Director · New York & Aspen',
    image: '/images/agent-sophia.jpg',
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-label="About ELITE ESTATES"
      className="mx-auto mt-24 max-w-7xl scroll-mt-28 border-t border-[#c7daf8] pt-16 sm:mt-28 sm:pt-20"
    >
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Column */}
        <div className="space-y-6 lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#1769ff]/20 bg-[#1769ff]/8 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769ff]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1769ff]" />
            Our Practice
          </span>

          <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-[#102a56] sm:text-4xl">
            Architectural Representation Across Five Prime Markets
          </h2>

          <p className="text-sm leading-relaxed text-[#17243a]/80 sm:text-base">
            Since 2011, ELITE ESTATES has advised private buyers, architects,
            and family offices across Malibu, Beverly Hills, Tribeca, Miami
            Beach, and Aspen. We focus on residential properties with clear
            structural provenance, coastal or skyline sightlines, and lasting
            neighborhood value.
          </p>

          <div className="grid grid-cols-2 gap-3.5 pt-2 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#d5e3f8] bg-white/90 p-4 shadow-sm">
              <Building2 className="h-4 w-4 text-[#1769ff]" />
              <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                $1.4B+
              </p>
              <p className="text-xs text-[#17243a]/70">Closed Volume</p>
            </div>
            <div className="rounded-2xl border border-[#d5e3f8] bg-white/90 p-4 shadow-sm">
              <Award className="h-4 w-4 text-[#1769ff]" />
              <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                15+ Yrs
              </p>
              <p className="text-xs text-[#17243a]/70">Market Tenure</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-[#d5e3f8] bg-white/90 p-4 shadow-sm sm:col-span-1">
              <ShieldCheck className="h-4 w-4 text-[#1769ff]" />
              <p className="mt-2 font-mono text-xl font-extrabold text-[#102a56]">
                Direct
              </p>
              <p className="text-xs text-[#17243a]/70">Partner Advisory</p>
            </div>
          </div>

          {/* Senior Partners Strip */}
          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            {PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className="flex items-center gap-3 rounded-2xl border border-[#d5e3f8] bg-white/85 p-3 shadow-sm"
              >
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200">
                  <Image
                    src={partner.image}
                    alt={partner.name}
                    fill
                    className="object-cover object-top"
                    sizes="40px"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#102a56]">
                    {partner.name}
                  </p>
                  <p className="truncate text-[11px] text-[#17243a]/65">
                    {partner.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Architectural Image Frame */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-[28px] border border-[#d5e3f8] bg-white p-2.5 shadow-[0_24px_60px_-22px_rgba(16,42,86,0.2)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-[#e9f1fe]">
              <Image
                src="/images/interior-atrium.jpg"
                alt="ELITE ESTATES double-height marble atrium residence"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102a56]/55 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#102a56]/55 px-3 py-1 backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5 text-sky-300" />
                  9440 Wilshire Blvd, Beverly Hills
                </span>
                <span className="hidden font-mono text-[11px] text-sky-200 sm:inline">
                  By Private Appointment
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
