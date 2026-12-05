import '@testing-library/jest-dom/vitest';
import type { CalendarOptions, EventClickArg } from '@fullcalendar/core';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { GoogleCalendar } from './_components/google-calendar';
import { LazyGoogleCalendar } from './_components/lazy-google-calendar';
import { TerminalCalendar } from './projects/_components/terminal-calendar';
import { LazyModernCalendar } from './shooting-range/_components/lazy-modern-calendar';
import { ModernCalendar } from './shooting-range/_components/modern-calendar';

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
  { label: 'shooting range', Calendar: ModernCalendar, close: /^閉じる$/, link: /Google カレンダー/ },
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

describe('shooting range calendar on narrow screens', () => {
  it('starts with the event list and keeps the month view available', () => {
    const { matchMedia } = window;
    window.matchMedia = (query: string) =>
      ({ matches: query === '(max-width: 639px)', media: query }) as MediaQueryList;
    try {
      render(<ModernCalendar />);
    } finally {
      window.matchMedia = matchMedia;
    }
    expect(state.options.initialView).toBe('listMonth');
    expect(state.options.headerToolbar).toMatchObject({ right: 'dayGridMonth,listMonth' });
  });

  it('starts with the month grid on wider screens', () => {
    render(<ModernCalendar />);
    expect(state.options.initialView).toBe('dayGridMonth');
  });
});

describe('shooting range calendar toolbar', () => {
  it('labels the month buttons with words instead of unnamed arrow icons', () => {
    render(<ModernCalendar />);
    expect(state.options.buttonIcons).toBe(false);
    expect(state.options.buttonText).toMatchObject({ prev: '前の月', next: '次の月' });
  });
});

describe('shooting range calendar loading', () => {
  it('waits to load the calendar until it comes near the screen', async () => {
    const observers: { callback: IntersectionObserverCallback; disconnect: () => void }[] = [];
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
    try {
      render(<LazyModernCalendar />);
      expect(screen.getByRole('status')).toHaveTextContent('カレンダーを読み込んでいます');
      expect(screen.queryByLabelText('calendar fixture')).not.toBeInTheDocument();
      act(() => {
        observers[0]!.callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          observers[0] as unknown as IntersectionObserver,
        );
      });
      expect(await screen.findByLabelText('calendar fixture')).toBeInTheDocument();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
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

  it.each([
    { label: 'home', Calendar: GoogleCalendar },
    { label: 'shooting range', Calendar: ModernCalendar },
  ])('lets the $label day cells take their names from the date and the events in them', ({ Calendar }) => {
    render(<Calendar />);
    const cell = document.createElement('td');
    cell.setAttribute('aria-labelledby', 'fc-dom-1');
    state.options.dayCellDidMount!({ el: cell } as unknown as Parameters<
      NonNullable<CalendarOptions['dayCellDidMount']>
    >[0]);
    expect(cell).not.toHaveAttribute('aria-labelledby');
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
