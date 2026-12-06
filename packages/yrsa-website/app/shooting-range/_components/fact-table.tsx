/**
 * 項目名と内容の 2 列の表。施設概要・開場時間などに使う。行は横の細い罫線だけで区切る
 *
 * 表の上端に細い罫線を引く（節の見出しには罫線を引かない。range-section.tsx）。項目名は灰色の細い文字にする。
 */
export function FactTable({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[300px] border-collapse border-t border-stone-300 text-sm sm:text-[0.9375rem]">
        <caption className="sr-only">{caption}</caption>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function FactRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b border-stone-200">
      <th
        scope="row"
        className="w-[6.5rem] py-3.5 pr-4 text-left align-top font-normal [word-break:auto-phrase] text-stone-600 sm:w-[9rem]"
      >
        {label}
      </th>
      <td className="py-3.5 leading-relaxed [word-break:auto-phrase] text-stone-900">{children}</td>
    </tr>
  );
}
