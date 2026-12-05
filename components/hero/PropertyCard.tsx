'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  Heart,
  ArrowUpRight,
} from 'lucide-react';
import type { LuxuryProperty } from '@/lib/properties-catalog';
import { cn } from '@/lib/utils';

export function PropertyCard({
  property,
  isSaved = false,
  onToggleSave,
}: {
  property: LuxuryProperty;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
}) {
  const [imgSrc, setImgSrc] = useState(property.images[0]);
  const propertyHref = `/properties/${encodeURIComponent(property.slug || property.id)}`;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-[26px] border border-[#d5e3f8] bg-white/95 shadow-[0_14px_38px_-18px_rgba(16,42,86,0.14)] transition-shadow hover:border-[#1769ff]/45 hover:shadow-[0_24px_55px_-20px_rgba(23,105,255,0.22)]"
    >
      {/* Photo Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f3f5f8]">
        <Link href={propertyHref} className="block h-full w-full">
          <Image
            src={imgSrc}
            alt={property.title}
            fill
            onError={() => setImgSrc('/images/estate-sovereign.jpg')}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102a56]/70 via-transparent to-[#102a56]/15" />
        </Link>

        {/* Top Badges & Favorite */}
        <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm',
                property.mode === 'Buy'
                  ? 'bg-[#1769ff] text-white'
                  : 'bg-[#102a56] text-sky-200'
              )}
            >
              {property.mode}
            </span>
            <span className="rounded-full border border-white/60 bg-white/88 px-3 py-1 text-[11px] font-semibold text-[#102a56] backdrop-blur-md">
              {property.propertyType}
            </span>
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleSave(property.id);
              }}
              aria-label={isSaved ? 'Remove from saved' : 'Save residence'}
              className={cn(
                'pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-95',
                isSaved
                  ? 'border-[#1769ff] bg-[#1769ff] text-white shadow-md shadow-[#1769ff]/30'
                  : 'border-white/75 bg-white/88 text-[#17243a] backdrop-blur-md hover:border-[#1769ff] hover:text-[#1769ff]'
              )}
            >
              <Heart className={cn('h-4 w-4', isSaved && 'fill-current')} />
            </button>
          )}
        </div>

        {/* Bottom Price Overlay */}
        <div className="pointer-events-none absolute bottom-4 left-4 right-4">
          <p className="font-mono text-xl font-extrabold tracking-tight text-white drop-shadow">
            {property.priceDisplay}
          </p>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1769ff]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{property.neighborhood}</span>
          </p>
          <Link href={propertyHref} className="mt-2 block text-left">
            <h3 className="text-xl font-bold leading-snug tracking-tight text-[#102a56] transition-colors group-hover:text-[#1769ff]">
              {property.title}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#17243a]/75">
            {property.subtitle}
          </p>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-3 gap-2 text-xs text-[#17243a]/75">
            <div className="flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-[#1769ff]" />
              <span className="font-mono font-bold text-[#102a56]">
                {property.beds}
              </span>
              <span>Beds</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bath className="h-4 w-4 text-[#1769ff]" />
              <span className="font-mono font-bold text-[#102a56]">
                {property.baths}
              </span>
              <span>Baths</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-[#1769ff]" />
              <span className="font-mono font-bold text-[#102a56]">
                {property.areaSqFt.toLocaleString('en-US')}
              </span>
              <span>ft²</span>
            </div>
          </div>

          <Link
            href={propertyHref}
            className="mt-4 flex w-full items-center justify-between rounded-2xl border border-slate-200/90 bg-[#f3f5f8]/80 px-4 py-2.5 text-xs font-semibold text-[#102a56] transition group-hover:border-[#1769ff]/25 group-hover:bg-[#1769ff]/8 group-hover:text-[#1769ff]"
          >
            <span>Explore Property Details</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
