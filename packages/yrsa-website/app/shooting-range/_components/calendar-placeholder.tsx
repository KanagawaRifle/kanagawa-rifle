import { shootingRange } from '@/lib/shooting-range';

import { NoticesFallback } from './notices-link';

/**
 * 月の予定表を描くまでの枠（range-calendar.tsx と lazy-range-calendar.tsx で同じものを出す）
 *
 * サーバーで描くとき・予定表の部品を読み込むまで・今日の日付が分かるまで、この枠で予定表の高さを取っておく。
 * JavaScript が動かないときは、お知らせのページと電話で確かめられることを書く。
 */
export function CalendarPlaceholder() {
  return (
    <div className="flex min-h-[26rem] items-center justify-center border border-stone-200 text-sm text-stone-600">
      予定表を読み込んでいます…
      <noscript>
        JavaScript が無効のため、予定表を表示できません。
        <NoticesFallback />
        大会・臨時休場の有無は射撃場（{shootingRange.telephone}）へお問い合わせください。
      </noscript>
    </div>
  );
}
