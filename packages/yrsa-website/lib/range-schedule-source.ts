import {
  addMonths,
  fromGoogleItem,
  type GoogleCalendarItem,
  type MonthKey,
  type ScheduleEvent,
} from './range-schedule';

/**
 * 予定表（Google カレンダー）の読み方。ブラウザ（app/_shooting-range/_lib/schedule-client.ts）と
 * サーバー（lib/range-notice-snapshot.ts）が同じ要求・同じ読み方・同じまとめ方を使い、表示が食い違わないようにする
 *
 * env.ts（zod）を読み込むとブラウザに送るコードが増えるので、公開用の環境変数を直接読む。
 */
export function calendarConfig(): { apiKey: string; calendarIds: string[] } {
  return {
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY ?? '',
    calendarIds: [
      process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN,
      process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL,
    ].filter((id): id is string => Boolean(id)),
  };
}

/** 1つの予定表の1か月分の予定 */
export interface MonthData {
  events: ScheduleEvent[];
  /** 予定表の最終更新（events.list の updated） */
  updated: string | null;
}

/** 1つの予定表の、その月の予定を返す events.list の URL */
export function calendarMonthUrl(calendarId: string, month: MonthKey, apiKey: string): string {
  const params = new URLSearchParams({
    key: apiKey,
    timeMin: `${month}-01T00:00:00+09:00`,
    timeMax: `${addMonths(month, 1)}-01T00:00:00+09:00`,
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '250',
    timeZone: 'Asia/Tokyo',
    fields: 'updated,items(id,status,summary,description,location,start,end,created,updated,htmlLink)',
  });
  return `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`;
}

/** events.list の応答を予定の一覧にする */
export function parseCalendarMonth(data: { items?: GoogleCalendarItem[]; updated?: string }): MonthData {
  return {
    events: (data.items ?? []).flatMap((item) => fromGoogleItem(item) ?? []),
    updated: data.updated ?? null,
  };
}

/** いちばん新しい更新日時（どれも無ければ null） */
export function latestUpdated(months: readonly MonthData[]): string | null {
  return months.reduce<string | null>(
    (latest, month) => (month.updated && (!latest || month.updated > latest) ? month.updated : latest),
    null,
  );
}

/**
 * 月をまたぐ予定（年末年始など）は両方の月に入り、同じ大会を2つの予定表に載せることもあるので、
 * 同じタイトル・同じ日時の予定を1つにする
 */
export function mergeMonths(months: readonly MonthData[]): { events: ScheduleEvent[]; updated: string | null } {
  const events = new Map<string, ScheduleEvent>();
  for (const month of months) {
    for (const event of month.events) {
      events.set([event.title, event.startDate, event.endDate, event.startMinutes, event.endMinutes].join('|'), event);
    }
  }
  return { events: [...events.values()], updated: latestUpdated(months) };
}
