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
        <Breadcrumb
          items={isOverview ? [] : [{ name: '射撃場', href: rangePages.overview.href }]}
          current={isOverview ? '射撃場' : rangePages[current].heading}
        />
      </div>

      <nav aria-label="射撃場のページ" className="bg-range-900 sticky top-0 z-30 border-b border-white/15 text-white">
        <div className="container mx-auto max-w-4xl sm:px-4">
          <ul className="flex" role="list">
            {Object.entries(rangePages).map(([key, page]) => {
              const isActive = key === current;
              return (
                // 狭い画面では4つで行を埋め、幅 360px の端末でも横にはみ出さないようにする
                <li key={key} className="shrink-0 grow sm:grow-0">
                  <Link
                    href={page.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'relative flex min-h-12 items-center justify-center px-1.5 text-sm whitespace-nowrap focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none focus-visible:ring-inset sm:px-5 sm:text-sm',
                      // 表示中のページは、文字を太くして下に金色の線を引く（色だけに頼らない）
                      isActive
                        ? 'after:bg-range-gold font-bold text-white after:absolute after:inset-x-2 after:bottom-0 after:h-1 sm:after:inset-x-4'
                        : 'text-range-100 hover:bg-white/10 hover:text-white',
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

      <header className="bg-range-900 text-white">
        <div
          className={cn(
            'container mx-auto max-w-4xl px-4 pt-6 [word-break:auto-phrase] sm:pt-9',
            media ? 'pb-6 sm:pb-8' : 'pb-7 sm:pb-10',
          )}
        >
          {eyebrow && <p className="text-range-200 text-sm">{eyebrow}</p>}
          <h1
            className={cn(
              "[font-feature-settings:'palt'] leading-tight font-bold tracking-wide",
              isOverview ? 'text-[1.75rem] sm:text-4xl' : 'text-2xl sm:text-[2rem]',
              eyebrow && 'mt-1.5',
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
