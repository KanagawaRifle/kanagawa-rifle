/**
 * E2E 用の予定表（Google Calendar API の events.list の応答）
 *
 * ブラウザの要求は Playwright の route で（range.spec.ts）、ビルドとサーバーの要求は calendar-preload.mjs で、同じ内容を返す。
 * 日付は今日（日本時間）からの相対で作るので、いつ実行しても「直近の臨時休場」「大会の日」が2か月の範囲に入る。
 * 検証用ビルド（YRSA_VALIDATION_BUILD=1）の予定表の ID（main@example.invalid・annual@example.invalid）に答える。
 */
const DAY_MS = 86_400_000;
const JAPAN_OFFSET_MS = 9 * 3_600_000;

/** 今日（日本時間）から days 日後の日付（YYYY-MM-DD） */
export function japanDate(days, now = Date.now()) {
  return new Date(now + JAPAN_OFFSET_MS + days * DAY_MS).toISOString().slice(0, 10);
}

function allDay(id, summary, days, description) {
  return {
    id,
    status: 'confirmed',
    summary,
    start: { date: japanDate(days) },
    end: { date: japanDate(days + 1) },
    ...(description && { description }),
    created: '2026-11-01T00:00:00Z',
    updated: '2026-11-02T00:00:00Z',
  };
}

/** 予定表に載せる予定。臨時休場は 9 日後、大会は 16 日後（どちらも曜日によらず開場日になるとは限らないが、お知らせには載る） */
export const fixtureTitles = { closure: '臨時休場（E2E 設備点検）', competition: 'E2E 記録会' };

export function calendarItems(calendar) {
  if (calendar === 'main') return [allDay('e2e-closure', fixtureTitles.closure, 9)];
  return [allDay('e2e-competition', fixtureTitles.competition, 16, '一般練習：終日不可<br>ビーム体験：終日不可')];
}

/** events.list の URL に答える（timeMin・timeMax にかかる予定だけ） */
export function calendarResponse(url) {
  const parsed = new URL(url);
  const calendar = decodeURIComponent(parsed.pathname).includes('main@') ? 'main' : 'annual';
  const from = Date.parse(parsed.searchParams.get('timeMin') ?? '');
  const to = Date.parse(parsed.searchParams.get('timeMax') ?? '');
  const items = calendarItems(calendar).filter((item) => {
    const start = Date.parse(`${item.start.date}T00:00:00+09:00`);
    const end = Date.parse(`${item.end.date}T00:00:00+09:00`);
    return start < to && end > from;
  });
  return { updated: '2026-11-02T00:00:00Z', items };
}
