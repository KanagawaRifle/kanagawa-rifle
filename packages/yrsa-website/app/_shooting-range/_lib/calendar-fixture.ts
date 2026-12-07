import { vi } from 'vitest';

import type { GoogleCalendarItem } from '@/lib/range-schedule';

import { resetScheduleCache } from './schedule-client';

/**
 * テスト用: Google Calendar API（events.list）の代わりに応答する fetch
 *
 * 射撃場の予定表（main）と協会の予定表（annual）を分けて渡す。timeMin・timeMax にかかる予定だけを返す。
 * テストの前に process.env の NEXT_PUBLIC_GOOGLE_CALENDAR_* を設定しておくこと（vi.hoisted で設定する）。
 */
export const fixtureCalendarIds = { main: 'range@example.test', annual: 'association@example.test' };

export const fixtureEnv = {
  NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
  NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: fixtureCalendarIds.main,
  NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: fixtureCalendarIds.annual,
};

interface CalendarFixture {
  main?: GoogleCalendarItem[];
  annual?: GoogleCalendarItem[];
  /** 予定表の最終更新（events.list の updated） */
  updated?: string;
  /** true なら API がエラーを返す */
  fail?: boolean;
}

/** 終日の予定（end は最後の日を含む） */
export function allDayItem(summary: string, start: string, end = start, description?: string): GoogleCalendarItem {
  const next = new Date(`${end}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return {
    id: `${summary}-${start}`,
    summary,
    start: { date: start },
    end: { date: next.toISOString().slice(0, 10) },
    ...(description && { description }),
    updated: '2026-12-01T00:00:00Z',
  };
}

function overlaps(item: GoogleCalendarItem, from: string, to: string): boolean {
  const start = item.start?.date ? `${item.start.date}T00:00:00+09:00` : item.start?.dateTime;
  const end = item.end?.date ? `${item.end.date}T00:00:00+09:00` : item.end?.dateTime;
  return !!start && !!end && Date.parse(start) < Date.parse(to) && Date.parse(end) > Date.parse(from);
}

/** fetch を差し替え、呼び出しを数える mock を返す */
export function mockCalendar(fixture: CalendarFixture) {
  resetScheduleCache();
  const fetchMock = vi.fn(async (input: string | URL) => {
    const url = new URL(String(input));
    if (fixture.fail) return new Response('{}', { status: 503 });
    const calendar = decodeURIComponent(url.pathname).includes(fixtureCalendarIds.main) ? 'main' : 'annual';
    const from = url.searchParams.get('timeMin')!;
    const to = url.searchParams.get('timeMax')!;
    const items = (fixture[calendar] ?? []).filter((item) => overlaps(item, from, to));
    return new Response(JSON.stringify({ updated: fixture.updated ?? '2026-12-05T00:12:00Z', items }), { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** jsdom にない dialog 要素の showModal・close を、ブラウザと同じく open 属性と close イベントで補う */
export function polyfillDialog() {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}
