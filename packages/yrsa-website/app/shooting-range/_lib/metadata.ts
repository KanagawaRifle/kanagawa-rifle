import type { Metadata } from 'next';

import { siteConfig } from '@/lib/config';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

interface RangeMetadataOptions {
  /** ページのパス（canonical と og:url に使う） */
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  /** 動的 OGP 画像の見出し */
  ogImage: { title: string; subtitle: string };
}

/**
 * 射撃場ページのメタデータ
 *
 * canonical・OGP・Twitter カードをページごとに明示する。
 */
export function createRangeMetadata({ path, title, description, keywords, ogImage }: RangeMetadataOptions): Metadata {
  const fullTitle = `${title} | ${siteConfig.name}`;
  const image = {
    url: getOpengraphImageUrl({ ...ogImage, theme: 'modern' }),
    width: 1200,
    height: 630,
    alt: `${ogImage.title} - ${ogImage.subtitle}`,
  };

  return {
    title,
    description,
    ...(keywords && { keywords }),
    alternates: pageAlternates(path),
    openGraph: {
      type: 'website',
      locale: 'ja_JP',
      siteName: siteConfig.name,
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
