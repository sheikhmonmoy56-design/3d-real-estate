'use client';

import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';

export default function SegmentError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center text-[#17243a]">
      <h2 className="text-2xl font-bold text-[#102a56]">
        Unable to render showcase view
      </h2>
      <button
        type="button"
        onClick={() => retry()}
        className="btn-primary-blue mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
      >
        <RotateCcw className="h-4 w-4" />
        Try Again
      </button>
    </div>
  );
}
