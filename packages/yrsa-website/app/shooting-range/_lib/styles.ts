/**
 * 射撃場ページの見た目。各ページで共有する
 *
 * 公共施設の案内ページの作法に合わせる: 項目は罫線の表で示し、飾りのアイコンやカードは置かない。
 */

/** 文中のリンク */
export const inlineLink =
  'font-medium text-range-700 underline underline-offset-2 hover:text-range-900 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/** 単独で置くリンク。指で押しやすい高さを取る */
export const textLink = `inline-flex min-h-10 items-center gap-1 ${inlineLink}`;

/** ボタンの形のリンク（主・副） */
const actionBase =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-4 py-2 text-sm font-medium focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';
export const primaryAction = `${actionBase} bg-range-800 text-white hover:bg-range-900`;
export const secondaryAction = `${actionBase} border border-stone-400 bg-white text-stone-900 hover:border-range-700 hover:text-range-800`;

/** 小見出し（h3）。左に四角の印を付ける */
export const subHeading =
  "flex items-baseline gap-2 font-bold text-stone-900 [font-feature-settings:'palt'] before:h-2.5 before:w-2.5 before:shrink-0 before:translate-y-[-0.05em] before:bg-range-800";

/** リンクの一覧の項目名。右向きの三角を CSS で描く（項目の数だけ SVG を置かない） */
export const listLinkLabel =
  'font-bold text-range-800 underline-offset-2 group-hover:underline before:mr-2 before:inline-block before:border-y-[5px] before:border-l-[7px] before:border-y-transparent before:border-l-range-800 before:align-[0.05em]';

/** リンクの一覧の項目。押せる範囲を行全体に広げる */
export const listLink =
  'group block py-3 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:outline-none focus-visible:ring-inset';

/** 項目名と内容を左右に並べる行（表の形の一覧）。項目名の列は表（FactTable）と同じ幅にする */
export const infoRow = 'grid grid-cols-[7.5rem_1fr] border-x border-b border-stone-300 sm:grid-cols-[25%_1fr]';
export const infoLabel =
  'border-r border-stone-300 bg-range-50 px-3 py-2.5 leading-6 font-bold text-stone-800 [word-break:auto-phrase] sm:px-4';
export const infoBody = 'min-w-0 px-3 py-2.5 sm:px-4';
