import type { MetadataRoute } from 'next';

import { type RangeAnyPageKey, rangeLanguageAlternates, rangePagePath } from '@/app/_shooting-range/_lib/pages';
import { siteConfig } from '@/lib/config';
import { locales, localizePath } from '@/lib/i18n';
import { infoUpdatedAt } from '@/lib/shooting-range';

/** 射撃場ページの更新の頻度と優先度（日本語・英語で同じ） */
const rangeSitemap: { page: RangeAnyPageKey; changeFrequency: 'weekly' | 'monthly' | 'yearly'; priority: number }[] = [
  { page: 'overview', changeFrequency: 'monthly', priority: 0.9 },
  { page: 'guide', changeFrequency: 'monthly', priority: 0.8 },
  { page: 'beamRifle', changeFrequency: 'monthly', priority: 0.8 },
  { page: 'competitions', changeFrequency: 'monthly', priority: 0.7 },
  { page: 'news', changeFrequency: 'weekly', priority: 0.6 },
  { page: 'access', changeFrequency: 'yearly', priority: 0.7 },
  { page: 'contact', changeFrequency: 'yearly', priority: 0.5 },
];

/**
 * 射撃場ページの各言語の項目。どの言語の項目にも、すべての言語の URL（hreflang）を添える
 *
 * 検索エンジンは、サイトマップの hreflang とページの link rel="alternate" の両方で、同じページの言語の違いを知る。
 */
function rangeSitemapEntries(baseUrl: string, lastModified: Date): MetadataRoute.Sitemap {
  return rangeSitemap.flatMap(({ page, changeFrequency, priority }) => {
    const languages = Object.fromEntries(
      Object.entries(rangeLanguageAlternates(page)).map(([language, path]) => [language, `${baseUrl}${path}`]),
    );
    return locales.map((locale) => ({
      url: `${baseUrl}${localizePath(locale, rangePagePath(page))}`,
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.baseUrl;
  // 射撃場ページは掲載情報を更新した日を lastmod にする（ビルドのたびに変わる日時では検索エンジンが参考にしない）
  const rangeUpdatedAt = new Date(infoUpdatedAt);

  // 静的ページのリスト（優先度順）
  const staticPages: MetadataRoute.Sitemap = [
    // トップページ（最優先）
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },

    // 射撃場ページ（主要ランディングページ）。日本語と英語の同じページを hreflang で結ぶ（rangeSitemapEntries）
    ...rangeSitemapEntries(baseUrl, rangeUpdatedAt),

    // 競技会ページ
    {
      url: `${baseUrl}/competitions`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/competitions/monthly`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/competitions/monthly/results`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/competitions/rank-list`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/competitions/rank-list/results`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/competitions/rifle-shooting-class`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/competitions/rifle-shooting-class/results`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/competitions/big-bore`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/competitions/big-bore/results`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/competitions/hunting`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/competitions/hunting/results`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },

    // 協会情報
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/links`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  return staticPages;
}
