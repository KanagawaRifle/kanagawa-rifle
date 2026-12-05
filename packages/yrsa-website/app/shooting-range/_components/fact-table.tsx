/** 項目名と内容の 2 列の表。施設概要・開場時間などに使う。行は横の細い罫線だけで区切る */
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
        className="text-range-700 w-[6.5rem] py-3 pr-4 text-left align-top font-bold [word-break:auto-phrase] sm:w-[9rem]"
      >
        {label}
      </th>
      <td className="py-3 leading-relaxed [word-break:auto-phrase] text-stone-900">{children}</td>
    </tr>
  );
}
