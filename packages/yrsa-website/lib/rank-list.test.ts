// @vitest-environment node
import { promises as fs } from 'node:fs';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { formatRoundMonth, getRankListResults } from './rank-list';

afterEach(() => vi.restoreAllMocks());

describe('rank list results', () => {
  it('ranks each round across both days and lists years and rounds newest first', async () => {
    vi.spyOn(fs, 'readFile').mockResolvedValue(
      [
        'date,event,rank,name,series,total,remarks',
        '2026-12-06,AP60,1,Pistol,95|95,190,X3',
        '2026-12-06,AR60S,1,Sunday,105|105,210,',
        '2026-12-05,AR60S,2,Saturday,104|104,208,',
        '2027-01-09,AR60S,1,January,100|100,200,',
        '2026-02-14,AR60S,1,Previous,100|100,200,',
      ].join('\n'),
    );

    const years = await getRankListResults();
    expect(years.map(({ year }) => year)).toEqual([2026, 2025]);
    const [january, december] = years[0]!.rounds;
    expect(january!.month).toBe('2027-01');
    expect(december!.month).toBe('2026-12');
    expect(december!.events.map(({ event }) => event)).toEqual(['AR60S', 'AP60']);
    expect(december!.events[0]!.results.map(({ name }) => name)).toEqual(['Sunday', 'Saturday']);
  });

  it('keeps the published data consistent: series add up to the total and ranks run from 1', async () => {
    for (const { rounds } of await getRankListResults()) {
      for (const { events } of rounds) {
        for (const { results } of events) {
          expect(results.map(({ rank }) => rank)).toEqual(results.map((_, index) => index + 1));
          for (const result of results) {
            const sum = result.series.reduce((total, score) => total + score, 0);
            expect(Math.round(sum * 10) / 10, `${result.date} ${result.event} ${result.name}`).toBe(result.total);
          }
        }
      }
    }
  });

  it('names a round by its month', () => {
    expect(formatRoundMonth('2027-01')).toBe('2027年1月大会');
  });
});
