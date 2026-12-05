import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
    render(<RangeNotices />);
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
    render(<RangeNotices limit={2} moreHref="/shooting-range/news" />);
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(2));
    expect(screen.getByRole('link', { name: 'すべてのお知らせ（3件）' })).toHaveAttribute(
      'href',
      '/shooting-range/news',
    );
  });

  it('says there is nothing to report, or where to ask when the calendar cannot be read', async () => {
    mockCalendar({});
    setJapanTime('2026-12-05T10:00');
    const { unmount } = render(<RangeNotices />);
    expect(await screen.findByText('現在、お知らせはありません。')).toBeVisible();
    unmount();

    const fetchMock = mockCalendar({ fail: true });
    render(<RangeNotices />);
    expect(await screen.findByText('予定表を読み込めませんでした。')).toBeVisible();
    fetchMock.mockImplementation(
      async () => new Response(JSON.stringify({ items: [allDayItem('臨時休場', '2026-12-16')] }), { status: 200 }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'もう一度読み込む' }));
    expect(await screen.findByRole('heading', { name: '臨時休場' })).toBeVisible();
  });
});
