import { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  Cormorant_Garamond,
  Geist_Mono,
} from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-sans-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const cormorant = Cormorant_Garamond({
  variable: '--font-serif-cormorant',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'ELITE ESTATES | Architectural 3D Luxury Real Estate',
    template: '%s | ELITE ESTATES',
  },
  description:
    'Discover bespoke waterfront estates, cantilevered villas, and trophy penthouses with real-time interactive 3D architectural tours.',
  keywords: [
    'luxury real estate',
    '3D architectural tour',
    'modern villas',
    'penthouses',
    'waterfront estates',
    'ELITE ESTATES',
  ],
  openGraph: {
    title: 'ELITE ESTATES | Architectural 3D Luxury Real Estate',
    description:
      'Explore extraordinary architectural residences with interactive 3D spatial walkthroughs.',
    type: 'website',
    siteName: 'ELITE ESTATES',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${cormorant.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0b172a] selection:bg-blue-600 selection:text-white">
        <Providers>
          <Suspense
            fallback={
              <header className="sticky top-0 z-50 h-20 border-b border-slate-200/50 bg-white/80 backdrop-blur-md" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
