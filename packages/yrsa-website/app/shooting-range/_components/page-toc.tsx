/**
 * ページ内の各セクションへのリンク。文字のリンクを縦線で区切って1〜2行に並べる
 *
 * 枠付きのボタンに下向きの印を付けると選択式の入力欄に見えるため、ボタンの形にはしない。
 * 区切りの縦線はすべての項目の前に付け、一覧を線の幅だけ左へずらして、各行の先頭の線を枠の外に隠す
 * （折り返したときに、行の頭に線が出ないようにする）。
 */
export function PageToc({ items }: { items: readonly { id: string; label: string }[] }) {
  return (
    <nav aria-label="このページの内容" className="overflow-hidden border-y border-stone-200 py-1.5">
      <ul className="-ml-[0.5625rem] flex flex-wrap items-center text-sm" role="list">
        {items.map((item) => (
          <li key={item.id} className="flex items-center before:mx-1 before:h-3.5 before:w-px before:bg-stone-300">
            <a
              href={`#${item.id}`}
              className="text-range-800 focus-visible:ring-range-600 inline-flex min-h-10 items-center px-2 font-bold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
