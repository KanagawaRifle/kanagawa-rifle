// @vitest-environment node
import { promises as fs } from 'node:fs';

import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  type BigBoreResult,
  bigBoreCsvHeader,
  bigBoreMatchNames,
  getBigBoreResults,
  parseBigBoreCSV,
} from './big-bore';

afterEach(() => vi.restoreAllMocks());

/**
 * 上の順位なら正。合計が高い方、同点ならカウントバック（ISSF 一般技術規則 6.15.1 b: 最後のシリーズから順に比べ、先に高い方）が上
 *
 * 6.15.1 a のインナーテンの数は、大口径大会では数えていないので比べない。
 */
function compareByCountback(a: BigBoreResult, b: BigBoreResult): number {
  if (a.total !== b.total) return a.total - b.total;
  for (let i = Math.max(a.series.length, b.series.length) - 1; i >= 0; i--) {
    const difference = (a.series[i] ?? 0) - (b.series[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

describe('big bore results', () => {
  it('groups matches newest first and orders each event by rank', async () => {
    vi.spyOn(fs, 'readFile').mockResolvedValue(
      [
        bigBoreCsvHeader,
        '2026-12-12,CM,3,Third,千葉県,90|90,180,',
        '2026-12-12,CM,1,First,神奈川県,95|95,190,',
        '2026-12-12,40PR,1,Prone,東京都,99|99,198,',
        '2026-12-12,CM,2,Second,千葉県,96|94,190,',
        '2026-06-01,CM,1,Unnamed,,90|90,180,',
      ].join('\n'),
    );

    const [latest, earlier] = await getBigBoreResults();
    expect(latest!.date).toBe('2026-12-12');
    expect(latest!.name).toBe('三県大口径古敷谷大会');
    expect(latest!.events.map(({ event }) => event)).toEqual(['40PR', 'CM']);
    expect(latest!.events[1]!.results.map(({ name }) => name)).toEqual(['First', 'Second', 'Third']);
    expect(latest!.events[0]!.results[0]).toMatchObject({ affiliation: '東京都', series: [99, 99], total: 198 });
    expect(earlier).toMatchObject({ date: '2026-06-01', name: '大口径大会' });
    expect(earlier!.events[0]!.results[0]!.affiliation).toBe('');
  });

  it('refuses a CSV whose columns are not the big bore ones', () => {
    // 月例会の形式のままだと、シリーズを所属として読んでしまう
    expect(() =>
      parseBigBoreCSV(['date,event,rank,name,series,total,remarks', '2026-12-12,CM,1,A,90|90,180,'].join('\n')),
    ).toThrow(bigBoreCsvHeader);
    expect(parseBigBoreCSV(`\uFEFF${bigBoreCsvHeader}\r\n2026-12-12,CM,1,A,千葉県,90|90,180,\r\n`)).toHaveLength(1);
  });

  it('refuses scores that are not written as integers', () => {
    const parse = (row: string) => () => parseBigBoreCSV([bigBoreCsvHeader, row].join('\n'));
    expect(parse('2026-12-12,CM,1,A,千葉県,95.0|90,185,')).toThrow('「95.0」');
    expect(parse('2026-12-12,CM,1,A,千葉県,95|90,185.0,')).toThrow('「185.0」');
    expect(parse('2026-12-12,CM,1,A,千葉県,95|,95,')).toThrow('整数');
    expect(parseBigBoreCSV([bigBoreCsvHeader, '2026-12-12,CM,9,A,千葉県,70|0,70,'].join('\n'))[0]).toMatchObject({
      series: [70, 0],
      total: 70,
    });
  });

  it('keeps the published data consistent: every match is named, series add up and ranks follow countback', async () => {
    const matches = await getBigBoreResults();
    expect(matches.length).toBeGreaterThan(0);
    for (const { date, events } of matches) {
      expect(bigBoreMatchNames[date], date).toBeDefined();
      for (const { results } of events) {
        // 順位は1から続く（同点もカウントバックで分けるので、同じ順位は無い）
        expect(results.map(({ rank }) => rank)).toEqual(results.map((_, index) => index + 1));
        for (const result of results) {
          const sum = result.series.reduce((total, score) => total + score, 0);
          expect(sum, `${result.date} ${result.event} ${result.name}`).toBe(result.total);
        }
        // 上の順位の人は、合計かカウントバックで下の順位の人を下回らない
        for (const [above, below] of results.slice(1).map((result, index) => [results[index]!, result] as const)) {
          expect(
            compareByCountback(above, below),
            `${above.date} ${above.event} ${above.name} > ${below.name}`,
          ).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});
