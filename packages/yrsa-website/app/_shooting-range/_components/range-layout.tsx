import { preload } from 'react-dom';

import type { Locale } from '@/lib/i18n';

import { RangeActionBar } from './range-action-bar';
import { RangeContact } from './range-contact';
import { RangeMotion } from './range-motion';

/**
 * 射撃場セクションのレイアウト
 *
 * ルートレイアウトの main 要素とスキップリンクの内側に置くため、main やスキップリンクは重ねない。
 * 見出しとナビゲーションは各ページの RangeHeader が出す。
 * 日本語の字形を揃えるため、射撃場のページだけ日本語の書体を先に指定する（本文は端末の書体の --font-range）。
 * 見出しの書体（--font-range-display、見出しに使う文字だけの 34KB ほどの Web フォント）は、ここで先読みし、
 * 見出しが本文の書体で出てから差し替わる時間を短くする。
 *
 * 言語（locale）は、各ページの末尾の問い合わせ先と画面の下のボタンの文字に使う。英語のページの組み方（字間・行揃え）は
 * app/globals.css の :lang(en) で日本語の組み方を打ち消す。
 *
 * 日本語の組み方もここで決め、各部品が受け継ぐ:
 * - 文節での折り返し（auto-phrase）と text-wrap: pretty は本文にはかけない（日本語の段落では行末がそろわなくなり、
 *   最後の行の「ます。」のような短い行も防げない）。auto-phrase は見出し・項目名など短い文字にだけ、それぞれで付ける
 * - 字間をわずかに空け、行間は leading-relaxed を 1.8 にする（日本語の本文に合わせる）
 * - 行頭に来た始め括弧（「（」「「」）の前の空きを詰める（text-spacing-trim: trim-start）。折り返した2行目が「（12月29日〜」の
 *   ように半字下がって見えず、左端がそろう。対応しないブラウザではこれまでどおり
 * - 文字を選んだときの色を公園の薄いピンクにする（ブラウザの既定の青にしない）
 */
export function RangeLayout({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  preload('/fonts/range-display.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  return (
    <div
      className={`font-range selection:bg-park-100 selection:text-park-900 flex min-h-screen flex-col bg-white leading-relaxed text-stone-800 [--leading-relaxed:1.8] ${
        // 日本語は字間をわずかに空け、行頭の始め括弧を詰める。英語は字間を空けない（欧文の字間は書体のままがよい）
        locale === 'ja' ? 'tracking-[0.02em] [text-spacing-trim:trim-start]' : ''
      }`}
    >
      {children}
      <RangeContact locale={locale} />
      <RangeActionBar locale={locale} />
      <RangeMotion />
    </div>
  );
}
