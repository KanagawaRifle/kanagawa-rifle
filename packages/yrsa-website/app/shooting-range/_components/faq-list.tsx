import type { FAQItem } from '@/components';

/**
 * よくある質問の開閉リスト。JavaScript なしで開閉でき、閉じていても本文は検索エンジンに読まれる
 *
 * 開閉の「＋」は SVG ではなく CSS の線2本で描く。質問の数だけ SVG を置くと DOM とハイドレーションが重くなる。
 */
export function FaqList({ items }: { items: FAQItem[] }) {
  return (
    <div className="divide-y divide-stone-200 border-y border-stone-300">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="hover:text-range-800 focus-visible:ring-range-600 flex cursor-pointer list-none items-start gap-3 py-4 font-bold text-stone-900 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="text-range-700 w-5 shrink-0 text-lg leading-6">
              Q
            </span>
            <span className="flex-1 leading-6">{item.question}</span>
            <span
              aria-hidden="true"
              className="before:bg-range-700 after:bg-range-700 relative mt-0.5 h-5 w-5 shrink-0 transition-transform group-open:rotate-45 before:absolute before:inset-x-1 before:top-1/2 before:h-0.5 before:-translate-y-1/2 after:absolute after:inset-y-1 after:left-1/2 after:w-0.5 after:-translate-x-1/2 motion-reduce:transition-none"
            />
          </summary>
          <div className="flex gap-3 pr-8 pb-5 text-sm leading-relaxed text-stone-800 sm:text-[0.9375rem]">
            <span aria-hidden="true" className="w-5 shrink-0 text-lg leading-6 font-bold text-stone-400">
              A
            </span>
            <p className="pt-0.5">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
