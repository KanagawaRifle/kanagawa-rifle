import type { MetadataRoute } from 'next';

import { siteConfig } from '@/lib/config';
import { infoUpdatedAt } from '@/lib/shooting-range';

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

    // 射撃場ページ（主要ランディングページ）
    {
      url: `${baseUrl}/shooting-range`,
      lastModified: rangeUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/shooting-range/guide`,
      lastModified: rangeUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/shooting-range/beam-rifle`,
      lastModified: rangeUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/shooting-range/competitions`,
      lastModified: rangeUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/shooting-range/news`,
      lastModified: rangeUpdatedAt,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/shooting-range/access`,
      lastModified: rangeUpdatedAt,
      changeFrequency: 'yearly',
      priority: 0.7,
    },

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
