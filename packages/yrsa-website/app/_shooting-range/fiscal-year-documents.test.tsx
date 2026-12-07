import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { rankListFiscalYears } from '@/lib/competition-series';

import { FiscalYearDocumentList } from './_components/fiscal-year-documents';
import { allDayItem, mockCalendar } from './_lib/calendar-fixture';

vi.hoisted(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'range@example.test',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'association@example.test',
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const year = rankListFiscalYears[0]!;

describe('FiscalYearDocumentList', () => {
  it('shows the documents of the year first, then the ones written on the rounds in the calendar', async () => {
    mockCalendar({
      annual: [
        allDayItem(
          '冬季ランクリスト競技会',
          '2026-12-05',
          '2026-12-06',
          '<a href="https://static.example.test/start-lists.pdf">射座割</a>',
        ),
      ],
    });
    const { container } = render(<FiscalYearDocumentList locale="ja" seriesKey="rank-list" year={year} />);
    // 予定表を読む前は、年度の資料（射座割は公開予定）
    expect(container).toHaveTextContent('射座割公開予定');
    expect(screen.getByRole('link', { name: /要項を開く/ })).toBeVisible();
    expect(container).toHaveTextContent('最終改訂 2026年9月10日・初版');

    await waitFor(() =>
      expect(screen.getByRole('link', { name: /射座割を開く/ })).toHaveAttribute(
        'href',
        'https://static.example.test/start-lists.pdf',
      ),
    );
    // 成績は当サイトの結果のページなので、同じタブで開く
    expect(screen.getByRole('link', { name: '成績を開く' })).toHaveAttribute(
      'href',
      '/competitions/rank-list/results/2026',
    );
    expect(screen.getByRole('link', { name: '成績を開く' })).not.toHaveAttribute('target');
    expect(screen.getByRole('link', { name: /申込の受付状況を見る/ })).toHaveAttribute('href', year.entryList!.url);
  });

  it('keeps the documents of the year when the calendar cannot be read', async () => {
    const fetchMock = mockCalendar({ fail: true });
    const { container } = render(<FiscalYearDocumentList locale="ja" seriesKey="rank-list" year={year} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(container).toHaveTextContent('射座割公開予定');
    expect(screen.getByRole('link', { name: /要項を開く/ })).toBeVisible();
  });
});
