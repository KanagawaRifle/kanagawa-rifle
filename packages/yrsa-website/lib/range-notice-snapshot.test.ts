import { afterEach, describe, expect, it, vi } from 'vitest';

import { allDayItem, mockCalendar } from '@/app/_shooting-range/_lib/calendar-fixture';

import { loadNoticeSnapshot, NOTICE_SNAPSHOT_REVALIDATE } from './range-notice-snapshot';
import { noticeCategoryLabels } from './range-notices';

vi.hoisted(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'range@example.test',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'association@example.test',
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const now = new Date('2026-12-05T01:00:00Z'); // 日本時間 12月5日 10:00

describe('loadNoticeSnapshot', () => {
  it('builds the notices for the next two months from both calendars, with the time they were read', async () => {
    const fetchMock = mockCalendar({
      main: [allDayItem('臨時休場', '2026-12-16'), allDayItem('臨時休場', '2027-03-01')],
      annual: [allDayItem('月例会', '2026-12-26', '2026-12-26', '一般練習：終日不可<br>ビーム体験：終日不可')],
      updated: '2026-12-04T23:00:00Z',
    });
    const snapshot = await loadNoticeSnapshot('ja', now);
    expect(snapshot.state).toBe('ready');
    if (snapshot.state !== 'ready') return;
    expect(snapshot.today).toBe('2026-12-05');
    // 3月1日は2か月（62日）より先なので載せない
    expect(
      snapshot.notices.map((notice) => [noticeCategoryLabels.ja[notice.category], notice.title, notice.startDate]),
    ).toEqual([
      ['休場', '臨時休場', '2026-12-16'],
      ['利用制限', '月例会', '2026-12-26'],
    ]);
    expect(snapshot.checkedAt).toBe(now.toISOString());
    expect(snapshot.updated).toBe('2026-12-04T23:00:00Z');
    // 12月・1月・2月を、2つの予定表から読む（ブラウザと同じ要求）
    expect(fetchMock).toHaveBeenCalledTimes(6);
    const url = new URL(String(fetchMock.mock.calls[0]![0]));
    expect(url.searchParams.get('singleEvents')).toBe('true');
    expect(url.searchParams.get('timeZone')).toBe('Asia/Tokyo');
  });

  it('reports the oldest response date as the time the calendars were read', async () => {
    const fetchMock = mockCalendar({});
    fetchMock.mockImplementation(
      async (input: string | URL) =>
        new Response(JSON.stringify({ items: [] }), {
          status: 200,
          headers: {
            date: String(input).includes('range') ? 'Sat, 05 Dec 2026 00:50:00 GMT' : 'Sat, 05 Dec 2026 00:55:00 GMT',
          },
        }),
    );
    const snapshot = await loadNoticeSnapshot('ja', now);
    expect(snapshot).toMatchObject({ state: 'ready', checkedAt: '2026-12-05T00:50:00.000Z' });
  });

  it('says it could not read the calendars during the build, in development and in tests', async () => {
    mockCalendar({ fail: true });
    await expect(loadNoticeSnapshot('ja', now)).resolves.toEqual({ state: 'error', checkedAt: now.toISOString() });
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PHASE', 'phase-production-build');
    await expect(loadNoticeSnapshot('ja', now)).resolves.toMatchObject({ state: 'error' });
  });

  it('fails when the deployed page is rebuilt, so the previous list (with its time) stays', async () => {
    mockCalendar({ fail: true });
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PHASE', '');
    await expect(loadNoticeSnapshot('ja', now)).rejects.toThrow('Google Calendar API 503');
  });

  it('is rebuilt on the same interval as the pages that show it', async () => {
    const [overview, news] = await Promise.all([
      import('@/app/(ja)/shooting-range/page'),
      import('@/app/(ja)/shooting-range/news/page'),
    ]);
    expect(overview.revalidate).toBe(NOTICE_SNAPSHOT_REVALIDATE);
    expect(news.revalidate).toBe(NOTICE_SNAPSHOT_REVALIDATE);
  });
});
