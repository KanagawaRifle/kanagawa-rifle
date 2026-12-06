import { describe, expect, it } from 'vitest';

import { competitionSeries, rankListFiscalYears } from './competition-series';
import { calendarDocuments, documentUrl, eventDocuments, fiscalYearDocuments } from './event-documents';
import type { ScheduleEvent } from './range-schedule';

function event(title: string, start: string, end = start, descriptionHtml = ''): ScheduleEvent {
  return {
    id: `${title}-${start}`,
    title,
    description: '',
    descriptionHtml,
    location: '',
    startDate: start,
    endDate: end,
  };
}

const rankList = competitionSeries.find((series) => series.key === 'rank-list')!;
const monthly = competitionSeries.find((series) => series.key === 'monthly')!;
const year2026 = rankListFiscalYears[0]!;
const detailsUrl = (year2026.documents.details as { url: string }).url;

describe('documentUrl', () => {
  it('accepts http and https only, and removes the redirect Google Calendar adds to links', () => {
    expect(documentUrl('https://static.example.test/a.pdf')).toBe('https://static.example.test/a.pdf');
    expect(documentUrl('http://example.test/a')).toBe('http://example.test/a');
    expect(
      documentUrl('https://www.google.com/url?q=https://static.example.test/a.pdf&sa=D&source=calendar&usd=2'),
    ).toBe('https://static.example.test/a.pdf');
    expect(documentUrl('https://www.google.com/url?q=javascript:alert(1)')).toBeUndefined();
    expect(documentUrl('https://www.google.com/url?sa=D')).toBeUndefined();
    expect(documentUrl('javascript:alert(1)')).toBeUndefined();
    expect(documentUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(documentUrl('/static/a.pdf')).toBeUndefined();
  });
});

describe('calendarDocuments', () => {
  it('reads "射座割：URL" lines, in full or half width, with a note in brackets', () => {
    expect(
      calendarDocuments(
        event(
          '月例会',
          '2026-12-26',
          '2026-12-26',
          '要項:https://static.example.test/details.pdf<br>' +
            '射座割：<a href="https://static.example.test/start.pdf">https://static.example.test/start.pdf</a>（１２/３更新）<br>' +
            '【成績】：https://static.example.test/results.pdf。',
        ),
      ),
    ).toEqual({
      details: { status: 'published', url: 'https://static.example.test/details.pdf' },
      startLists: { status: 'published', url: 'https://static.example.test/start.pdf', note: '12/3更新' },
      results: { status: 'published', url: 'https://static.example.test/results.pdf' },
    });
  });

  it('reads the descriptions written through the API as plain text', () => {
    expect(
      calendarDocuments(
        event('月例会', '2026-12-26', '2026-12-26', '一般練習：終日不可\n成績：https://example.test/r'),
      ),
    ).toEqual({ results: { status: 'published', url: 'https://example.test/r' } });
  });

  it('reads links whose text names the document, as the staff already write them in Google Calendar', () => {
    // 2025-12-06 の冬季ランクリストの予定の説明（Google カレンダーの画面で書いたもの）と同じ形
    const description =
      '<ul><li><a href="https://forms.gle/E1pTSoqR4feEPApH8" target="_blank"><u>申込みフォーム</u></a></li>' +
      '<li><u><a href="https://docs.google.com/spreadsheets/d/e/x/pubhtml">参加者名簿</a></u></li>' +
      '<li><a href="https://static.kanagawa-rifle.org/website/competitions/2025/2025-12-06-winter-10m-rank-list-details.pdf">実施要項</a></li>' +
      '<li><a href="https://www.google.com/url?q=https://static.example.test/start.pdf&amp;sa=D&amp;source=calendar">射座表（第1戦）</a></li>' +
      '<li><a href="https://static.example.test/results.pdf">成績表</a></li></ul>';
    expect(calendarDocuments(event('冬季ランクリスト', '2025-12-06', '2025-12-07', description))).toEqual({
      details: {
        status: 'published',
        url: 'https://static.kanagawa-rifle.org/website/competitions/2025/2025-12-06-winter-10m-rank-list-details.pdf',
      },
      startLists: { status: 'published', url: 'https://static.example.test/start.pdf' },
      results: { status: 'published', url: 'https://static.example.test/results.pdf' },
    });
  });

  it('reads 公開予定・未掲載・該当なし written instead of a URL', () => {
    expect(
      calendarDocuments(
        event('月例会', '2026-12-26', '2026-12-26', '要項：該当なし<br>射座割：公開予定<br>成績： 未掲載'),
      ),
    ).toEqual({ details: { status: 'none' }, startLists: { status: 'planned' }, results: { status: 'unpublished' } });
  });

  it('ignores other lines, links that are not documents, unsafe URLs and later duplicates', () => {
    expect(
      calendarDocuments(
        event(
          '月例会',
          '2026-12-26',
          '2026-12-26',
          '一般練習：13:00から<br>申込締切：12/23<br><a href="https://forms.gle/x">申込みフォーム</a><br>' +
            '<a href="javascript:alert(1)">成績</a><br>射座割：javascript:alert(1)<br>射座割：後日掲載<br>' +
            '要項：https://example.test/first.pdf<br>要項：https://example.test/second.pdf',
        ),
      ),
    ).toEqual({ details: { status: 'published', url: 'https://example.test/first.pdf' } });
    expect(calendarDocuments(event('月例会', '2026-12-26'))).toEqual({});
  });
});

describe('eventDocuments', () => {
  it('lays the documents written on the round over the documents of the year', () => {
    const round = event(
      '冬季ランクリスト競技会',
      '2027-01-09',
      '2027-01-10',
      // 年度の要項と同じ URL（改訂日のある年度の資料を使う）、射座割は予定表から。
      // 成績は年度の結果のページが掲載済みなので、予定表の「公開予定」で隠さない
      `<a href="${detailsUrl}">実施要項</a><br>射座割：https://static.example.test/start.pdf<br>成績：公開予定`,
    );
    expect(eventDocuments(rankList, round, '2027-01-09')).toEqual({
      items: [
        { key: 'details', document: year2026.documents.details },
        { key: 'startLists', document: { status: 'published', url: 'https://static.example.test/start.pdf' } },
        { key: 'results', document: year2026.documents.results },
      ],
      fiscalYear: true,
      entryList: year2026.entryList,
    });
  });

  it('uses a different document on the calendar, but never hides a published one behind a status word', () => {
    const replaced = event('冬季ランクリスト', '2027-01-09', '2027-01-10', '要項：https://static.example.test/v2.pdf');
    expect(eventDocuments(rankList, replaced, '2027-01-09').items[0]).toEqual({
      key: 'details',
      document: { status: 'published', url: 'https://static.example.test/v2.pdf' },
    });
    const hidden = event('冬季ランクリスト', '2027-01-09', '2027-01-10', '要項：公開予定');
    expect(eventDocuments(rankList, hidden, '2027-01-09').items[0]).toEqual({
      key: 'details',
      document: year2026.documents.details,
    });
  });

  it('shows only the documents on the calendar for a competition without documents of the year', () => {
    const round = event('月例会', '2026-12-26', '2026-12-26', '成績：https://static.example.test/december.pdf');
    expect(eventDocuments(monthly, round, '2026-12-26')).toEqual({
      items: [{ key: 'results', document: { status: 'published', url: 'https://static.example.test/december.pdf' } }],
      fiscalYear: false,
      entryList: monthly.entryList,
    });
    expect(eventDocuments(undefined, event('講習会', '2026-12-12'), '2026-12-12')).toEqual({
      items: [],
      fiscalYear: false,
    });
  });
});

describe('fiscalYearDocuments', () => {
  it('takes the latest published document from the rounds of the year, and ignores other events', () => {
    const events = [
      event(
        '冬季ランクリスト競技会',
        '2026-12-05',
        '2026-12-06',
        '射座割：https://example.test/r1.pdf<br>成績：https://example.test/results-r1.pdf',
      ),
      event(
        '冬季ランクリスト競技会',
        '2027-01-09',
        '2027-01-10',
        '射座割：https://example.test/r2.pdf<br>成績：公開予定',
      ),
      // ほかの年度・ほかの大会の予定は使わない
      event('冬季ランクリスト競技会', '2025-12-06', '2025-12-07', '要項：https://example.test/old.pdf'),
      event('月例会', '2026-12-26', '2026-12-26', '要項：https://example.test/monthly.pdf'),
    ];
    expect(fiscalYearDocuments('rank-list', year2026, events)).toEqual({
      details: year2026.documents.details,
      startLists: { status: 'published', url: 'https://example.test/r2.pdf' },
      // 後の回の「公開予定」で、先の回の成績を隠さない
      results: { status: 'published', url: 'https://example.test/results-r1.pdf' },
    });
    expect(fiscalYearDocuments('rank-list', year2026, [])).toEqual(year2026.documents);
    expect(fiscalYearDocuments('rank-list', { ...year2026, rounds: undefined }, events)).toEqual(year2026.documents);
  });
});
