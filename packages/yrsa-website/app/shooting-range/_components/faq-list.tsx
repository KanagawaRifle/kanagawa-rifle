import type { FAQItem } from '@/components';
import { cn } from '@/lib/utils';

import { prose } from '../_lib/styles';

/**
 * よくある質問の開閉リスト。JavaScript なしで開閉でき、閉じていても本文は検索エンジンに読まれる
 *
 * 開閉の「＋」「−」は SVG ではなく CSS の細い線で描き、開くと縦の線を消して「−」にする（回すなどの動きは付けない）。
 * 質問の数だけ SVG を置くと DOM とハイドレーションが重くなる。「Q」「A」の記号は置かない。
 * 答えは、開閉に合わせて高さを滑らかに伸び縮みさせる（data-range-details。app/globals.css）。指したときの下線は薄く現れる。
 */
export function FaqList({ items, flush = true }: { items: FAQItem[]; flush?: boolean }) {
  return (
    // flush: 節の見出しのすぐ下に置くとき、上端に罫線を引く。下線のある小見出しの下に置くときは引かない
    <div className={cn('divide-y divide-stone-200 border-b border-stone-200', flush && 'border-t border-t-stone-300')}>
      {items.map((item) => (
        <details key={item.question} className="group" data-range-details="">
          <summary className="focus-visible:ring-range-600 flex cursor-pointer list-none items-start gap-4 py-4 font-bold text-stone-900 underline decoration-transparent underline-offset-4 hover:decoration-current focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
            {/* 質問は短い一文なので文節で折り返す（「使えま」「すか？」のように語の途中で分かれない） */}
            <span className="flex-1 leading-7 [word-break:auto-phrase]">{item.question}</span>
            <span
              aria-hidden="true"
              className="relative mt-1.5 h-4 w-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-stone-700 after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-stone-700 group-open:after:hidden"
            />
          </summary>
          <p
            className={cn(prose, 'max-w-[42rem] pr-8 pb-5 text-sm leading-relaxed text-stone-700 sm:text-[0.9375rem]')}
          >
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
