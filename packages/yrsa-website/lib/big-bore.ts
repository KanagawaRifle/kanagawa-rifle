import { promises as fs } from 'fs';
import path from 'path';

import { parseCSVLine, type ResultRecord, sortEvents } from './competitions';

/**
 * 大口径大会の名前。成績の CSV の試合日（`date`）で結ぶ
 *
 * CSV に大会名の列が無いので、大会の成績を足したらここにも足す。
 */
export const bigBoreMatchNames: Record<string, string> = {
  '2026-12-12': '三県大口径古敷谷大会',
};

/** 大口径大会の成績の CSV の列。月例会の形式の氏名の後ろに、所属（`affiliation`）を足したもの */
export const bigBoreCsvHeader = 'date,event,rank,name,affiliation,series,total,remarks';

/** 大口径大会の成績の1行。所属は成績表の書き方のまま（「神奈川県」など） */
export interface BigBoreResult extends ResultRecord {
  affiliation: string;
}

/**
 * 大口径大会の1大会。合計が同点の順位は、ライフルの規則（ISSF 一般技術規則 6.15.1）のカウントバックで決めたもの
 *
 * 大口径大会ではインナーテンを数えていないので、最後のシリーズから順にさかのぼって比べる。
 */
export interface BigBoreMatch {
  date: string;
  name: string;
  events: { event: string; results: BigBoreResult[] }[];
}

/** 大口径大会の点数（シリーズ・合計）を読む。点数は整数なので、`95.0` のような小数の書き方も止める */
function parseScore(value: string, line: string): number {
  const score = value.trim();
  if (!/^\d+$/.test(score)) {
    throw new Error(`大口径大会の点数は整数で書きます（「${score}」）: ${line}`);
  }
  return Number(score);
}

/**
 * 大口径大会の成績の CSV を読む
 *
 * 列の並びが違えば（月例会の形式のままなど）、所属と点数を取り違えないよう止める。点数が整数でなくても止める。
 */
export function parseBigBoreCSV(csvText: string): BigBoreResult[] {
  const [header = '', ...lines] = csvText.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (header.trim() !== bigBoreCsvHeader) {
    throw new Error(`大口径大会の成績の CSV の見出しが「${bigBoreCsvHeader}」ではありません: ${header}`);
  }

  const results: BigBoreResult[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const [date, event, rankStr, name, affiliation, seriesStr, totalStr, remarks] = parseCSVLine(line);
    if (!date || !event || !rankStr || !name || !seriesStr || !totalStr) continue;
    results.push({
      date,
      event,
      rank: parseInt(rankStr, 10),
      name,
      affiliation: affiliation ?? '',
      series: seriesStr.split('|').map((score) => parseScore(score, line)),
      total: parseScore(totalStr, line),
      remarks: remarks ?? '',
    });
  }
  return results;
}

/** 大口径大会の成績を、大会（試合日）・種目ごとにまとめる（大会は新しい順） */
export async function getBigBoreResults(): Promise<BigBoreMatch[]> {
  const csvText = await fs.readFile(path.join(process.cwd(), 'data/competitions/big-bore/results.csv'), 'utf-8');

  const matches = new Map<string, Map<string, BigBoreResult[]>>();
  for (const record of parseBigBoreCSV(csvText)) {
    const events = matches.get(record.date) ?? new Map<string, BigBoreResult[]>();
    events.set(record.event, [...(events.get(record.event) ?? []), record]);
    matches.set(record.date, events);
  }

  return [...matches.keys()]
    .sort()
    .reverse()
    .map((date) => {
      const events = matches.get(date)!;
      return {
        date,
        name: bigBoreMatchNames[date] ?? '大口径大会',
        events: sortEvents([...events.keys()]).map((event) => ({
          event,
          results: events.get(event)!.sort((a, b) => a.rank - b.rank),
        })),
      };
    });
}
