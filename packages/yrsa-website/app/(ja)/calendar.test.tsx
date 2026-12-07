import '@testing-library/jest-dom/vitest';
import type { CalendarOptions, EventClickArg } from '@fullcalendar/core';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { GoogleCalendar } from './_components/google-calendar';
import { LazyGoogleCalendar } from './_components/lazy-google-calendar';
import { TerminalCalendar } from './projects/_components/terminal-calendar';

const state = vi.hoisted(() => ({ options: {} as CalendarOptions }));
vi.mock('@fullcalendar/react', () => ({
  default: (options: CalendarOptions) => {
    state.options = options;
    return <div aria-label="calendar fixture" />;
  },
}));
vi.mock('@/lib/env', () => ({
  env: { GOOGLE_CALENDAR_API_KEY: 'fixture', GOOGLE_CALENDAR_ID_MAIN: 'main', GOOGLE_CALENDAR_ID_ANNUAL: 'annual' },
}));

describe.each([
  { label: 'home', Calendar: GoogleCalendar, close: /^閉じる$/, link: /Google カレンダー/ },
  { label: 'annual plan', Calendar: TerminalCalendar, close: /Close \[Esc\]/, link: /Open in Calendar/ },
])('$label event details', ({ Calendar, close, link }) => {
  it.each([
    { label: 'all-day', start: new Date(2026, 3, 12), end: new Date(2026, 3, 14), allDay: true, lastDate: /4月13日/ },
    {
      label: 'same-day',
      start: new Date(2026, 3, 12, 9),
      end: new Date(2026, 3, 12, 11),
      allDay: false,
      lastDate: /11:00/,
    },
    {
      label: 'overnight',
      start: new Date(2026, 3, 12, 9),
      end: new Date(2026, 3, 13, 11),
      allDay: false,
      lastDate: /4月13日/,
    },
  ])('shows the $label event range and closes without navigating', ({ start, end, allDay, lastDate }) => {
    render(<Calendar />);
    const preventDefault = vi.fn();
    act(() => {
      state.options.eventClick!({
        jsEvent: { preventDefault },
        event: {
          title: 'Spring meeting',
          start,
          end,
          allDay,
          extendedProps: { location: 'Test range', description: '<p>Bring equipment</p>' },
          url: 'https://example.test/event',
        },
      } as unknown as EventClickArg);
    });
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(screen.getByText('Spring meeting')).toBeVisible();
    expect(screen.getByText('Test range')).toBeVisible();
    expect(screen.getByText(lastDate)).toBeVisible();
    expect(screen.getByText('Bring equipment')).toBeVisible();
    expect(screen.getByRole('link', { name: link })).toHaveAttribute('href', 'https://example.test/event');
    fireEvent.click(screen.getAllByRole('button', { name: close })[0]!);
    expect(screen.queryByText('Spring meeting')).not.toBeInTheDocument();
  });
});

/** IntersectionObserver を差し替え、作られた監視を返す */
function stubIntersectionObserver() {
  const observers: { callback: IntersectionObserverCallback }[] = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      callback: IntersectionObserverCallback;
      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
        observers.push(this);
      }
      observe() {}
      disconnect() {}
    },
  );
  return observers;
}

