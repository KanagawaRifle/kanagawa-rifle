import { RangeActionBar } from './_components/range-action-bar';
import { RangeContact } from './_components/range-contact';

/**
 * 射撃場セクションのレイアウト
 *
 * ルートレイアウトの main 要素とスキップリンクの内側に置くため、main やスキップリンクは重ねない。
 * 見出しとナビゲーションは各ページの RangeHeader が出す。
 * 日本語の字形を揃えるため、射撃場のページだけ日本語の書体を先に指定する（--font-range、Web フォントは読み込まない）。
 *
 * 日本語の組み方もここで決め、各部品が受け継ぐ:
 * - 文節での折り返し（auto-phrase）と text-wrap: pretty は本文にはかけない（日本語の段落では行末がそろわなくなり、
 *   最後の行の「ます。」のような短い行も防げない）。auto-phrase は見出し・項目名など短い文字にだけ、それぞれで付ける
 * - 字間をわずかに空け、行間は leading-relaxed を 1.8 にする（日本語の本文に合わせる）
 * - 行頭に来た始め括弧（「（」「「」）の前の空きを詰める（text-spacing-trim: trim-start）。折り返した2行目が「（12月29日〜」の
 *   ように半字下がって見えず、左端がそろう。対応しないブラウザではこれまでどおり
 * - 文字を選んだときの色を施設の薄い緑にする（ブラウザの既定の青にしない）
 */
export default function ShootingRangeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-range selection:bg-range-100 selection:text-range-900 flex min-h-screen flex-col bg-white leading-relaxed tracking-[0.02em] text-stone-800 [--leading-relaxed:1.8] [text-spacing-trim:trim-start]">
      {children}
      <RangeContact />
      <RangeActionBar />
    </div>
  );
}
