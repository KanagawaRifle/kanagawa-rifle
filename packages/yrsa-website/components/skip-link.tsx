/**
 * スキップリンク。キーボードで操作する人が、ページの先頭の共通の案内を飛ばして本文へ移る
 *
 * 協会のページは main 要素へ移る。射撃場のページは main の中の先頭にページ切り替え（RangeNav）とパンくずがあるので、
 * main ではなくページの見出し（h1。id="range-content"、tabIndex={-1}）へ移り、次の Tab キーで本文の最初のリンクへ進む
 * （main へ移ると、ページ切り替えの6つのリンクとパンくずをもう一度 Tab キーで通ることになった）。
 */
export function SkipLink({
  target,
  tone = 'site',
  label = tone === 'range' ? '本文へ移動' : 'メインコンテンツへスキップ',
}: {
  target: string;
  tone?: 'site' | 'range';
  /** リンクの文字（英語のページでは英語にする） */
  label?: string;
}) {
  return (
    <a
      href={`#${target}`}
      className={
        tone === 'range'
          ? 'sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-stone-900 focus:px-4 focus:py-3 focus:font-bold focus:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900'
          : 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-purple-600 focus:px-4 focus:py-2 focus:text-white focus:outline-none'
      }
    >
      {label}
    </a>
  );
}
