import type { ModelPresetKey, PropertyListingType } from '@/types';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatPrice(
  amount: number,
  listingType: PropertyListingType = 'sale',
  pricePeriod?: 'month' | 'year' | 'total'
): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

  if (listingType === 'rent') {
    return `${formatted}/${pricePeriod === 'year' ? 'yr' : 'mo'}`;
  }
  return formatted;
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    villa: 'Luxury Villa',
    penthouse: 'Sky Penthouse',
    waterfront: 'Waterfront Residence',
    'modern-estate': 'Modern Estate',
    'architectural-pavilion': 'Architectural Pavilion',
  };
  return map[category] ?? category;
}

export function resolveModelUrl(preset?: ModelPresetKey | string): string {
  const valid: Record<string, string> = {
    'villa-azure': '/models/villa-azure.glb',
    'penthouse-celeste': '/models/penthouse-celeste.glb',
    'estate-sovereign': '/models/estate-sovereign.glb',
    'pavilion-horizon': '/models/pavilion-horizon.glb',
  };
  return valid[preset ?? ''] ?? '/models/villa-azure.glb';
}

export function formatDateDisplay(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}
