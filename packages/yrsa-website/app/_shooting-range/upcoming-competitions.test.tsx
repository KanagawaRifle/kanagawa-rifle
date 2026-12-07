import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { UpcomingCompetitions } from './_components/upcoming-competitions';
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

/** 大会の1件（見出しの日付とタイトルで探す） */
function competition(heading: RegExp) {
  return screen.getByRole('heading', { name: heading }).closest('li')!;
}

describe('UpcomingCompetitions', () => {
  it('lists the coming competitions with the deadline, how to apply, the documents and the effect on public use', async () => {
    mockCalendar({
      annual: [
        allDayItem('冬季ランクリスト競技会', '2026-12-05', '2026-12-06'),
        allDayItem('月例会', '2026-12-26', '2026-12-26', '一般練習：13:00から<br>ビーム体験：休止'),
        allDayItem('冬季ランクリスト競技会', '2027-01-09', '2027-01-10'),
        allDayItem('三県大口径長瀞大会', '2027-03-06'),
        allDayItem('月例会', '2026-11-28'),
      ],
      main: [allDayItem('射撃教室', '2026-12-08')],
    });
    setJapanTime('2026-12-05T10:00');
    render(<UpcomingCompetitions locale="ja" />);
    await waitFor(() => expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(5));
    // 教室は載せず、日付の順に並べる。始まっている大会には「開催中」と添える。終わった大会は下の欄に分ける
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      '12月5日（土）〜12月6日（日）冬季ランクリスト競技会開催中',
      '12月26日（土）月例会',
      '1月9日（土）〜1月10日（日）冬季ランクリスト競技会',
      '3月6日（土）三県大口径長瀞大会',
      '終わった大会の成績・資料',
    ]);

    const monthly = competition(/12月26日（土）月例会/);
    expect(monthly).toHaveTextContent('12月23日（水）まで（開催日の3日前まで）');
    expect(within(monthly).getByRole('link', { name: /申込フォームを開く/ })).toHaveAttribute(
      'href',
      'https://forms.gle/PMy9ES3DSEY1Yuso6',
    );
    expect(within(monthly).getByRole('link', { name: /参加者名簿/ })).toBeVisible();
    expect(monthly).toHaveTextContent('12月26日（土） 一般練習は13:00から利用可、ビーム体験は終日利用不可');

    const january = competition(/1月9日（土）〜1月10日（日）/);
    expect(january).toHaveTextContent('12月26日（土）まで（期日の2週間前までに必着）');
    expect(january).not.toHaveTextContent('締切済み');
    expect(within(january).getByRole('link', { name: /要項を開く/ })).toBeVisible();
    expect(january).toHaveTextContent('射座割：公開予定');
    const results = within(january).getByRole('link', { name: '成績を開く' });
    expect(results).toHaveAttribute('href', '/competitions/rank-list/results/2026');
    expect(results).not.toHaveAttribute('target');
    expect(within(january).getByRole('link', { name: /受付名簿/ })).toBeVisible();
    // 要項に挙げた申込先（メール・FAX）だけを出し、電話は申込先に出さない
    expect(january).toHaveTextContent('申込フォーム・メール・FAX');
    expect(january).toHaveTextContent('FAX：046-833-6990');
    expect(within(january).getByRole('link', { name: 'yokosukarifle@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:yokosukarifle@gmail.com',
    );
    expect(january).not.toHaveTextContent('電話：');
    expect(monthly).toHaveTextContent('電話：046-833-6990');
    // 同じ電話・FAX・メールを大会ごとに並べず、宛先は開閉できる欄に入れる。欄の名前は申込方法に挙げた宛先だけ
    const monthlyContacts = within(monthly)
      .getByText(/^申込先（/)
      .closest('details')!;
    expect(monthlyContacts).not.toHaveAttribute('open');
    expect(monthlyContacts.querySelector('summary')).toHaveTextContent('申込先（電話・FAX・メール）');
    expect(
      within(january)
        .getByText(/^申込先（/)
        .closest('summary'),
    ).toHaveTextContent('申込先（FAX・メール）');
    expect(january).toHaveTextContent('1月9日（土） 一般練習・ビーム体験とも確認中');

    expect(competition(/12月5日（土）〜12月6日（日）/)).toHaveTextContent('締切済み');
    const elsewhere = competition(/長瀞/);
    expect(elsewhere).toHaveTextContent('会場は射撃場の外です');
    expect(within(elsewhere).getByRole('link', { name: /三県大口径大会の案内/ })).toHaveAttribute(
      'href',
      '/competitions/big-bore',
    );
    expect(elsewhere).toHaveTextContent('大会の案内でご確認ください');
  });

  it('shows the documents written on the calendar for each competition, without a code change', async () => {
    mockCalendar({
      annual: [
        // Google カレンダーの画面で付けたリンク（転送の URL）と、「射座割：URL」の行
        allDayItem(
          '冬季ランクリスト競技会',
          '2027-01-09',
          '2027-01-10',
          '<ul><li><a href="https://www.google.com/url?q=https://forms.gle/E1pTSoqR4feEPApH8&amp;sa=D">申込みフォーム</a></li></ul>' +
            '射座割：<a href="https://static.example.test/2027-01-09-start-lists.pdf">https://static.example.test/2027-01-09-start-lists.pdf</a>（1/5更新）',
        ),
        allDayItem('月例会', '2026-12-26', '2026-12-26', '射座割：https://docs.example.test/monthly-start-list'),
      ],
    });
    setJapanTime('2026-12-05T10:00');
    render(<UpcomingCompetitions locale="ja" />);

    const january = await waitFor(() => competition(/1月9日（土）〜1月10日（日）/));
    expect(within(january).getByRole('link', { name: /射座割を開く/ })).toHaveAttribute(
      'href',
      'https://static.example.test/2027-01-09-start-lists.pdf',
    );
    expect(within(january).getByRole('link', { name: /射座割を開く/ })).toHaveAccessibleName(
      '射座割を開く（PDF・新しいタブで開きます）',
    );
    expect(january).toHaveTextContent('射座割：射座割を開く（PDF・新しいタブで開きます）（1/5更新）');
    // 予定表に書いていない資料は、年度の資料のまま（成績は当サイトの結果のページを同じタブで開く）
    expect(within(january).getByRole('link', { name: '成績を開く' })).toHaveAttribute(
      'href',
      '/competitions/rank-list/results/2026',
    );
    expect(within(january).getByRole('link', { name: '成績を開く' })).not.toHaveAttribute('target');
    expect(within(january).getByRole('link', { name: /要項を開く/ })).toBeVisible();

    // 年度の資料が無い大会は、予定表に書いた資料と大会の案内を並べる
    const monthly = competition(/12月26日（土）月例会/);
    expect(within(monthly).getByRole('link', { name: /射座割を開く/ })).toHaveAccessibleName(
      '射座割を開く（新しいタブで開きます）',
    );
    expect(monthly).not.toHaveTextContent('要項：');
    expect(within(monthly).getByRole('link', { name: '月例会（G4）の案内（要項・過去の成績）' })).toBeVisible();
  });

  it('keeps an ended competition for 30 days to show its results', async () => {
    mockCalendar({
      annual: [
        allDayItem(
          '冬季ランクリスト競技会',
          '2026-12-05',
          '2026-12-06',
          '<a href="https://static.example.test/r1-results.pdf">成績</a>',
        ),
        allDayItem('月例会', '2026-11-28'),
        allDayItem('月例会', '2026-10-24', '2026-10-24', '成績：https://static.example.test/october.pdf'),
        allDayItem('月例会', '2026-12-26'),
      ],
    });
    setJapanTime('2026-12-10T10:00');
    render(<UpcomingCompetitions locale="ja" />);

    const recent = (await screen.findByRole('heading', { name: '終わった大会の成績・資料' })).parentElement!;
    // 新しい順。30日より前に終わった大会（10月24日）は載せない
    expect(
      within(recent)
        .getAllByRole('listitem')
        .filter((item) => item.parentElement?.parentElement === recent)
        .map((item) => item.querySelector('p')?.textContent),
    ).toEqual(['12月5日（土）〜12月6日（日）冬季ランクリスト競技会', '11月28日（土）月例会']);
    expect(recent).not.toHaveTextContent('10月24日');
    expect(within(recent).getByRole('link', { name: /成績を開く/ })).toHaveAttribute(
      'href',
      'https://static.example.test/r1-results.pdf',
    );
    // 予定表に成績が無い月例会は、成績の一覧へ案内する
    expect(within(recent).getByRole('link', { name: '成績の一覧' })).toHaveAttribute(
      'href',
      '/competitions/monthly/results',
    );
    // 次回の大会の一覧には、終わった大会を載せない
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      '12月26日（土）月例会',
      '終わった大会の成績・資料',
    ]);
  });

  it('still shows the ended competitions when no competition is coming', async () => {
    mockCalendar({
      annual: [allDayItem('月例会', '2026-11-28', '2026-11-28', '成績：https://static.example.test/november.pdf')],
    });
    setJapanTime('2026-12-05T10:00');
    render(<UpcomingCompetitions locale="ja" />);
    expect(await screen.findByText(/大会はまだ載っていません/)).toBeVisible();
    expect(screen.getByRole('link', { name: /成績を開く/ })).toHaveAttribute(
      'href',
      'https://static.example.test/november.pdf',
    );
  });

  it('says when no competition is on the calendar yet', async () => {
    mockCalendar({ main: [allDayItem('射撃教室', '2026-12-08')] });
    setJapanTime('2026-12-05T10:00');
    render(<UpcomingCompetitions locale="ja" />);
    expect(await screen.findByText(/大会はまだ載っていません/)).toBeVisible();
  });

  it('says where to ask when the calendar cannot be read, and tries again on request', async () => {
    const fetchMock = mockCalendar({ fail: true });
    setJapanTime('2026-12-05T10:00');
    render(<UpcomingCompetitions locale="ja" />);
    expect(await screen.findByText('予定表を読み込めませんでした。')).toBeVisible();
    expect(screen.getByRole('link', { name: '046-833-6990' })).toHaveAttribute('href', 'tel:046-833-6990');
    fetchMock.mockImplementation(
      async () => new Response(JSON.stringify({ items: [allDayItem('月例会', '2026-12-26')] }), { status: 200 }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'もう一度読み込む' }));
    expect(await screen.findByRole('heading', { name: /月例会/ })).toBeVisible();
    expect(screen.getByText(/予定表の更新：不明/)).toBeVisible();
  });
});
