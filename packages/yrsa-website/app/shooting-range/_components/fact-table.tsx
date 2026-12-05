/** 項目名と内容の 2 列の表。施設概要・営業時間などに使う。公共施設の案内と同じく、すべてのセルを罫線で囲む */
export function FactTable({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[300px] border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function FactRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr>
      <th
        scope="row"
        className="bg-range-50 w-[7.5rem] border border-stone-300 px-3 py-2.5 text-left align-top font-bold [word-break:auto-phrase] text-stone-800 sm:w-1/4 sm:px-4"
      >
        {label}
      </th>
      <td className="border border-stone-300 px-3 py-2.5 text-stone-900 sm:px-4">{children}</td>
    </tr>
  );
}
