import { describe, expect, it } from 'vitest';

import { buildNotices, noticeCategoryLabels } from './range-notices';
import type { ScheduleEvent, ScheduleSnapshot } from './range-schedule';

function allDay(title: string, start: string, end = start, description = ''): ScheduleEvent {
  return {
    id: `${title}-${start}`,
    title,
    description,
    descriptionHtml: description,
    location: '',
    startDate: start,
    endDate: end,
    created: '2026-11-19T01:00:00Z',
    updated: '2026-11-20T01:00:00Z',
  };
}

function ready(...events: ScheduleEvent[]): ScheduleSnapshot {
  return { state: 'ready', events, updated: null };
}

const today = '2026-12-05';
const until = '2027-02-05';

describe('buildNotices', () => {
  it('lists closures, extra openings, competitions that limit public use and staff notices in date order', () => {
    const notices = buildNotices(
      ready(
        allDay('月例会', '2026-12-26', '2026-12-26', '一般練習：終日不可\nビーム体験：終日不可'),
        allDay('お知らせ：駐車場の工事', '2026-12-01', '2026-12-09', '第1駐車場は工事中です'),
        allDay('臨時休場', '2026-12-16'),
        allDay('年末年始休場', '2026-12-29', '2027-01-03'),
        allDay('臨時開場', '2027-01-18'),
        allDay('冬季ランクリスト競技会', '2027-01-09', '2027-01-10'),
      ),
      today,
      until,
      'ja',
    );
    expect(notices.map((notice) => [noticeCategoryLabels.ja[notice.category], notice.title, notice.startDate])).toEqual(
      [
        ['お知らせ', '駐車場の工事', '2026-12-01'],
        ['休場', '臨時休場', '2026-12-16'],
        ['利用制限', '月例会', '2026-12-26'],
        ['休場', '年末年始休場', '2026-12-29'],
        ['利用制限', '冬季ランクリスト競技会', '2027-01-09'],
        ['臨時開場', '臨時開場', '2027-01-18'],
      ],
    );
    expect(notices[0]).toMatchObject({ descriptionHtml: '第1駐車場は工事中です', created: '2026-11-19T01:00:00Z' });
    expect(notices[2]!.summary).toBe('一般練習・ビーム体験とも終日利用不可');
    // 大会の予定を作った日・書き換えた日は、お知らせを載せた日ではないので出さない
    expect(notices[2]!.created).toBeUndefined();
    expect(notices[2]!.updated).toBeUndefined();
    // 説明に可否の行がない大会は、確認中として載せる
    expect(notices[4]!.summary).toBe('一般練習・ビーム体験とも確認中');
  });

  it('leaves out notices whose period has ended, and those after the period shown', () => {
    const notices = buildNotices(
      ready(allDay('お知らせ：終わった工事', '2026-11-01', '2026-12-04'), allDay('臨時休場', '2027-03-01')),
      today,
      until,
      'ja',
    );
    expect(notices).toEqual([]);
  });

  it('leaves out regular closing days, classes, events elsewhere and competitions that do not change public use', () => {
    const notices = buildNotices(
      ready(
        allDay('定休日', '2026-12-07'),
        allDay('射撃教室', '2026-12-08'),
        allDay('三県大口径長瀞大会', '2026-12-12'),
        allDay('講習会', '2026-12-13', '2026-12-13', '一般練習：通常どおり\nビーム体験：通常どおり'),
      ),
      today,
      until,
      'ja',
    );
    expect(notices).toEqual([]);
  });

  it('marks a timed closure with its hours, and a notice with availability lines with its effect', () => {
    const timed = { ...allDay('臨時休場', '2026-12-16'), startMinutes: 780, endMinutes: 1260 };
    const notices = buildNotices(
      ready(
        timed,
        allDay('お知らせ：照明の点検', '2026-12-17', '2026-12-17', 'ビーム体験：休止\n一般練習：通常どおり'),
      ),
      today,
      until,
      'ja',
    );
    expect(notices.map((notice) => notice.summary)).toEqual([
      '13:00〜21:00は休場します',
      '一般練習は通常どおり利用可 8:30〜21:00（最終受付 20:00）、ビーム体験は終日利用不可',
    ]);
  });

  it('says when the effect differs from day to day', () => {
    const notices = buildNotices(
      ready(
        allDay(
          '冬季ランクリスト競技会',
          '2027-01-09',
          '2027-01-10',
          '一般練習：終日不可\n1/10 一般練習：大会終了後から\nビーム体験：終日不可',
        ),
      ),
      today,
      until,
      'ja',
    );
    expect(notices[0]!.summary).toBe('一般練習・ビーム体験とも終日利用不可（日によって異なります）');
  });

  it('returns nothing until the calendar has been read', () => {
    expect(buildNotices({ state: 'loading' }, today, until, 'ja')).toEqual([]);
    expect(buildNotices({ state: 'error' }, today, until, 'ja')).toEqual([]);
  });
});
