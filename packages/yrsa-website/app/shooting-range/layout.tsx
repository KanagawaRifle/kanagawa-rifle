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
 */
export default function ShootingRangeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-range flex min-h-screen flex-col bg-white leading-relaxed tracking-[0.02em] text-stone-800 [--leading-relaxed:1.8]">
      {children}
      <RangeContact />
      <RangeActionBar />
    </div>
  );
}
