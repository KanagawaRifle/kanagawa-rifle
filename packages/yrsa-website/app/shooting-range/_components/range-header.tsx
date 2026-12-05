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
  /**
   * 幅 768px 以上で帯の右半分に置く写真（施設トップの射場の写真）
   *
   * 文字は写真に重ねず、帯の左半分に置く。狭い画面では出さない（「本日の利用案内」を最初の画面に入れるため）。
   */
  photo?: React.ReactNode;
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
export function RangeHeader({ current, eyebrow, photo }: RangeHeaderProps) {
  const isOverview = current === 'overview';
  return (
    <>
      <nav aria-label="射撃場のページ" className="bg-range-900 sticky top-0 z-30 border-b border-white/15 text-white">
        {/* 広い画面では、射撃場のページ切り替えだと書き添える */}
        <div className="container mx-auto flex max-w-4xl items-stretch sm:px-4">
          <p
            aria-hidden="true"
            className="text-range-200 mr-2 hidden shrink-0 items-center border-r border-white/20 pr-3 text-xs lg:flex"
          >
            射撃場のご案内
          </p>
          <ul className="flex grow" role="list">
            {Object.entries(rangePages).map(([key, page]) => {
              const isActive = key === current;
              return (
                // 狭い画面では6つで行を埋め、幅 360px の端末でも横にはみ出さないようにする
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
                    <span aria-hidden="true" className="md:hidden">
                      {page.shortLabel}
                    </span>
                    <span className="max-md:sr-only">{page.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <header className="bg-range-900 relative text-white">
        {photo && (
          // 帯の右半分（画面の中央から右端まで）を写真で埋める。同じ写真を本文にも置くので、読み上げでは繰り返さない
          <div aria-hidden="true" className="absolute inset-y-0 right-0 left-1/2 max-md:hidden">
            {photo}
          </div>
        )}
        <div
          className={cn(
            // 帯は施設名が読める高さに留め、施設名のすぐ下の「本日の利用案内」を最初の画面に入れる（広い画面でも）
            'container mx-auto max-w-4xl px-4 py-3 [word-break:auto-phrase] sm:pt-6 sm:pb-7',
            photo && 'md:flex md:min-h-48 md:items-center md:py-7',
          )}
        >
          {/* 写真のある帯では、文字を左半分に収める（写真の始まる画面の中央で止める） */}
          <div className={cn(photo && 'md:w-1/2 md:pr-8')}>
            {/*
              パンくずは帯の中、見出しの上に置く。射撃場の外へ戻る先を「協会トップ」と書き、射撃場のページ切り替えと区別する。
              上の白い帯の協会名と同じ行き先
            */}
            <Breadcrumb
              homeLabel="協会トップ"
              items={isOverview ? [] : [{ name: '射撃場', href: rangePages.overview.href }]}
              current={isOverview ? '射撃場' : rangePages[current].heading}
              tone="inverse"
              className="mb-1 text-xs sm:mb-3 sm:text-sm"
            />
            {/* 狭い画面では施設名の上の一行を省き、「本日の利用案内」を最初の画面に入れる */}
            {eyebrow && <p className="text-range-200 text-sm max-sm:sr-only">{eyebrow}</p>}
            <h1
              className={cn(
                "[font-feature-settings:'palt'] leading-tight font-bold tracking-wide",
                // 施設トップの施設名（16字）は、幅 360px でも1行に収める（2行だと「本日の利用案内」が最初の画面から出る）
                isOverview ? 'text-xl max-sm:tracking-normal sm:text-4xl' : 'text-[1.375rem] sm:text-[2rem]',
                eyebrow && 'sm:mt-1',
              )}
            >
              {keepParkName(rangePages[current].heading)}
            </h1>
          </div>
        </div>
      </header>
    </>
  );
}
