import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/components/LanguageProvider';
import Header from '@/components/Header';

// Clean sans for English/Latin; strong Bangla support via Noto Sans Bengali.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const bangla = Noto_Sans_Bengali({
  subsets: ['bengali'],
  variable: '--font-bangla',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rail Safety Watch — রেল সেফটি ওয়াচ',
  description:
    'Crowdsourced stone-throwing incident reporting for the Dhaka–Cox’s Bazar railway route.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#1A2B4A',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className={`${inter.variable} ${bangla.variable}`}>
      <body className="font-bangla min-h-screen">
        <LanguageProvider>
          <Header />
          <main className="mx-auto w-full max-w-5xl">{children}</main>
        </LanguageProvider>
      </body>
    </html>
  );
}
