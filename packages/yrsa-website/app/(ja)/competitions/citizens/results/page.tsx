import fs from 'fs';
import path from 'path';

import type { Metadata } from 'next';

import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import { ScrollRegion, Win95Toolbar, Win95Window } from '../../_components';

export const metadata: Metadata = {
  title: '市民大会結果',
  description: '横須賀市民大会 兼 防衛大学対抗戦の結果一覧。2014年〜2017年の全結果を掲載。',
  alternates: pageAlternates('/competitions/citizens/results'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '市民大会結果',
          subtitle: '横須賀市民大会結果一覧',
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
  relay: string;
  name: string;
  affiliation: string;
  scores: number[];
  total: number;
  xCount: number;
  note: string;
}

interface EventData {
  event: string;
  results: Result[];
}

interface YearData {
  year: number;
  date: string;
  events: EventData[];
}

function parseCSV(csvContent: string): YearData[] {
  const lines = csvContent.trim().split('\n');
  const dataLines = lines.slice(1);

  const grouped: Map<string, Map<string, Result[]>> = new Map();

  for (const line of dataLines) {
    const cols = line.split(',');
    if (cols.length < 14) continue;

    const [, date, event, rankStr, relay, name, affiliation, s1, s2, s3, s4, totalStr, xCountStr, note] = cols;

    if (!date || !event) continue;

    if (!grouped.has(date)) {
      grouped.set(date, new Map());
    }
    const dateMap = grouped.get(date)!;
    if (!dateMap.has(event)) {
      dateMap.set(event, []);
    }

    const scores = [parseFloat(s1 || '0'), parseFloat(s2 || '0'), parseFloat(s3 || '0'), parseFloat(s4 || '0')].filter(
      (s) => s > 0,
    );

    dateMap.get(event)!.push({
      rank: parseInt(rankStr || '0', 10),
      relay: relay || '',
      name: name || '',
      affiliation: affiliation || '',
      scores,
      total: parseFloat(totalStr || '0') || 0,
      xCount: parseInt(xCountStr || '0', 10) || 0,
      note: note || '',
    });
  }

  const result: YearData[] = [];

  for (const [date, eventsMap] of grouped) {
    const match = date.match(/(\d{4})年/);
    const year = match?.[1] ? parseInt(match[1], 10) : 2017;

    const events: EventData[] = [];
    for (const [event, results] of eventsMap) {
      events.push({
        event,
        results: results.sort((a, b) => a.rank - b.rank),
      });
    }

    // Sort events: ARS first, then others, then Hunting
    events.sort((a, b) => {
      const order = (e: string) => {
        if (e.includes('ARS')) return 1;
        if (e.includes('AP')) return 2;
        if (e.includes('50m')) return 3;
        if (e.includes('ハンティング')) return 4;
        return 3;
      };
      return order(a.event) - order(b.event);
    });

    result.push({ year, date, events });
  }

  result.sort((a, b) => b.year - a.year);
  return result;
}

function loadData(): YearData[] {
  const csvPath = path.join(process.cwd(), 'app/(ja)/competitions/citizens/results/_data/results.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  return parseCSV(csvContent);
}

function getEventDisplayName(event: string): string {
  const names: Record<string, string> = {
    ARS60: 'ARS60の部',
    ARS40: 'ARS40の部',
    AP60: 'AP60の部',
    '50mP': '50mPの部',
    '50mP60': '50mP60の部',
    '50m3x20': '50m3x20の部',
    ハンティング: 'ハンティングの部',
    ハンティング40: 'ハンティング40の部',
  };
  return names[event] || event;
}

function hasSeriesScores(event: string): boolean {
  return event.includes('ARS') || event.includes('AP') || event.includes('50m');
}

function ResultTable({ date, eventData }: { date: string; eventData: EventData }) {
  const showSeries = hasSeriesScores(eventData.event);
  const showXCount = eventData.results.some((r) => r.xCount > 0);
  const showNote = eventData.results.some((r) => r.note);

  return (
    <section className="w95-group">
      <h3 className="w95-group-title">{getEventDisplayName(eventData.event)}</h3>
      <ScrollRegion
        label={`${date} ${getEventDisplayName(eventData.event)}`}
        className="w95-field w95-flush overflow-x-auto"
      >
        <table className="w95-table min-w-[400px] text-xs">
          <thead>
            <tr>
              <th className="w-12 text-center">順位</th>
              <th className="w-14 text-center">射群</th>
              <th className="text-center">氏名</th>
              <th className="w-16 text-center">所属</th>
              {showSeries && (
                <>
                  <th className="w-12 text-center">1</th>
                  <th className="w-12 text-center">2</th>
                  <th className="w-12 text-center">3</th>
                  <th className="w-12 text-center">4</th>
                </>
              )}
              <th className="w-14 text-center">合計</th>
              {showXCount && <th className="w-10 text-center">X</th>}
              {showNote && <th className="w-14 text-center">備考</th>}
            </tr>
          </thead>
          <tbody>
            {eventData.results.map((result, idx) => (
              <tr key={`${result.rank}-${idx}`}>
                <td className="text-center">{result.rank}</td>
                <td className="text-center">{result.relay || '-'}</td>
                <td className="text-center">{result.name}</td>
                <td className="text-center">{result.affiliation || '-'}</td>
                {showSeries && (
                  <>
                    <td className="text-center">{result.scores[0] || '-'}</td>
                    <td className="text-center">{result.scores[1] || '-'}</td>
                    <td className="text-center">{result.scores[2] || '-'}</td>
                    <td className="text-center">{result.scores[3] || '-'}</td>
                  </>
                )}
                <td className="text-center font-bold">{result.total || '-'}</td>
                {showXCount && <td className="text-center">{result.xCount}</td>}
                {showNote && <td className="text-center text-[#800000]">{result.note}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </section>
  );
}

export default function CitizensResultsPage() {
  const data = loadData();

  return (
    <div className="w95-desktop">
      <Win95Window
        title="市民大会結果 - 横須賀市ライフル射撃協会"
        closeHref="/competitions"
        closeLabel="競技会の一覧へ戻る"
        status={['横須賀市民大会 兼 防衛大学対抗戦', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions" />

        <div className="w95-field flex flex-col items-center gap-1 text-center">
          <h1 className="text-lg font-bold">横須賀市民大会</h1>
          <p>兼 防衛大学対抗戦</p>
          <p className="mt-1">成績発表</p>
          <p className="text-xs">2014年〜2017年 全79名分の成績</p>
        </div>

        {data.map((yearData) => (
          <section key={yearData.date} className="w95-group flex flex-col gap-2">
            <h2 className="w95-group-title">{yearData.date}</h2>
            {yearData.events.map((eventData) => (
              <ResultTable key={eventData.event} date={yearData.date} eventData={eventData} />
            ))}
          </section>
        ))}

        <div className="w95-note">
          <p className="font-bold">凡例：</p>
          <ul className="list-inside list-disc">
            <li>
              <span className="text-[#800000]">DNS</span>: Did Not Start（棄権）
            </li>
            <li>X: 10点圏（インナーテン）の数</li>
          </ul>
        </div>
      </Win95Window>
    </div>
  );
}
