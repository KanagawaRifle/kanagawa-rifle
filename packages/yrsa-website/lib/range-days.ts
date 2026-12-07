import type { Locale } from './i18n';
import { addDays, type DateKey, getHolidayName, parseDateKey, toDateKey, weekdayOf } from './japanese-holidays';

/**
 * 射撃場の営業日・休場日の判定（協会に確認、2026-12-05）
 *
 * - 毎週月曜日は休場。月曜日が祝日なら営業し、祝日明けの最初の平日を休場にする（例: 月火が祝日なら水曜日）。
 * - 月曜日以外の祝日は営業する。
 * - 年末年始（12月29日〜1月3日）は休場。
 *
 * 大会・教室で一般利用できない時間は Google カレンダーの予定で知らせるため、ここでは扱わない。
 */

/** 年末年始の休場期間（月・日） */
export const yearEndClosure = { start: { month: 12, day: 29 }, end: { month: 1, day: 3 } } as const;

export type ClosureReason = 'monday' | 'after-holiday' | 'year-end';

/** 休場の理由の表示（言語ごと） */
export const closureLabelTexts: Record<Locale, Record<ClosureReason, string>> = {
  ja: {
    monday: '月曜休場',
    'after-holiday': '祝日明けの休場',
    'year-end': '年末年始の休場',
  },
  en: {
    monday: 'Closed on Mondays',
    'after-holiday': 'Closed after a national holiday',
    'year-end': 'Closed for the New Year holidays',
  },
};

/**
 * 休場の理由の表示（日本語）
 *
 * 日ごとの状況（lib/range-schedule.ts の getDayStatus）は、休場の理由を予定のタイトルと同じく文字で持つので、日本語の語を入れる。
 * ほかの言語で出すときは localizeClosureReason で置き換える。
 */
export const closureLabels = closureLabelTexts.ja;

/**
 * 休場の理由の文字をその言語にする（通常の休場日の語だけを訳し、予定のタイトルはそのまま返す）
 *
 * 予定のタイトルは担当者が日本語で書くので訳さない。
 */
export function localizeClosureReason(reason: string, locale: Locale): string {
  const key = (Object.keys(closureLabels) as ClosureReason[]).find((closure) => closureLabels[closure] === reason);
  return key ? closureLabelTexts[locale][key] : reason;
}

const weekdayLabels: Record<Locale, readonly string[]> = {
  ja: ['日', '月', '火', '水', '木', '金', '土'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** 曜日の短い表示（日本語は「日」〜「土」の1文字、英語は Sun〜Sat） */
export function weekdayLabel(key: DateKey, locale: Locale): string {
  return weekdayLabels[locale][weekdayOf(key)]!;
}

/** 2026-12-05 → 12月5日 / Dec 5（曜日なし） */
export function formatMonthDayShort(key: DateKey, locale: Locale): string {
  const { month, day } = parseDateKey(key);
  return locale === 'ja' ? `${month}月${day}日` : `${monthNames[month - 1]!.slice(0, 3)} ${day}`;
}

/** 2026-12-05 → 2026年12月5日 / December 5, 2026 */
export function formatFullDate(key: DateKey, locale: Locale): string {
  const { year, month, day } = parseDateKey(key);
  return locale === 'ja' ? `${year}年${month}月${day}日` : `${monthNames[month - 1]} ${day}, ${year}`;
}

/** 2026-12-05 → 12月5日（土） / Sat, Dec 5 */
export function formatMonthDay(key: DateKey, locale: Locale): string {
  const weekday = weekdayLabel(key, locale);
  return locale === 'ja'
    ? `${formatMonthDayShort(key, locale)}（${weekday}）`
    : `${weekday}, ${formatMonthDayShort(key, locale)}`;
}

function isYearEnd(key: DateKey): boolean {
  const { month, day } = parseDateKey(key);
  return (
    (month === yearEndClosure.start.month && day >= yearEndClosure.start.day) ||
    (month === yearEndClosure.end.month && day <= yearEndClosure.end.day)
  );
}

/** 休場日ならその理由、営業日なら null */
export function getClosure(key: DateKey): ClosureReason | null {
  if (isYearEnd(key)) return 'year-end';
  if (getHolidayName(key)) return null;
  if (weekdayOf(key) === 1) return 'monday';
  // 前日から月曜日までさかのぼって、すべて祝日なら「祝日明けの最初の平日」
  for (let previous = addDays(key, -1); getHolidayName(previous); previous = addDays(previous, -1)) {
    if (weekdayOf(previous) === 1) return 'after-holiday';
  }
  return null;
}

/** key の翌日以降で最初の営業日 */
export function nextOpenDay(key: DateKey): DateKey {
  let next = addDays(key, 1);
  while (getClosure(next)) next = addDays(next, 1);
  return next;
}

export interface RangeDay {
  date: DateKey;
  closure: ClosureReason | null;
  holiday?: string;
}

/** key から count 日分の営業日・休場日 */
export function upcomingDays(key: DateKey, count: number): RangeDay[] {
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(key, index);
    const holiday = getHolidayName(date);
    return { date, closure: getClosure(date), ...(holiday && { holiday }) };
  });
}

