import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-sans-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'ELITE ESTATES | Premium Real Estate Experience',
  description:
    'Discover your perfect place to call home. Explore extraordinary architectural properties and a new standard of luxury living.',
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
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-[#17243a] selection:bg-[#1769ff] selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
