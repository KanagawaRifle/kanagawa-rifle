import { beamRifleTotals, feeRevisionDate, formatYen, hourlyFees } from '@/lib/shooting-range';

import { KeepParens } from './keep-parens';
import { figures, tableHead } from '../_lib/styles';

/** 料金表。見出しの行は塗らずに灰色の罫線で区切り、金額は本文より大きく（料金を探して来る人がすぐ読めるように）右に揃える */
const headClass = `${tableHead} sm:px-6`;
const rowHeadClass = 'py-3.5 pr-3 text-left font-normal text-stone-700';
const cellClass = `${figures} px-3 py-3.5 text-right text-xl font-bold text-stone-900 sm:px-6 sm:text-2xl`;

interface FeeRow {
  category: string;
  resident: number;
  nonResident: number;
}

function FeeTable({ caption, rows, footer }: { caption: string; rows: readonly FeeRow[]; footer?: React.ReactNode }) {
  return (
    <div className="max-w-xl overflow-x-auto">
      <table className="w-full min-w-[300px] border-collapse text-sm tabular-nums">
        {/* 表題の括弧の中（「（施設利用料＋レンタル料）」など）は途中で折り返さず、2行になるときは行の長さをそろえる */}
        <caption className="pb-3 text-left font-bold text-balance [word-break:auto-phrase] text-stone-900">
          <KeepParens text={caption} />
        </caption>
        <thead>
          <tr className="border-b border-stone-400">
            <th scope="col" className={`${headClass} pl-0 text-left sm:pl-0`}>
              区分
            </th>
            <th scope="col" className={`${headClass} text-right`}>
              市内
            </th>
            <th scope="col" className={`${headClass} text-right`}>
              市外
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 border-b border-stone-200">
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
              <td className="pt-3 text-stone-700" colSpan={3}>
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
