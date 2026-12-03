import Link from 'next/link';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-blue-700 shadow-sm">
        <Compass className="h-8 w-8" />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-blue-700">
        404 · Residence Not Found
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
        This architectural listing is off-market
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600">
        The estate you requested may have been privately acquired or relocated.
        Browse our curated portfolio of active 3D-verified properties.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/properties"
          className="blue-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition"
        >
          Explore Portfolio
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
