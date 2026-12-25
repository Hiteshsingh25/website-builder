import type { Metadata } from 'next';
import { Schibsted_Grotesk } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-schibsted',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://atelier-website-builder.vercel.app',
  ),
  title: 'AtelierBuilder — Visual Website Builder for Small Businesses',
  description:
    'Start from a category template, click any element to restyle it, preview across desktop, tablet, and mobile screens, and publish live snapshots.',
  openGraph: {
    type: 'website',
    title: 'AtelierBuilder — Visual Website Builder for Small Businesses',
    description:
      'Start from a template, click anything to restyle it, check it on every screen, then publish.',
    siteName: 'AtelierBuilder',
    images: [
      {
        url: '/images/editor-hero.webp',
        width: 1440,
        height: 860,
        alt: 'AtelierBuilder visual website editor workspace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AtelierBuilder — Visual Website Builder for Small Businesses',
    description:
      'Start from a template, click anything to restyle it, check it on every screen, then publish.',
    images: ['/images/editor-hero.webp'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={schibstedGrotesk.variable}>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
