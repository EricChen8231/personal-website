import type { Metadata } from 'next';
import { Press_Start_2P, DotGothic16, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// Pixel Quest (Ink): chunky pixel display face, dot-matrix body, mono for code/tech.
const pixel = Press_Start_2P({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-pixel',
  display: 'swap',
});

const dot = DotGothic16({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

// metadataBase is the *origin* only — Next prepends basePath ("/personal-website") on top.
// If we include the basePath in metadataBase, og:image URLs end up doubled.
const SITE_ORIGIN = 'https://ericchen8231.github.io';
const SITE_URL = `${SITE_ORIGIN}/personal-website`;

export const metadata: Metadata = {
  title: 'Eric Chen — L1 → L7',
  description: 'From 45nm CMOS cells to production APIs.',
  openGraph: {
    title: 'Eric Chen — L1 → L7',
    description: 'From 45nm CMOS cells to production APIs.',
    url: SITE_URL,
    siteName: 'Eric Chen',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eric Chen — L1 → L7',
    description: 'From 45nm CMOS cells to production APIs.',
  },
  metadataBase: new URL(SITE_ORIGIN),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pixel.variable} ${dot.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
