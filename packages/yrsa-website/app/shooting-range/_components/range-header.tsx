import Link from 'next/link';

import { Breadcrumb } from '@/components';
import { shootingRange } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { rangePages, type RangePageKey } from '../_lib/pages';

interface RangeHeaderProps {
  /** 表示中のページ */
  current: RangePageKey;
  /** 見出しの上に添える一行（施設名や所在地） */
  eyebrow?: string;
  /** 見出しの下に置く写真。帯と本文にまたがって置く */
  media?: React.ReactNode;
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
 * 射撃場ページのパンくず・ページ切り替え・見出し
 *
 * スポーツ施設のサイトのように、ページ切り替えと見出しを濃い緑の帯にまとめる。
 * ページ切り替えはどのページでも同じ位置に置き、スクロールしても上端に残す。見出しの下にキャッチコピーは置かない。
 */
export function RangeHeader({ current, eyebrow, media }: RangeHeaderProps) {
  const isOverview = current === 'overview';
  return (
    <>
      <div className="container mx-auto max-w-4xl px-4 py-3">
        {/* 上のヘッダーとメニューは協会のサイト全体のもの。射撃場の外へ戻る先を「協会トップ」と書き、射撃場のページ切り替えと区別する */}
        <Breadcrumb
          homeLabel="協会トップ"
          items={isOverview ? [] : [{ name: '射撃場', href: rangePages.overview.href }]}
          current={isOverview ? '射撃場' : rangePages[current].heading}
        />
      </div>

      <nav aria-label="射撃場のページ" className="bg-range-900 sticky top-0 z-30 border-b border-white/15 text-white">
        {/* 協会のメニュー（上の色付きのボタン）と見分けられるよう、広い画面では射撃場のページ切り替えだと書き添える */}
        <div className="container mx-auto flex max-w-4xl items-stretch sm:px-4">
          <p
            aria-hidden="true"
            className="text-range-200 mr-2 hidden shrink-0 items-center border-r border-white/20 pr-3 text-xs md:flex"
          >
            射撃場のご案内
          </p>
          <ul className="flex grow" role="list">
            {Object.entries(rangePages).map(([key, page]) => {
              const isActive = key === current;
              return (
                // 狭い画面では5つで行を埋め、幅 360px の端末でも横にはみ出さないようにする
                <li key={key} className="shrink-0 grow sm:grow-0">
                  <Link
                    href={page.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'relative flex min-h-12 items-center justify-center px-1.5 text-sm whitespace-nowrap focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none focus-visible:ring-inset sm:px-3 sm:text-sm lg:px-4',
                      // 表示中のページは、文字を太くして下に金色の線を引く（色だけに頼らない）
                      isActive
                        ? 'after:bg-range-gold font-bold text-white after:absolute after:inset-x-2 after:bottom-0 after:h-1 sm:after:inset-x-3'
                        : 'text-range-100 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    {/* 狭い画面では短い名前を見せ、読み上げはどの幅でも正式な名前にする */}
                    <span aria-hidden="true" className="sm:hidden">
                      {page.shortLabel}
                    </span>
                    <span className="max-sm:sr-only">{page.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <header className="bg-range-900 text-white">
        <div
          className={cn(
            // 狭い画面では帯を低くし、施設名のすぐ下の「本日の利用案内」を最初の画面に入れる
            'container mx-auto max-w-4xl px-4 pt-4 [word-break:auto-phrase] sm:pt-9',
            media ? 'pb-6 sm:pb-8' : 'pb-4 sm:pb-10',
          )}
        >
          {/* 狭い画面では施設名の上の一行を省き、「本日の利用案内」を最初の画面に入れる */}
          {eyebrow && <p className="text-range-200 text-sm max-sm:sr-only">{eyebrow}</p>}
          <h1
            className={cn(
              "[font-feature-settings:'palt'] leading-tight font-bold tracking-wide",
              isOverview ? 'text-2xl sm:text-4xl' : 'text-[1.375rem] sm:text-[2rem]',
              eyebrow && 'sm:mt-1',
            )}
          >
            {keepParkName(rangePages[current].heading)}
          </h1>
        </div>
        {media && (
          // 写真の上半分を帯に、下半分を本文の白地に重ねる。狭い画面では端から端まで広げる
          <div className="before:bg-range-900 relative bg-white before:absolute before:inset-x-0 before:top-0 before:h-1/2">
            <div className="relative container mx-auto max-w-4xl sm:px-4">{media}</div>
          </div>
        )}
      </header>
    </>
  );
}
