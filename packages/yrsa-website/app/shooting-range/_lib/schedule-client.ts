import { useEffect, useState } from 'react';

import {
  fromGoogleItem,
  type GoogleCalendarItem,
  type MonthKey,
  addMonths,
  type ScheduleEvent,
  type ScheduleSnapshot,
} from '@/lib/range-schedule';

/**
 * 予定表（Google カレンダー）の読み込み。射撃場のページの部品はすべてここから予定を受け取る
 *
 * 射撃場の予定表（臨時休場・定休日・射撃教室）と協会の予定表（大会）を月ごとに読み、同じ月は1度だけ取得する。
 * 施設トップの「本日」の欄と月の予定表が同じページにあっても、通信は増えない。
 * env.ts（zod）を読み込むとブラウザに送るコードが増えるので、公開用の環境変数を直接読む。
 */
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY ?? '';
const calendarIds = [
  process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID_MAIN,
  process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID_ANNUAL,
].filter((id): id is string => Boolean(id));

/** 応答が来ないときに読み込みをあきらめるまでの時間 */
const TIMEOUT_MS = 10_000;

interface MonthData {
  events: ScheduleEvent[];
  updated: string | null;
}

const cache = new Map<MonthKey, Promise<MonthData>>();

/** テストで読み込みの状態を消す */
export function resetScheduleCache() {
  cache.clear();
}

async function fetchCalendarMonth(calendarId: string, month: MonthKey): Promise<MonthData> {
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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`,
      { signal: controller.signal },
    );
    if (!response.ok) throw new Error(`Google Calendar API ${response.status}`);
    const data = (await response.json()) as { items?: GoogleCalendarItem[]; updated?: string };
    return {
      events: (data.items ?? []).flatMap((item) => fromGoogleItem(item) ?? []),
      updated: data.updated ?? null,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** 2つの予定表のその月の予定。どちらかを読めなければ失敗とする（片方だけでは休場や大会を見落とす） */
function loadMonth(month: MonthKey): Promise<MonthData> {
  const cached = cache.get(month);
  if (cached) return cached;
  const promise = (async () => {
    if (!apiKey || calendarIds.length < 2) throw new Error('Google Calendar の設定がありません');
    const months = await Promise.all(calendarIds.map((id) => fetchCalendarMonth(id, month)));
    return {
      events: months.flatMap((data) => data.events),
      updated: months.reduce<string | null>(
        (latest, data) => (data.updated && (!latest || data.updated > latest) ? data.updated : latest),
        null,
      ),
    };
  })();
  cache.set(month, promise);
  // 失敗した月は、もう一度読み込めるように取り除く
  promise.catch(() => cache.delete(month));
  return promise;
}

/**
 * 月をまたぐ予定（年末年始など）は両方の月に入り、同じ大会を2つの予定表に載せることもあるので、
 * 同じタイトル・同じ日時の予定を1つにする
 */
function merge(months: readonly MonthData[]): Extract<ScheduleSnapshot, { state: 'ready' }> {
  const events = new Map<string, ScheduleEvent>();
  for (const month of months) {
    for (const event of month.events) {
      events.set([event.title, event.startDate, event.endDate, event.startMinutes, event.endMinutes].join('|'), event);
    }
  }
  const updated = months.reduce<string | null>(
    (latest, month) => (month.updated && (!latest || month.updated > latest) ? month.updated : latest),
    null,
  );
  return { state: 'ready', events: [...events.values()], updated };
}

export type ScheduleState = ScheduleSnapshot & { retry: () => void };

/**
 * 指定した月の予定を読み込む
 *
 * @param months 読み込む月。空の配列なら何もしない（日付が分かるまで待つとき）
 */
export function useRangeSchedule(months: readonly MonthKey[]): ScheduleState {
  const key = months.join(',');
  const [state, setState] = useState<{ key: string; snapshot: ScheduleSnapshot }>({
    key: '',
    snapshot: { state: 'loading' },
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return;
    let active = true;
    Promise.all(key.split(',').map(loadMonth)).then(
      (data) => active && setState({ key, snapshot: merge(data) }),
      () => active && setState({ key, snapshot: { state: 'error' } }),
    );
    return () => {
      active = false;
    };
  }, [key, attempt]);

  const snapshot: ScheduleSnapshot = state.key === key ? state.snapshot : { state: 'loading' };
  return {
    ...snapshot,
    retry: () => {
      setState({ key: '', snapshot: { state: 'loading' } });
      setAttempt((value) => value + 1);
    },
  };
}
