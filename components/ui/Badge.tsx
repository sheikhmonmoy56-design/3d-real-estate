import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

type BadgeVariant = 'blue' | 'silver' | 'navy' | 'emerald' | 'amber';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  blue: 'border-blue-200 bg-blue-50 text-blue-700',
  silver: 'border-slate-300 bg-slate-100 text-slate-700',
  navy: 'border-slate-800 bg-[#0b172a] text-white',
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
};

export function Badge({
  children,
  variant = 'silver',
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide',
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
