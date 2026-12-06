import { promises as fs } from 'fs';
import path from 'path';

import { getFiscalYear, parseCSV, type ResultRecord, sortEvents } from './competitions';

/** 冬季ランクリストの1回（12月・1月・2月の各大会）。順位は2日間を通したもの */
export interface RankListRound {
  /** 開催月（YYYY-MM） */
  month: string;
  events: { event: string; results: ResultRecord[] }[];
}

export interface RankListYear {
  year: number;
  rounds: RankListRound[];
}

/**
 * 冬季ランクリストの成績を、年度・回・種目ごとにまとめる（年度と回は新しい順）
 *
 * 各回は月に1度、2日間で開くので、開催月で回を見分ける（日付は月例会と同じく試合日）。
 */
export async function getRankListResults(): Promise<RankListYear[]> {
  const csvText = await fs.readFile(path.join(process.cwd(), 'data/competitions/rank-list/results.csv'), 'utf-8');

  const rounds = new Map<string, Map<string, ResultRecord[]>>();
  for (const record of parseCSV(csvText)) {
    const month = record.date.slice(0, 7);
    const events = rounds.get(month) ?? new Map<string, ResultRecord[]>();
    events.set(record.event, [...(events.get(record.event) ?? []), record]);
    rounds.set(month, events);
  }

  const years = new Map<number, RankListRound[]>();
  for (const month of [...rounds.keys()].sort().reverse()) {
    const events = rounds.get(month)!;
    const year = getFiscalYear(`${month}-01`);
    years.set(year, [
      ...(years.get(year) ?? []),
      {
        month,
        events: sortEvents([...events.keys()]).map((event) => ({
          event,
          results: events.get(event)!.sort((a, b) => a.rank - b.rank),
        })),
      },
    ]);
  }

  return [...years].map(([year, yearRounds]) => ({ year, rounds: yearRounds }));
}

/** 2026-12 → 2026年12月大会 */
export function formatRoundMonth(month: string): string {
  const [year, monthNumber] = month.split('-');
  return `${year}年${Number(monthNumber)}月大会`;
}
