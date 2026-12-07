/**
 * 射撃場ページの見た目。各ページで共有する
 *
 * 観光施設・スポーツ施設の案内として組む。施設トップは射場の写真を幅いっぱいに置いて施設名を写真の上に大きく載せ、
 * 本日の利用案内を写真の下端に重ねる。ほかのページも、幅 768px 以上では同じ写真の帯にページの名前を載せる（range-header.tsx）。
 * 本文の節は見出しを上に置いて内容を続ける（左に見出しの列を取る文書の組み方にしない）。見出しの下に罫線は引かず、
 * 表や一覧がそれぞれ上端に細い罫線を持つ（見出しの罫線と中の欄の罫線が二重にならない）。
 * 同じ組み方の節が続いて単調にならないよう、面を白・薄い灰色（sectionBand）・公園のピンク（sectionBandPark。体験の案内）で
 * 切り替え、節ごとに列の数と文字の大きさも内容に合わせて変える（開場時間・料金などの答えは大きく、補足は小さく）。
 * 灰色の面は続けて置かない。黒い太線は引かない。
 * 生成り・ベージュの面は使わない（AI の作った画面に見える）。
 * 本日の利用案内のようにまとまりを示したい欄は、塗らずに細い枠で囲む。
 * 公園のピンク（app/globals.css の --color-park-*）は、ほかに主な操作のボタン・道順の線と丸・表示中のページの印・施設名の
 * 「くりはま花の国」に使う。案内標識の緑は、リンク・予定表の「開場」の文字・今日の印にだけ使う。花の色は公園の節の見ごろの帯にだけ使う。
 * 見出し・施設名は見出しの書体（font-range-display）で組み、項目名は灰色の細い文字にして答えの方を太くする。
 * 自治体のサイトの定型（「目的から探す」「基本情報」「施設概要」の項目名と答えの長い表、設置者・指定管理者の行）は前に出さない。
 * グラデーション・影・角丸・飾りのアイコンは使わない。
 */

import type { DayShortKey } from '@/lib/range-schedule';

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
  'bg-range-ground py-14 [border-image:conic-gradient(var(--color-range-ground)_0_0)_0_1/0_100vmax/0_100vmax] sm:py-20';

/**
 * 印刷では、公園のピンクの面（見出しの帯・体験の案内）を白地に墨色の文字にする
 *
 * ブラウザは既定で背景色を印刷しないので、そのままでは白い文字が紙の上で消える（ページの見出しが印刷されなかった）。
 */
export const printOnWhite =
  'print:bg-transparent print:text-stone-900 print:[border-image:none] print:**:border-stone-400 print:**:text-stone-900';

/**
 * 節を画面の幅いっぱいの公園のピンクの面に置く（ページの主役の節。体験のページの「体験の概要」など）。1ページに1つだけ置く
 *
 * 作り方は sectionBand と同じ。文字は白にし、項目名は薄いピンク（park-100）にする。
 * 濃い面の白い文字は、macOS などで太って見えないよう、文字の縁のにじみを抑える（antialiased）。
 */
export const sectionBandPark = `bg-park-700 py-14 text-white antialiased [border-image:conic-gradient(var(--color-park-700)_0_0)_0_1/0_100vmax/0_100vmax] sm:py-20 ${printOnWhite}`;

/**
 * ページ内リンクの移動先になる節の上端の位置。移った先で、節の上端がページ切り替えのすぐ下（画面の上端から 64px）に来るようにする
 *
 * 射撃場のページでは、スクロールの上側にページ切り替えと節の名前の帯の高さの余白（--range-scroll-padding。app/globals.css）を
 * 取っているので、その分を差し引く（節の上端の余白と足し合わされる）。移った直後は節の見出しが見えているので、節の名前の帯は出ない。
 */
export const sectionAnchor = 'scroll-mt-[calc(4rem-var(--range-scroll-padding,0px))]';

/** 本文の節を縦に並べる間隔。節の間に線は引かないので、余白を広く取ってまとまりを示す */
export const sectionStack = 'space-y-20 sm:space-y-28';

/**
 * 見出しの書体（Zen Kaku Gothic New Bold）。仮名と約物を字の形に合わせて詰める（palt）
 *
 * 元の書体の仮名・約物は全角の幅のままで、大きな見出しでは「ア ク セ ス ・ 駐車場」のように字の間が空き、
 * 字間を一律に詰めても仮名ごとの空きの差は残った。見出しの書体には palt を足してある（scripts/build-range-display-font.py）。
 * 本文の書体（端末の書体）の palt も同じ指定で効くので、見出しの書体が届く前の表示との幅の差も小さくなる。
 * 書体にない文字は本文の書体で出るので、文字が決まっている見出しだけに使う（app/globals.css の --font-range-display）。
 */
export const displayFont = "font-range-display font-bold [font-feature-settings:'palt'] [font-kerning:normal]";

/**
 * 節の見出し（h2）の文字。本文よりずっと大きく（幅 1024px 以上で 40px）組み、見出しだけで節の切れ目が分かるようにする
 * （小さな見出しと細い罫線の繰り返しは、自治体のサイトのように見えた）
 *
 * ページの見出し（h1。ピンクの帯の 72px 以上）との差を保ち、すぐ下の本文（16〜18px）との差が開きすぎないよう、48px から 40px にした
 * （48px の見出しが節ごとに並ぶと、どの節も同じ強さで叫んでいるように見え、洗練されて見えなかった。2026-12-07）。
 * 行の高さは決めておき、見出しの書体が届いて差し替わっても下の内容が動かないようにする。
 * 2行になるときは行の長さをそろえる（text-balance。狭い画面で「体験・教室・キッズ大会の」「違い」のように2字だけが残った）。
 */