describe('home calendar loading', () => {
  it('waits to load the calendar until it comes near the screen and shows nothing before that', async () => {
    const observers = stubIntersectionObserver();
    try {
      const { container } = render(<LazyGoogleCalendar />);
      expect(container).toHaveTextContent('');
      expect(screen.queryByLabelText('calendar fixture')).not.toBeInTheDocument();
      act(() => {
        observers[0]!.callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          observers[0] as unknown as IntersectionObserver,
        );
      });
      expect(await screen.findByLabelText('calendar fixture')).toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('home calendar accessibility', () => {
  it('names the month buttons and hides the unnamed arrow icons from screen readers', async () => {
    const { container } = render(<GoogleCalendar />);
    expect(state.options.buttonHints).toMatchObject({ prev: '前の月', next: '次の月' });
    const icon = document.createElement('span');
    icon.className = 'fc-icon fc-icon-chevron-left';
    icon.setAttribute('role', 'img');
    container.firstElementChild!.append(icon);
    await waitFor(() => expect(icon).toHaveAttribute('aria-hidden', 'true'));
  });

  it('lets the day cells take their names from the date and the events in them', () => {
    render(<GoogleCalendar />);
    const cell = document.createElement('td');
    cell.setAttribute('aria-labelledby', 'fc-dom-1');
    state.options.dayCellDidMount!({ el: cell } as unknown as Parameters<
      NonNullable<CalendarOptions['dayCellDidMount']>
    >[0]);
    expect(cell).not.toHaveAttribute('aria-labelledby');
  });

  it('reads the month as a plain table named by its title, with weekday headers and full dates', async () => {
    const { container } = render(<GoogleCalendar />);
    // FullCalendar の月の表の作り（入れ子の枠の表を省いたもの）
    container.firstElementChild!.insertAdjacentHTML(
      'beforeend',
      `<h2 id="fc-dom-1">2026年12月</h2>
      <div class="fc-view-harness" aria-labelledby="fc-dom-1">
        <table role="grid" class="fc-scrollgrid"><tbody role="rowgroup">
          <tr role="row"><th role="columnheader"><a class="fc-col-header-cell-cushion" aria-label="日曜日">日</a></th></tr>
          <tr role="row"><td role="gridcell"><a class="fc-daygrid-day-number" aria-label="2026年11月29日">29日</a></td></tr>
        </tbody></table>
      </div>`,
    );
    // 矢印キーで日付を移る操作は無いので grid ではなく table として、見出しの月を名前にする
    const table = await screen.findByRole('table', { name: '2026年12月' });
    expect(container.querySelector('.fc-view-harness')).not.toHaveAttribute('aria-labelledby');
    // 名前を持てない a（href なし）の曜日は、列の見出しへ移す
    expect(screen.getByRole('columnheader', { name: '日曜日' })).toBeInTheDocument();
    expect(table.querySelector('a[aria-label]')).toBeNull();
    expect(screen.getByRole('cell')).toBeInTheDocument();
    expect(screen.queryByRole('gridcell')).toBeNull();
    // 日付の数字は見た目のまま、読み上げには年月日を添える
    const content = state.options.dayCellContent as (arg: { date: Date; dayNumberText: string }) => { html: string };
    const day = document.createElement('div');
    day.innerHTML = content({ date: new Date(2026, 10, 29), dayNumberText: '29日' }).html;
    expect(day.querySelector('[aria-hidden="true"]')).toHaveTextContent('29日');
    expect(day.querySelector('.sr-only')).toHaveTextContent('2026年11月29日');
  });
});

describe('annual plan calendar accessibility', () => {
  it('names the list by the fiscal year and makes each date head the rows under it', async () => {
    const { container } = render(<TerminalCalendar />);
    container.firstElementChild!.insertAdjacentHTML(
      'beforeend',
      `<h2 id="fc-dom-1">2026年度</h2>
      <div class="fc-view-harness" aria-labelledby="fc-dom-1">
        <table class="fc-list-table"><tbody>
          <tr class="fc-list-day"><th scope="colgroup" colspan="3" id="day"><a class="fc-list-day-text" aria-label="2026年4月25日">2026年4月25日</a></th></tr>
          <tr><td headers="day">終日</td></tr>
        </tbody></table>
      </div>`,
    );
    await screen.findByRole('table', { name: '2026年度' });
    // 日付の見出しは列のまとまり（colgroup）ではなく、下に続く行のまとまりの見出し
    expect(container.querySelector('.fc-list-day > th')).toHaveAttribute('scope', 'rowgroup');
    expect(container.querySelector('a[aria-label]')).toBeNull();
  });
});

describe('annual plan calendar loading', () => {
  it('marks itself as loading until the first events arrive', async () => {
    const { container } = render(<TerminalCalendar />);
    const wrapper = container.firstElementChild!;
    expect(wrapper).toHaveAttribute('data-calendar-loading');
    act(() => state.options.loading!(true));
    expect(wrapper).toHaveAttribute('data-calendar-loading');
    act(() => state.options.loading!(false));
    await waitFor(() => expect(wrapper).not.toHaveAttribute('data-calendar-loading'));
    // 年度を切り替えて読み込み直しても、後ろの行は隠さない
    act(() => state.options.loading!(true));
    expect(wrapper).not.toHaveAttribute('data-calendar-loading');
  });
});
