import Link from 'next/link';

import { siteConfig } from '@/lib/config';
import { shootingRange } from '@/lib/shooting-range';

import { rangePages } from '../_lib/pages';
import { pageContainer, phoneLink } from '../_lib/styles';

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
          {/*
            施設名は看板と同じく、公園の名前を細く小さく、「エアライフル射撃場」を太く大きく組む（施設トップの見出しと同じ組み方）。
            2つの文字の間に空白を入れないので、リンクの名前は施設名のまま読まれる
          */}
          <Link
            href={rangePages.overview.href}
            className={`flex min-h-6 items-baseline [font-feature-settings:'palt'] text-[0.9375rem] font-bold tracking-[0.06em] text-stone-900 hover:underline sm:text-xl ${focusRing}`}
          >
            {shootingRange.name.startsWith(shootingRange.park) ? (
              <>
                <span className="mr-1.5 text-[0.8125rem] font-normal tracking-[0.1em] text-stone-700 sm:text-[0.9375rem]">
                  {shootingRange.park}
                </span>
                {shootingRange.name.slice(shootingRange.park.length)}
              </>
            ) : (
              shootingRange.name
            )}
          </Link>
        </div>
        <div className="hidden shrink-0 text-right leading-tight sm:block">
          <p className="text-xs text-stone-600">射撃場直通（FAX も同じ番号）</p>
          <a
            href={`tel:${shootingRange.telephone}`}
            className={`${phoneLink} inline-flex min-h-6 items-center text-xl font-bold`}
          >
            {shootingRange.telephone}
          </a>
        </div>
      </div>
    </header>
  );
}
