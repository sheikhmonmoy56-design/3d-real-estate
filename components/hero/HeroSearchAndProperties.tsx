'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, RotateCcw } from 'lucide-react';
import {
  LUXURY_PROPERTIES,
  type LuxuryProperty,
} from '@/lib/properties-catalog';
import {
  PropertySearchBar,
  type PropertySearchCriteria,
} from './PropertySearchBar';
import { PropertyCard } from './PropertyCard';
import { PropertyDetailModal } from './PropertyDetailModal';
import { cn } from '@/lib/utils';

const DEFAULT_CRITERIA: PropertySearchCriteria = {
  location: 'All Locations',
  propertyType: 'All Types',
  mode: 'All',
  priceRange: 'Any Price',
};

const QUICK_TABS = [
  'All Properties',
  'Buy',
  'Rent',
  'Modern Villa',
  'Sky Penthouse',
  'Waterfront Estate',
  'Glass Pavilion',
] as const;

function matchesPriceRange(price: number, mode: string, range: string): boolean {
  if (range === 'Any Price') return true;
  if (mode === 'Rent' || mode === 'Private Lease') return true;
  if (range === '$450,000 – $1,200,000') return price >= 450000 && price <= 1200000;
  if (range === '$1,200,000 – $5,000,000') return price > 1200000 && price <= 5000000;
  if (range === '$5,000,000 – $20,000,000') return price > 5000000 && price <= 20000000;
  if (range === '$20,000,000+') return price > 20000000;
  return true;
}

export function HeroSearchAndProperties({
  initialProperties = LUXURY_PROPERTIES,
}: {
  initialProperties?: LuxuryProperty[];
}) {
  const [criteria, setCriteria] = useState<PropertySearchCriteria>(DEFAULT_CRITERIA);
  const [quickTab, setQuickTab] = useState<(typeof QUICK_TABS)[number]>('All Properties');
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    initialProperties[0] ? [initialProperties[0].id] : []
  );
  const [selectedProperty, setSelectedProperty] = useState<LuxuryProperty | null>(null);

  const handleSelectProperty = (prop: LuxuryProperty) => {
    setSelectedProperty(prop);
    if (/^[a-f0-9]{24}$/i.test(prop.id)) {
      void fetch(`/api/properties/${prop.id}/view`, { method: 'POST' }).catch(
        () => undefined
      );
    }
  };

  const filteredProperties = useMemo(() => {
    return initialProperties.filter((prop) => {
      if (
        criteria.location !== 'All Locations' &&
        prop.location !== criteria.location
      ) {
        return false;
      }
      if (
        criteria.propertyType !== 'All Types' &&
        prop.propertyType !== criteria.propertyType
      ) {
        return false;
      }
      if (criteria.mode !== 'All' && prop.mode !== criteria.mode) {
        return false;
      }
      if (!matchesPriceRange(prop.price, prop.mode, criteria.priceRange)) {
        return false;
      }
      if (quickTab === 'Buy' && prop.mode !== 'Buy') return false;
      if (quickTab === 'Rent' && prop.mode !== 'Rent' && prop.mode !== 'Private Lease') {
        return false;
      }
      if (
        quickTab !== 'All Properties' &&
        quickTab !== 'Buy' &&
        quickTab !== 'Rent' &&
        prop.propertyType !== quickTab
      ) {
        return false;
      }
      return true;
    });
  }, [criteria, quickTab, initialProperties]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetAll = () => {
    setCriteria(DEFAULT_CRITERIA);
    setQuickTab('All Properties');
  };

  const hasActiveFilters =
    criteria.location !== 'All Locations' ||
    criteria.propertyType !== 'All Types' ||
    criteria.mode !== 'All' ||
    criteria.priceRange !== 'Any Price' ||
    quickTab !== 'All Properties';

  return (
    <>
      <PropertySearchBar
        onSearch={(next) => {
          setCriteria(next);
          setQuickTab('All Properties');
        }}
      />

      {/* Curated Properties Showcase Grid */}
      <section
        id="properties"
        aria-label="Featured Luxury Properties"
        className="mx-auto mt-20 max-w-7xl scroll-mt-24 sm:mt-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-6 border-b border-slate-200/80 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1769ff]/20 bg-[#1769ff]/8 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769ff]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1769ff]" />
              Current Portfolio
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102a56] sm:text-4xl">
              Featured Residences
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#17243a]/75 sm:text-base">
              Browse active listings and private leases across Malibu, Beverly
              Hills, Manhattan, Miami Beach, and Aspen.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 font-mono text-xs font-semibold text-[#102a56] shadow-sm">
              <Building2 className="h-4 w-4 text-[#1769ff]" />
              {filteredProperties.length}{' '}
              {filteredProperties.length === 1 ? 'Residence' : 'Residences'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#1769ff] transition hover:bg-[#f3f5f8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}
          </div>
        </motion.div>

        {/* Quick Category Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {QUICK_TABS.map((tab) => {
            const active = quickTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setQuickTab(tab)}
                className={cn(
                  'rounded-full px-4 py-2 text-xs font-semibold transition',
                  active
                    ? 'bg-[#1769ff] text-white shadow-md shadow-[#1769ff]/25'
                    : 'border border-slate-200/80 bg-white text-[#17243a]/80 hover:border-[#1769ff]/35 hover:text-[#102a56]'
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        {filteredProperties.length === 0 ? (
          <div className="mt-10 rounded-[28px] border border-dashed border-slate-300 bg-white/80 px-6 py-16 text-center shadow-sm">
            <p className="text-xl font-bold text-[#102a56]">
              No properties match this exact filter combination
            </p>
            <p className="mt-2 text-sm text-[#17243a]/70">
              Reset your search criteria to browse all curated luxury residences.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="btn-primary-blue mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
            >
              Show All Residences
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onSelect={handleSelectProperty}
                isSaved={savedIds.includes(property.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        )}
      </section>

      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
      />
    </>
  );
}
