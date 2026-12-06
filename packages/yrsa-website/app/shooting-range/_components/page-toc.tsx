/**
 * ページ内の各セクションへのリンク。見出しの欄の終わり（導入の文の下）に、文字のリンクを間を空けて並べる
 *
 * 枠付きのボタンに下向きの印を付けると選択式の入力欄に見えるため、ボタンの形にはしない。区切りの縦線や上下の罫線も置かず、
 * 薄い下線でリンクだと示す。幅 1280px の画面の右の列（約 50rem）では、体験のページの8項目も1行に収まる間隔にする。
 */
export function PageToc({ items }: { items: readonly { id: string; label: string }[] }) {
  return (
    <nav aria-label="このページの内容">
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm" role="list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="focus-visible:ring-range-600 inline-flex min-h-10 items-center text-stone-700 underline decoration-stone-300 underline-offset-[0.4em] hover:text-stone-900 hover:decoration-stone-900 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
