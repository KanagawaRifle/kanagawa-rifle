import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { NoticeSnapshot } from '@/lib/range-notice-snapshot';

import { RangeNotices } from './_components/range-notices';
import { allDayItem, mockCalendar } from './_lib/calendar-fixture';

vi.hoisted(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'range@example.test',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'association@example.test',
  });
});

function setJapanTime(dateTime: string) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${dateTime}+09:00`));
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const notice = {
  ...allDayItem(
    'お知らせ：駐車場の工事',
    '2026-12-01',
    '2026-12-09',
    '<p>第1駐車場は<b>工事中</b>です</p><script>alert(1)</script>',
  ),
  created: '2026-11-19T01:00:00Z',
  updated: '2026-11-20T01:00:00Z',
};

describe('RangeNotices', () => {
  it('lists the notices with their kind, period, effect and dates, and leaves out ended ones', async () => {
    mockCalendar({
      main: [
        notice,
        allDayItem('臨時休場', '2026-12-16'),
        allDayItem('お知らせ：終わった告知', '2026-11-01', '2026-12-04'),
      ],
      annual: [allDayItem('月例会', '2026-12-26', '2026-12-26', '一般練習：終日不可<br>ビーム体験：終日不可')],
    });
    setJapanTime('2026-12-05T10:00');
    render(<RangeNotices locale="ja" />);
    const items = await screen.findAllByRole('listitem');
    expect(items.map((item) => within(item).getByRole('heading').textContent)).toEqual([
      '駐車場の工事',
      '臨時休場',
      '月例会',
    ]);
    expect(items[0]).toHaveTextContent('お知らせ12月1日（火）〜12月9日（水）');
    expect(items[0]).toHaveTextContent('第1駐車場は工事中です');
    expect(items[0]).toHaveTextContent('掲載 2026年11月19日・更新 2026年11月20日');
    expect(items[0]!.querySelector('script')).toBeNull();
    expect(items[1]).toHaveTextContent('休場12月16日（水）');
    expect(items[2]).toHaveTextContent('利用制限12月26日（土）');
    expect(items[2]).toHaveTextContent('一般練習・ビーム体験とも終日利用不可');
    // 大会の予定を書き換えた日は、来場する人には意味がないので出さない
    expect(items[2]).not.toHaveTextContent('更新');
    expect(screen.queryByText('終わった告知')).toBeNull();
  });

  it('shows only the first notices on the overview and links to all of them', async () => {
    mockCalendar({ main: [notice, allDayItem('臨時休場', '2026-12-16'), allDayItem('臨時開場', '2026-12-21')] });
    setJapanTime('2026-12-05T10:00');
    render(<RangeNotices locale="ja" limit={2} moreHref="/shooting-range/news" />);
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(2));
    expect(screen.getByRole('link', { name: 'すべてのお知らせ（3件）' })).toHaveAttribute(
      'href',
      '/shooting-range/news',
    );
  });

  it('says there is nothing to report, or where to ask when the calendar cannot be read', async () => {
    mockCalendar({});
    setJapanTime('2026-12-05T10:00');
    const { unmount } = render(<RangeNotices locale="ja" />);
    expect(await screen.findByText('現在、お知らせはありません。')).toBeVisible();
    unmount();

    const fetchMock = mockCalendar({ fail: true });
    render(<RangeNotices locale="ja" />);
    expect(await screen.findByText('予定表を読み込めませんでした。')).toBeVisible();
    fetchMock.mockImplementation(
      async () => new Response(JSON.stringify({ items: [allDayItem('臨時休場', '2026-12-16')] }), { status: 200 }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'もう一度読み込む' }));
    expect(await screen.findByRole('heading', { name: '臨時休場' })).toBeVisible();
  });

  describe('with the list built on the server from the same calendars', () => {
    const snapshot: NoticeSnapshot = {
      state: 'ready',
      today: '2026-12-03',
      notices: [
        {
          key: 'a',
          category: 'closure',
          title: '終わった臨時休場',
          startDate: '2026-12-04',
          endDate: '2026-12-04',
          summary: '射撃場は休場します（一般練習・ビーム体験とも利用できません）',
        },
        {
          key: 'b',
          category: 'closure',
          title: '臨時休場',
          startDate: '2026-12-16',
          endDate: '2026-12-16',
          summary: '射撃場は休場します（一般練習・ビーム体験とも利用できません）',
        },
      ],
      checkedAt: '2026-12-03T00:30:00Z',
      updated: '2026-12-02T00:00:00Z',
    };

    it('shows it, with the time it was read, before the latest calendar arrives', () => {
      mockCalendar({});
      render(<RangeNotices locale="ja" snapshot={snapshot} />);
      // 日付が分かる前（サーバーで描いた HTML と同じ）は、作ったときの一覧をそのまま出す
      expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
        '終わった臨時休場',
        '臨時休場',
      ]);
      expect(screen.getByText('12月3日 9:30時点の予定表による一覧です。')).toBeVisible();
    });

    it('replaces it with the latest calendar once read', async () => {
      mockCalendar({ main: [allDayItem('臨時休場（設備点検）', '2026-12-18')] });
      setJapanTime('2026-12-05T10:00');
      render(<RangeNotices locale="ja" snapshot={snapshot} />);
      expect(await screen.findByRole('heading', { name: '臨時休場（設備点検）' })).toBeVisible();
      expect(screen.queryByRole('heading', { name: '臨時休場' })).toBeNull();
      expect(screen.getByText('予定表の更新：12月5日 9:12')).toBeVisible();
      expect(screen.queryByText(/時点の予定表による一覧です/)).toBeNull();
    });

    it('keeps it, without the ended notices, and says it may be out of date when the calendar cannot be read', async () => {
      mockCalendar({ fail: true });
      setJapanTime('2026-12-05T10:00');
      render(<RangeNotices locale="ja" snapshot={snapshot} />);
      const status = await screen.findByRole('status');
      expect(status).toHaveTextContent(
        '最新の予定表を読み込めませんでした。下の一覧は12月3日 9:30時点の内容で、その後の変更が入っていないことがあります。',
      );
      expect(within(status).getByRole('link', { name: '046-833-6990' })).toHaveAttribute('href', 'tel:046-833-6990');
      expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['臨時休場']);
    });

    it('falls back to the message only when the server could not read the calendar either', async () => {
      mockCalendar({ fail: true });
      setJapanTime('2026-12-05T10:00');
      render(<RangeNotices locale="ja" snapshot={{ state: 'error', checkedAt: '2026-12-03T00:30:00Z' }} />);
      expect(await screen.findByText('予定表を読み込めませんでした。')).toBeVisible();
      expect(screen.queryByRole('listitem')).toBeNull();
    });
  });
});
