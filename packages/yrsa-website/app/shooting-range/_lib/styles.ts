/**
 * 射撃場ページの見た目。各ページで共有する
 *
 * スポーツ施設・観光施設の案内に合わせる: ページの頭は濃い緑の帯に施設名、本文は白地に罫線で区切る。
 * グラデーション・影・角丸のカード・飾りのアイコンは使わない。
 */

/** 文中のリンク */
export const inlineLink =
  'font-medium text-range-700 underline underline-offset-2 hover:text-range-900 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';

/** 単独で置くリンク。指で押しやすい高さを取る */
export const textLink = `inline-flex min-h-10 items-center gap-1 ${inlineLink}`;

/** ボタンの形のリンク（主・副） */
const actionBase =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-4 py-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';
export const primaryAction = `${actionBase} bg-range-800 text-white hover:bg-range-900`;
export const secondaryAction = `${actionBase} border border-stone-400 bg-white text-stone-900 hover:border-range-700 hover:text-range-800`;

/** 小見出し（h3）。左に細い縦線を付ける */
export const subHeading =
  "border-l-4 border-range-800 pl-2.5 text-base leading-snug font-bold text-stone-900 [font-feature-settings:'palt'] sm:text-lg";

/** リンクの一覧の項目。押せる範囲を行全体に広げ、右端に「›」を CSS で描く（項目の数だけ SVG を置かない） */
export const listLink =
  'group flex items-center gap-4 py-4 pr-1 after:ml-auto after:h-2 after:w-2 after:shrink-0 after:rotate-45 after:border-t-2 after:border-r-2 after:border-range-700 hover:bg-range-50 focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:outline-none focus-visible:ring-inset';

/** リンクの一覧の項目名 */
export const listLinkLabel = 'font-bold text-range-800 underline-offset-2 group-hover:underline';

/** 項目名と内容を左右に並べる行（表の形の一覧）。項目名の列は表（FactTable）と同じ幅にする */
export const infoRow = 'grid grid-cols-[6.5rem_1fr] gap-x-4 border-b border-stone-200 py-3 sm:grid-cols-[9rem_1fr]';
export const infoLabel = 'pt-0.5 text-sm leading-6 font-bold text-range-700 [word-break:auto-phrase]';
export const infoBody = 'min-w-0';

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

/** 行が詰まった一覧の中のリンク。上下に並んでも押し間違えないよう、高さを 24px 以上取る（WCAG 2.5.8） */
export const compactLink = `inline-flex min-h-6 items-center ${inlineLink}`;
