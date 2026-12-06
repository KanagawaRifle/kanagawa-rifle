/**
 * 射撃場ページの見た目。各ページで共有する
 *
 * 観光施設・スポーツ施設の案内として組む。施設トップは射場の写真を幅いっぱいに置いて施設名を写真の上に大きく載せ、
 * 本日の利用案内を写真の下端に重ねる。ほかのページも、幅 768px 以上では同じ写真の帯にページの名前を載せる（range-header.tsx）。
 * 本文の節は見出しを上に置いて内容を続ける（左に見出しの列を取る文書の組み方にしない）。見出しの下に罫線は引かず、
 * 表や一覧がそれぞれ上端に細い罫線を持つ（見出しの罫線と中の欄の罫線が二重にならない）。
 * 同じ組み方の節が続いて単調にならないよう、面を白・薄い灰色（sectionBand）・施設の緑（sectionBandGreen。体験の案内とフッター）で
 * 切り替え、節ごとに列の数と文字の大きさも内容に合わせて変える（開場時間・料金などの答えは大きく、補足は小さく）。
 * 灰色の面は続けて置かない。黒い太線は引かない。
 * 生成り・ベージュの面は使わない（AI の作った画面に見える）。
 * 本日の利用案内のようにまとまりを示したい欄は、塗らずに細い枠で囲む。
 * 施設の緑は、ほかにリンク・主な操作のボタン・表示中のページ・今日の印にだけ使う。
 * 見出しは字間を空けて組み、項目名は灰色の細い文字にして答えの方を太くする。グラデーション・影・角丸・飾りのアイコンは使わない。
 */

/**
 * 太字の数字（開場時間・料金・電話番号・日付・手順の番号）。案内標識の DIN に寄せた端末の書体で組む（app/globals.css の
 * --font-range-figures）。Apple の DIN Alternate は太字しかないので、細い文字の数字には使わない
 */
export const figures = 'font-range-figures tabular-nums';

/** ページの幅と左右の余白。サイトのヘッダー・ページの見出し・本文・フッターで揃える */
export const pageContainer = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';

/**
 * 節を画面の幅いっぱいの薄い灰色の面に置く（基本情報・料金・よくある質問など、調べて読む欄）
 *
 * 本文の幅の枠の中に置いたまま、枠の中は背景色で塗り、左右の画面の端までは border-image の外側への張り出し（outset）で塗る
 * （左右の張り出しだけに同じ色を描き、枠の中は描かない）。張り出した部分は描くだけでスクロールの範囲に入らないので、
 * 横のスクロールは生じない。枠の中に背景色を残すのは、文字と背景のコントラストを axe などが読み取れるようにするため。
 * 以前の box-shadow と clip-path の作り方は、面の上端が画素の途中に来ると、本文の幅の部分と左右に広げた部分で
 * 端のにじみ方が違い、本文の幅だけ細い線が見えた。
 * 面の上下に余白を取るので、前後の節との間隔は sectionStack のままでよい。
 */
export const sectionBand =
  'bg-range-ground py-12 [border-image:conic-gradient(var(--color-range-ground)_0_0)_0_1/0_100vmax/0_100vmax] sm:py-16';

/**
 * 節を画面の幅いっぱいの施設の緑の面に置く（ページの主役の節。体験のページの「体験の概要」など）。1ページに1つだけ置く
 *
 * 作り方は sectionBand と同じ。文字は白にし、項目名は薄い緑（range-100）にする。
 * 暗い面の白い文字は、macOS などで太って見えないよう、文字の縁のにじみを抑える（antialiased）。
 */
export const sectionBandGreen =
  'bg-range-800 py-12 text-white antialiased [border-image:conic-gradient(var(--color-range-800)_0_0)_0_1/0_100vmax/0_100vmax] sm:py-16';

/** 本文の節を縦に並べる間隔。節の間に線は引かないので、余白を広く取ってまとまりを示す */
export const sectionStack = 'space-y-16 sm:space-y-20';

/**
 * 節の見出し（h2）の文字。中の項目名（太字の 16〜18px）より二段ほど大きくし、見出しだけで節の切れ目が分かるようにする
 *
 * 字を詰める palt に字間を足して、見出しの文字を均等に空ける。
 */
