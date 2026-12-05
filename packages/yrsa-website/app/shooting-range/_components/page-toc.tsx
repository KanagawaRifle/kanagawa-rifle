/**
 * ページ内の各セクションへのリンク。文字のリンクを縦線で区切って1〜2行に並べる
 *
 * 枠付きのボタンに下向きの印を付けると選択式の入力欄に見えるため、ボタンの形にはしない。
 */
export function PageToc({ items }: { items: readonly { id: string; label: string }[] }) {
  return (
    <nav aria-label="このページの内容" className="border-y border-stone-200 py-1.5">
      <ul className="flex flex-wrap items-center text-sm" role="list">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center not-first:before:mx-1 not-first:before:h-3.5 not-first:before:w-px not-first:before:bg-stone-300"
          >
            <a
              href={`#${item.id}`}
              className="text-range-800 focus-visible:ring-range-600 inline-flex min-h-10 items-center px-2 font-bold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
