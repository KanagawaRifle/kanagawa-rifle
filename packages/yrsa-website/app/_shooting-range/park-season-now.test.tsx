import { describe, expect, it } from 'vitest';

import { seasonOf } from './_components/park-season-now';

describe('seasonOf', () => {
  it('splits the year into three-month seasons from March', () => {
    expect(seasonOf('2026-03-01').season).toBe('春');
    expect(seasonOf('2026-05-31').season).toBe('春');
    expect(seasonOf('2026-06-01').season).toBe('夏');
    expect(seasonOf('2026-09-15').season).toBe('秋');
    expect(seasonOf('2026-12-07').season).toBe('冬');
    expect(seasonOf('2027-01-15').season).toBe('冬');
    expect(seasonOf('2027-02-28').season).toBe('冬');
  });

  it('places the day within its season, counting winter from December of the year before', () => {
    // 12月7日は冬（12/1〜2/28 の90日）の7日目の真ん中
    expect(seasonOf('2026-12-07').progress).toBeCloseTo(6.5 / 90, 5);
    expect(seasonOf('2027-01-01').progress).toBeCloseTo(31.5 / 90, 5);
    // うるう年の2月29日は冬（91日）の最後の日
    expect(seasonOf('2028-02-29').progress).toBeCloseTo(90.5 / 91, 5);
    expect(seasonOf('2026-03-01').progress).toBeGreaterThan(0);
    expect(seasonOf('2026-05-31').progress).toBeLessThan(1);
  });
});
