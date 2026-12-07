import type { Metadata } from 'next';

import './globals.css';
import { Header, Footer, GoogleAnalytics } from '@/components';
import { SiteChrome } from '@/components/site-chrome';
import { siteConfig } from '@/lib/config';
import { feedUrl } from '@/lib/metadata';
import { shootingRangePlaceSchema } from '@/lib/shooting-range';

import { RangeSiteFooter } from './shooting-range/_components/range-site-footer';
import { RangeSiteHeader } from './shooting-range/_components/range-site-header';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.baseUrl),
  title: {
    default: 'ライフル射撃・射撃場なら横須賀市ライフル射撃協会【神奈川県】',
    template: '%s | 横須賀市ライフル射撃協会',
  },
  description:
    '神奈川県横須賀市のライフル射撃団体。くりはま花の国エアライフル射撃場で射撃体験・競技会を開催。初心者向け射撃教室あり。',
  keywords: [
    'ライフル射撃',
    '射撃',
    '射撃場',
    '神奈川県',
    '横須賀市',
    'エアライフル',
    'ビームライフル',
    '射撃体験',
    '射撃教室',
    'くりはま花の国',
    '射撃協会',
    '月例会',
    '競技会',
  ],
  authors: [{ name: '横須賀市ライフル射撃協会' }],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '横須賀射撃協会',
  },
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    url: siteConfig.baseUrl,
    siteName: '横須賀市ライフル射撃協会',
    title: 'ライフル射撃・射撃場なら横須賀市ライフル射撃協会【神奈川県】',
    description: '神奈川県横須賀市のライフル射撃団体。くりはま花の国エアライフル射撃場で射撃体験・競技会を開催中。',
    images: [
      {
        url: '/images/og-cover.jpg',
        width: 1200,
        height: 630,
        alt: '横須賀市ライフル射撃協会 - くりはま花の国エアライフル射撃場',
      },
    ],
  },
  // タイトル・説明・画像は指定しない。各ページの OGP（なければタイトルと説明）から Next.js が補う
  twitter: {
    card: 'summary_large_image',
  },
  // canonical はページごとに pageAlternates で指定する。ここで指定すると全ページがトップページを指す
  alternates: {
    types: {
      'application/rss+xml': feedUrl,
    },
  },
};

// Organization and WebSite structured data (JSON-LD)
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SportsOrganization',
  '@id': `${siteConfig.baseUrl}/#organization`,
  name: siteConfig.name,
  alternateName: siteConfig.shortName,
  url: siteConfig.baseUrl,
  telephone: siteConfig.telephone,
  email: siteConfig.email,
  foundingDate: '1957',
  sport: 'ライフル射撃',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '神明町1番地',
    addressLocality: '横須賀市',
    addressRegion: '神奈川県',
    postalCode: '239-0832',
    addressCountry: 'JP',
  },
  areaServed: [
    {
      '@type': 'City',
      name: '横須賀市',
      containedInPlace: {
        '@type': 'State',
        name: '神奈川県',
      },
    },
    {
      '@type': 'State',
      name: '神奈川県',
      containedInPlace: {
        '@type': 'Country',
        name: '日本',
      },
    },
  ],
  // 射撃場ページと同じ @id のノード。営業時間などは lib/shooting-range.ts から取る
  location: shootingRangePlaceSchema(),
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${siteConfig.baseUrl}/#website`,
  url: siteConfig.baseUrl,
  name: siteConfig.name,
  description: '横須賀市ライフル射撃協会の公式ウェブサイト。射撃場案内、競技会情報、活動内容を掲載。',
  publisher: {
    '@id': `${siteConfig.baseUrl}/#organization`,
  },
  inLanguage: 'ja',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" data-scroll-behavior="smooth">
      <head>
        <GoogleAnalytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationSchema, websiteSchema]),
          }}
        />
      </head>
      <body className="antialiased">
        {/* スキップリンク - キーボードユーザーがナビゲーションをスキップできる */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-purple-600 focus:px-4 focus:py-2 focus:text-white focus:outline-none"
        >
          メインコンテンツへスキップ
        </a>
        {/* 射撃場のページだけ、施設案内のデザインのヘッダー・フッターにする */}
        <SiteChrome site={<Header />} range={<RangeSiteHeader />} />
        <main id="main-content">{children}</main>
        <SiteChrome site={<Footer />} range={<RangeSiteFooter />} />
      </body>
    </html>
  );
}
