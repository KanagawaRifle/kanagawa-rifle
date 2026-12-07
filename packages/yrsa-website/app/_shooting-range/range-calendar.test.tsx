import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { RangeCalendar } from './_components/range-calendar';
import { allDayItem, mockCalendar, polyfillDialog } from './_lib/calendar-fixture';
import { BeamRifleView } from './_views/beam-rifle';
import { GuideView } from './_views/guide';

vi.hoisted(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'range@example.test',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'association@example.test',
  });
});
vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
// 施設トップ・利用案内の月の表は画面に近づいてから読み込む（lazy-range-calendar.tsx）。jsdom では画面に近づかないので、すぐ描く
vi.mock('./_components/lazy-range-calendar', async () => ({
  LazyRangeCalendar: (await import('./_components/range-calendar')).RangeCalendar,
}));

beforeAll(() => polyfillDialog());

function setJapanTime(dateTime: string) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${dateTime}+09:00`));
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const rankList = allDayItem('冬季ランクリスト競技会', '2026-12-05', '2026-12-06');

/** 月の予定表（表）の日付のボタン */
function cellButton(name: RegExp, scope: HTMLElement = document.body) {
  return within(within(scope).getByRole('table')).getByRole('button', { name });
}

async function renderCalendar(focus?: 'beam') {
  const { container } = render(<RangeCalendar locale="ja" focus={focus} />);
  await waitFor(() => expect(container).toHaveTextContent('予定表の更新'));
  return container;
}

describe('RangeCalendar', () => {
  it('moves between dates with the arrow keys, opens a day and returns to it when closed', async () => {
    mockCalendar({ annual: [rankList] });
    setJapanTime('2026-12-05T10:00');
    await renderCalendar();
    const today = cellButton(/^12月5日（土）/);
    // Tab で入るのは選んでいる日付（最初は今日）だけ
    expect(today).toHaveAttribute('tabindex', '0');
    expect(cellButton(/^12月6日（日）/)).toHaveAttribute('tabindex', '-1');

    today.focus();
    fireEvent.keyDown(today, { key: 'ArrowRight' });
    const sunday = cellButton(/^12月6日（日）/);
    await waitFor(() => expect(sunday).toHaveFocus(), {
      onTimeout: (error) => {
        const active = document.activeElement as HTMLElement | null;
        error.message += `\nactive=${active?.tagName} ${active?.dataset.date ?? ''} connected=${sunday.isConnected} todayConnected=${today.isConnected}`;
        return error;
      },
    });
    expect(sunday).toHaveAccessibleName(/一般練習 確認中、ビーム体験 確認中、冬季ランクリスト競技会/);

    fireEvent.click(sunday);
    const dialog = await screen.findByRole('dialog', { name: '12月6日（日）の利用案内' });
    await waitFor(() => expect(within(dialog).getByRole('heading', { level: 2 })).toHaveFocus());
    expect(dialog).toHaveTextContent('一般利用への影響：一般練習・ビーム体験に影響があるかは確認中です。');
    expect(dialog).toHaveTextContent('申込締切：11月21日（土）（期日の2週間前までに必着）・締切済み');
    expect(within(dialog).getByRole('link', { name: /要項を開く/ })).toHaveAttribute(
      'href',
      'https://static.kanagawa-rifle.org/website/competitions/2026/2026-12-05-winter-10m-rank-list-details.pdf',
    );
    expect(dialog).toHaveTextContent('最終改訂 2026年9月10日・初版');

    fireEvent.click(within(dialog).getByRole('button', { name: '閉じる' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(sunday).toHaveFocus());
  });

  it('turns to the next month with Page Down and keeps the same day', async () => {
    mockCalendar({});
    setJapanTime('2026-12-05T10:00');
    await renderCalendar();
    const today = cellButton(/^12月5日（土）/);
    today.focus();
    fireEvent.keyDown(today, { key: 'PageDown' });
    await waitFor(() => expect(cellButton(/^1月5日（火）/)).toHaveFocus());
    expect(screen.getByText('2027年1月')).toBeVisible();
  });

  it('lists the competitions and temporary changes of the month with their effect on public use', async () => {
    mockCalendar({
      annual: [rankList, allDayItem('月例会', '2026-12-26', '2026-12-26', '一般練習：13:00から<br>ビーム体験：休止')],
      main: [allDayItem('射撃教室', '2026-12-08'), allDayItem('臨時休場', '2026-12-16')],
    });
    setJapanTime('2026-12-05T10:00');
    await renderCalendar();
    const list = screen.getByRole('region', { name: '2026年12月の予定' });
    const items = within(list)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(items).toEqual([
      '12月5日（土）冬季ランクリスト競技会一般練習・ビーム体験とも確認中',
      '12月6日（日）冬季ランクリスト競技会一般練習・ビーム体験とも確認中',
      '12月16日（水）休場（臨時休場）',
      '12月26日（土）月例会一般練習は13:00から利用可、ビーム体験は終日利用不可',
    ]);
  });

  it('tells the class evening once, without calling the class an all-day event', async () => {
    mockCalendar({ main: [allDayItem('射撃教室', '2026-12-08')] });
    setJapanTime('2026-12-05T10:00');
    await renderCalendar();
    fireEvent.click(cellButton(/^12月8日（火）/));
    const dialog = await screen.findByRole('dialog', { name: '12月8日（火）の利用案内' });
    expect(within(dialog).getByText('射撃教室').closest('p')).toHaveTextContent(/^射撃教室$/);
    expect(dialog).toHaveTextContent('一般利用への影響：一般利用はできます。');
    expect(within(dialog).getAllByText(/混み合うことがあります/)).toHaveLength(1);
  });

  it('shows the documents written on the calendar in the day details, for any competition', async () => {
    mockCalendar({
      annual: [
        allDayItem(
          '月例会',
          '2026-11-28',
          '2026-11-28',
          '成績：<a href="https://static.example.test/november.pdf">PDF</a>',
        ),
        // 大会の種類が分からない予定でも、説明に書いた資料は載せる
        allDayItem(
          'G4 定期大会',
          '2026-12-12',
          '2026-12-12',
          '<a href="https://static.example.test/details.pdf">実施要項</a>',
        ),
      ],
    });
    setJapanTime('2026-12-05T10:00');
    await renderCalendar();

    fireEvent.click(cellButton(/^12月12日（土）/));
    const dialog = await screen.findByRole('dialog', { name: '12月12日（土）の利用案内' });
    expect(within(dialog).getByRole('link', { name: /要項を開く/ })).toHaveAttribute(
      'href',
      'https://static.example.test/details.pdf',
    );
    fireEvent.click(within(dialog).getByRole('button', { name: '閉じる' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    // 過ぎた日の大会も、成績を予定表に書けば開ける。成績を書いた月例会では、成績の一覧へのリンクを重ねない
    fireEvent.click(screen.getByRole('button', { name: '前の月' }));
    await screen.findByText('2026年11月');
    fireEvent.click(cellButton(/^11月28日（土）/));
    const past = await screen.findByRole('dialog', { name: '11月28日（土）の利用案内' });
    await waitFor(() =>
      expect(within(past).getByRole('link', { name: /成績を開く/ })).toHaveAttribute(
        'href',
        'https://static.example.test/november.pdf',
      ),
    );
    expect(within(past).queryByRole('link', { name: '成績の一覧' })).toBeNull();
  });

  it('leaves the list of the month out on the overview, where the notices list the same days', async () => {
    mockCalendar({ annual: [rankList] });
    setJapanTime('2026-12-05T10:00');
    const { container } = render(<RangeCalendar locale="ja" showList={false} />);
    await waitFor(() => expect(container).toHaveTextContent('予定表の更新'));
    expect(screen.queryByRole('region', { name: '2026年12月の予定' })).toBeNull();
  });

  it('looks up a day of another month with the month buttons, and has no separate date field', async () => {
    mockCalendar({});
    setJapanTime('2026-12-05T10:00');
    await renderCalendar();
    // 月の表と同じことしかできない日付の入力欄は置かない（2026-12-07）
    expect(screen.queryByLabelText('日付を指定して調べる')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '次の月' }));
    await screen.findByText('2027年1月');
    fireEvent.click(cellButton(/^1月12日（火）/));
    const dialog = await screen.findByRole('dialog', { name: '1月12日（火）の利用案内' });
    await waitFor(() => expect(dialog).toHaveTextContent('休場日（祝日明けの休場）'));
    expect(screen.getByText('2027年1月')).toBeVisible();
  });

  it('shows the beam rifle status in the cells on the experience page', async () => {
    mockCalendar({
      annual: [allDayItem('月例会', '2026-12-26', '2026-12-26', 'ビーム体験：休止\n一般練習：通常どおり')],
    });
    setJapanTime('2026-12-05T10:00');
    await renderCalendar('beam');
    expect(cellButton(/^12月26日（土）/)).toHaveTextContent('26利用不可');
    expect(cellButton(/^12月4日（金）/)).toHaveTextContent('4利用可');
  });

  it('says when the calendar cannot be read and does not mark days as open', async () => {
    mockCalendar({ fail: true });
    setJapanTime('2026-12-05T10:00');
    const { container } = render(<RangeCalendar locale="ja" />);
    await waitFor(() => expect(container).toHaveTextContent('予定表を読み込めませんでした'));
    expect(cellButton(/^12月6日（日）/)).toHaveTextContent('6未確認');
    expect(cellButton(/^12月7日（月）/)).toHaveTextContent('7休場');
  });
});

describe('one change on the calendar', () => {
  /** そのページの、ある日の詳しい案内（ダイアログ）の文 */
  async function dialogText(button: HTMLElement) {
    fireEvent.click(button);
    const dialog = await screen.findByRole('dialog');
    const text = dialog.textContent;
    fireEvent.click(within(dialog).getByRole('button', { name: '閉じる' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    return text;
  }

  it.each([
    ['ビーム体験：休止', '終日利用不可', '利用不可'],
    ['ビーム体験：13:00から', '13:00から利用可', '制限あり'],
  ])(
    'appears the same on the overview, the week, the day details and the experience page (%s)',
    async (line, beamText, cell) => {
      mockCalendar({ annual: [allDayItem('月例会', '2026-12-26', '2026-12-26', `一般練習：通常どおり<br>${line}`)] });
      setJapanTime('2026-12-24T10:00');

      // 利用案内のページ: 本日の欄の週間の帯と、月の予定表（施設トップの本日の案内は一行の帯で、週間の帯はない）
      render(<GuideView locale="ja" />);
      const panel = screen.getByRole('region', { name: '本日の利用案内' });
      await waitFor(() => expect(panel).toHaveTextContent('予定表の更新'));
      const fromWeek = await dialogText(within(panel).getByRole('button', { name: /12月26日（土）/ }));
      const days = screen.getByRole('region', { name: '利用カレンダー' });
      await waitFor(() => expect(days).toHaveTextContent('予定表の更新'));
      const fromMonth = await dialogText(cellButton(/^12月26日（土）/, days));
      for (const text of [fromWeek, fromMonth]) expect(text).toContain(`ビーム体験${beamText}`);
      expect(fromWeek).toBe(fromMonth);
      cleanup();

      // 体験のページ: マスの文字と詳しい案内
      render(<BeamRifleView locale="ja" />);
      const dates = screen.getByRole('region', { name: '体験できる日' });
      await waitFor(() => expect(within(dates).getAllByText(/予定表の更新/)).toHaveLength(2));
      const beamCell = cellButton(/^12月26日（土）/, dates);
      expect(beamCell).toHaveTextContent(`26${cell}`);
      expect(await dialogText(beamCell)).toBe(fromMonth);
    },
  );
});
