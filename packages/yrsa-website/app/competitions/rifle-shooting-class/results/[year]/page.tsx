import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { pageAlternates } from '@/lib/metadata';
import {
  getRifleClassResults,
  getRifleClassFiscalYears,
  groupRifleClassResultsByDateAndEvent,
  formatDateJapanese,
  type ResultRecord,
} from '@/lib/rifle-shooting-class';
import { getOpengraphImageUrl } from '@/lib/server';

import iconShootingClassImage from '../../../_assets/icon-shooting-class.gif';
import { ScrollRegion, Win95Toolbar, Win95Window } from '../../../_components';

interface PageProps {
  params: Promise<{ year: string }>;
}

// 西暦から和暦に変換
function toJapaneseEra(year: number): string {
  // 令和: 2019年〜 (2019 = 令和元年)
  // 平成: 〜2018年 (2018 = 平成30年)
  if (year >= 2019) {
    const eraYear = year - 2018;
    return `令和${eraYear === 1 ? '元' : eraYear}`;
  } else {
    const eraYear = year - 1988;
    return `平成${eraYear}`;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { year } = await params;
  const japaneseEra = toJapaneseEra(parseInt(year));
  return {
    title: `${japaneseEra}年度 ライフル射撃教室 大会結果`,
    description: `${japaneseEra}年度のライフル射撃教室大会結果一覧。`,
    alternates: pageAlternates(`/competitions/rifle-shooting-class/results/${year}`),
    openGraph: {
      images: [
        {
          url: getOpengraphImageUrl({
            title: `${japaneseEra}年度 射撃教室結果`,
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

// Generate static params for all fiscal years
export async function generateStaticParams() {
  const fiscalYears = await getRifleClassFiscalYears();
  return fiscalYears.map((fy) => ({
    year: fy.year.toString(),
  }));
}

function ResultsTable({ results, label }: { results: ResultRecord[]; label: string }) {
  const maxSeries = Math.max(...results.map((r) => r.series.length));

  return (
    <ScrollRegion label={label} className="w95-field w95-flush overflow-x-auto">
      <table className="w95-table min-w-[500px] text-xs">
        <thead>
          <tr>
            <th className="w-12 text-center">順位</th>
            <th className="w-28 text-left">氏名</th>
            {Array.from({ length: maxSeries }, (_, i) => (
              <th key={i} className="w-12 text-center">
                {i + 1}
              </th>
            ))}
            <th className="w-14 text-center">合計</th>
            <th className="w-16 text-left">備考</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result, idx) => (
            <tr key={`${result.name}-${result.rank}-${idx}`}>
              <td className="text-center">{result.rank}</td>
              <td>{result.name}</td>
              {result.series.map((score, i) => (
                <td key={i} className="text-center">
                  {score}
                </td>
              ))}
              {Array.from({ length: maxSeries - result.series.length }, (_, i) => (
                <td key={`empty-${i}`} className="text-center">
                  -
                </td>
              ))}
              <td className="text-center font-bold">{result.total}</td>
              <td>{result.remarks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}

export default async function FiscalYearResultsPage({ params }: PageProps) {
  const { year } = await params;
  const fiscalYear = parseInt(year);

  if (isNaN(fiscalYear)) {
    notFound();
  }

  const results = await getRifleClassResults({ year: fiscalYear });

  if (results.length === 0) {
    notFound();
  }

  const groupedResults = groupRifleClassResultsByDateAndEvent(results);
  const dateEntries = Array.from(groupedResults.entries());

  // Convert fiscal year to Japanese era
  const japaneseEra = toJapaneseEra(fiscalYear);

  return (
    <div className="w95-desktop">
      <Win95Window
        title={`${japaneseEra}年度 ライフル射撃教室 大会結果 - 横須賀市ライフル射撃協会`}
        closeHref="/competitions/rifle-shooting-class/results"
        closeLabel="年度一覧へ戻る"
        status={[`${japaneseEra}年度: ${dateEntries.length}回開催`, '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/rifle-shooting-class/results" backLabel="年度一覧に戻る" />

        <div className="w95-field flex flex-col items-center gap-2">
          <Image src={iconShootingClassImage} alt="ライフル射撃教室" />
          <p className="font-bold">{japaneseEra}年度 大会結果</p>
        </div>

        {dateEntries.map(([dateStr, eventGroups]) => (
          <section key={dateStr} className="w95-group flex flex-col gap-2">
            <h2 className="w95-group-title">{formatDateJapanese(dateStr)}</h2>
            {Array.from(eventGroups.entries()).map(([eventName, eventResults]) => (
              <section key={eventName} className="w95-group">
                <h3 className="w95-group-title">10m {eventName}</h3>
                <ResultsTable results={eventResults} label={`${formatDateJapanese(dateStr)} 10m ${eventName}`} />
              </section>
            ))}
          </section>
        ))}

        <p className="w95-note">テーブルは横スクロールできます。</p>
      </Win95Window>
    </div>
  );
}
