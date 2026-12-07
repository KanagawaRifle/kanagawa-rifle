import type { Metadata } from 'next';

import '../globals.css';
import { RangeSiteFooter } from '@/app/_shooting-range/_components/range-site-footer';
import { RangeSiteHeader } from '@/app/_shooting-range/_components/range-site-header';
import { GoogleAnalytics } from '@/components';
import { SkipLink } from '@/components/skip-link';
import { siteConfig, siteNames } from '@/lib/config';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.baseUrl),
  title: {
    default: 'Kurihama Flower Park Air Rifle Range',
    template: `%s | ${siteNames.en}`,
  },
  description:
    'A public air rifle range in Kurihama Flower Park, Yokosuka, Kanagawa. Anyone from 5th grade up can try beam rifle shooting without a license or reservation.',
  authors: [{ name: siteNames.en }],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: siteNames.en,
  },
  // タイトル・説明・画像は指定しない。各ページの OGP（なければタイトルと説明）から Next.js が補う
  twitter: {
    card: 'summary_large_image',
  },
};

/**
 * 英語のページ（/en 以下。いまは射撃場のページだけ）のルートレイアウト
 *
 * 日本語のページ（app/(ja)/layout.tsx）とルートのレイアウトを分け、html 要素に lang="en" を付ける。
 * 協会のページは日本語だけなので、ヘッダー・フッターは射撃場のもの（英語）だけを出す（日本語のページの SiteChrome の出し分けは要らない）。
 * 日本語のページと行き来するとページ全体を読み込み直す（ルートのレイアウトが違うため）。
 */
export default function EnglishRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <GoogleAnalytics />
      </head>
      <body className="antialiased">
        {/* スキップリンク。ページ切り替えとパンくずの後のページの見出しへ移る（components/skip-link.tsx） */}
        <SkipLink target="range-content" tone="range" label="Skip to main content" />
        <RangeSiteHeader locale="en" />
        <main id="main-content">{children}</main>
        <RangeSiteFooter locale="en" />
      </body>
    </html>
  );
}
