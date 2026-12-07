import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { RangeStatusPanel } from './_components/range-status';
import { RangeTodayStrip } from './_components/range-today-strip';
import { allDayItem, fixtureEnv, mockCalendar, polyfillDialog } from './_lib/calendar-fixture';

vi.hoisted(() => {
  // schedule-client.ts は読み込むときに環境変数を読むので、import より前に設定する
  Object.assign(process.env, {
    NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY: 'fixture-key',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN: 'range@example.test',
    NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL: 'association@example.test',
  });
});

beforeAll(() => {
  expect(process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN).toBe(fixtureEnv.NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN);
  polyfillDialog();
});

/** 日本時間の時刻に時計を合わせる（タイマーは本物のまま） */
function setJapanTime(dateTime: string) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${dateTime}+09:00`));
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** パネルを描き、予定表を読み終えた表示（予定表の更新の行が出る）を待つ */
async function renderPanel(services?: ('general' | 'beam')[]) {
  render(<RangeStatusPanel locale="ja" calendarHref="#days" services={services} />);
  const panel = screen.getByRole('region', { name: '本日の利用案内' });
  await waitFor(() => expect(panel).toHaveTextContent('予定表の更新'));
  return panel;
}

/**
 * 「本日の一般練習」「本日のビーム体験」の欄の文
 *
 * 2つが同じ答えのときは「一般練習・ビーム体験とも」の1行にまとめるので、項目名にその語を含む行の文を返す。
 */
function todayText(panel: HTMLElement, label: '一般練習' | 'ビーム体験') {
  const term = within(panel).getByText(
    (_, element) => element?.tagName === 'DT' && element.textContent!.includes(label),
  );
  return term.nextElementSibling!.textContent;
}

describe('RangeStatusPanel', () => {
  it('opens on a regular day with the closing and last entry times and the beam reception', async () => {
    mockCalendar({ updated: '2026-12-04T00:12:00Z' });
    setJapanTime('2026-12-04T10:00');
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('12月4日（金）開場日');
    expect(todayText(panel, '一般練習')).toContain('利用できます（21:00まで・最終受付 20:00）');
    expect(todayText(panel, 'ビーム体験')).toContain('受付中（15:00まで）');
    // 更新日時は予定表の実際の最終更新（日本時間）
    expect(panel).toHaveTextContent('予定表の更新：12月4日 9:12');
  });

  it('says a Monday is closed and names the next open day', async () => {
    mockCalendar({});
    setJapanTime('2026-12-07T10:00');
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('12月7日（月）休場日');
    expect(todayText(panel, '一般練習')).toContain('休場日のため利用不可');
    expect(panel).toHaveTextContent('月曜休場。次の開場日は12月8日（火）');
  });

  it('shows the coming week, with a Monday holiday open and the next weekday closed', async () => {
    mockCalendar({});
    setJapanTime('2027-01-09T10:00');
    const panel = await renderPanel();
    const week = within(panel).getByRole('list', { name: '今日から1週間の利用案内' });
    const days = within(week)
      .getAllByRole('button')
      .map((button) => button.textContent);
    expect(days).toHaveLength(7);
    expect(days[2]).toBe('1月11日（月）・成人の日月・祝11開場');
    expect(days[3]).toBe('1月12日（火）火12休場');
  });

  it('does not call a competition day open for use: it says the hours are being confirmed', async () => {
    // 2026-12-06 の再現例。協会の予定表に大会名だけがある
    mockCalendar({ annual: [allDayItem('冬季ランクリスト競技会', '2026-12-05', '2026-12-06')] });
    setJapanTime('2026-12-06T10:00');
    const panel = await renderPanel();
    // 見出しも月の表のマスと同じ「確認中」にし、「開場日」とは書かない
    expect(panel).toHaveTextContent('12月6日（日）確認中');
    expect(panel).not.toHaveTextContent('開場日');
    expect(todayText(panel, '一般練習')).toContain('確認中');
    // 一般練習とビーム体験の理由が同じなので、一度だけ書く
    expect(panel).toHaveTextContent('冬季ランクリスト競技会のため確認中。射撃場へお問い合わせください');
    expect(within(panel).getAllByText(/冬季ランクリスト競技会のため/)).toHaveLength(1);
    expect(todayText(panel, 'ビーム体験')).toContain('確認中');
    expect(panel).not.toHaveTextContent('利用できます');
  });

  it('heads a day closed to the public all day by a competition 利用不可, not 開場日', async () => {
    mockCalendar({
      annual: [allDayItem('月例会', '2026-12-26', '2026-12-26', '一般練習：終日不可<br>ビーム体験：終日不可')],
    });
    setJapanTime('2026-12-26T10:00');
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('12月26日（土）利用不可');
    expect(panel).not.toHaveTextContent('開場日');
    expect(panel).toHaveTextContent('月例会のため');

    // 日付の詳しい案内も同じ見出しにし、「通常どおり」とは書かない
    fireEvent.click(within(panel).getByRole('button', { name: /^12月26日（土）/ }));
    const dialog = await screen.findByRole('dialog', { name: '12月26日（土）の利用案内' });
    expect(dialog).toHaveTextContent('利用不可');
    expect(dialog).not.toHaveTextContent('通常どおり');
    expect(dialog).toHaveTextContent('一般利用への影響：一般練習・ビーム体験とも終日不可');
  });

  it('heads the day 読み込み中, not 開場日, until the calendar arrives, and then shows the competition', async () => {
    // 2026-12-06 の再現例。大会で終日使えない日に、読み込み中だけ「開場日」と出ていた
    const fetchMock = mockCalendar({
      annual: [allDayItem('月例会', '2026-12-26', '2026-12-26', '一般練習：終日不可<br>ビーム体験：終日不可')],
    });
    const respond = fetchMock.getMockImplementation()!;
    let release!: () => void;
    const released = new Promise<void>((resolve) => (release = resolve));
    fetchMock.mockImplementation(async (input) => {
      await released;
      return respond(input);
    });
    setJapanTime('2026-12-26T10:00');
    render(<RangeStatusPanel locale="ja" calendarHref="#days" />);
    const panel = screen.getByRole('region', { name: '本日の利用案内' });
    await waitFor(() => expect(panel).toHaveTextContent('12月26日（土）読み込み中'));
    expect(panel).not.toHaveTextContent('開場日');
    expect(panel).not.toHaveTextContent('利用できます');
    expect(panel).toHaveTextContent('予定表の読み込み中は、利用の可否が未確定です');
    expect(panel).toHaveTextContent('予定表（大会・臨時休場）を読み込んでいます。');

    release();
    await waitFor(() => expect(panel).toHaveTextContent('12月26日（土）利用不可'));
    expect(panel).not.toHaveTextContent('読み込み中');
  });

  it('heads a day with limited hours 制限あり, as the month calendar does', async () => {
    mockCalendar({
      main: [allDayItem('講習会', '2026-12-12', '2026-12-12', 'ビーム体験：午前のみ休止<br>一般練習：通常どおり')],
    });
    setJapanTime('2026-12-12T10:00');
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('12月12日（土）制限あり');
  });

  it('suspends the beam rifle in the morning only, as written on the calendar', async () => {
    mockCalendar({
      main: [allDayItem('講習会', '2026-12-12', '2026-12-12', 'ビーム体験：午前のみ休止<br>一般練習：通常どおり')],
    });
    setJapanTime('2026-12-12T10:00');
    const panel = await renderPanel();
    expect(todayText(panel, 'ビーム体験')).toContain('本日は12:00から受付（15:00まで）');
    expect(panel).toHaveTextContent('講習会のため');
    expect(todayText(panel, '一般練習')).toContain('利用できます（21:00まで・最終受付 20:00）');
  });

  it('lets a temporary closure on the range calendar take priority over the regular opening', async () => {
    mockCalendar({ main: [allDayItem('台風のため休場', '2026-12-09')] });
    setJapanTime('2026-12-09T10:00');
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('12月9日（水）休場日');
    expect(panel).toHaveTextContent('台風のため休場。次の開場日は12月10日（木）');
  });

  it('says the calendar could not be read, where to ask, and lets the visitor try again', async () => {
    const fetchMock = mockCalendar({ fail: true });
    setJapanTime('2026-12-06T10:00');
    render(<RangeStatusPanel locale="ja" calendarHref="#days" />);
    const panel = screen.getByRole('region', { name: '本日の利用案内' });
    await waitFor(() => expect(panel).toHaveTextContent('予定表を読み込めませんでした'));
    // 開いているかは予定表がないと決められないので、見出しは「開場日」ではなく「未確認」
    expect(panel).toHaveTextContent('12月6日（日）未確認');
    expect(panel).not.toHaveTextContent('開場日');
    expect(todayText(panel, '一般練習')).toContain('予定を確認できません');
    expect(todayText(panel, '一般練習')).not.toContain('利用できます');
    expect(within(panel).getAllByRole('link', { name: '046-833-6990' })[0]).toHaveAttribute('href', 'tel:046-833-6990');

    fetchMock.mockImplementation(
      async () => new Response(JSON.stringify({ updated: '2026-12-05T00:12:00Z', items: [] }), { status: 200 }),
    );
    fireEvent.click(within(panel).getByRole('button', { name: 'もう一度読み込む' }));
    await waitFor(() => expect(panel).toHaveTextContent('予定表の更新'));
    expect(todayText(panel, '一般練習')).toContain('利用できます');
  });

  it('moves to the next day at midnight in Japan, whatever the UTC date is', async () => {
    mockCalendar({ main: [allDayItem('年末年始休場', '2026-12-29', '2027-01-03')] });
    vi.useFakeTimers({ toFake: ['Date', 'setInterval'] });
    // 日本時間 12月28日 23:59:40 は UTC では 12月28日 14:59:40
    vi.setSystemTime(new Date('2026-12-28T14:59:40Z'));
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('12月28日（月）休場日');
    vi.setSystemTime(new Date('2026-12-28T15:00:10Z'));
    act(() => vi.advanceTimersByTime(30_000));
    await waitFor(() => expect(panel).toHaveTextContent('12月29日（火）休場日'));
    expect(panel).toHaveTextContent('年末年始の休場');
  });

  it('opens the details of a day from the week and returns to that day when closed', async () => {
    mockCalendar({ annual: [allDayItem('冬季ランクリスト競技会', '2026-12-05', '2026-12-06')] });
    setJapanTime('2026-12-05T10:00');
    const panel = await renderPanel();
    const day = within(panel).getByRole('button', { name: /12月6日（日）/ });
    day.focus();
    fireEvent.click(day);
    const dialog = await screen.findByRole('dialog', { name: '12月6日（日）の利用案内' });
    expect(within(dialog).getByRole('heading', { name: '12月6日（日）の利用案内' })).toHaveFocus();
    expect(dialog).toHaveTextContent('冬季ランクリスト競技会');
    expect(
      within(dialog).getByRole('link', { name: '冬季ランクリスト（G3）の案内（要項・申込方法）' }),
    ).toHaveAttribute('href', '/competitions/rank-list');
    expect(dialog).toHaveTextContent('射座割：公開予定');
    fireEvent.click(within(dialog).getByRole('button', { name: '閉じる' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(day).toHaveFocus();
  });

  it('puts the beam rifle first on the experience page', async () => {
    mockCalendar({});
    setJapanTime('2026-12-04T10:00');
    const panel = await renderPanel(['beam', 'general']);
    const terms = within(panel)
      .getAllByRole('term')
      .map((term) => term.textContent);
    expect(terms).toEqual(['本日のビーム体験', '本日の一般練習']);
  });

  it('renders the regular hours on the server, before the browser knows the date', () => {
    const html = renderToString(<RangeStatusPanel locale="ja" calendarHref="#days" />);
    expect(html).toContain('通常は 8:30〜21:00');
    expect(html).toContain('通常は受付 9:00〜15:00');
    expect(html).not.toContain('利用できます');
    expect(html).toContain('JavaScript が無効のため');
  });
});

describe('RangeTodayStrip', () => {
  it('sets the state of each service large and its times apart, without changing the text', async () => {
    mockCalendar({});
    setJapanTime('2026-12-04T10:00');
    render(<RangeTodayStrip locale="ja" calendarHref="#days" />);
    const strip = screen.getByRole('region', { name: '本日の利用案内' });
    await waitFor(() => expect(strip).not.toHaveTextContent('読み込み中'));
    const answer = todayText(strip, '一般練習');
    expect(answer).toBe('利用できます（21:00まで・最終受付 20:00）');
    // 状況の語と括弧の中の時刻は別のまとまりにする（時刻は小さく、途中で折り返さない）
    const term = within(strip).getByText(
      (_, element) => element?.tagName === 'DT' && element.textContent!.includes('一般練習'),
    );
    expect([...term.nextElementSibling!.children].map((child) => child.textContent)).toEqual([
      '利用できます',
      '（21:00まで・最終受付 20:00）',
    ]);
    expect(within(strip).getByRole('link', { name: '月の予定を見る' })).toHaveAttribute('href', '#days');
  });

  it('keeps an answer without times in one piece', async () => {
    mockCalendar({});
    setJapanTime('2026-12-07T10:00');
    render(<RangeTodayStrip locale="ja" calendarHref="#days" />);
    const strip = screen.getByRole('region', { name: '本日の利用案内' });
    await waitFor(() => expect(strip).toHaveTextContent('次の開場日'));
    const term = within(strip).getByText(
      (_, element) => element?.tagName === 'DT' && element.textContent!.includes('とも'),
    );
    expect([...term.nextElementSibling!.children].map((child) => child.textContent)).toEqual(['休場日のため利用不可']);
  });
});
