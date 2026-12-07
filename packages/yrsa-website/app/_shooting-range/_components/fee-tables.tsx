import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';
import { beamRifleTotals, hourlyFees } from '@/lib/shooting-range';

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

const text = {
  ja: {
    category: '区分',
    resident: '市内',
    nonResident: '市外',
    hourly: (date: string) => `1時間あたりの施設利用料金（${date}改定）`,
    beamTotal: 'ビームライフル体験1時間の合計（施設利用料＋レンタル料）',
  },
  en: {
    category: 'Category',
    resident: 'Yokosuka',
    nonResident: 'Others',
    hourly: (date: string) => `Facility fee per hour (revised ${date})`,
    beamTotal: 'Total for a 1-hour beam rifle session (facility fee + rental)',
  },
} satisfies Record<Locale, unknown>;

/**
 * 料金表。区分の名前は言語ごとの名前（rangeInfo の feeCategories）にする。行の順は hourlyFees と同じ
 *
 * 英語の「Yokosuka」の列は、横須賀市内に在住・在勤・在学の方の料金（表の下の説明・ページの本文で書く）。
 */
function FeeTable({
  locale,
  caption,
  rows,
  footer,
}: {
  locale: Locale;
  caption: string;
  rows: readonly FeeRow[];
  footer?: React.ReactNode;
}) {
  const t = text[locale];
  const info = rangeInfo[locale];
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
              {t.category}
            </th>
            <th scope="col" className={`${headClass} text-right`}>
              {t.resident}
            </th>
            <th scope="col" className={`${headClass} text-right`}>
              {t.nonResident}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 border-b border-stone-200">
          {rows.map((row, index) => (
            <tr key={row.category}>
              <th scope="row" className={rowHeadClass}>
                {info.feeCategories[index]}
              </th>
              <td className={cellClass}>{info.formatYen(row.resident)}</td>
              <td className={cellClass}>{info.formatYen(row.nonResident)}</td>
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
export function HourlyFeeTable({ locale, footer }: { locale: Locale; footer?: React.ReactNode }) {
  return (
    <FeeTable
      locale={locale}
      caption={text[locale].hourly(rangeInfo[locale].feeRevisionDate)}
      rows={hourlyFees}
      footer={footer}
    />
  );
}

/** ビームライフル体験1時間の合計額の表。現金のみなので、持参する額が分かるようにする */
export function BeamRifleTotalTable({ locale }: { locale: Locale }) {
  return <FeeTable locale={locale} caption={text[locale].beamTotal} rows={beamRifleTotals} />;
}
