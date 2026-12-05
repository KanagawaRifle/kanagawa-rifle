import { RangeActionBar } from './_components/range-action-bar';
import { RangeContact } from './_components/range-contact';

/**
 * 射撃場セクションのレイアウト
 *
 * ルートレイアウトの main 要素とスキップリンクの内側に置くため、main やスキップリンクは重ねない。
 * 見出しとナビゲーションは各ページの RangeHeader が出す。
 * 日本語の字形を揃えるため、射撃場のページだけ日本語の書体を先に指定する（--font-range、Web フォントは読み込まない）。
 */
export default function ShootingRangeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-range flex min-h-screen flex-col bg-white leading-relaxed text-stone-800">
      {children}
      <RangeContact />
      <RangeActionBar />
    </div>
  );
}
