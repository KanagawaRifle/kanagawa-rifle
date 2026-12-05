import type { Metadata } from 'next';

import { siteConfig } from '@/lib/config';

/** RSS フィードの URL */
export const feedUrl = `${siteConfig.baseUrl}/feed.xml`;

/**
 * ページ自身を指す canonical と RSS フィードの alternates
 *
 * Next.js は alternates を親から丸ごと引き継ぎ、子で指定すると丸ごと置き換える。
 * ルートレイアウトでは canonical を決められないため、各ページでこれを指定する。
 *
 * @param path ページのパス（例: `/competitions/monthly`）。metadataBase で絶対 URL になる
 */
export function pageAlternates(path: string): NonNullable<Metadata['alternates']> {
  return {
    canonical: path,
    types: { 'application/rss+xml': feedUrl },
  };
}
