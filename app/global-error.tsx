'use client';

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center text-slate-900">
        <h2 className="text-3xl font-semibold">ELITE ESTATES — System Recovery</h2>
        <p className="mt-3 max-w-md text-sm text-slate-600">
          An unexpected application error occurred. Please retry loading the experience.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-6 rounded-full bg-blue-700 px-6 py-3 text-sm font-semibold text-white"
        >
          Reload Application
        </button>
      </body>
    </html>
  );
}
