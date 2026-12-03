'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Calendar,
  Check,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import type { LuxuryProperty } from '@/lib/properties-catalog';
import { cn } from '@/lib/utils';

export function PropertyDetailModal({
  property,
  onClose,
}: {
  property: LuxuryProperty | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!property) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [property, onClose]);

  return (
    <AnimatePresence>
      {property && (
        <PropertyDetailModalBody
          key={property.id}
          property={property}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

function PropertyDetailModalBody({
  property,
  onClose,
}: {
  property: LuxuryProperty;
  onClose: () => void;
}) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [requested, setRequested] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitDate, setVisitDate] = useState(() =>
    new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10)
  );
  const [submittingTour, setSubmittingTour] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const handleBookTour = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);
    setSubmittingTour(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: visitorName,
          customerEmail: visitorEmail,
          propertyId: /^[a-f0-9]{24}$/i.test(property.id)
            ? property.id
            : undefined,
          propertyTitle: property.title,
          scheduledDate: visitDate,
          timeSlot: '11:00 AM',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit request');
      setRequested(true);
      setBookingOpen(false);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Unable to book viewing'
      );
    } finally {
      setSubmittingTour(false);
    }
  };

  return (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={property.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#102a56]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 bg-[#f3f5f8]/70 px-6 py-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1769ff]">
                  <MapPin className="h-3.5 w-3.5" />
                  {property.neighborhood}
                </p>
                <h2 className="mt-0.5 text-xl font-bold text-[#102a56] sm:text-2xl">
                  {property.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close property details"
                className="rounded-full border border-slate-200 bg-white p-2 text-[#17243a] transition hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[calc(90vh-80px)] overflow-y-auto p-6">
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Gallery */}
                <div className="space-y-3 lg:col-span-7">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#f3f5f8]">
                    <Image
                      src={property.images[activeImageIdx] || property.images[0]}
                      alt={`${property.title} view ${activeImageIdx + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 560px"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {property.images.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setActiveImageIdx(i)}
                        className={cn(
                          'relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition',
                          activeImageIdx === i
                            ? 'border-[#1769ff]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        )}
                      >
                        <Image
                          src={img}
                          alt={`Thumbnail ${i + 1}`}
                          fill
                          className="object-cover"
                          sizes="160px"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Specs & Advisor */}
                <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between">
                      <span className="rounded-full bg-[#1769ff]/10 px-3 py-1 text-xs font-bold text-[#1769ff]">
                        {property.mode} · {property.propertyType}
                      </span>
                      <span className="font-mono text-2xl font-extrabold text-[#102a56]">
                        {property.priceDisplay}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-[#17243a]/80">
                      {property.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-200/80 bg-[#f3f5f8]/70 p-3.5 text-xs">
                      <div className="flex items-center gap-2">
                        <BedDouble className="h-4 w-4 text-[#1769ff]" />
                        <span className="font-semibold text-[#102a56]">
                          {property.beds} Bedrooms
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Bath className="h-4 w-4 text-[#1769ff]" />
                        <span className="font-semibold text-[#102a56]">
                          {property.baths} Bathrooms
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Maximize2 className="h-4 w-4 text-[#1769ff]" />
                        <span className="font-semibold text-[#102a56]">
                          {property.areaSqFt.toLocaleString('en-US')} sq ft
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#1769ff]" />
                        <span className="font-semibold text-[#102a56]">
                          Built {property.yearBuilt}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {property.features.map((feat) => (
                        <div
                          key={feat}
                          className="flex items-center gap-2 text-xs font-medium text-[#17243a]"
                        >
                          <Check className="h-3.5 w-3.5 text-[#1769ff]" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Advisor & Request Tour */}
                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-slate-200">
                        <Image
                          src={property.agent.image}
                          alt={property.agent.name}
                          fill
                          className="object-cover object-top"
                          sizes="44px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#102a56]">
                          {property.agent.name}
                        </p>
                        <p className="truncate text-xs text-[#17243a]/70">
                          {property.agent.role}
                        </p>
                      </div>
                      <a
                        href={`tel:${property.agent.phone}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-[#f3f5f8] text-[#1769ff] hover:bg-[#1769ff] hover:text-white transition"
                        title={property.agent.phone}
                      >
                        <Phone className="h-4 w-4" />
                      </a>
                    </div>

                    {requested ? (
                      <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>
                          Private viewing request registered with {property.agent.name}.
                        </span>
                      </div>
                    ) : bookingOpen ? (
                      <form onSubmit={handleBookTour} className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#f3f5f8] p-3">
                        {bookingError && (
                          <p className="text-[11px] font-semibold text-red-600">{bookingError}</p>
                        )}
                        <input
                          required
                          value={visitorName}
                          onChange={(e) => setVisitorName(e.target.value)}
                          placeholder="Your Full Name"
                          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"
                        />
                        <input
                          required
                          type="email"
                          value={visitorEmail}
                          onChange={(e) => setVisitorEmail(e.target.value)}
                          placeholder="Your Email Address"
                          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"
                        />
                        <input
                          required
                          type="date"
                          value={visitDate}
                          onChange={(e) => setVisitDate(e.target.value)}
                          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setBookingOpen(false)}
                            className="h-9 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={submittingTour}
                            className="btn-primary-blue h-9 flex-1 rounded-full text-xs font-semibold text-white"
                          >
                            {submittingTour ? 'Booking...' : 'Confirm Viewing'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setBookingOpen(true)}
                        className="btn-primary-blue h-11 w-full rounded-full text-sm font-semibold text-white transition active:scale-[0.98]"
                      >
                        Request Private Viewing
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
  );
}
