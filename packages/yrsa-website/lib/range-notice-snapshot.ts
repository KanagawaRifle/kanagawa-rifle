import type { Locale } from './i18n';
import { addDays, type DateKey } from './japanese-holidays';
import { toJapanTime } from './range-days';
import { buildNotices, NOTICE_DAYS, type RangeNotice } from './range-notices';
import { monthsBetween } from './range-schedule';
import {
  calendarConfig,
  calendarMonthUrl,
  type MonthData,
  mergeMonths,
  parseCalendarMonth,
} from './range-schedule-source';

/**
 * サーバーで予定表から作るお知らせ（臨時休場・臨時開場・利用制限・お知らせ）の一覧
 *
 * ブラウザで予定表を読めないとき（API の障害・時間切れ・JavaScript が動かないとき）でも、直近の臨時休場などが分かるよう、
 * 同じ予定表・同じ判定（lib/range-notices.ts）から作った一覧をページの HTML に入れておく。担当者が二重に書く必要はない。
 * ページは一定の間隔で作り直す（ISR。施設トップ・お知らせのページの revalidate）。いつの予定表から作ったか（checkedAt）を必ず出し、
 * ブラウザで最新の予定表を読めたら、その内容に差し替える。
 *
 * 一般練習・ビーム体験が「今日」使えるかは載せない（作り直すまでの間に古い答えが残り、未確認のまま「利用可」と出してしまう）。
 */
export type NoticeSnapshot =
  | {
      state: 'ready';
      /** 一覧を作った日（日本時間）。この日から NOTICE_DAYS 日先までの予定を載せる */
      today: DateKey;
      notices: RangeNotice[];
      /** 予定表を読んだ日時（ISO 8601） */
      checkedAt: string;
      /** 予定表の最終更新（2つの予定表のうち新しい方、ISO 8601） */
      updated: string | null;
    }
  | { state: 'error'; checkedAt: string };

/** サーバーで予定表を読むのをあきらめるまでの時間 */
const TIMEOUT_MS = 8_000;

/** ページを作り直す間隔（秒）。施設トップ・お知らせのページの revalidate と同じ値にする */
export const NOTICE_SNAPSHOT_REVALIDATE = 600;

/**
 * 1つの予定表の1か月分を読む。fetchedAt は応答の Date ヘッダー（Google が応答を作った日時）
 *
 * Next.js は応答をヘッダーごと保存し、ページを作り直すときに前に保存した応答を使うことがある。
 * 作り直した日時ではなく、予定表を実際に読んだ日時を出すため、応答の Date を使う（無ければ今）。
 */
async function fetchMonth(
  calendarId: string,
  month: string,
  apiKey: string,
  now: Date,
): Promise<MonthData & { fetchedAt: number }> {
  const response = await fetch(calendarMonthUrl(calendarId, month, apiKey), {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: NOTICE_SNAPSHOT_REVALIDATE },
  });
  if (!response.ok) throw new Error(`Google Calendar API ${response.status}`);
  const date = Date.parse(response.headers.get('date') ?? '');
  return {
    ...parseCalendarMonth((await response.json()) as Parameters<typeof parseCalendarMonth>[0]),
    fetchedAt: Number.isNaN(date) ? now.getTime() : Math.min(date, now.getTime()),
  };
}

/**
 * 配布後にページを作り直すときに読めなかったら、例外にして作り直しをやめる（Next.js は前に作ったページを出し続け、
 * その一覧には前に読んだ日時が書いてある）。ビルド・開発・テストのときは、読めなかったことをページに出す。
 */
function shouldKeepPreviousPage(): boolean {
  return process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';
}

/**
 * 今日（日本時間）から NOTICE_DAYS 日先までのお知らせを、予定表から作る
 *
 * @param locale 一般利用への影響の一文の言語（予定表は言語によらず同じものを読む。Next.js の fetch のキャッシュも同じ）
 */
export async function loadNoticeSnapshot(locale: Locale, now: Date = new Date()): Promise<NoticeSnapshot> {
  const today = toJapanTime(now).date;
  const until = addDays(today, NOTICE_DAYS);
  try {
    const { apiKey, calendarIds } = calendarConfig();
    if (!apiKey || calendarIds.length < 2) throw new Error('Google Calendar の設定がありません');
    const months = await Promise.all(
      monthsBetween(today, until).flatMap((month) => calendarIds.map((id) => fetchMonth(id, month, apiKey, now))),
    );
    const { events, updated } = mergeMonths(months);
    return {
      state: 'ready',
      today,
      notices: buildNotices({ state: 'ready', events, updated }, today, until, locale),
      // いちばん古い応答の日時（どの予定表も、少なくともこの日時より後の内容）
      checkedAt: new Date(Math.min(...months.map((month) => month.fetchedAt))).toISOString(),
      updated,
    };
  } catch (error) {
    if (shouldKeepPreviousPage()) throw error;
    return { state: 'error', checkedAt: now.toISOString() };
  }
}