/** 日本は夏時間がないので、UTC に9時間を足せば日本時間になる */
const JAPAN_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * 日本時間の日付と、0時からの経過分
 *
 * Intl.DateTimeFormat のタイムゾーン指定は初回の準備が重いので、時差の足し算で求める。
 */
export function toJapanTime(now: Date): { date: DateKey; minutes: number } {
  const japan = new Date(now.getTime() + JAPAN_OFFSET_MS);
  return {
    date: toDateKey(japan.getUTCFullYear(), japan.getUTCMonth() + 1, japan.getUTCDate()),
    minutes: japan.getUTCHours() * 60 + japan.getUTCMinutes(),
  };
}

/** 08:30 → 510（0時からの分） */
function toMinutes(time: string): number {
  const [hour, minute] = time.split(':').map(Number) as [number, number];
  return hour * 60 + minute;
}

export interface RangeHours {
  opens: string;
  closes: string;
  lastEntry: string;
  /** ビームライフル体験の受付時間 */
  beamRifle: { opens: string; closes: string };
}

export type RangePhase = 'closed' | 'before-open' | 'open' | 'entry-closed' | 'after-close';

/** ビームライフル体験の受付の状況（休場日は closed） */
export type BeamRiflePhase = 'closed' | 'before' | 'accepting' | 'ended';

export interface RangeStatus {
  date: DateKey;
  phase: RangePhase;
  closure: ClosureReason | null;
  beamRifle: BeamRiflePhase;
  /** 今日の受付が終わっている・休場のときの次の営業日 */
  nextOpen?: DateKey;
}

/** その時刻の営業状況 */
export function getRangeStatus(now: Date, hours: RangeHours): RangeStatus {
  const { date, minutes } = toJapanTime(now);
  const closure = getClosure(date);
  if (closure) return { date, phase: 'closed', closure, beamRifle: 'closed', nextOpen: nextOpenDay(date) };

  const beamRifle: BeamRiflePhase =
    minutes < toMinutes(hours.beamRifle.opens)
      ? 'before'
      : minutes < toMinutes(hours.beamRifle.closes)
        ? 'accepting'
        : 'ended';
  if (minutes < toMinutes(hours.opens)) return { date, phase: 'before-open', closure, beamRifle };
  if (minutes < toMinutes(hours.lastEntry)) return { date, phase: 'open', closure, beamRifle };
  const nextOpen = nextOpenDay(date);
  if (minutes < toMinutes(hours.closes)) return { date, phase: 'entry-closed', closure, beamRifle, nextOpen };
  return { date, phase: 'after-close', closure, beamRifle, nextOpen };
}

interface SpecialHours {
  '@type': 'OpeningHoursSpecification';
  opens: string;
  closes: string;
  validFrom: DateKey;
  validThrough: DateKey;
}

/**
 * 通常の営業時間（火〜日）と異なる日の構造化データ
 *
 * Google の LocalBusiness の書き方に合わせ、休場は opens・closes を "00:00" にして期間を validFrom・validThrough で示す。
 * 祝日の月曜日は営業日として、祝日明けの平日と年末年始は休場として、from から days 日分を出す。
 */
export function specialOpeningHours(from: DateKey, days: number, hours: { opens: string; closes: string }) {
  const entries: SpecialHours[] = [];
  const closed = (validFrom: DateKey, validThrough: DateKey): SpecialHours => ({
    '@type': 'OpeningHoursSpecification',
    opens: '00:00',
    closes: '00:00',
    validFrom,
    validThrough,
  });

  for (const day of upcomingDays(from, days)) {
    const previous = entries.at(-1);
    if (day.closure === 'year-end') {
      // 続く年末年始は1つの期間にまとめる
      if (previous && previous.opens === '00:00' && isYearEnd(previous.validThrough)) {
        if (addDays(previous.validThrough, 1) === day.date) {
          previous.validThrough = day.date;
          continue;
        }
      }
      entries.push(closed(day.date, day.date));
    } else if (day.closure === 'after-holiday') {
      entries.push(closed(day.date, day.date));
    } else if (!day.closure && weekdayOf(day.date) === 1) {
      entries.push({
        '@type': 'OpeningHoursSpecification',
        opens: hours.opens,
        closes: hours.closes,
        validFrom: day.date,
        validThrough: day.date,
      });
    }
  }
  return entries;
}
