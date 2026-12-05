import Link from 'next/link';

import { Breadcrumb } from '@/components';
import { shootingRange } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { rangePages, type RangePageKey } from '../_lib/pages';

interface RangeHeaderProps {
  /** 表示中のページ */
  current: RangePageKey;
  /** 見出しの上に添える施設名。施設名そのものが見出しのページ（施設概要）では省く */
  eyebrow?: string;
}

/** 見出しの「くりはま花の国」を途中で折り返さない */
function keepParkName(heading: string): React.ReactNode {
  if (!heading.startsWith(shootingRange.park)) return heading;
  return (
    <>
      <span className="inline-block">{shootingRange.park}</span>
      {heading.slice(shootingRange.park.length)}
    </>
  );
}

/**
 * 射撃場ページのパンくず・見出し・セクション内ナビゲーション
 *
 * 自治体の施設ページと同じく、パンくずを見出しの上に置き、ページごとに固有の h1 を出す。
 * ナビゲーションはタブの形で、スクロールしても上端に残る。見出しの下にキャッチコピーは置かない。
 */
export function RangeHeader({ current, eyebrow }: RangeHeaderProps) {
  const isOverview = current === 'overview';
  return (
    <>
      <header className="bg-white">
        <div className="container mx-auto max-w-4xl px-4 pt-4 pb-4 [word-break:auto-phrase] sm:pb-5">
          <Breadcrumb
            items={isOverview ? [] : [{ name: '射撃場', href: rangePages.overview.href }]}
            current={isOverview ? '射撃場' : rangePages[current].heading}
          />
          {eyebrow && <p className="mt-5 text-sm text-stone-600">{eyebrow}</p>}
          <h1
            className={cn(
              "[font-feature-settings:'palt'] text-2xl font-bold text-stone-900 sm:text-3xl",
              eyebrow ? 'mt-1' : 'mt-5',
            )}
          >
            {keepParkName(rangePages[current].heading)}
          </h1>
        </div>
      </header>

      <nav aria-label="射撃場のページ" className="border-range-800 sticky top-0 z-30 border-b-[3px] bg-white">
        <div className="container mx-auto max-w-4xl px-1 pt-2 sm:px-4">
          <ul className="flex gap-0.5 overflow-x-auto sm:gap-1" role="list">
            {Object.entries(rangePages).map(([key, page]) => {
              const isActive = key === current;
              return (
                // 狭い画面では4つのタブで行を埋め、幅 360px の端末でも横にはみ出さないようにする
                <li key={key} className="shrink-0 grow sm:grow-0">
                  <Link
                    href={page.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-11 w-full items-center justify-center border border-b-0 px-1.5 text-sm whitespace-nowrap focus-visible:ring-[3px] focus-visible:outline-none focus-visible:ring-inset sm:px-5',
                      isActive
                        ? 'border-range-800 bg-range-800 font-bold text-white focus-visible:ring-white'
                        : 'focus-visible:ring-range-600 hover:text-range-900 border-stone-300 bg-stone-100 text-stone-800 hover:bg-white hover:underline',
                    )}
                  >
                    {page.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
