import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RangeStatusPanel } from './_components/range-status';

/** 日本時間の時刻に時計を合わせる（タイマーは本物のまま） */
function setJapanTime(dateTime: string) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${dateTime}+09:00`));
}

afterEach(() => {
  vi.useRealTimers();
});

/** パネルを描き、ブラウザで日付を求めた後の表示（日付の欄が埋まる）を待つ */
async function renderPanel() {
  render(<RangeStatusPanel scheduleHref="/shooting-range/guide#schedule" />);
  const panel = screen.getByRole('region', { name: '本日の開場状況' });
  await waitFor(() => expect(within(panel).getByRole('list', { name: '今日から1週間の開場日' })).toBeVisible());
  return panel;
}

describe('RangeStatusPanel', () => {
  it('says the range is open with the closing and last entry times', async () => {
    setJapanTime('2026-12-05T10:00');
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('12月5日（土）');
    expect(panel).toHaveTextContent('開場中');
    expect(panel).toHaveTextContent('21:00まで（最終受付 20:00）');
    expect(panel).toHaveTextContent('ビームライフル体験：受付中（15:00まで）');
  });

  it('says a Monday is closed and names the next open day', async () => {
    setJapanTime('2026-12-07T10:00');
    const panel = await renderPanel();
    expect(panel).toHaveTextContent('本日は休場日です');
    expect(panel).toHaveTextContent('月曜休場。次の開場日は12月8日（火）');
  });

  it('shows the coming week, with a Monday holiday open and the next weekday closed', async () => {
    setJapanTime('2027-01-09T10:00');
    await renderPanel();
    const week = screen.getByRole('list', { name: '今日から1週間の開場日' });
    const days = within(week)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(days).toHaveLength(7);
    expect(days[2]).toBe('1月11日（月）・成人の日月・祝11開場');
    expect(days[3]).toBe('1月12日（火）火12休場');
  });

  it('says when the beam rifle reception has ended for the day', async () => {
    setJapanTime('2026-12-05T16:00');
    expect(await renderPanel()).toHaveTextContent('ビームライフル体験：本日の受付は終了しました');
  });

  it('says when entry has ended and when the range has closed', async () => {
    setJapanTime('2026-12-05T20:30');
    expect(await renderPanel()).toHaveTextContent('本日の受付は終了しました');
  });

  it('says the range has closed for the day after closing time', async () => {
    setJapanTime('2026-12-05T21:30');
    expect(await renderPanel()).toHaveTextContent('本日は閉場しました');
  });

  it('shows the regular hours until the browser has worked out the date', () => {
    render(<RangeStatusPanel scheduleHref="#schedule" />);
    expect(screen.getByRole('region', { name: '本日の開場状況' })).toHaveTextContent('開場時間 8:30〜21:00');
  });

  it('renders the regular hours on the server, before the browser knows the date', () => {
    const html = renderToString(<RangeStatusPanel scheduleHref="#schedule" />);
    expect(html).toContain('開場時間 8:30〜21:00');
    expect(html).toContain('毎週月曜日休場（祝日の場合は翌平日）');
    expect(html).not.toContain('開場中');
  });
});
