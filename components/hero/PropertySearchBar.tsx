'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Home,
  Tag,
  DollarSign,
  ChevronDown,
  Search,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type SearchFieldKey = 'location' | 'propertyType' | 'mode' | 'priceRange';

export type PropertySearchCriteria = Record<SearchFieldKey, string>;

const FIELD_CONFIG: Array<{
  key: SearchFieldKey;
  label: string;
  icon: typeof MapPin;
  options: string[];
}> = [
  {
    key: 'location',
    label: 'Location',
    icon: MapPin,
    options: [
      'All Locations',
      'Beverly Hills, CA',
      'Malibu Coast, CA',
      'Tribeca, New York',
      'Miami Beach, FL',
      'Aspen, CO',
    ],
  },
  {
    key: 'propertyType',
    label: 'Property Type',
    icon: Home,
    options: [
      'All Types',
      'Modern Villa',
      'Sky Penthouse',
      'Waterfront Estate',
      'Glass Pavilion',
    ],
  },
  {
    key: 'mode',
    label: 'Buy / Rent',
    icon: Tag,
    options: ['All', 'Buy', 'Rent', 'Private Lease'],
  },
  {
    key: 'priceRange',
    label: 'Price Range',
    icon: DollarSign,
    options: [
      'Any Price',
      '$450,000 – $1,200,000',
      '$1,200,000 – $5,000,000',
      '$5,000,000 – $20,000,000',
      '$20,000,000+',
    ],
  },
];

export function PropertySearchBar({
  onSearch,
}: {
  onSearch?: (criteria: PropertySearchCriteria) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [openField, setOpenField] = useState<SearchFieldKey | null>(null);
  const [values, setValues] = useState<PropertySearchCriteria>({
    location: 'All Locations',
    propertyType: 'All Types',
    mode: 'All',
    priceRange: 'Any Price',
  });

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenField(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenField(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleFindProperty = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenField(null);
    onSearch?.(values);
    const el = document.getElementById('properties');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.div
      id="search-panel"
      ref={containerRef}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-30 mx-auto mt-4 max-w-7xl scroll-mt-28 sm:mt-6 lg:mt-8"
    >
      <form
        onSubmit={handleFindProperty}
        className="search-panel-glass rounded-3xl p-3 sm:p-4 lg:rounded-[28px]"
      >
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-12 lg:items-center lg:gap-0">
          {FIELD_CONFIG.map((field, idx) => {
            const Icon = field.icon;
            const isOpen = openField === field.key;
            const currentVal = values[field.key];

            return (
              <div
                key={field.key}
                className={cn(
                  'relative lg:col-span-2',
                  field.key === 'location' && 'lg:col-span-3',
                  field.key === 'propertyType' && 'lg:col-span-2',
                  field.key === 'priceRange' && 'lg:col-span-3',
                  idx > 0 && 'lg:border-l lg:border-[#d5e3f8]'
                )}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenField((prev) =>
                      prev === field.key ? null : field.key
                    )
                  }
                  aria-expanded={isOpen}
                  className={cn(
                    'flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-left transition-colors',
                    isOpen
                      ? 'bg-[#1769ff]/10 ring-1 ring-[#1769ff]/30'
                      : 'hover:bg-[#eaf2ff]/80'
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e7f0ff] text-[#1769ff]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.1em] text-[#102a56]/60">
                        {field.label}
                      </p>
                      <p className="truncate text-sm font-semibold text-[#102a56]">
                        {currentVal}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      'ml-2 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
                      isOpen && 'rotate-180 text-[#1769ff]'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      role="listbox"
                      aria-label={field.label}
                      className="glass-nav absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl p-1.5 shadow-[0_24px_55px_-15px_rgba(16,42,86,0.22)]"
                    >
                      {field.options.map((option) => {
                        const selected = currentVal === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              const next = { ...values, [field.key]: option };
                              setValues(next);
                              setOpenField(null);
                              onSearch?.(next);
                            }}
                            className={cn(
                              'flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition',
                              selected
                                ? 'bg-[#1769ff] text-white'
                                : 'text-[#17243a] hover:bg-[#f3f5f8]'
                            )}
                          >
                            <span className="truncate">{option}</span>
                            {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          <div className="pt-1 md:col-span-2 lg:col-span-2 lg:pl-3 lg:pt-0">
            <button
              type="submit"
              className="btn-primary-blue group flex h-13 w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold text-white transition-all active:scale-[0.98]"
            >
              <Search className="h-4 w-4 transition-transform group-hover:scale-110" />
              <span>Find Property</span>
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
