import type { Metadata } from 'next';
import { Inter, Noto_Sans_Thai } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ['latin', 'thai'],
  display: 'swap',
  variable: '--font-thai',
});

export const metadata: Metadata = {
  title: 'Thai Oil Price Dashboard | แดชบอร์ดราคาน้ำมันไทย',
  description:
    'Track global oil prices and Thai retail fuel prices with detailed price structure breakdowns. ติดตามราคาน้ำมันโลกและราคาน้ำมันขายปลีกในไทย',
  keywords: [
    'oil price',
    'Thailand',
    'fuel price',
    'gasohol',
    'diesel',
    'Brent crude',
    'WTI',
    'MOPS',
    'ราคาน้ำมัน',
    'น้ำมันเชื้อเพลิง',
    'แก๊สโซฮอล์',
    'ดีเซล',
  ],
  authors: [{ name: 'Thai Oil Dashboard Team' }],
  openGraph: {
    title: 'Thai Oil Price Dashboard',
    description: 'Track global oil prices and Thai retail fuel prices',
    type: 'website',
    locale: 'th_TH',
    alternateLocale: ['en_US'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Thai Oil Price Dashboard',
    description: 'Track global oil prices and Thai retail fuel prices',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={`${inter.variable} ${notoSansThai.variable}`}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="theme-color" content="#0a0a0f" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
