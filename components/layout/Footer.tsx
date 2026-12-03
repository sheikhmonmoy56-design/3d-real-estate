import Link from 'next/link';
import { Building2, MapPin, Phone, Mail, ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#0b172a] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-5 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-400 text-white shadow-lg shadow-blue-500/25">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif text-xl font-semibold tracking-[0.14em] text-white">
                  ELITE ESTATES
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-sky-300">
                  Architectural 3D Brokerage
                </p>
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Curating trophy coastal villas, sky penthouses, and modernist waterfront
              compounds with interactive spatial 3D previews and private advisory
              representation.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-mono text-slate-400">
              <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">
                Malibu
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">
                Tribeca NYC
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">
                Miami Beach
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">
                Aspen
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-sky-300">
                Portfolio
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link href="/properties" className="hover:text-white transition">
                    All Residences
                  </Link>
                </li>
                <li>
                  <Link href="/buy" className="hover:text-white transition">
                    Estates for Acquisition
                  </Link>
                </li>
                <li>
                  <Link href="/rent" className="hover:text-white transition">
                    Executive Leases
                  </Link>
                </li>
                <li>
                  <Link
                    href="/properties?category=penthouse"
                    className="hover:text-white transition"
                  >
                    Sky Penthouses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/properties?category=waterfront"
                    className="hover:text-white transition"
                  >
                    Waterfront Compounds
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-sky-300">
                Advisory
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link href="/about" className="hover:text-white transition">
                    Our Architectural Ethos
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition">
                    Private Consultation
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white transition">
                    Client Portfolio
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition">
                    Member Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-white transition">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-sky-300">
                Global Flagship
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>9440 Wilshire Blvd, Penthouse Suite, Beverly Hills, CA</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>+1 (310) 555-0194</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>concierge@eliteestates.com</span>
                </li>
              </ul>
              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20"
              >
                Schedule Advisory Call
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; 2026 ELITE ESTATES International Realty. All rights reserved.</p>
          <p className="font-mono tracking-wider text-slate-500">
            REAL-TIME 3D SPATIAL GALLERY · WHITE · SILVER · SAPPHIRE
          </p>
        </div>
      </div>
    </footer>
  );
}
