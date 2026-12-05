import { Building2, Mail, MapPin, Phone } from 'lucide-react';
import type { PublicSiteSettings } from '@/lib/public-site-data';

export function SiteFooter({ settings }: { settings: PublicSiteSettings }) {
  return (
    <footer
      id="footer-contact"
      className="relative z-10 scroll-mt-24 border-t border-[#c7daf8] bg-[#e9f1fe]/85 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 text-xs text-[#17243a]/75 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1769ff] to-[#102a56] text-white">
            <Building2 className="h-4 w-4" />
          </span>
          <span className="font-extrabold tracking-[0.14em] text-[#102a56]">
            {settings.websiteName}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#1769ff]" />
            {settings.officeAddress}
          </span>
          <span className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-[#1769ff]" />
            {settings.phoneNumber}
          </span>
          <span className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-[#1769ff]" />
            {settings.contactEmail}
          </span>
        </div>

        <div className="flex flex-col items-start gap-1 sm:items-end">
          <p className="font-mono text-[11px] text-[#17243a]/55">
            {settings.footerContent}
          </p>
          <p className="text-[11px] font-semibold text-[#102a56]/80">
            Developed by Sultan Ltd
          </p>
        </div>
      </div>
    </footer>
  );
}
