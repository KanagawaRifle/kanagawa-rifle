import '@testing-library/jest-dom/vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LazyRangeCalendar } from './_components/lazy-range-calendar';
import { mockCalendar } from './_lib/calendar-fixture';

vi.hoisted(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'range@example.test',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'association@example.test',
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('LazyRangeCalendar', () => {
  it('keeps the loading box until the calendar comes near the screen, then draws the month', async () => {
    mockCalendar({});
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-05T10:00:00+09:00'));
    let notify: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
    const observe = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn().mockImplementation(function (callback: typeof notify) {
        notify = callback;
        return { observe, unobserve: vi.fn(), disconnect: vi.fn() };
      }),
    );

    render(<LazyRangeCalendar locale="ja" />);
    // 画面から遠いあいだは、サーバーで描いたものと同じ読み込み中の枠のまま（予定表の部品を読み込まない）
    expect(screen.getByText('予定表を読み込んでいます…')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
    expect(observe).toHaveBeenCalledTimes(1);

    act(() => notify!([{ isIntersecting: true }]));
    expect(await screen.findByRole('table')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('2026年12月')).toBeVisible());
  });

  it('draws the month at once where IntersectionObserver is missing', async () => {
    mockCalendar({});
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-05T10:00:00+09:00'));
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<LazyRangeCalendar locale="ja" showList={false} />);
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });
});
