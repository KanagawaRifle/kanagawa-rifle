import { describe, expect, it } from 'vitest';

import { localeOfPath, localizePath, unlocalizePath } from './i18n';
import { holidayNameIn } from './japanese-holidays';
import { closureLabels, formatFullDate, formatMonthDay, localizeClosureReason } from './range-days';
import { rangeInfo } from './range-info';
import { buildNotices, noticeCategoryLabels } from './range-notices';
import {
  changedNote,
  dayHeadline,
  dayShortLabel,
  describeService,
  describeServiceNow,
  formatEventTime,
  formatUpdated,
  getDayStatus,
  headlineLabel,
  joinServiceTexts,
  type ScheduleEvent,
  type ScheduleSnapshot,
  toMinutes,
} from './range-schedule';
import {
  beamRifleTotals,
  facility,
  formatTime,
  hourlyFees,
  openingHours,
  parkFlowers,
  youthPrograms,
} from './shooting-range';

/** 英語の文に日本語（仮名・漢字・全角の約物）が混ざっていないか */
const japanese = /[぀-ヿ㐀-鿿＀-￯〜、。「」（）]/;

/** 入れ子のオブジェクト・配列の文字列をすべて取り出す */
function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, index) => strings(item, `${path}[${index}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => strings(item, path ? `${path}.${key}` : key));
  }
  return [];
}

function allDay(title: string, start: string, end = start, description = ''): ScheduleEvent {
  return {
    id: `${title}-${start}`,
    title,
    description,
    descriptionHtml: description,
    location: '',
    startDate: start,
    endDate: end,
  };
}

function ready(...events: ScheduleEvent[]): ScheduleSnapshot {
  return { state: 'ready', events, updated: '2026-12-05T00:12:00Z' };
}

describe('locale paths', () => {
  it('keep Japanese URLs as they are and prefix other languages', () => {
    expect(localizePath('ja', '/shooting-range/guide')).toBe('/shooting-range/guide');
    expect(localizePath('en', '/shooting-range/guide')).toBe('/en/shooting-range/guide');
    expect(localeOfPath('/en/shooting-range')).toBe('en');
    expect(localeOfPath('/shooting-range')).toBe('ja');
    expect(localeOfPath('/english')).toBe('ja');
    expect(unlocalizePath('/en/shooting-range/access')).toBe('/shooting-range/access');
    expect(unlocalizePath('/shooting-range/access')).toBe('/shooting-range/access');
  });
});

describe('English range information', () => {
  it('has no Japanese text', () => {
    // 施設名・公園名の別名（日本語の名前）は構造化データだけで使い、ここには入れない
    for (const [path, text] of strings(rangeInfo.en)) expect(text, path).not.toMatch(japanese);
  });

  it('takes hours, fees and counts from the same data as the Japanese pages', () => {
    const { hours } = rangeInfo.en;
    expect(hours.open).toBe(`${formatTime(openingHours.opens)}–${formatTime(openingHours.closes)}`);
    expect(hours.beamRifle).toBe(
      `${formatTime(openingHours.beamRifle.opens)}–${formatTime(openingHours.beamRifle.closes)}`,
    );
    expect(hours.lastEntry).toBe(rangeInfo.ja.hours.lastEntry);
    expect(hours.yearEndClosure).toBe('New Year holidays (Dec 29 – Jan 3)');
    expect(rangeInfo.ja.hours.yearEndClosure).toBe('年末年始（12月29日〜1月3日）');
    expect(rangeInfo.en.feeCategories).toHaveLength(hourlyFees.length);
    expect(rangeInfo.en.parkingSummary).toContain(
      `${facility.parking.regular} regular + ${facility.parking.accessible} accessible`,
    );
    expect(rangeInfo.en.facility.lanes).toBe('8 firing points');
    expect(rangeInfo.en.facility.distance).toBe('10 m');
    expect(rangeInfo.en.feeRevisionDate).toBe('April 1, 2026');
    expect(rangeInfo.en.youthPrograms.map((program) => program.key)).toEqual(
      youthPrograms.map((program) => program.key),
    );
    expect(rangeInfo.en.parkFlowers).toHaveLength(parkFlowers.length);
  });

  it('formats yen and dates in English', () => {
    const totals = beamRifleTotals.map((total) => rangeInfo.en.formatYen(total.nonResident));
    expect(totals).toEqual(['¥1,470', '¥930', '¥930']);
    expect(rangeInfo.en.formatYen(0)).toBe('Free');
    expect(rangeInfo.ja.formatYen(0)).toBe('無料');
    expect(rangeInfo.en.formatDate('2026-12-06')).toBe('December 6, 2026');
    expect(formatFullDate('2026-12-06', 'ja')).toBe('2026年12月6日');
  });
});

describe('English schedule phrases', () => {
  it('describe a regular day', () => {
    const day = getDayStatus('2026-12-08', ready());
    expect(describeService('general', day.general, day.facility, 'en')).toBe(
      'Available, 8:30–21:00 (last entry 20:00)',
    );
    expect(describeService('beam', day.beam, day.facility, 'en')).toBe('Available, check-in 9:00–15:00');
    expect(dayShortLabel(day, undefined, 'en')).toBe('Open');
    expect(headlineLabel(dayHeadline(day), 'en')).toBe('Open');
  });

  it('describe the time of day', () => {
    const day = getDayStatus('2026-12-08', ready());
    const now = (time: string, service: 'general' | 'beam' = 'general') =>
      describeServiceNow(service, day[service], day.facility, toMinutes(time), 'en');
    expect(now('8:00')).toBe('Available from 8:30 today');
    expect(now('8:00', 'beam')).toBe('Check-in from 9:00 today (until 15:00)');
    expect(now('10:00')).toBe('Open now (until 21:00, last entry 20:00)');
    expect(now('10:00', 'beam')).toBe('Check-in open (until 15:00)');
    expect(now('20:30')).toBe('Entry has closed for today (open until 21:00)');
    expect(now('21:30')).toBe('Entry has closed for today');
  });

  it('translate regular closures but keep event titles in Japanese', () => {
    const monday = getDayStatus('2026-12-07', ready());
    expect(headlineLabel(dayHeadline(monday), 'en')).toBe('Closed');
    expect(dayShortLabel(monday, undefined, 'en')).toBe('Closed');
    expect(localizeClosureReason(closureLabels.monday, 'en')).toBe('Closed on Mondays');
    expect(localizeClosureReason('臨時休場', 'en')).toBe('臨時休場');

    const event = allDay('冬季ランクリスト', '2026-12-08', '2026-12-08', '一般練習：不可\nビーム体験：13:00から');
    const day = getDayStatus('2026-12-08', ready(event));
    const texts = {
      general: describeService('general', day.general, day.facility, 'en'),
      beam: describeService('beam', day.beam, day.facility, 'en'),
    };
    expect(texts).toEqual({ general: 'Not available all day', beam: 'Available from 13:00' });
    expect(joinServiceTexts(texts, 'en')).toBe('Practice: Not available all day; beam rifle: Available from 13:00');
    expect(changedNote('general', day, 'en')).toBe('Due to 冬季ランクリスト');
    expect(dayShortLabel(day, undefined, 'en')).toBe('Limited');
    expect(dayShortLabel(day, 'general', 'en')).toBe('N/A');
    expect(formatEventTime(event, '2026-12-08', 'en')).toBe('All day');
  });

  it('format dates, times and holidays in English', () => {
    expect(formatMonthDay('2026-12-05', 'en')).toBe('Sat, Dec 5');
    expect(formatMonthDay('2026-12-05', 'ja')).toBe('12月5日（土）');
    expect(formatUpdated('2026-12-04T15:05:00Z', 'en')).toBe('Dec 5, 0:05');
    expect(holidayNameIn('勤労感謝の日', 'en')).toBe('Labor Thanksgiving Day');
    expect(holidayNameIn('勤労感謝の日', 'ja')).toBe('勤労感謝の日');
  });

  it('write notices in English except for staff-written titles', () => {
    const closure = allDay('臨時休場', '2026-12-09');
    const [notice] = buildNotices(ready(closure), '2026-12-05', '2026-12-31', 'en');
    expect(noticeCategoryLabels.en[notice!.category]).toBe('Closed');
    expect(notice!.title).toBe('臨時休場');
    expect(notice!.summary).toBe('The range is closed (no practice or beam rifle)');
    expect(notice!.summary).not.toMatch(japanese);
  });
});
