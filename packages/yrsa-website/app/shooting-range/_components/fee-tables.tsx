import { beamRifleTotals, feeRevisionDate, formatYen, hourlyFees } from '@/lib/shooting-range';

/** 料金表。公共施設の料金表と同じく、すべてのセルを罫線で囲み、見出しの行と列に薄い色を付ける */
const headClass = 'border border-stone-300 bg-range-100 px-3 py-2 font-bold text-stone-900 sm:px-6';
const rowHeadClass = 'border border-stone-300 bg-range-50 px-3 py-2.5 text-left font-bold text-stone-800 sm:px-4';
const cellClass = 'border border-stone-300 px-3 py-2.5 text-right text-base font-medium text-stone-900 sm:px-6';

interface FeeRow {
  category: string;
  resident: number;
  nonResident: number;
}

function FeeTable({ caption, rows, footer }: { caption: string; rows: readonly FeeRow[]; footer?: React.ReactNode }) {
  return (
    <div className="max-w-xl overflow-x-auto">
      <table className="w-full min-w-[300px] border-collapse text-sm tabular-nums">
        <caption className="pb-2 text-left font-bold text-stone-900">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={`${headClass} text-left sm:px-4`}>
              区分
            </th>
            <th scope="col" className={`${headClass} text-center`}>
              市内
            </th>
            <th scope="col" className={`${headClass} text-center`}>
              市外
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.category}>
              <th scope="row" className={rowHeadClass}>
                {row.category}
              </th>
              <td className={cellClass}>{formatYen(row.resident)}</td>
              <td className={cellClass}>{formatYen(row.nonResident)}</td>
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr>
              <td className="pt-3 text-stone-800" colSpan={3}>
                {footer}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** 1時間あたりの施設利用料金の表 */
export function HourlyFeeTable({ footer }: { footer?: React.ReactNode }) {
  return <FeeTable caption={`1時間あたりの施設利用料金（${feeRevisionDate}改定）`} rows={hourlyFees} footer={footer} />;
}

/** ビームライフル体験1時間の合計額の表。現金のみなので、持参する額が分かるようにする */
export function BeamRifleTotalTable() {
  return <FeeTable caption="ビームライフル体験1時間の合計（施設利用料＋レンタル料）" rows={beamRifleTotals} />;
}