export const sectionHeading =
  "[font-feature-settings:'palt'] text-[1.5rem] leading-[1.4] font-bold tracking-[0.06em] [word-break:auto-phrase] sm:text-[2rem]";

/**
 * 段落の文（導入の文・質問の答え・手順の説明など）。行の右端をそろえる（両端揃え）
 *
 * 文節で折り返す見出しや項目名には付けない（意図して短くした行が引き伸ばされる）。
 */
export const prose = 'text-justify';

/**
 * 大きく見せる電話番号のリンク（サイトのヘッダー・基本情報・お問い合わせ）。どこでも同じ見た目にする
 *
 * 数字は墨色のまま、薄い灰色の下線で押せることを示し、指したときに下線を濃くする。
 * 字間は広げない（広げると、最後の数字の後ろの字間まで下線が伸びる）。電話番号はどこでも途中で折り返さない。
 */
export const phoneLink = `${figures} whitespace-nowrap text-stone-900 underline decoration-stone-300 decoration-1 underline-offset-[0.22em] hover:decoration-stone-900 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none`;

/** 文中のリンク */
export const inlineLink =
  'text-range-800 underline decoration-1 underline-offset-[0.2em] hover:text-range-900 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/** 単独で置くリンク。指で押しやすい高さを取る */
export const textLink = `inline-flex min-h-10 items-center gap-1 ${inlineLink}`;

/** ボタンの形のリンク（主・副）。角は丸めない */
const actionBase =
  'inline-flex min-h-12 items-center justify-center gap-2 px-5 py-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';
export const primaryAction = `${actionBase} bg-range-800 text-white hover:bg-range-900`;
export const secondaryAction = `${actionBase} border border-stone-300 bg-white text-stone-900 hover:border-stone-900`;

/** 小見出し（h3）。線や印は付けず、文字の大きさと太さだけで示す */
export const subHeading =
  "text-base leading-snug font-bold text-stone-900 [font-feature-settings:'palt'] [word-break:auto-phrase] sm:text-lg";

/** 項目名と内容を左右に並べる行（表の形の一覧）。項目名の列は表（FactTable）と同じ幅にする */
export const infoRow = 'grid grid-cols-[6.5rem_1fr] gap-x-4 border-b border-stone-200 py-3.5 sm:grid-cols-[9rem_1fr]';
export const infoLabel = 'pt-0.5 text-sm leading-6 text-stone-600 [word-break:auto-phrase]';
export const infoBody = 'min-w-0';

/** 表の見出しの行の文字。面は塗らず、下の灰色の線（stone-400）で本文と分ける */
export const tableHead = 'px-3 pt-2 pb-2.5 text-xs font-normal text-stone-600 sm:text-sm';

/** 表や一覧の下に添える補足の箇条書き */
export const noteList =
  'mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-stone-700 marker:text-stone-400 [word-break:auto-phrase]';

/**
 * 利用可否の文字の色。色だけに意味を持たせず、必ず「利用可」「確認中」などの文字と一緒に使う
 *
 * 白地で 4.5:1 以上のコントラストがある色だけを使う。
 */
export const toneText = {
  available: 'text-range-800',
  limited: 'text-amber-800',
  unavailable: 'text-red-700',
  pending: 'text-blue-800',
  unknown: 'text-stone-700',
} as const;

/**
 * 月の表・1週間の帯のマスの一語（dayShortLabel）の文字
 *
 * いつもどおりの日（開場・利用可）は細い灰色にして、休場・制限あり・利用不可などの日が目に留まるようにする。
 */
export function dayLabelClass(open: boolean, label: string): string {
  if (!open) return 'font-bold text-red-700';
  return label === '開場' || label === '利用可' ? 'text-stone-600' : 'font-bold text-stone-900';
}

/** 今日の日付の数字を囲む施設の色の丸（1週間の帯・月の表）。枠で囲まず、数字だけで今日を示す */
export const todayMark =
  'inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-range-800 px-1 leading-none text-white';

/** 行が詰まった一覧の中のリンク。上下に並んでも押し間違えないよう、高さを 24px 以上取る（WCAG 2.5.8） */
export const compactLink = `inline-flex min-h-6 items-center ${inlineLink}`;
