import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f3f5f8] px-6 text-center text-[#17243a]">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-[#1769ff]">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#102a56]">
        Return to ELITE ESTATES
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-600">
        The requested view could not be located. Return to the main showcase.
      </p>
      <Link
        href="/"
        className="btn-primary-blue mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