export const sectionHeading = `${displayFont} text-[1.75rem] leading-[1.3] text-balance [word-break:auto-phrase] sm:text-[2.25rem] lg:text-[2.5rem]`;

/**
 * 段落の文（導入の文・質問の答え・手順の説明など）。行の右端をそろえる（両端揃え）
 *
 * 文節で折り返す見出しや項目名には付けない（意図して短くした行が引き伸ばされる）。
 * 英語のページでは左揃えにする（欧文を両端揃えにすると、狭い画面で語の間が大きく空く）。
 */
export const prose = 'text-justify [&:lang(en)]:text-start';

/**
 * 大きく見せる電話番号のリンク（サイトのヘッダー・基本情報・お問い合わせ）。どこでも同じ見た目にする
 *
 * 数字は墨色のまま、薄い灰色の下線で押せることを示し、指したときに下線を濃くする。
 * 字間は広げない（広げると、最後の数字の後ろの字間まで下線が伸びる）。電話番号はどこでも途中で折り返さない。
 */
export const phoneLink = `${figures} whitespace-nowrap text-stone-900 underline decoration-stone-300 decoration-1 underline-offset-[0.22em] hover:decoration-stone-900 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none`;

/**
 * 文中のリンク
 *
 * 下線は文字と同じ色の薄い線にし、指したときに文字の色まで濃くする（濃い下線が文中に並ぶと、ブラウザの既定のリンクのように見えた）。
 * 下線はあるので、色だけで周りの文字と区別することにはならない（axe の link-in-text-block）。
 */
export const inlineLink =
  'text-range-800 underline decoration-range-800/40 decoration-1 underline-offset-[0.25em] hover:text-range-900 hover:decoration-current focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/** ボタンの形のリンク（主・副）。角は丸めない。指したときの色は少し時間をかけて変える */
const actionBase =
  'inline-flex min-h-12 items-center justify-center gap-2 px-5 py-2 text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';
export const primaryAction = `${actionBase} bg-park-700 text-white hover:bg-park-800`;
export const secondaryAction = `${actionBase} border border-stone-300 bg-white text-stone-900 hover:border-stone-900`;
/**
 * 一覧の各行に並ぶ主な操作（大会ごとの申込フォーム）。塗りつぶしのボタンが行ごとに並ぶと広告のように強く見えたので、
 * 白地に公園のピンクの枠と文字にする（2026-12-07）
 */
export const listAction = `${actionBase} border border-park-700 bg-white text-park-800 hover:bg-park-50`;

/**
 * 指したとき（キーボードで選んだときも）に、文字の下に左から伸びる下線。単独で置くリンク（目的別の入口・大会の名前・MoreLink・
 * ページ内の目次など）の文字に付ける
 *
 * リンクに group を付け、文字だけを span で包んで使う（2行に折り返した名前は、1行目から順に線が伸びる）。
 * 下線（text-decoration）は伸ばす動きを付けられないので、文字の色の細い線を背景に描く（色の移り変わりは付けない）。
 * 動きを減らす設定では、伸ばさずに引く。
 */
export const growUnderline =
  'bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_max(1px,0.0625em)] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-300 ease-out group-hover:bg-[length:100%_max(1px,0.0625em)] group-focus-visible:bg-[length:100%_max(1px,0.0625em)] motion-reduce:transition-none';

/** 小見出し（h3）。線や印は付けず、文字の大きさと太さだけで示す。2行になるときは行の長さをそろえる */
export const subHeading =
  "text-base leading-snug font-bold text-balance text-stone-900 [font-feature-settings:'palt'] [word-break:auto-phrase] sm:text-lg";

/**
 * 項目名と内容を左右に並べる行（表の形の一覧）。項目名の列は表（FactTable）と同じ幅にする
 *
 * 幅 640px 未満では左右に並べず、項目名を上に小さく、内容をその下に置く（体験のページの「体験の概要」と同じ組み方）。
 * 狭い画面で項目名の列を取ると、「ペレット・標的紙」などの項目名が折り返し、内容も細い列で何行にも折り返して、
 * 役所の施設案内の表のように見えた（2026-12-07）。
 */
export const infoRow = 'grid gap-x-4 gap-y-1 border-b border-stone-200 py-3.5 sm:grid-cols-[9rem_1fr]';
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
 * 月の表・1週間の帯のマスの一語（dayShortKey）の文字
 *
 * いつもどおりの日（開場・利用可）は施設の緑の細い文字にする。休場・制限あり・利用不可などの日は太字にして目に留まるようにする。
 * 以前は開場の日を灰色にしていたが、色の付く文字が休場の赤だけになり、閉まっている施設のような寂しい印象になった（2026-12-06）。
 */
export function dayLabelClass(open: boolean, key: DayShortKey): string {
  if (!open) return 'font-bold text-red-700';
  return key === 'open' || key === 'available' ? 'text-range-700' : 'font-bold text-stone-900';
}

/** 今日の日付の数字を囲む施設の色の丸（1週間の帯・月の表）。枠で囲まず、数字だけで今日を示す */
export const todayMark =
  'inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-range-800 px-1 leading-none text-white';

/** 行が詰まった一覧の中のリンク。上下に並んでも押し間違えないよう、高さを 24px 以上取る（WCAG 2.5.8） */
export const compactLink = `inline-flex min-h-6 items-center ${inlineLink}`;
