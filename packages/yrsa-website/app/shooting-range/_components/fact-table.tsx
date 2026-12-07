import { cn } from '@/lib/utils';

/**
 * 項目名と内容の 2 列の表。施設概要・開場時間などに使う。行は横の細い罫線だけで区切る
 *
 * 表の上端に細い罫線を引く（節の見出しには罫線を引かない。range-section.tsx）。項目名は灰色の細い文字にする。
 * 項目名の列はどの表でも同じ幅にする（table-fixed と col の幅。縦や横に並べた表で、答えの列の始まりがそろう）。
 * 幅は col で決める（Chrome は、表題 caption のある表で1行目の項目名の幅を使わず、列を等分した）。
 * 幅 640px 以上では「ビームライフル体験」（9字）が1行に入る幅を取る（語の途中で折り返さない）。
 *
 * 幅 640px 未満では列に分けず、項目名を上に小さく、内容をその下に置く（体験のページの「体験の概要」と同じ組み方。
 * 項目名の列を取ると、項目名も内容も細い列で何行にも折り返し、役所の施設案内の表のように見えた。2026-12-07）。
 * 表・行・見出しのセルの要素はそのまま使い、表示（display）だけを変える。
 */
export function FactTable({
  caption,
  className,
  children,
}: {
  caption: string;
  /** 表（table）に足すクラス。続けて置いた表の上端の罫線を消すときなどに使う */
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          'w-full table-fixed border-collapse border-t border-stone-300 text-sm max-sm:block sm:min-w-[300px] sm:text-[0.9375rem]',
          className,
        )}
      >
        <caption className="sr-only">{caption}</caption>
        <colgroup className="max-sm:hidden">
          <col className="w-[10rem]" />
          <col />
        </colgroup>
        <tbody className="max-sm:block">{children}</tbody>
      </table>
    </div>
  );
}

export function FactRow({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <tr className="border-b border-stone-200 max-sm:block max-sm:py-3.5">
      <th
        scope="row"
        className="text-left align-top font-normal [word-break:auto-phrase] text-stone-600 max-sm:block max-sm:pb-1 sm:py-3.5 sm:pr-4"
      >
        {label}
      </th>
      <td className="leading-relaxed [word-break:auto-phrase] text-stone-900 max-sm:block sm:py-3.5">{children}</td>
    </tr>
  );
}
