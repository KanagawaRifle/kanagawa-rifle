import { startTransition, useEffect, useState } from 'react';

import { addDays } from '@/lib/japanese-holidays';
import { toJapanTime } from '@/lib/range-days';
import { monthsBetween, type MonthKey, type ScheduleSnapshot } from '@/lib/range-schedule';
import {
  calendarConfig,
  calendarMonthUrl,
  type MonthData,
  mergeMonths,
  parseCalendarMonth,
} from '@/lib/range-schedule-source';

/**
 * 予定表（Google カレンダー）の読み込み。射撃場のページの部品はすべてここから予定を受け取る
 *
 * 射撃場の予定表（臨時休場・定休日・射撃教室）と協会の予定表（大会）を月ごとに読み、同じ月は1度だけ取得する。
 * 施設トップの「本日」の欄と月の予定表が同じページにあっても、通信は増えない。
 * 要求の形・読み方・まとめ方は、サーバーでお知らせを作るとき（lib/range-notice-snapshot.ts）と共通（lib/range-schedule-source.ts）。
 */
const { apiKey, calendarIds } = calendarConfig();

/** 応答が来ないときに読み込みをあきらめるまでの時間 */
const TIMEOUT_MS = 10_000;

const cache = new Map<MonthKey, Promise<MonthData>>();

/** テストで読み込みの状態を消す */
export function resetScheduleCache() {
  cache.clear();
}

async function fetchCalendarMonth(calendarId: string, month: MonthKey): Promise<MonthData> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(calendarMonthUrl(calendarId, month, apiKey), { signal: controller.signal });
    if (!response.ok) throw new Error(`Google Calendar API ${response.status}`);
    return parseCalendarMonth((await response.json()) as Parameters<typeof parseCalendarMonth>[0]);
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
    return { events: months.flatMap((data) => data.events), updated: mergeMonths(months).updated };
  })();
  cache.set(month, promise);
  // 失敗した月は、もう一度読み込めるように取り除く
  promise.catch(() => cache.delete(month));
  return promise;
}

/** 読み込んだ月をまとめる（月をまたぐ予定・2つの予定表に載せた同じ予定を1つにする） */
function merge(months: readonly MonthData[]): Extract<ScheduleSnapshot, { state: 'ready' }> {
  return { state: 'ready', ...mergeMonths(months) };
}

/**
 * 今日から1週間の月の予定表を、日付が部品に届く前に読み始める（施設トップの本日の利用案内の帯だけで使う）
 *
 * 部品は、ハイドレーションの後の手の空いた時に日付を受け取ってから予定表を読む（use-japan-now.ts）。施設トップでは、それを
 * 待たずにハイドレーションの直後に同じ月を読み始め、本日の利用案内が確定するまでの時間（range-today-settled）を縮める
 * （手元の計測で、キャッシュの無い状態の中央値 3.58秒 → 2.87秒）。同じ月は loadMonth が1度だけ読む。
 * 体験・利用案内のページの本日の欄（週の帯・日付の詳細つき）でも使うと、Lighthouse のモバイルの TBT が 0ms から 130〜260ms に
 * 増えた（2026-12-07）ので、そちらでは使わない。
 */
export function useWarmUpThisWeek() {
  useEffect(() => {
    const today = toJapanTime(new Date()).date;
    for (const month of monthsBetween(today, addDays(today, 6))) {
      // 失敗はここでは扱わない（部品が同じ月を読むときに、もう一度読み込む）
      loadMonth(month).catch(() => {});
    }
  }, []);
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
    // 読み込んだ予定で描き直す処理は、中断できる更新にする（月の予定表・お知らせなどをまとめて描き直すので、同期で描くと
    // メインスレッドを長く止める。ハイドレーションの直後に読み始めた予定が早く届くと、Lighthouse の TBT が 100〜200ms 増えた）
    Promise.all(key.split(',').map(loadMonth)).then(
      (data) => active && startTransition(() => setState({ key, snapshot: merge(data) })),
      () => active && startTransition(() => setState({ key, snapshot: { state: 'error' } })),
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
