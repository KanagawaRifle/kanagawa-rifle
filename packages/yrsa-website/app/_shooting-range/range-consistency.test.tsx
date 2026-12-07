import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { allDayItem, mockCalendar, polyfillDialog } from './_lib/calendar-fixture';
import { BeamRifleView } from './_views/beam-rifle';
import { OverviewView } from './_views/overview';

/**
 * 同じ日・同じ種目について、施設トップの「本日の利用案内」の帯・月の表・日付の詳しい案内・お知らせ・体験のページ（1週間の帯）が
 * 同じ結論になるか（2026-12-06 の指摘の再現）。時刻は日本時間で合わせる
 */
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

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setJapanTime(dateTime: string) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(`${dateTime}+09:00`));
}

/** 協会の予定表に載っている 2026-12-05〜06 の大会（説明も予定表のとおり） */
const winterRankList = allDayItem(
  '冬季ランクリスト競技会',
  '2026-12-05',
  '2026-12-06',
  '一般練習：終日不可\nビーム体験：終日不可',
);

/** 「本日の利用案内」の欄で、項目（一般練習・ビーム体験）の答え */
function todayAnswer(panel: HTMLElement, label: '一般練習' | 'ビーム体験' | '一般練習・ビーム体験とも') {
  // 2つが同じ答えのときは「一般練習・ビーム体験とも」の1行にまとめるので、項目名にその語を含む行の答えを返す
  return within(panel).getByText((_, element) => element?.tagName === 'DT' && element.textContent!.includes(label))
    .nextElementSibling!.textContent;
}

async function renderOverview() {
  render(await OverviewView({ locale: 'ja' }));
  // 施設トップの本日の利用案内は一行の帯（予定表を読むと、読み込み中の一行が理由の一行に替わる）
  const panel = screen.getByRole('region', { name: '本日の利用案内' });
  await waitFor(() => expect(panel).not.toHaveTextContent('読み込み中'));
  const news = screen.getByRole('region', { name: 'お知らせ' });
  await waitFor(() => expect(news).not.toHaveTextContent('読み込んでいます'));
  const calendar = screen.getByRole('region', { name: '利用カレンダー' });
  await waitFor(() => expect(calendar).toHaveTextContent('予定表の更新'));
  return { panel, news, calendar };
}

describe('the same conclusion for the same day on every part of the range pages', () => {
  it('keeps a competition day closed all day in the evening, as the notices and the month calendar say', async () => {
    mockCalendar({ annual: [winterRankList] });
    setJapanTime('2026-12-06T20:30');
    const { panel, news, calendar } = await renderOverview();

    // 本日の利用案内: 両方とも終日利用不可（同じ答えなので1行にまとめる）。ビーム体験の受付時間（15:00まで）を過ぎても「受付は終了しました」としない
    expect(panel).toHaveTextContent('12月6日（日）利用不可');
    expect(todayAnswer(panel, '一般練習・ビーム体験とも')).toContain('終日利用不可');
    expect(panel).toHaveTextContent('冬季ランクリスト競技会のため');
    expect(panel).not.toHaveTextContent('受付は終了');

    // 月の表のマス
    const cell = within(within(calendar).getByRole('table')).getByRole('button', { name: /^12月6日（日）/ });
    expect(cell).toHaveAccessibleName(/一般練習 終日利用不可、ビーム体験 終日利用不可、冬季ランクリスト競技会/);

    // お知らせ
    expect(news).toHaveTextContent('冬季ランクリスト競技会');
    expect(news).toHaveTextContent('一般練習・ビーム体験とも終日利用不可');

    // 日付を選んだときの詳しい案内
    fireEvent.click(cell);
    const dialog = await screen.findByRole('dialog', { name: '12月6日（日）の利用案内' });
    const services = within(dialog)
      .getAllByRole('definition')
      .map((item) => item.textContent);
    expect(services).toEqual(['終日利用不可', '終日利用不可']);
    expect(dialog).toHaveTextContent('冬季ランクリスト競技会のため');
    expect(dialog).not.toHaveTextContent('受付は終了');
  });

  it('says the beam rifle is closed all day on the experience page too, in the evening of the competition', async () => {
    mockCalendar({ annual: [winterRankList] });
    setJapanTime('2026-12-06T20:30');
    render(<BeamRifleView locale="ja" />);
    const panel = screen.getByRole('region', { name: '本日の利用案内' });
    await waitFor(() => expect(panel).toHaveTextContent('予定表の更新'));
    expect(todayAnswer(panel, 'ビーム体験')).toContain('終日利用不可');
    expect(panel).not.toHaveTextContent('受付は終了');
  });

  it('says the reception is over on a regular day after the beam rifle reception closes', async () => {
    mockCalendar({});
    setJapanTime('2026-12-04T16:00');
    const { panel, calendar } = await renderOverview();
    expect(panel).toHaveTextContent('12月4日（金）開場日');
    expect(todayAnswer(panel, 'ビーム体験')).toContain('本日の受付は終了しました');
    expect(todayAnswer(panel, '一般練習')).toContain('利用できます（21:00まで・最終受付 20:00）');
    const cell = within(within(calendar).getByRole('table')).getByRole('button', { name: /^12月4日（金）/ });
    expect(cell).toHaveTextContent('開場');
  });

  it('judges each service on its own when only the beam rifle is suspended', async () => {
    mockCalendar({
      main: [allDayItem('講習会', '2026-12-12', '2026-12-12', 'ビーム体験：終日休止\n一般練習：通常どおり')],
    });
    setJapanTime('2026-12-12T16:00');
    const { panel, news, calendar } = await renderOverview();
    expect(panel).toHaveTextContent('12月12日（土）制限あり');
    expect(todayAnswer(panel, 'ビーム体験')).toContain('終日利用不可');
    // 一行の帯では、理由は項目の下でなく帯の終わりの一行に書く
    expect(panel).toHaveTextContent('講習会のため');
    expect(todayAnswer(panel, '一般練習')).toContain('利用できます（21:00まで・最終受付 20:00）');
    const cell = within(within(calendar).getByRole('table')).getByRole('button', { name: /^12月12日（土）/ });
    expect(cell).toHaveAccessibleName(
      /一般練習 通常どおり利用可 8:30〜21:00（最終受付 20:00）、ビーム体験 終日利用不可/,
    );
    expect(news).toHaveTextContent(
      '一般練習は通常どおり利用可 8:30〜21:00（最終受付 20:00）、ビーム体験は終日利用不可',
    );
  });
});
