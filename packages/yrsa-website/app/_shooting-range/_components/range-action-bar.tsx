import { NavigationIcon, PhoneIcon } from '@/components/icons';
import type { Locale } from '@/lib/i18n';
import { shootingRange, shootingRangeDirectionsUrl } from '@/lib/shooting-range';

const text = {
  ja: {
    label: '射撃場への連絡・経路',
    call: '電話する',
    directions: '経路を調べる',
    newTab: '（Google マップが新しいタブで開きます）',
  },
  en: {
    label: 'Call or get directions',
    call: 'Call',
    directions: 'Directions',
    newTab: ' (Google Maps opens in a new tab)',
  },
} satisfies Record<Locale, unknown>;

const actionClass =
  'flex min-h-12 flex-1 items-center justify-center gap-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/**
 * スマートフォンで画面の下に残る「電話」「経路」のボタン
 *
 * 射撃場セクションの末尾に置き、position: sticky で下端に留める。
 * セクションを読み終えるとサイトのフッターの手前で止まるので、フッターや本文の末尾を覆わない。
 * ページの切り替えは上端のナビゲーションが担うので、ここには現地へ向かう人の操作だけを置く。
 */
export function RangeActionBar({ locale }: { locale: Locale }) {
  const t = text[locale];
  return (
    <nav
      // globals.css がこの属性を目印に、スクロールの下側へボタン列の高さ分の余白を取る
      data-range-action-bar
      aria-label={t.label}
      className="sticky bottom-0 z-30 border-t border-stone-300 bg-white px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:hidden print:hidden"
    >
      <div className="flex gap-2">
        <a
          href={`tel:${shootingRange.telephone}`}
          className={`${actionClass} border border-stone-900 bg-white text-stone-900`}
        >
          <PhoneIcon className="h-4 w-4" />
          {t.call}
        </a>
        <a
          href={shootingRangeDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${actionClass} bg-park-700 text-white`}
        >
          <NavigationIcon className="h-4 w-4" />
          {t.directions}
          <span className="sr-only">{t.newTab}</span>
        </a>
      </div>
    </nav>
  );
}
