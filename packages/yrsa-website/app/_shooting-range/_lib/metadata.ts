import type { Metadata } from 'next';

import { siteNames } from '@/lib/config';
import { type Locale, locales, localizePath, ogLocales } from '@/lib/i18n';
import { feedUrl } from '@/lib/metadata';
import { rangePlaceSchema } from '@/lib/range-info';
import { getOpengraphImageUrl } from '@/lib/server';
import { shootingRangeWebPageSchema } from '@/lib/shooting-range';

import { type RangeAnyPageKey, rangeLanguageAlternates, rangePagePath } from './pages';

interface RangeMetadataOptions {
  locale: Locale;
  /** ページ（canonical・og:url・ほかの言語のページの URL に使う） */
  page: RangeAnyPageKey;
  title: string;
  description: string;
  keywords?: string[];
  /** 動的 OGP 画像の見出し */
  ogImage: { title: string; subtitle: string };
}

/**
 * 射撃場ページのメタデータ
 *
 * canonical・ほかの言語のページ（hreflang）・OGP・Twitter カードをページごとに明示する。
 * 検索結果や AI の回答に写真と本文を長めに引用できるよう、プレビューの上限は外す。
 * RSS フィード（協会の日本語のお知らせ）は日本語のページにだけ載せる。
 */
export function createRangeMetadata({
  locale,
  page,
  title,
  description,
  keywords,
  ogImage,
}: RangeMetadataOptions): Metadata {
  const path = localizePath(locale, rangePagePath(page));
  const siteName = siteNames[locale];
  const fullTitle = `${title} | ${siteName}`;
  const image = {
    url: getOpengraphImageUrl({ ...ogImage, theme: 'modern', ...(locale !== 'ja' && { lang: locale }) }),
    width: 1200,
    height: 630,
    alt: `${ogImage.title} - ${ogImage.subtitle}`,
  };

  return {
    title,
    description,
    ...(keywords && { keywords }),
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
    alternates: {
      canonical: path,
      languages: rangeLanguageAlternates(page),
      ...(locale === 'ja' && { types: { 'application/rss+xml': feedUrl } }),
    },
    openGraph: {
      type: 'website',
      locale: ogLocales[locale],
      alternateLocale: locales.filter((other) => other !== locale).map((other) => ogLocales[other]),
      siteName,
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}

/**
 * 射撃場のページの構造化データ（WebPage と射撃場の SportsActivityLocation）
 *
 * WebPage の inLanguage と射撃場の名前・説明は、ページの言語にする（rangePlaceSchema）。
 */
export function rangePageJsonLd({
  locale,
  page,
  name,
  description,
  type = 'WebPage',
}: {
  locale: Locale;
  page: RangeAnyPageKey;
  name: string;
  description: string;
  /** ページの種類（schema.org の WebPage かその下位の型。お問い合わせは ContactPage） */
  type?: 'WebPage' | 'ContactPage';
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...shootingRangeWebPageSchema({
          path: localizePath(locale, rangePagePath(page)),
          name,
          description,
          inLanguage: locale,
        }),
        '@type': type,
      },
      rangePlaceSchema(locale),
    ],
  };
}
