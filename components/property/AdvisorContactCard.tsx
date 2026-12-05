'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CheckCircle2, Phone } from 'lucide-react';
import type { LuxuryProperty } from '@/lib/properties-catalog';
import { cn } from '@/lib/utils';

type ContactTab = 'viewing' | 'inquiry';

const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '01:30 PM',
  '03:30 PM',
  '05:00 PM',
] as const;

export function AdvisorContactCard({
  property,
}: {
  property: LuxuryProperty;
}) {
  const [contactTab, setContactTab] = useState<ContactTab>('viewing');
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitDate, setVisitDate] = useState(() =>
    new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10)
  );
  const [timeSlot, setTimeSlot] = useState<string>('11:00 AM');
  const [inquiryMessage, setInquiryMessage] = useState(
    `I would like additional floor plans and private dossier details for ${property.title}.`
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resolvedPropertyId = /^[a-f0-9]{24}$/i.test(property.id)
    ? property.id
    : undefined;

  const submitContactRequest = async (
    endpoint: string,
    payload: Record<string, unknown>,
    successText: string,
    fallbackError: string
  ) => {
    setFormError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) throw new Error(json?.error || fallbackError);
      setSuccessMsg(successText);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : fallbackError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitContactRequest(
      '/api/appointments',
      {
        customerName: visitorName,
        customerEmail: visitorEmail,
        customerPhone: visitorPhone,
        propertyId: resolvedPropertyId,
        propertyTitle: property.title,
        scheduledDate: visitDate,
        timeSlot,
      },
      `Private viewing request confirmed with ${property.agent.name} for ${visitDate} at ${timeSlot}.`,
      'Unable to book viewing right now.'
    );
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitContactRequest(
      '/api/inquiries',
      {
        customerName: visitorName,
        customerEmail: visitorEmail,
        customerPhone: visitorPhone,
        propertyId: resolvedPropertyId,
        propertyTitle: property.title,
        message: inquiryMessage,
      },
      `Your inquiry for ${property.title} has been assigned to ${property.agent.name}.`,
      'Unable to send inquiry right now.'
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-slate-200">
          <Image
            src={property.agent.image}
            alt={property.agent.name}
            fill
            sizes="56px"
            className="object-cover object-top"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1769ff]">
            Listing Advisor
          </p>
          <p className="truncate text-base font-bold text-[#102a56]">
            {property.agent.name}
          </p>
          <p className="truncate text-xs text-slate-500">
            {property.agent.role}
          </p>
          <a
            href={`tel:${property.agent.phone}`}
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#1769ff] hover:underline"
          >
            <Phone className="h-3 w-3" />
            <span>{property.agent.phone}</span>
          </a>
        </div>
        <a
          href={`tel:${property.agent.phone}`}
          title={property.agent.phone}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-[#f3f5f8] text-[#1769ff] transition hover:bg-[#1769ff] hover:text-white"
        >
          <Phone className="h-4 w-4" />
        </a>
      </div>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-[#f3f5f8] p-1">
        <button
          type="button"
          onClick={() => {
            setContactTab('viewing');
            setFormError(null);
            setSuccessMsg(null);
          }}
          className={cn(
            'rounded-xl py-2 text-xs font-bold transition',
            contactTab === 'viewing'
              ? 'bg-white text-[#102a56] shadow-sm'
              : 'text-slate-500 hover:text-[#102a56]'
          )}
        >
          Book Viewing
        </button>
        <button
          type="button"
          onClick={() => {
            setContactTab('inquiry');
            setFormError(null);
            setSuccessMsg(null);
          }}
          className={cn(
            'rounded-xl py-2 text-xs font-bold transition',
            contactTab === 'inquiry'
              ? 'bg-white text-[#102a56] shadow-sm'
              : 'text-slate-500 hover:text-[#102a56]'
          )}
        >
          Send Inquiry
        </button>
      </div>

      {successMsg && (
        <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {formError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {formError}
        </div>
      )}

      <form
        onSubmit={
          contactTab === 'viewing'
            ? handleViewingSubmit
            : handleInquirySubmit
        }
        className="space-y-3"
      >
        <input
          required
          value={visitorName}
          onChange={(e) => setVisitorName(e.target.value)}
          placeholder="Full Name"
          className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f8faff] px-3.5 text-xs font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white"
        />
        <input
          required
          type="email"
          value={visitorEmail}
          onChange={(e) => setVisitorEmail(e.target.value)}
          placeholder="Email Address"
          className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f8faff] px-3.5 text-xs font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white"
        />
        <input
          type="tel"
          value={visitorPhone}
          onChange={(e) => setVisitorPhone(e.target.value)}
          placeholder="Phone (Optional)"
          className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f8faff] px-3.5 text-xs font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white"
        />

        {contactTab === 'viewing' ? (
          <div className="grid grid-cols-2 gap-2.5">
            <input
              required
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f8faff] px-3 text-xs font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white"
            />
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="h-11 w-full rounded-2xl border border-slate-200 bg-[#f8faff] px-3 text-xs font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <textarea
            required
            rows={3}
            value={inquiryMessage}
            onChange={(e) => setInquiryMessage(e.target.value)}
            placeholder="Tell us about your timeline or questions..."
            className="w-full rounded-2xl border border-slate-200 bg-[#f8faff] p-3.5 text-xs font-medium text-[#102a56] outline-none transition focus:border-[#1769ff] focus:bg-white"
          />
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary-blue h-11 w-full rounded-full text-xs font-bold text-white transition active:scale-[0.99] disabled:opacity-70"
        >
          {submitting
            ? 'Submitting...'
            : contactTab === 'viewing'
              ? 'Request Private Viewing'
              : 'Send Residence Inquiry'}
        </button>
      </form>
    </div>
  );
}
