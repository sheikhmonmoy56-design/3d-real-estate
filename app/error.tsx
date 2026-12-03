'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default function GlobalSegmentError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error('Route error boundary caught:', error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-700">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="font-serif text-3xl font-semibold text-slate-900">
        Something interrupted this view
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
        Our architectural presentation encountered an unexpected server or network
        response. Please retry loading this residence view.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="blue-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition"
        >
          <RotateCcw className="h-4 w-4" />
          Retry View
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Home className="h-4 w-4" />
          Return Home
        </Link>
      </div>
    </div>
  );
}
