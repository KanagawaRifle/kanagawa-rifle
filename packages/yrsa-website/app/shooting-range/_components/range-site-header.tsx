import Link from 'next/link';

import { PhoneIcon } from '@/components/icons';
import { siteConfig } from '@/lib/config';
import { shootingRange } from '@/lib/shooting-range';

import { rangePages } from '../_lib/pages';

const focusRing =
  'focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/**
 * 射撃場のページのサイトのヘッダー（協会のヘッダーの代わりに出す。components/site-chrome.tsx）
 *
 * 施設案内のデザインに合わせ、白地に協会名と施設名だけを置く。協会名は協会トップへのリンクにして、
 * 射撃場の案内が協会のサイトの一部だと分かるようにする。ページの切り替えは、すぐ下の濃い緑の帯（range-header.tsx）が担う。
 * 狭い画面では電話番号を出さない（画面の下の「電話する」のボタンがある）。
 */
export function RangeSiteHeader() {
  return (
    <header className="font-range border-b border-stone-300 bg-white text-stone-900">
      <div className="container mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-1.5 sm:py-2.5">
        <div className="min-w-0 leading-tight">
          <Link
            href="/"
            className={`inline-flex min-h-6 items-center text-xs text-stone-700 underline underline-offset-2 hover:text-stone-900 ${focusRing}`}
          >
            {siteConfig.name}
          </Link>
          <Link
            href={rangePages.overview.href}
            className={`text-range-900 flex min-h-6 items-center [font-feature-settings:'palt'] text-[0.9375rem] font-bold hover:underline sm:text-lg ${focusRing}`}
          >
            {shootingRange.name}
          </Link>
        </div>
        <div className="hidden shrink-0 text-right sm:block">
          <a
            href={`tel:${shootingRange.telephone}`}
            className={`text-range-800 inline-flex items-center gap-1.5 text-xl font-bold tracking-wide tabular-nums hover:underline ${focusRing}`}
          >
            <PhoneIcon className="h-4 w-4" />
            {shootingRange.telephone}
          </a>
          <p className="text-xs text-stone-700">射撃場直通（FAX も同じ番号）</p>
        </div>
      </div>
    </header>
  );
}
