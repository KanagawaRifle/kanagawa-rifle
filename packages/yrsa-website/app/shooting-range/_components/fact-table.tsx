import { cn } from '@/lib/utils';

/**
 * 項目名と内容の 2 列の表。施設概要・開場時間などに使う。行は横の細い罫線だけで区切る
 *
 * 表の上端に細い罫線を引く（節の見出しには罫線を引かない。range-section.tsx）。項目名は灰色の細い文字にする。
 * 項目名の列はどの表でも同じ幅にする（table-fixed と col の幅。縦や横に並べた表で、答えの列の始まりがそろう）。
 * 幅は col で決める（Chrome は、表題 caption のある表で1行目の項目名の幅を使わず、列を等分した）。
 * 狭い画面でも「ビームライフル」（7字）が、幅 640px 以上では「ビームライフル体験」（9字）が1行に入る幅を取る（語の途中で折り返さない）。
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
          'w-full min-w-[300px] table-fixed border-collapse border-t border-stone-300 text-sm sm:text-[0.9375rem]',
          className,
        )}
      >
        <caption className="sr-only">{caption}</caption>
        <colgroup>
          <col className="w-[7rem] sm:w-[10rem]" />
          <col />
        </colgroup>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function FactRow({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <tr className="border-b border-stone-200">
      <th
        scope="row"
        className="py-3.5 pr-3 text-left align-top font-normal [word-break:auto-phrase] text-stone-600 sm:pr-4"
      >
        {label}
      </th>
      <td className="py-3.5 leading-relaxed [word-break:auto-phrase] text-stone-900">{children}</td>
    </tr>
  );
}
