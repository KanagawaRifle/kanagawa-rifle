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
          <summary className="hover:text-range-800 focus-visible:ring-range-600 flex cursor-pointer list-none items-start justify-between gap-4 py-3.5 font-medium text-stone-900 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
            <span className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="bg-range-800 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-xs font-bold text-white"
              >
                Q
              </span>
              {item.question}
            </span>
            <span
              aria-hidden="true"
              className="relative mt-0.5 h-5 w-5 shrink-0 transition-transform group-open:rotate-45 before:absolute before:inset-x-1 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:rounded-full before:bg-stone-500 after:absolute after:inset-y-1 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full after:bg-stone-500 motion-reduce:transition-none"
            />
          </summary>
          <div className="flex gap-2.5 pb-4 text-sm leading-relaxed text-stone-800">
            <span
              aria-hidden="true"
              className="border-range-800 text-range-800 flex h-5 w-5 shrink-0 items-center justify-center border text-xs font-bold"
            >
              A
            </span>
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
