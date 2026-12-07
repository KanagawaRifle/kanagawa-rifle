import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import type { ResultRecord } from '@/lib/competitions';
import { pageAlternates } from '@/lib/metadata';
import { formatRoundMonth, getRankListResults } from '@/lib/rank-list';
import { getOpengraphImageUrl } from '@/lib/server';

import iconRankListImage from '../../../_assets/icon-rank-list.gif';
import { ScrollRegion, Win95Toolbar, Win95Window } from '../../../_components';

interface PageProps {
  params: Promise<{ year: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { year } = await params;
  return {
    title: `${year}年度 冬季ランクリスト（G3）結果`,
    description: `${year}年度の冬季ランクリスト競技会（G3）大会結果一覧。`,
    alternates: pageAlternates(`/competitions/rank-list/results/${year}`),
    openGraph: {
      images: [
        {
          url: getOpengraphImageUrl({
            title: `${year}年度 冬季ランクリスト結果`,
            subtitle: '大会結果一覧',
            theme: 'win95',
          }),
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export async function generateStaticParams() {
  const years = await getRankListResults();
  return years.map(({ year }) => ({ year: year.toString() }));
}

/**
 * 成績の表。「シリーズ」の見出しが2段（「シリーズ」の下に 1, 2, …）なので、各セルの headers に見出しの id を並べ、
 * 読み上げで「シリーズ 3」のように列の見出しが分かるようにする（2段の見出しは scope だけでは対応が決まらない）。
 * id は同じページの表どうしで重ならないよう、表ごとの idPrefix を付ける
 */
function ResultsTable({ results, label, idPrefix }: { results: ResultRecord[]; label: string; idPrefix: string }) {
  const maxSeries = Math.max(...results.map((r) => r.series.length));
  const id = (name: string) => `${idPrefix}-${name}`;
  const seriesHeaders = (i: number) => `${id('series')} ${id(`series-${i + 1}`)}`;

  return (
    <ScrollRegion label={label} className="w95-field w95-flush overflow-x-auto">
      <table className="w95-table min-w-[600px] text-xs">
        <thead>
          <tr>
            <th id={id('rank')} scope="col" rowSpan={2} className="w-12 text-center">
              順位
            </th>
            <th id={id('name')} scope="col" rowSpan={2} className="w-28 text-left">
              氏名
            </th>
            <th id={id('series')} scope="col" colSpan={maxSeries} className="text-center">
              シリーズ
            </th>
            <th id={id('total')} scope="col" rowSpan={2} className="w-16 text-center">
              合計
            </th>
            <th id={id('remarks')} scope="col" rowSpan={2} className="w-16 text-left">
              備考
            </th>
          </tr>
          <tr>
            {Array.from({ length: maxSeries }, (_, i) => (
              <th key={i} id={id(`series-${i + 1}`)} scope="col" className="w-12 text-center">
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
              <td headers={id('name')}>{result.name}</td>
              {Array.from({ length: maxSeries }, (_, i) => (
                <td key={i} headers={seriesHeaders(i)} className="text-center">
                  {result.series[i]}
                </td>
              ))}
              <td headers={id('total')} className="text-center font-bold">
                {result.total}
              </td>
              <td headers={id('remarks')}>{result.remarks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}

export default async function RankListYearResultsPage({ params }: PageProps) {
  const { year } = await params;
  const fiscalYear = (await getRankListResults()).find((entry) => entry.year.toString() === year);

  if (!fiscalYear) {
    notFound();
  }

  return (
    <div className="w95-desktop">
      <Win95Window
        title={`${year}年度 冬季ランクリスト（G3）結果 - 横須賀市ライフル射撃協会`}
        closeHref="/competitions/rank-list/results"
        closeLabel="年度一覧へ戻る"
        status={[`${year}年度: ${fiscalYear.rounds.length}回開催`, '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/rank-list/results" backLabel="年度一覧に戻る" />

        <div className="w95-field flex flex-col items-center gap-2">
          <Image src={iconRankListImage} alt="冬季ランクリスト" />
          <p className="font-bold">{year}年度 大会結果</p>
        </div>

        {fiscalYear.rounds.map(({ month, events }, roundIndex) => (
          <section key={month} className="w95-group flex flex-col gap-2">
            <h2 className="w95-group-title">{formatRoundMonth(month)}</h2>
            {events.map(({ event, results }, eventIndex) => (
              <section key={event} className="w95-group">
                <h3 className="w95-group-title">{event}</h3>
                <ResultsTable
                  results={results}
                  label={`${formatRoundMonth(month)} ${event}`}
                  idPrefix={`results-${roundIndex + 1}-${eventIndex + 1}`}
                />
              </section>
            ))}
          </section>
        ))}

        <p className="w95-note">順位は2日間を通したものです。テーブルは横スクロールできます。</p>
      </Win95Window>
    </div>
  );
}
