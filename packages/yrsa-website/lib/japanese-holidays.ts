import type { Locale } from './i18n';

/**
 * 日本の祝日・休日の計算（「国民の祝日に関する法律」の現行の規定）
 *
 * 射撃場の休場日（月曜日、祝日の場合は祝日明けの最初の平日）を決めるために使う。
 * 春分の日・秋分の日は前年2月の官報で決まるため、天文計算の近似式で求める（2026年・2027年の公表日と一致）。
 * 法改正や一度限りの特例（例: 2019年・2020年・2021年の移動）は反映しないので、2026年以降を対象にする。
 */

/** YYYY-MM-DD の形の日付 */
export type DateKey = string;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toDateKey(year: number, month: number, day: number): DateKey {
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** DateKey を年・月・日に分ける */
export function parseDateKey(key: DateKey): { year: number; month: number; day: number } {
  const [year, month, day] = key.split('-').map(Number) as [number, number, number];
  return { year, month, day };
}

/** 曜日（0 = 日曜日 … 6 = 土曜日） */
export function weekdayOf(key: DateKey): number {
  const { year, month, day } = parseDateKey(key);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** 日付を days 日ずらす */
export function addDays(key: DateKey, days: number): DateKey {
  const { year, month, day } = parseDateKey(key);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return toDateKey(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

/** その月の第 n 月曜日の日 */
function nthMonday(year: number, month: number, n: number): number {
  const firstWeekday = weekdayOf(toDateKey(year, month, 1));
  return 1 + ((8 - firstWeekday) % 7) + 7 * (n - 1);
}

/** 春分日・秋分日の近似式（1980〜2099年） */
function equinoxDay(year: number, base: number): number {
  const elapsed = year - 1980;
  return Math.floor(base + 0.242194 * elapsed - Math.floor(elapsed / 4));
}

/** 「国民の祝日」（振替休日・国民の休日を除く） */
function nationalHolidays(year: number): [DateKey, string][] {
  const entries: [number, number, string][] = [
    [1, 1, '元日'],
    [1, nthMonday(year, 1, 2), '成人の日'],
    [2, 11, '建国記念の日'],
    [2, 23, '天皇誕生日'],
    [3, equinoxDay(year, 20.8431), '春分の日'],
    [4, 29, '昭和の日'],
    [5, 3, '憲法記念日'],
    [5, 4, 'みどりの日'],
    [5, 5, 'こどもの日'],
    [7, nthMonday(year, 7, 3), '海の日'],
    [8, 11, '山の日'],
    [9, nthMonday(year, 9, 3), '敬老の日'],
    [9, equinoxDay(year, 23.2488), '秋分の日'],
    [10, nthMonday(year, 10, 2), 'スポーツの日'],
    [11, 3, '文化の日'],
    [11, 23, '勤労感謝の日'],
  ];
  return entries.map(([month, day, name]) => [toDateKey(year, month, day), name]);
}

const cache = new Map<number, Map<DateKey, string>>();

/**
 * その年の祝日・休日（日付 → 名前）
 *
 * 振替休日: 祝日が日曜日に当たるとき、その後で最も近い祝日でない日。
 * 国民の休日: 前日と翌日が祝日である、祝日でない日。
 */
export function getJapaneseHolidays(year: number): ReadonlyMap<DateKey, string> {
  const cached = cache.get(year);
  if (cached) return cached;

  const holidays = new Map(nationalHolidays(year));
  const national = new Set(holidays.keys());

  for (const key of national) {
    if (weekdayOf(key) !== 0) continue;
    let substitute = addDays(key, 1);
    while (national.has(substitute)) substitute = addDays(substitute, 1);
    holidays.set(substitute, '振替休日');
  }

  for (const key of national) {
    const between = addDays(key, 1);
    if (!holidays.has(between) && national.has(addDays(key, 2))) holidays.set(between, '国民の休日');
  }

  const sorted = new Map([...holidays].sort(([a], [b]) => a.localeCompare(b)));
  cache.set(year, sorted);
  return sorted;
}

/** 祝日・休日の名前。祝日でなければ undefined */
export function getHolidayName(key: DateKey): string | undefined {
  return getJapaneseHolidays(parseDateKey(key).year).get(key);
}

/**
 * 祝日・休日の英語の名前（内閣府の「国民の祝日」の英語の案内の呼び方に合わせた）
 *
 * 日付の判定は日本語の名前で行い、英語のページで出すときだけ置き換える。
 */
const holidayNamesEn: Record<string, string> = {
  元日: "New Year's Day",
  成人の日: 'Coming of Age Day',
  建国記念の日: 'National Foundation Day',
  天皇誕生日: "Emperor's Birthday",
  春分の日: 'Vernal Equinox Day',
  昭和の日: 'Showa Day',
  憲法記念日: 'Constitution Memorial Day',
  みどりの日: 'Greenery Day',
  こどもの日: "Children's Day",
  海の日: 'Marine Day',
  山の日: 'Mountain Day',
  敬老の日: 'Respect for the Aged Day',
  秋分の日: 'Autumnal Equinox Day',
  スポーツの日: 'Sports Day',
  文化の日: 'Culture Day',
  勤労感謝の日: 'Labor Thanksgiving Day',
  振替休日: 'Substitute holiday',
  国民の休日: 'National holiday',
};

/** 祝日・休日の名前を、その言語で（英語の名前が無ければ日本語のまま） */
export function holidayNameIn(name: string, locale: Locale): string {
  return locale === 'en' ? (holidayNamesEn[name] ?? name) : name;
}
