import Link from 'next/link';

import { shootingRange } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { rangePages } from '../_lib/pages';
import { displayFont, pageContainer } from '../_lib/styles';

const focusRing =
  'focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/**
 * 施設名のロゴの文字（看板と同じく、公園の名前を小さく公園の色で、「エアライフル射撃場」を大きく組む）。施設トップへのリンク
 *
 * サイトのヘッダー（狭い画面）と、ページ切り替えの帯の左端（幅 1024px 以上。range-header.tsx）で使う。
 * 2つの文字の間に空白を入れないので、リンクの名前は施設名のまま読まれる。
 */
export function RangeLockup({ className }: { className?: string }) {
  const rest = shootingRange.name.startsWith(shootingRange.park)
    ? shootingRange.name.slice(shootingRange.park.length)
    : null;
  return (
    <Link
      href={rangePages.overview.href}
      className={cn(
        displayFont,
        'flex min-h-6 shrink-0 items-baseline text-[0.9375rem] text-stone-900 underline decoration-transparent hover:decoration-current sm:text-lg',
        focusRing,
        className,
      )}
    >
      {rest === null ? (
        shootingRange.name
      ) : (
        <>
          <span className="text-park-700 mr-1.5 text-[0.8125rem] sm:text-[0.9375rem]">{shootingRange.park}</span>
          {rest}
        </>
      )}
    </Link>
  );
}

/**
 * 射撃場のページのサイトのヘッダー（協会のヘッダーの代わりに出す。components/site-chrome.tsx）
 *
 * 施設名だけの細い帯にする。協会名と電話番号を上端に並べると、自治体のサイトの上端のように見えた（2026-12-06）。
 * 協会トップへは各ページのパンくずとフッターから、電話はお問い合わせ・画面の下のボタン・フッターから行ける。
 * 幅 1024px 以上では、施設名をページ切り替えの帯の左端に置き、このヘッダーは出さない（施設名とページ切り替えで1本の帯にする）。
 */
export function RangeSiteHeader() {
  return (
    <header className="font-range bg-white tracking-[0.02em] text-stone-900 lg:hidden">
      <div className={`${pageContainer} flex min-h-11 items-center pt-1.5 sm:min-h-12 sm:pt-2`}>
        <RangeLockup />
      </div>
    </header>
  );
}
