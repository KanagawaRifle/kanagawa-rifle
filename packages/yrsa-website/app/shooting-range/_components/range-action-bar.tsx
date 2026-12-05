import { Navigation, Phone } from 'lucide-react';

import { shootingRange, shootingRangeDirectionsUrl } from '@/lib/shooting-range';

const actionClass =
  'flex min-h-12 flex-1 items-center justify-center gap-2 rounded-sm text-sm font-bold focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/**
 * スマートフォンで画面の下に残る「電話」「経路」のボタン
 *
 * 射撃場セクションの末尾に置き、position: sticky で下端に留める。
 * セクションを読み終えるとサイトのフッターの手前で止まるので、フッターや本文の末尾を覆わない。
 * ページの切り替えは上端のナビゲーションが担うので、ここには現地へ向かう人の操作だけを置く。
 */
export function RangeActionBar() {
  return (
    <nav
      // globals.css がこの属性を目印に、スクロールの下側へボタン列の高さ分の余白を取る
      data-range-action-bar
      aria-label="射撃場への連絡・経路"
      className="sticky bottom-0 z-30 border-t border-stone-300 bg-white/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden"
    >
      <div className="flex gap-2">
        <a
          href={`tel:${shootingRange.telephone}`}
          className={`${actionClass} border-range-800 text-range-900 border bg-white`}
        >
          <Phone aria-hidden="true" className="h-4 w-4" />
          電話する
        </a>
        <a
          href={shootingRangeDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${actionClass} bg-range-800 text-white`}
        >
          <Navigation aria-hidden="true" className="h-4 w-4" />
          経路を調べる
          <span className="sr-only">（Google マップが新しいタブで開きます）</span>
        </a>
      </div>
    </nav>
  );
}
