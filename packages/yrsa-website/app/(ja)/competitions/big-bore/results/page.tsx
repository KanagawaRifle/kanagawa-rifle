import type { Metadata } from 'next';
import Image from 'next/image';

import { type BigBoreResult, getBigBoreResults } from '@/lib/big-bore';
import { formatDateJapanese } from '@/lib/competitions';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconBigBoreImage from '../../_assets/icon-big-bore.gif';
import { ScrollRegion, Win95Toolbar, Win95Window } from '../../_components';

export const metadata: Metadata = {
  title: '大口径大会結果',
  description: '大口径大会の結果一覧。大会ごと・種目ごとの成績を掲載しています。',
  alternates: pageAlternates('/competitions/big-bore/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '大口径大会結果',
          subtitle: '大会結果一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

// 2013年10月26日の長瀞大会。CM40 は合計だけなので、CSV（data/competitions/big-bore/results.csv）に移さずここに残す
const nagatoro2013Date = '2013-10-26';

// P60 results (300m Prone 60 shots, 6 series)
const p60Results = [
  { rank: 1, name: 'M.H', prefecture: '神奈川', series: [100, 97, 96, 94, 97, 99], total: 583 },
  { rank: 2, name: 'T.T', prefecture: '千葉', series: [97, 98, 95, 96, 95, 97], total: 578 },
  { rank: 3, name: 'S.T', prefecture: '千葉', series: [96, 96, 97, 95, 94, 98], total: 576 },
  { rank: 4, name: 'K.K', prefecture: '神奈川', series: [93, 97, 93, 95, 93, 95], total: 566 },
  { rank: 5, name: 'E.S', prefecture: '千葉', series: [92, 96, 95, 93, 95, 93], total: 564 },
  { rank: 6, name: 'N.K', prefecture: '神奈川', series: [93, 88, 94, 94, 92, 96], total: 557 },
  { rank: 7, name: 'N.A', prefecture: '山梨', series: [93, 94, 91, 93, 92, 93], total: 556 },
  { rank: 8, name: 'S.T', prefecture: '神奈川', series: [92, 94, 89, 97, 93, 91], total: 556 },
  { rank: 9, name: 'T.H', prefecture: '神奈川', series: [94, 91, 86, 90, 95, 95], total: 551 },
  { rank: 10, name: 'T.M', prefecture: '千葉', series: [91, 89, 92, 92, 88, 89], total: 541 },
  { rank: 11, name: 'M.M', prefecture: '千葉', series: [88, 92, 91, 91, 79, 88], total: 529 },
  { rank: 12, name: 'M.K', prefecture: '神奈川', series: [92, 91, 71, 87, 87, 88], total: 516 },
  { rank: 13, name: 'M.Y', prefecture: '神奈川', series: [82, 89, 82, 87, 92, 83], total: 515 },
];

// CM40 results (300m Centimeter 40 shots, total only)
const cm40Results = [
  { rank: 1, name: 'M.K', prefecture: '千葉', total: 98 },
  { rank: 1, name: 'I.K', prefecture: '千葉', total: 98 },
  { rank: 3, name: 'H.S', prefecture: '神奈川', total: 97 },
  { rank: 4, name: 'H.T', prefecture: '千葉', total: 95 },
  { rank: 5, name: 'M.H', prefecture: '神奈川', total: 95 },
  { rank: 6, name: 'A.Z', prefecture: '山梨', total: 94 },
  { rank: 7, name: 'N.A', prefecture: '山梨', total: 92 },
  { rank: 8, name: 'Y.T', prefecture: '千葉', total: 84 },
  { rank: 9, name: 'O.A', prefecture: '千葉', total: 84 },
  { rank: 10, name: 'S.K', prefecture: '神奈川', total: 75 },
];

/**
 * 成績の表。「シリーズ」の見出しが2段（「シリーズ」の下に 1, 2, …）なので、各セルの headers に見出しの id を並べ、
 * 読み上げで「シリーズ 3」のように列の見出しが分かるようにする（2段の見出しは scope だけでは対応が決まらない）。
 * id は同じページの表どうしで重ならないよう、表ごとの idPrefix を付ける。所属・備考の列は、書いてある表にだけ出す
 */
function ResultsTable({ results, label, idPrefix }: { results: BigBoreResult[]; label: string; idPrefix: string }) {
  const maxSeries = Math.max(...results.map((r) => r.series.length));
  const hasAffiliation = results.some((r) => r.affiliation);
  const hasRemarks = results.some((r) => r.remarks);
  const id = (name: string) => `${idPrefix}-${name}`;
  const seriesHeaders = (i: number) => `${id('series')} ${id(`series-${i + 1}`)}`;

  return (
    <ScrollRegion label={label} className="w95-field w95-flush overflow-x-auto">
      <table className="w95-table min-w-[560px] text-xs">
        <thead>
          <tr>
            <th id={id('rank')} scope="col" rowSpan={2} className="w-12 text-center">
              順位
            </th>
            <th id={id('name')} scope="col" rowSpan={2} className="w-20 text-center">
              氏名
            </th>
            {hasAffiliation && (
              <th id={id('affiliation')} scope="col" rowSpan={2} className="w-20 text-center">
                所属
              </th>
            )}
            <th id={id('series')} scope="col" colSpan={maxSeries} className="text-center">
              シリーズ
            </th>
            <th id={id('total')} scope="col" rowSpan={2} className="w-14 text-center">
              合計
            </th>
            {hasRemarks && (
              <th id={id('remarks')} scope="col" rowSpan={2} className="w-16 text-left">
                備考
              </th>
            )}
          </tr>
          <tr>
            {Array.from({ length: maxSeries }, (_, i) => (
              <th key={i} id={id(`series-${i + 1}`)} scope="col" className="w-10 text-center">
                {i + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={`${result.rank}-${result.name}`}>
              <td headers={id('rank')} className="text-center">
                {result.rank}
              </td>
              <td headers={id('name')} className="text-center">
                {result.name}
              </td>
              {hasAffiliation && (
                <td headers={id('affiliation')} className="text-center">
                  {result.affiliation}
                </td>
              )}
              {Array.from({ length: maxSeries }, (_, i) => (
                <td key={i} headers={seriesHeaders(i)} className="text-center">
                  {result.series[i]}
                </td>
              ))}
              <td headers={id('total')} className="text-center font-bold">
                {result.total}
              </td>
              {hasRemarks && <td headers={id('remarks')}>{result.remarks}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}

export default async function BigBoreResultsPage() {
  const matches = await getBigBoreResults();

  return (
    <div className="w95-desktop">
      <Win95Window
        title="大口径大会結果 - 横須賀市ライフル射撃協会"
        closeHref="/competitions/big-bore"
        closeLabel="大口径大会の要項へ戻る"
        status={['大口径ライフル競技', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/big-bore" />

        <div className="w95-field flex flex-col items-center gap-2">
          <Image src={iconBigBoreImage} alt="大口径大会" />
          <h1 className="text-lg font-bold">大口径大会結果</h1>
        </div>

        {matches.map(({ date, name, events }, matchIndex) => (
          <section key={date} className="w95-group flex flex-col gap-2">
            <h2 className="w95-group-title">
              {formatDateJapanese(date)} {name}
            </h2>
            {events.map(({ event, results }, eventIndex) => (
              <section key={event} className="w95-group">
                <h3 className="w95-group-title">{event}</h3>
                <ResultsTable
                  results={results}
                  label={`${name} ${event}`}
                  idPrefix={`results-${matchIndex + 1}-${eventIndex + 1}`}
                />
              </section>
            ))}
          </section>
        ))}

        <section className="w95-group flex flex-col gap-2">
          <h2 className="w95-group-title">{formatDateJapanese(nagatoro2013Date)} 長瀞大会</h2>

          <section className="w95-group">
            <h3 className="w95-group-title">300m P60（プローン60発）</h3>
            <ScrollRegion label="長瀞大会 300m P60（プローン60発）" className="w95-field w95-flush overflow-x-auto">
              <table className="w95-table min-w-[600px] text-xs">
                <thead>
                  <tr>
                    <th className="w-12 text-center">順位</th>
                    <th className="w-16 text-center">氏名</th>
                    <th className="w-16 text-center">所属</th>
                    <th className="w-10 text-center">1</th>
                    <th className="w-10 text-center">2</th>
                    <th className="w-10 text-center">3</th>
                    <th className="w-10 text-center">4</th>
                    <th className="w-10 text-center">5</th>
                    <th className="w-10 text-center">6</th>
                    <th className="w-14 text-center">合計</th>
                  </tr>
                </thead>
                <tbody>
                  {p60Results.map((result, idx) => (
                    <tr key={`p60-${idx}`}>
                      <td className="text-center">{result.rank}</td>
                      <td className="text-center">{result.name}</td>
                      <td className="text-center">{result.prefecture}</td>
                      {result.series.map((score, i) => (
                        <td key={i} className="text-center">
                          {score}
                        </td>
                      ))}
                      <td className="text-center font-bold">{result.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
          </section>

          <section className="w95-group">
            <h3 className="w95-group-title">300m CM40（クラウンマッチ40発）</h3>
            <ScrollRegion
              label="長瀞大会 300m CM40（クラウンマッチ40発）"
              className="w95-field w95-flush overflow-x-auto"
            >
              <table className="w95-table min-w-[300px] text-xs">
                <thead>
                  <tr>
                    <th className="w-12 text-center">順位</th>
                    <th className="w-20 text-center">氏名</th>
                    <th className="w-20 text-center">所属</th>
                    <th className="w-16 text-center">合計</th>
                  </tr>
                </thead>
                <tbody>
                  {cm40Results.map((result, idx) => (
                    <tr key={`cm40-${idx}`}>
                      <td className="text-center">{result.rank}</td>
                      <td className="text-center">{result.name}</td>
                      <td className="text-center">{result.prefecture}</td>
                      <td className="text-center font-bold">{result.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollRegion>
          </section>
        </section>

        <p className="w95-note">注: プライバシー保護のため、氏名はイニシャル表記となっています。</p>
      </Win95Window>
    </div>
  );
}
