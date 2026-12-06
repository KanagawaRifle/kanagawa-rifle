import Link from 'next/link';

import { siteConfig } from '@/lib/config';
import { shootingRange } from '@/lib/shooting-range';

import { rangePages } from '../_lib/pages';
import { pageContainer } from '../_lib/styles';

const focusRing =
  'focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/**
 * 射撃場のページのサイトのヘッダー（協会のヘッダーの代わりに出す。components/site-chrome.tsx）
 *
 * 白地に協会名と施設名だけを置く。協会名は協会トップへのリンクにして、射撃場の案内が協会のサイトの一部だと分かるようにする。
 * ページの切り替えは、すぐ下のページ切り替え（range-header.tsx）が担う。
 * 狭い画面では電話番号を出さない（画面の下の「電話する」のボタンがある）。
 */
export function RangeSiteHeader() {
  return (
    <header className="font-range bg-white tracking-[0.02em] text-stone-900">
      <div className={`${pageContainer} flex items-center justify-between gap-4 pt-1.5 sm:pt-4 sm:pb-1`}>
        <div className="min-w-0 leading-tight">
          <Link
            href="/"
            className={`inline-flex min-h-6 items-center text-xs text-stone-600 hover:text-stone-900 hover:underline ${focusRing}`}
          >
            {siteConfig.name}
          </Link>
          <Link
            href={rangePages.overview.href}
            className={`flex min-h-6 items-center [font-feature-settings:'palt'] text-[0.9375rem] font-bold tracking-[0.06em] text-stone-900 hover:underline sm:text-lg ${focusRing}`}
          >
            {shootingRange.name}
          </Link>
        </div>
        <div className="hidden shrink-0 text-right leading-tight sm:block">
          <p className="text-xs text-stone-600">射撃場直通（FAX も同じ番号）</p>
          <a
            href={`tel:${shootingRange.telephone}`}
            className={`inline-flex min-h-6 items-center text-xl font-bold tracking-[0.04em] text-stone-900 tabular-nums hover:underline ${focusRing}`}
          >
            {shootingRange.telephone}
          </a>
        </div>
      </div>
    </header>
  );
}
