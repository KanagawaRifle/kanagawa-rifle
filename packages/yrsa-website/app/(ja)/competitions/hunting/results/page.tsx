import fs from 'fs';
import path from 'path';

import type { Metadata } from 'next';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import { ScrollRegion, Win95Toolbar, Win95Window } from '../../_components';

export const metadata: Metadata = {
  title: '狩猟銃射撃大会結果',
  description: '狩猟銃射撃大会の結果一覧。平成25年度〜平成28年度の全結果を掲載。',
  alternates: pageAlternates('/competitions/hunting/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '狩猟銃射撃大会結果',
          subtitle: '大会結果一覧',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

interface Result {
  rank: number;
  name: string;
  gun: string;
  caliber: string;
  itaku: number;
  hiji: number;
  ritsu: number;
  total: number;
}

interface Round {
  round: number;
  dateRange: string;
  scoringType: 'ring' | 'point';
  results: Result[];
}

interface FiscalYearData {
  fiscalYear: string;
  westernYear: number;
  rounds: Round[];
}

function parseCSV(csvContent: string): FiscalYearData[] {
  const lines = csvContent.trim().split('\n');
  const dataLines = lines.slice(1); // Skip header

  // Group by fiscal year and round
  const grouped: Map<
    string,
    Map<number, { dateRange: string; scoringType: 'ring' | 'point'; results: Result[] }>
  > = new Map();

  for (const line of dataLines) {
    const cols = line.split(',');
    if (cols.length < 12) continue;

    const [
      fiscalYear,
      roundStr,
      dateRange,
      rankStr,
      name,
      gun,
      caliber,
      itakuStr,
      hijiStr,
      ritsuStr,
      totalStr,
      scoringType,
    ] = cols;

    if (!fiscalYear || !roundStr) continue;

    if (!grouped.has(fiscalYear)) {
      grouped.set(fiscalYear, new Map());
    }
    const fyMap = grouped.get(fiscalYear)!;
    const roundNum = parseInt(roundStr, 10);

    if (!fyMap.has(roundNum)) {
      fyMap.set(roundNum, {
        dateRange: dateRange || '',
        scoringType: (scoringType as 'ring' | 'point') || 'ring',
        results: [],
      });
    }

    fyMap.get(roundNum)!.results.push({
      rank: parseInt(rankStr || '0', 10),
      name: name || '',
      gun: gun || '',
      caliber: caliber || '',
      itaku: parseFloat(itakuStr || '0') || 0,
      hiji: parseFloat(hijiStr || '0') || 0,
      ritsu: parseFloat(ritsuStr || '0') || 0,
      total: parseFloat(totalStr || '0') || 0,
    });
  }

  // Convert to array and sort
  const result: FiscalYearData[] = [];

  for (const [fiscalYear, roundsMap] of grouped) {
    const match = fiscalYear.match(/平成(\d+)年度/);
    const heiseiYear = match?.[1] ? parseInt(match[1], 10) : 28;
    const westernYear = 1988 + heiseiYear;

    const rounds: Round[] = [];
    for (const [roundNum, data] of roundsMap) {
      rounds.push({
        round: roundNum,
        dateRange: data.dateRange,
        scoringType: data.scoringType,
        results: data.results.sort((a, b) => a.rank - b.rank),
      });
    }
    rounds.sort((a, b) => b.round - a.round); // Sort rounds descending

    result.push({
      fiscalYear,
      westernYear,
      rounds,
    });
  }

  // Sort fiscal years descending
  result.sort((a, b) => b.westernYear - a.westernYear);

  return result;
}

function loadData(): FiscalYearData[] {
  const csvPath = path.join(process.cwd(), 'app/(ja)/competitions/hunting/results/_data/results.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  return parseCSV(csvContent);
}

function ResultTable({
  results,
  scoringType,
  label,
}: {
  results: Result[];
  scoringType: 'ring' | 'point';
  label: string;
}) {
  const isRing = scoringType === 'ring';

  return (
    <ScrollRegion label={label} className="w95-field w95-flush overflow-x-auto">
      <table className="w95-table min-w-[500px] text-xs">
        <thead>
          <tr>
            <th className="w-12 text-center">順位</th>
            <th className="text-center">氏名</th>
            <th className="w-20 text-center">使用銃</th>
            <th className="w-12 text-center">口径</th>
            <th className="w-14 text-center">依託</th>
            <th className="w-14 text-center">肘射</th>
            <th className="w-14 text-center">立射</th>
            <th className="w-16 text-center">合計</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result, idx) => (
            <tr key={`${result.rank}-${idx}`}>
              <td className="text-center">{result.rank}</td>
              <td className="text-center">{result.name}</td>
              <td className="text-center">{result.gun || '-'}</td>
              <td className="text-center">{result.caliber || '-'}</td>
              <td className="text-center">{isRing ? result.itaku.toFixed(1) : result.itaku}</td>
              <td className="text-center">{isRing ? result.hiji.toFixed(1) : result.hiji}</td>
              <td className="text-center">{isRing ? result.ritsu.toFixed(1) : result.ritsu}</td>
              <td className="text-center font-bold">{isRing ? result.total.toFixed(1) : result.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}

export default function HuntingResultsPage() {
  const data = loadData();

  return (
    <div className="w95-desktop">
      <Win95Window
        title="狩猟銃射撃大会結果 - 横須賀市ライフル射撃協会"
        closeHref="/competitions/hunting"
        closeLabel="狩猟銃射撃大会の要項へ戻る"
        status={['10m 狩猟銃射撃競技', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions/hunting" />

        <div className="w95-field flex flex-col items-center gap-1 text-center">
          <h1 className="text-xl font-bold">狩猟銃射撃大会結果</h1>
          <p>平成25年度〜平成28年度 全21回分の成績</p>
        </div>

        {data.map((fy) => (
          <section key={fy.fiscalYear} className="w95-group flex flex-col gap-2">
            <h2 className="w95-group-title">
              {fy.fiscalYear}（{fy.westernYear}年度）
            </h2>
            {fy.rounds.map((round) => (
              <section key={`${fy.fiscalYear}-${round.round}`} className="w95-group">
                <h3 className="w95-group-title">
                  第{round.round}回 {round.dateRange && `（${round.dateRange}）`}
                  <span className="font-normal">（{round.scoringType === 'ring' ? '環点制' : '点数制'}）</span>
                </h3>
                <ResultTable
                  results={round.results}
                  scoringType={round.scoringType}
                  label={`${fy.fiscalYear} 第${round.round}回`}
                />
              </section>
            ))}
          </section>
        ))}
      </Win95Window>
    </div>
  );
}
