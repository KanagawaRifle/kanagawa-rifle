import { ArrowDownIcon } from '@/components/icons';
import type { Locale } from '@/lib/i18n';

import { growUnderline } from '../_lib/styles';

/**
 * ページ内の各セクションへのリンク。見出しの欄の終わり（導入の文の下）に、文字のリンクを間を空けて並べる
 *
 * 枠付きのボタンに下向きの印を付けると選択式の入力欄に見えるため、ボタンの形にはしない。区切りの縦線や上下の罫線も置かない。
 * 小さな下線付きのリンクを並べると自治体のサイトの「このページの目次」のように見えたので（2026-12-07）、
 * 下線は引かずに少し太い墨色の文字にし、ページの中を下へ移ることを公園のピンクの下向きの矢印で示す（読み上げでは読まない。components/icons.tsx の ArrowDownIcon）。
 * 幅 1280px の画面では、体験のページの8項目も2行に収まる間隔にする。
 * 指したときは、文字の下に線が左から伸び、矢印が少し下がる。
 */
const labels: Record<Locale, string> = { ja: 'このページの内容', en: 'On this page' };

export function PageToc({ locale, items }: { locale: Locale; items: readonly { id: string; label: string }[] }) {
  return (
    <nav aria-label={labels[locale]}>
      <ul className="flex flex-wrap items-center gap-x-6 gap-y-0.5" role="list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="group focus-visible:ring-range-600 inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-medium text-stone-800 hover:text-stone-900 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <ArrowDownIcon className="text-park-700 h-[0.875em] w-[0.875em] shrink-0 transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none" />
              <span className={growUnderline}>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
