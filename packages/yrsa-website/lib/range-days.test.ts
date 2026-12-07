import { describe, expect, it } from 'vitest';

import { addDays, getJapaneseHolidays, weekdayOf } from './japanese-holidays';
import {
  formatMonthDay,
  getClosure,
  getRangeStatus,
  nextOpenDay,
  specialOpeningHours,
  toJapanTime,
  upcomingDays,
} from './range-days';

const hours = { opens: '08:30', closes: '21:00', lastEntry: '20:00', beamRifle: { opens: '09:00', closes: '15:00' } };

/** 日本時間の時刻を Date にする */
function jst(dateTime: string): Date {
  return new Date(`${dateTime}+09:00`);
}

describe('Japanese holidays', () => {
  // 内閣府「国民の祝日について」で公表された日付
  it('match the published 2026 holidays, including the September 国民の休日', () => {
    expect([...getJapaneseHolidays(2026)]).toEqual([
      ['2026-01-01', '元日'],
      ['2026-01-12', '成人の日'],
      ['2026-02-11', '建国記念の日'],
      ['2026-02-23', '天皇誕生日'],
      ['2026-03-20', '春分の日'],
      ['2026-04-29', '昭和の日'],
      ['2026-05-03', '憲法記念日'],
      ['2026-05-04', 'みどりの日'],
      ['2026-05-05', 'こどもの日'],
      ['2026-05-06', '振替休日'],
      ['2026-07-20', '海の日'],
      ['2026-08-11', '山の日'],
      ['2026-09-21', '敬老の日'],
      ['2026-09-22', '国民の休日'],
      ['2026-09-23', '秋分の日'],
      ['2026-10-12', 'スポーツの日'],
      ['2026-11-03', '文化の日'],
      ['2026-11-23', '勤労感謝の日'],
    ]);
  });

  it('match the published 2027 holidays, including the substitute holiday for the vernal equinox', () => {
    expect([...getJapaneseHolidays(2027).keys()]).toEqual([
      '2027-01-01',
      '2027-01-11',
      '2027-02-11',
      '2027-02-23',
      '2027-03-21',
      '2027-03-22',
      '2027-04-29',
      '2027-05-03',
      '2027-05-04',
      '2027-05-05',
      '2027-07-19',
      '2027-08-11',
      '2027-09-20',
      '2027-09-23',
      '2027-10-11',
      '2027-11-03',
      '2027-11-23',
    ]);
  });
});

describe('range closures', () => {
  it('closes on Mondays and over the year end', () => {
    expect(getClosure('2026-12-07')).toBe('monday');
    expect(getClosure('2026-12-08')).toBeNull();
    for (const date of ['2026-12-29', '2026-12-31', '2027-01-01', '2027-01-03']) {
      expect(getClosure(date), date).toBe('year-end');
    }
    expect(getClosure('2027-01-04')).toBe('monday');
    expect(getClosure('2027-01-05')).toBeNull();
  });

  it('opens on a Monday holiday and closes on the first weekday after the holidays', () => {
    // 成人の日（月）は営業し、翌日の火曜日が休場
    expect(getClosure('2026-01-12')).toBeNull();
    expect(getClosure('2026-01-13')).toBe('after-holiday');
    // 2026年の大型連休: 5/4（月）〜5/6（水）が祝日・休日なので 5/7（木）が休場
    expect(getClosure('2026-05-04')).toBeNull();
    expect(getClosure('2026-05-05')).toBeNull();
    expect(getClosure('2026-05-06')).toBeNull();
    expect(getClosure('2026-05-07')).toBe('after-holiday');
    // 2026年9月: 敬老の日・国民の休日・秋分の日が続き、9/24（木）が休場
    expect(getClosure('2026-09-24')).toBe('after-holiday');
    // 月曜日以外の祝日は営業し、翌日も休場にならない
    expect(getClosure('2026-02-11')).toBeNull();
    expect(getClosure('2026-02-12')).toBeNull();
  });

  it('finds the next open day after a closure', () => {
    expect(nextOpenDay('2026-12-06')).toBe('2026-12-08');
    expect(nextOpenDay('2026-12-28')).toBe('2027-01-05');
    expect(nextOpenDay('2026-05-06')).toBe('2026-05-08');
  });

  it('lists the coming days with holiday names', () => {
    const days = upcomingDays('2026-05-03', 5);
    expect(days.map((day) => day.date)).toEqual(['2026-05-03', '2026-05-04', '2026-05-05', '2026-05-06', '2026-05-07']);
    expect(days[1]).toEqual({ date: '2026-05-04', closure: null, holiday: 'みどりの日' });
    expect(days[4]).toEqual({ date: '2026-05-07', closure: 'after-holiday' });
  });

  it('formats dates with the weekday', () => {
    expect(formatMonthDay('2026-12-05', 'ja')).toBe('12月5日（土）');
    expect(weekdayOf(addDays('2026-12-31', 1))).toBe(5);
  });
});

describe('range status', () => {
  it('reads the date and time in Japan regardless of the server time zone', () => {
    expect(toJapanTime(new Date('2026-12-05T15:30:00Z'))).toEqual({ date: '2026-12-06', minutes: 30 });
  });

  it('follows the day from before opening to after closing', () => {
    expect(getRangeStatus(jst('2026-12-05T08:00'), hours)).toMatchObject({ phase: 'before-open', beamRifle: 'before' });
    expect(getRangeStatus(jst('2026-12-05T08:30'), hours)).toMatchObject({ phase: 'open', beamRifle: 'before' });
    expect(getRangeStatus(jst('2026-12-05T09:00'), hours)).toMatchObject({ phase: 'open', beamRifle: 'accepting' });
    expect(getRangeStatus(jst('2026-12-05T15:00'), hours)).toMatchObject({ phase: 'open', beamRifle: 'ended' });
    expect(getRangeStatus(jst('2026-12-05T20:00'), hours)).toMatchObject({
      phase: 'entry-closed',
      nextOpen: '2026-12-06',
    });
    expect(getRangeStatus(jst('2026-12-05T21:00'), hours)).toMatchObject({
      phase: 'after-close',
      nextOpen: '2026-12-06',
    });
  });

  it('names the reason and the next open day on a closed day', () => {
    expect(getRangeStatus(jst('2026-12-07T12:00'), hours)).toEqual({
      date: '2026-12-07',
      phase: 'closed',
      closure: 'monday',
      beamRifle: 'closed',
      nextOpen: '2026-12-08',
    });
  });
});

describe('special opening hours for structured data', () => {
  it('marks Monday holidays as open, the following weekday as closed and the year end as one closed period', () => {
    const entries = specialOpeningHours('2026-12-01', 60, { opens: '08:30', closes: '21:00' });
    expect(entries).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        opens: '00:00',
        closes: '00:00',
        validFrom: '2026-12-29',
        validThrough: '2027-01-03',
      },
      {
        '@type': 'OpeningHoursSpecification',
        opens: '08:30',
        closes: '21:00',
        validFrom: '2027-01-11',
        validThrough: '2027-01-11',
      },
      {
        '@type': 'OpeningHoursSpecification',
        opens: '00:00',
        closes: '00:00',
        validFrom: '2027-01-12',
        validThrough: '2027-01-12',
      },
    ]);
  });
});
