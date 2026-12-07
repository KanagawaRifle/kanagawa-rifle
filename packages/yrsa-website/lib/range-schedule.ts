import type { Locale } from './i18n';
import { addDays, type DateKey, getHolidayName, parseDateKey } from './japanese-holidays';
import { closureLabels, formatMonthDayShort, getClosure, localizeClosureReason, toJapanTime } from './range-days';
import { formatTime, openingHours, scheduleRules } from './shooting-range';

/**
 * 射撃場の日ごとの利用可否（施設の開場・一般練習・ビームライフル体験）
 *
 * 情報源は Google カレンダーの2つの予定表（射撃場の予定表と協会の予定表）だけにする。
 * 担当者は予定表を1か所書き換えれば、施設トップ・週間の帯・月の予定表・体験のページの表示がそろって変わる。
 *
 * 判定の順（臨時の変更が通常の予定より先）:
 * 1. タイトルに「休場」「定休日」がある予定の日は休場。時刻のある予定なら、その時間だけ休止する。
 *    「臨時開場」の予定があれば、通常の休場日でも開場する。
 * 2. 予定表に無くても、月曜日・祝日明けの平日・年末年始は通常の休場日（lib/range-days.ts）。
 * 3. 開場日に予定があり、説明に「一般練習：」「ビーム体験：」の行があれば、その内容（時間帯・不可・確認中）に従う。
 * 4. 説明に行のない予定（大会など）がある日は「確認中」。大会名だけで終日貸切とも、利用できるとも決めない。
 *    ただし、一般利用を止めない定例の予定（射撃教室）は通常どおりとし、混雑の注意を添える。
 * 5. 予定のない開場日は通常どおり。
 *
 * 予定表を読み込めないときは、通常の休場日だけを示し、一般練習・体験は「予定を確認できません」とする。
 */

export type ServiceKey = 'general' | 'beam';

/** 一般練習・ビーム体験の呼び名（言語ごと） */
export const serviceLabels: Record<Locale, Record<ServiceKey, string>> = {
  ja: { general: '一般練習', beam: 'ビーム体験' },
  en: { general: 'Practice', beam: 'Beam rifle' },
};

/** 0時からの分で表す時間帯（to は含まない） */
export interface TimeWindow {
  from: number;
  to: number;
}

/** 08:30 → 510 */
export function toMinutes(time: string): number {
  const [hour, minute] = time.split(':').map(Number) as [number, number];
  return hour * 60 + minute;
}

/** 510 → 8:30 */
export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

const NOON = 12 * 60;
const DAY_MINUTES = 24 * 60;

/** 通常の時間帯。一般練習は開場時間、ビーム体験は受付時間 */
export const regularWindows: Record<ServiceKey, TimeWindow> = {
  general: { from: toMinutes(openingHours.opens), to: toMinutes(openingHours.closes) },
  beam: { from: toMinutes(openingHours.beamRifle.opens), to: toMinutes(openingHours.beamRifle.closes) },
};

const lastEntry = toMinutes(openingHours.lastEntry);

// ─── 予定 ───────────────────────────────────────────────

/** 予定表の1件（日本時間に直したもの） */
export interface ScheduleEvent {
  id: string;
  title: string;
  /** 説明の文字（HTML のタグを除き、改行で区切ったもの） */
  description: string;
  /** 説明の HTML（表示するときは sanitizeHtml を通す） */
  descriptionHtml: string;
  location: string;
  /** 予定のある最初の日と最後の日（最後の日を含む） */
  startDate: DateKey;
  endDate: DateKey;
  /** 時刻のある予定の、最初の日の開始と最後の日の終了（0時からの分）。終日の予定にはない */
  startMinutes?: number;
  endMinutes?: number;
  /** 予定を作った日時（ISO 8601）。お知らせの掲載日に使う */
  created?: string;
  /** 予定の最終更新（ISO 8601） */
  updated?: string;
  /** Google カレンダーで予定を開く URL */
  url?: string;
}

/** Google Calendar API（events.list）の項目のうち使うもの */
export interface GoogleCalendarItem {
  id?: string;
  status?: string;
  summary?: string;
  description?: string;
  location?: string;
  start?: { date?: string; dateTime?: string };
  end?: { date?: string; dateTime?: string };
  created?: string;
  updated?: string;
  htmlLink?: string;
}

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** 文字参照（&amp; &#65306; &#xFF1A; など）を文字に戻す。範囲外の番号はそのまま残す */
function decodeEntities(text: string): string {
  return text.replace(/&(#\d+|#x[\da-f]+|\w+);/gi, (match, name: string) => {
    if (name.startsWith('#')) {
      const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return entities[name.toLowerCase()] ?? match;
  });
}

/** 行を分けるタグ（< と > の間の文字で見る）。改行にする */
const lineBreakTag = /^\/?(br|p|div|li|ul|ol|h\d)\b/i;
const anchorStartTag = /^a\b/i;
const anchorEndTag = /^\/a\b/i;
const hrefAttribute = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;

/** 説明の1行（文字と、その行にあるリンク） */
export interface DescriptionLine {
  text: string;
  /** a 要素の href（文字参照を戻したもの）と、リンクの文字 */
  links: { href: string; text: string }[];
}

/**
 * 予定の説明の HTML を行に分け、行ごとに文字とリンクを取り出す（Google カレンダーの画面で書いた説明は HTML になる）
 *
 * 結果は文字として使い、HTML としては使わない。
 * タグは正規表現で消さずに1字ずつ読んで落とす。正規表現では、閉じていない「<script」のような断片が残る。
 * API で書いた説明は HTML ではなく改行で区切った文字なので、改行でも行を分ける。
 */
export function descriptionLines(html: string): DescriptionLine[] {
  const lines: DescriptionLine[] = [];
  let raw = '';
  let links: { href: string; start: number; end: number }[] = [];
  // 開いているリンク（href と、リンクの文字が始まる位置）
  let anchor: { href: string; start: number } | undefined;
  // 読んでいるタグの中身。タグの外では undefined
  let tag: string | undefined;

  const closeAnchor = () => {
    if (anchor) links.push({ ...anchor, end: raw.length });
    anchor = undefined;
  };
  const endLine = () => {
    // 行をまたぐリンクは、行の終わりで閉じる（次の行の文字はリンクの文字にしない）
    const open = anchor;
    closeAnchor();
    const text = decodeEntities(raw).trim();
    const lineLinks = links.map((link) => ({
      href: decodeEntities(link.href).trim(),
      text: decodeEntities(raw.slice(link.start, link.end)).trim(),
    }));
    if (text || lineLinks.length > 0) lines.push({ text, links: lineLinks });
    raw = '';
    links = [];
    if (open) anchor = { href: open.href, start: 0 };
  };

  for (const char of html) {
    if (tag === undefined) {
      if (char === '<') tag = '';
      else if (char === '\n') endLine();
      else raw += char;
    } else if (char === '>') {
      if (lineBreakTag.test(tag)) endLine();
      else if (anchorStartTag.test(tag)) {
        closeAnchor();
        const href = hrefAttribute.exec(tag);
        if (href) anchor = { href: href[1] ?? href[2] ?? href[3] ?? '', start: raw.length };
      } else if (anchorEndTag.test(tag)) closeAnchor();
      tag = undefined;
    } else {
      tag += char;
    }
  }
  endLine();
  return lines;
}

/**
 * 予定の説明の HTML を、行に分けた文字にする
 *
 * 文字参照の改行（&#10;）も行の区切りにし、空の行は除く。
 */
export function htmlToText(html: string): string {
  return descriptionLines(html)
    .flatMap((line) => line.text.split('\n'))
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

/** API の項目を ScheduleEvent にする。取り消された予定や日付のない予定は null */
export function fromGoogleItem(item: GoogleCalendarItem): ScheduleEvent | null {
  if (item.status === 'cancelled' || !item.start || !item.end) return null;
  const base = {
    id: item.id ?? '',
    title: (item.summary ?? '').trim() || '（タイトルなし）',
    description: htmlToText(item.description ?? ''),
    descriptionHtml: item.description ?? '',
    location: (item.location ?? '').trim(),
    ...(item.created && { created: item.created }),
    ...(item.updated && { updated: item.updated }),
    ...(item.htmlLink && { url: item.htmlLink }),
  };
  if (item.start.date && item.end.date) {
    // 終日の予定の end.date は翌日（その日を含まない）
    const endDate = item.end.date > item.start.date ? addDays(item.end.date, -1) : item.start.date;
    return { ...base, startDate: item.start.date, endDate };
  }
  if (item.start.dateTime && item.end.dateTime) {
    const start = toJapanTime(new Date(item.start.dateTime));
    let end = toJapanTime(new Date(item.end.dateTime));
    // 0時ちょうどに終わる予定は、前の日の24時までとする
    if (end.minutes === 0 && end.date > start.date) end = { date: addDays(end.date, -1), minutes: DAY_MINUTES };
    return { ...base, startDate: start.date, endDate: end.date, startMinutes: start.minutes, endMinutes: end.minutes };
  }
  return null;
}

/** その日にかかる予定 */
export function eventsOn(events: readonly ScheduleEvent[], date: DateKey): ScheduleEvent[] {
  return events.filter((event) => event.startDate <= date && date <= event.endDate);
}

/** その日の予定の時間帯（終日なら null） */
export function eventWindowOn(event: ScheduleEvent, date: DateKey): TimeWindow | null {
  if (event.startMinutes === undefined || event.endMinutes === undefined) return null;
  return {
    from: date === event.startDate ? event.startMinutes : 0,
    to: date === event.endDate ? event.endMinutes : DAY_MINUTES,
  };
}

// ─── 説明の行の読み取り ─────────────────────────────────

/**
 * 説明に書いた一般練習・ビーム体験の内容を読んだ結果
 *
 * - regular: 通常どおり
 * - windows: 利用できる時間帯（空なら終日利用できない）
 * - after-event: 大会が終わった後から利用できる（expected は見込みの時刻）
 * - pending: 確認中（読めない書き方も確認中にする）
 */
export type ParsedValue =
  | { kind: 'regular' }
  | { kind: 'windows'; windows: TimeWindow[] }
  | { kind: 'after-event'; expected?: number }
  | { kind: 'pending' };

/** 全角の数字・記号を半角に、波ダッシュの類を「〜」にそろえ、空白を除く */
function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[~～〜]/g, '〜')
    .replace(/\s+/g, '');
}

const TIME = String.raw`(\d{1,2})(?::(\d{2})|時(?:(\d{1,2})分|(半))?)`;
const betweenRe = new RegExp(`${TIME}(?:〜|-|から)${TIME}(?:まで)?`, 'g');
const fromRe = new RegExp(`${TIME}(?:〜|から|以降|より)`, 'g');
const toRe = new RegExp(`〜${TIME}|${TIME}まで`, 'g');

function timeOf(match: (string | undefined)[], offset: number): number {
  const hour = Number(match[offset]);
  const minute = match[offset + 3] ? 30 : Number(match[offset + 1] ?? match[offset + 2] ?? 0);
  return hour * 60 + minute;
}

const pendingWords = /確認中|未定|未確定|調整中/;
const afterEventWords = /終了後/;
const negativeWords = /不可|休止|中止|できない|できません|貸切|貸し切り|閉鎖|^なし$/;
const positiveWords = /通常|制限なし|^可$|利用可|できます/;

function clamp(window: TimeWindow, regular: TimeWindow): TimeWindow | null {
  const from = Math.max(window.from, regular.from);
  const to = Math.min(window.to, regular.to);
  return from < to ? { from, to } : null;
}

/** 時間帯の和を、開始の早い順に重なりなく並べる */
function union(windows: readonly TimeWindow[]): TimeWindow[] {
  const sorted = [...windows].sort((a, b) => a.from - b.from);
  const merged: TimeWindow[] = [];
  for (const window of sorted) {
    const last = merged.at(-1);
    if (last && window.from <= last.to) last.to = Math.max(last.to, window.to);
    else merged.push({ ...window });
  }
  return merged;
}

/** windows から remove の時間帯を除く */
function subtract(windows: readonly TimeWindow[], remove: readonly TimeWindow[]): TimeWindow[] {
  let result = [...windows];
  for (const cut of remove) {
    result = result.flatMap((window) => {
      if (cut.to <= window.from || window.to <= cut.from) return [window];
      const pieces: TimeWindow[] = [];
      if (window.from < cut.from) pieces.push({ from: window.from, to: cut.from });
      if (cut.to < window.to) pieces.push({ from: cut.to, to: window.to });
      return pieces;
    });
  }
  return result;
}

/** 2つの時間帯の一覧の共通部分 */
function intersect(a: readonly TimeWindow[], b: readonly TimeWindow[]): TimeWindow[] {
  return a.flatMap((x) =>
    b.flatMap((y) => {
      const from = Math.max(x.from, y.from);
      const to = Math.min(x.to, y.to);
      return from < to ? [{ from, to }] : [];
    }),
  );
}

/** 文の中の時間帯を読む。読めない時刻が残れば null */
function extractWindows(clause: string, regular: TimeWindow): TimeWindow[] | null {
  const windows: TimeWindow[] = [];
  let rest = clause;
  rest = rest.replace(betweenRe, (...match: string[]) => {
    windows.push({ from: timeOf(match, 1), to: timeOf(match, 5) });
    return '＃';
  });
  rest = rest.replace(fromRe, (...match: string[]) => {
    windows.push({ from: timeOf(match, 1), to: regular.to });
    return '＃';
  });
  rest = rest.replace(toRe, (...match: string[]) => {
    const offset = match[1] ? 1 : 5;
    windows.push({ from: regular.from, to: timeOf(match, offset) });
    return '＃';
  });
  if (/午前/.test(rest)) windows.push({ from: regular.from, to: NOON });
  if (/午後/.test(rest)) windows.push({ from: NOON, to: regular.to });
  // 時刻が残っている（「13時再開」のように向きが分からない）なら読めない
  if (new RegExp(TIME).test(rest)) return null;
  return windows.flatMap((window) => clamp(window, regular) ?? []);
}

/**
 * 説明の1行の内容（「13:00から」「午前のみ休止」「大会終了後から」など）を読む
 *
 * 文を「、」で区切り、「不可」「休止」などを含む文の時間帯は除き、それ以外の文の時間帯を利用できる時間とする。
 */
export function parseServiceValue(value: string, regular: TimeWindow): ParsedValue {
  const text = normalize(value);
  if (!text || pendingWords.test(text)) return { kind: 'pending' };
  if (afterEventWords.test(text)) {
    const time = new RegExp(TIME).exec(text);
    return time ? { kind: 'after-event', expected: timeOf([...time], 1) } : { kind: 'after-event' };
  }
  const hasTime = new RegExp(TIME).test(text) || /午前|午後/.test(text);
  if (!hasTime) {
    // 「不可」と「可」の両方に読める書き方は、どちらとも決めずに確認中にする
    const negative = negativeWords.test(text);
    const positive = positiveWords.test(text);
    if (negative && !positive) return { kind: 'windows', windows: [] };
    if (positive && !negative) return { kind: 'regular' };
    return { kind: 'pending' };
  }

  const positive: TimeWindow[] = [];
  const negative: TimeWindow[] = [];
  let hasPositiveClause = false;
  for (const clause of text.split(/[、,。;；]/).filter(Boolean)) {
    const windows = extractWindows(clause, regular);
    if (windows === null) return { kind: 'pending' };
    if (negativeWords.test(clause)) negative.push(...windows);
    else if (windows.length > 0 || /午前|午後|\d/.test(clause)) {
      hasPositiveClause = true;
      positive.push(...windows);
    }
  }
  const base = hasPositiveClause ? union(positive) : [regular];
  return { kind: 'windows', windows: subtract(base, union(negative)) };
}

const serviceKeyPattern = '(一般練習|一般利用|個人練習|ビームライフル体験|ビーム体験|体験)';
const lineRe = new RegExp(
  String.raw`^(?:(\d{1,2})(?:/|月)(\d{1,2})日?(?:\([^)]*\))?)?(?:【${serviceKeyPattern}】:?|${serviceKeyPattern}:)(.*)$`,
);

function serviceOfKey(key: string): ServiceKey {
  return /体験/.test(key) ? 'beam' : 'general';
}

/** 説明の行のうち、一般練習・ビーム体験の可否を書いた行 */
export interface ServiceLine {
  service: ServiceKey;
  /** 「12/6 一般練習：…」のように日付を付けた行の月・日 */
  month?: number;
  day?: number;
  value: string;
}

/** 説明から、一般練習・ビーム体験の行を取り出す */
export function parseServiceLines(description: string): ServiceLine[] {
  return description.split('\n').flatMap((line) => {
    const match = lineRe.exec(normalize(line));
    if (!match) return [];
    const key = match[3] ?? match[4]!;
    return [
      {
        service: serviceOfKey(key),
        ...(match[1] && { month: Number(match[1]), day: Number(match[2]) }),
        value: match[5] ?? '',
      },
    ];
  });
}

/** その日のその項目について書いた行（日付付きの行があればそれを、なければ日付のない行を使う） */
function lineFor(lines: readonly ServiceLine[], service: ServiceKey, date: DateKey): ServiceLine | undefined {
  const { month, day } = parseDateKey(date);
  const own = lines.filter((line) => line.service === service);
  return own.find((line) => line.month === month && line.day === day) ?? own.find((line) => line.month === undefined);
}

/** その日のその予定に書かれた一般練習・ビーム体験の内容（書かれた文のまま） */
export function serviceValuesOn(event: ScheduleEvent, date: DateKey): Partial<Record<ServiceKey, string>> {
  const lines = parseServiceLines(event.description);
  const values: Partial<Record<ServiceKey, string>> = {};
  for (const service of ['general', 'beam'] as const) {
    const line = lineFor(lines, service, date);
    if (line) values[service] = line.value;
  }
  return values;
}

// ─── 予定の種類 ─────────────────────────────────────────

/** お知らせの予定のタイトルの頭（「お知らせ：駐車場の工事」「【お知らせ】…」） */
const noticePrefix = /^(?:【お知らせ】|お知らせ[:：]\s*)/;

/** 担当者が「お知らせ」として載せた予定か */
export function isNotice(event: ScheduleEvent): boolean {
  return noticePrefix.test(event.title.normalize('NFKC').replace(/^\s+/, ''));
}

/** お知らせのタイトルから頭の「お知らせ：」を除く */
export function noticeTitle(event: ScheduleEvent): string {
  return event.title.replace(/^\s*(?:【お知らせ】|お知らせ[:：]\s*)/, '');
}

/**
 * 予定の種類
 *
 * - closure: 休場（タイトルに「休場」「定休日」）
 * - opening: 臨時開場
 * - notice: お知らせ（タイトルが「お知らせ：」で始まり、可否の行がない）。一般利用には影響しない
 * - class: 一般利用を止めない定例の予定（射撃教室）
 * - offsite: 射撃場の外で開く予定（場所が射撃場でない、またはタイトルにほかの射撃場の名前）
 * - event: そのほか（大会など）。説明に可否の行がなければ確認中
 *
 * 「お知らせ：臨時休場」のように休場・臨時開場の語があれば、お知らせでも休場・開場として扱う。
 * お知らせに「一般練習：」などの行があれば、その内容どおりに可否を変える（event として扱う）。
 */
export type EventKind = 'closure' | 'opening' | 'notice' | 'class' | 'offsite' | 'event';

export function eventKind(event: ScheduleEvent): EventKind {
  if (/臨時開場/.test(event.title)) return 'opening';
  if (/休場|定休日|休館/.test(event.title)) return 'closure';
  const hasLines = parseServiceLines(event.description).length > 0;
  if (isNotice(event)) return hasLines ? 'event' : 'notice';
  if (event.location && !scheduleRules.venuePattern.test(event.location)) return 'offsite';
  if (scheduleRules.otherVenues.some((venue) => event.title.includes(venue))) return 'offsite';
  if (scheduleRules.classPattern.test(event.title) && !hasLines) return 'class';
  return 'event';
}

// ─── 日ごとの状況 ───────────────────────────────────────

/**
 * 判断の根拠
 *
 * - regular: 通常の予定（予定表に変更がない）
 * - changed: 予定表で確かめた変更（臨時休場・時間の制限・大会の日の可否）
 * - pending: 予定はあるが、利用できるかは確認中
 * - failed: 予定表を読み込めなかった
 * - loading: 予定表を読み込んでいる
 */
export type Basis = 'regular' | 'changed' | 'pending' | 'failed' | 'loading';

export interface ServiceStatus {
  basis: Basis;
  /** 利用できる時間帯。空なら終日利用できない（pending・failed・loading では通常の時間帯を参考に入れる） */
  windows: TimeWindow[];
  /** 大会終了後から利用できる（expected は見込みの時刻、未定なら undefined） */
  afterEvent?: { expected?: number };
  /** 変更や確認中の理由になった予定のタイトル */
  reasons: string[];
  /** 混雑などの注意 */
  note?: string;
}

export interface FacilityStatus {
  open: boolean;
  basis: Basis;
  /** 休場の理由（定休日・臨時休場など） */
  reason?: string;
  /** 時刻のある休場（例: 13:00から臨時休場） */
  closedWindows?: TimeWindow[];
}

export interface DayEvent {
  event: ScheduleEvent;
  kind: EventKind;
}

export interface DayStatus {
  date: DateKey;
  holiday?: string;
  facility: FacilityStatus;
  general: ServiceStatus;
  beam: ServiceStatus;
  /** その日にかかる予定（射撃場の外の予定も含む） */
  events: DayEvent[];
}

export type ScheduleSnapshot =
  | { state: 'loading' }
  | { state: 'error' }
  | {
      state: 'ready';
      events: readonly ScheduleEvent[];
      /** 予定表の最終更新（2つの予定表のうち新しい方、ISO 8601） */
      updated: string | null;
    };

function serviceStatus(basis: Basis, windows: TimeWindow[], reasons: string[] = []): ServiceStatus {
  return { basis, windows, reasons };
}

/** 一般練習・ビーム体験の、予定ごとの状況をまとめる。終日不可 > 確認中 > 大会終了後 > 時間帯の共通部分 の順に強い */
function combine(service: ServiceKey, date: DateKey, events: readonly ScheduleEvent[]): ServiceStatus | null {
  const regular = regularWindows[service];
  const parsed = events.map((event) => {
    const line = lineFor(parseServiceLines(event.description), service, date);
    return { event, value: line ? parseServiceValue(line.value, regular) : ({ kind: 'pending' } as const) };
  });
  if (parsed.length === 0) return null;

  const titles = (kinds: ParsedValue['kind'][], predicate: (value: ParsedValue) => boolean = () => true) =>
    parsed
      .filter(({ value }) => kinds.includes(value.kind) && predicate(value))
      .map(({ event }) => event.title)
      .filter((title, index, all) => all.indexOf(title) === index);

  const closed = titles(['windows'], (value) => value.kind === 'windows' && value.windows.length === 0);
  if (closed.length > 0) return serviceStatus('changed', [], closed);

  const pending = titles(['pending']);
  if (pending.length > 0) return serviceStatus('pending', [regular], pending);

  const after = parsed.flatMap(({ value }) => (value.kind === 'after-event' ? [value] : []));
  if (after.length > 0) {
    const expected = after.every((value) => value.expected !== undefined)
      ? Math.max(...after.map((value) => value.expected!))
      : undefined;
    return {
      ...serviceStatus('changed', [], titles(['after-event'])),
      afterEvent: expected === undefined ? {} : { expected },
    };
  }

  let windows: TimeWindow[] = [regular];
  for (const { value } of parsed) if (value.kind === 'windows') windows = intersect(windows, value.windows);
  return serviceStatus('changed', windows, titles(['windows', 'regular']));
}

/**
 * その日の施設・一般練習・ビーム体験の状況
 *
 * @param schedule 予定表の読み込み状況と予定（同じ予定を、施設トップ・週間の帯・月の予定表・体験のページで使う）
 */
export function getDayStatus(date: DateKey, schedule: ScheduleSnapshot): DayStatus {
  const holiday = getHolidayName(date);
  const ruleClosure = getClosure(date);
  const base = { date, ...(holiday && { holiday }) };

  if (schedule.state !== 'ready') {
    const basis: Basis = schedule.state === 'error' ? 'failed' : 'loading';
    const facility: FacilityStatus = ruleClosure
      ? { open: false, basis, reason: closureLabels[ruleClosure] }
      : { open: true, basis };
    const service = (key: ServiceKey) => serviceStatus(basis, ruleClosure ? [] : [regularWindows[key]]);
    return { ...base, facility, general: service('general'), beam: service('beam'), events: [] };
  }

  const dayEvents = eventsOn(schedule.events, date).map((event) => ({ event, kind: eventKind(event) }));
  const opening = dayEvents.find(({ kind }) => kind === 'opening');
  const closures = dayEvents.filter(({ kind }) => kind === 'closure');
  const allDayClosure = closures.find(({ event }) => !eventWindowOn(event, date));

  // 1. 休場（臨時の休場は通常の予定より先に見る。臨時開場は通常の休場日だけを打ち消す）
  let facility: FacilityStatus;
  if (allDayClosure) {
    // 通常の休場日に重なる休場の予定（定休日・年末年始休場など）は通常の予定として扱う
    facility = ruleClosure
      ? { open: false, basis: 'regular', reason: closureLabels[ruleClosure] }
      : { open: false, basis: 'changed', reason: allDayClosure.event.title };
  } else if (ruleClosure && !opening) {
    facility = { open: false, basis: 'regular', reason: closureLabels[ruleClosure] };
  } else {
    const closedWindows = closures.flatMap(({ event }) => eventWindowOn(event, date) ?? []);
    facility = {
      open: true,
      basis: opening || closedWindows.length > 0 ? 'changed' : 'regular',
      ...(closedWindows.length > 0 && {
        reason: closures.map(({ event }) => event.title).join('・'),
        closedWindows: union(closedWindows),
      }),
    };
  }

  if (!facility.open) {
    const closed = serviceStatus(facility.basis, [], facility.reason ? [facility.reason] : []);
    return { ...base, facility, general: closed, beam: { ...closed }, events: dayEvents };
  }

  // 2. 一般練習・ビーム体験
  const affecting = dayEvents.filter(({ kind }) => kind === 'event').map(({ event }) => event);
  const hasClass = dayEvents.some(({ kind }) => kind === 'class');
  const service = (key: ServiceKey): ServiceStatus => {
    const fromEvents = combine(key, date, affecting);
    let status =
      fromEvents ?? serviceStatus(facility.basis, [regularWindows[key]], opening ? [opening.event.title] : []);
    if (facility.closedWindows && status.basis !== 'pending') {
      status = {
        ...status,
        basis: 'changed',
        windows: subtract(status.windows, facility.closedWindows),
        reasons: [...status.reasons, facility.reason!],
      };
    }
    if (key === 'general' && hasClass) status = { ...status, note: scheduleRules.classNote };
    return status;
  };

  return { ...base, facility, general: service('general'), beam: service('beam'), events: dayEvents };
}

// ─── 表示の文 ───────────────────────────────────────────

function isRegular(service: ServiceKey, windows: readonly TimeWindow[]): boolean {
  const regular = regularWindows[service];
  return windows.length === 1 && windows[0]!.from === regular.from && windows[0]!.to === regular.to;
}

/** 状況の分類。色や記号に頼らず、文字の見出しにも使う */
export type StatusTone = 'available' | 'limited' | 'unavailable' | 'pending' | 'unknown';

/** マスに出す一語の種類。休場日は closed、施設が開いていて一般練習・ビーム体験とも通常どおりなら open、ほかは状況の分類 */
export type DayShortKey = 'open' | 'closed' | StatusTone;

/** その日の見出しの一語の種類（dayHeadline） */
export type DayHeadline = 'closed' | 'unavailable' | 'limited' | 'pending' | 'open' | 'loading' | 'unknown';

/**
 * 予定表の判定を文にするときの言葉（言語ごと）
 *
 * 日本語の文は、以前から画面に出している文と同じ（テストが文を確かめている）。
 * 予定のタイトル（大会名など）は担当者が日本語で書くので、どの言語でもそのまま埋め込む。
 */
interface SchedulePhrases {
  /** 両方の項目が同じ答えのときの項目名（「一般練習・ビーム体験とも」） */
  bothServices: string;
  /** 一般練習・ビーム体験を一文に続けるときの項目名（「一般練習は」「、ビーム体験は」） */
  serviceParts: Record<ServiceKey, string>;
  /** 通常の時間（「8:30〜21:00（最終受付 20:00）」「受付 9:00〜15:00」） */
  regularText: Record<ServiceKey, string>;
  closedDay: string;
  loading: string;
  failed: (regular: string) => string;
  pending: string;
  afterEventUnknown: string;
  afterEvent: (time: string) => string;
  closedAllDay: string;
  regular: (hours: string) => string;
  regularChanged: (hours: string) => string;
  windows: (windows: string) => string;
  morningOnly: string;
  afternoonOnly: string;
  until: (time: string) => string;
  from: (time: string) => string;
  between: (from: string, to: string) => string;
  windowSeparator: string;
  shortLabels: Record<DayShortKey, string>;
  headlines: Record<DayHeadline, string>;
  basis: Record<Basis, string>;
  reasonSeparator: string;
  /** 予定があっても通常どおりの種目に添える一言（「講習会あり」） */
  withEvent: (reasons: string) => string;
  /** 利用を止めた・限った種目に添える一言（「冬季ランクリスト競技会のため」） */
  dueTo: (reasons: string) => string;
  receptionClosed: string;
  pastHours: string;
  receptionClosedOpenUntil: (to: string) => string;
  openUntilLastEntry: (to: string, lastEntry: string) => string;
  acceptingUntil: (to: string) => string;
  openUntil: (to: string) => string;
  /** 「本日は13:00から利用可（17:00まで）」。until は「（17:00まで）」の部分（無ければ空） */
  todayFrom: (service: ServiceKey, from: string, until: string) => string;
  resumeFrom: (from: string, until: string) => string;
  untilSuffix: (to: string) => string;
  updated: (date: string, time: string) => string;
  allDay: string;
  /** 射撃教室のある日の一般練習に添える混雑の注意（scheduleRules.classNote） */
  classNote: string;
}

const lastEntryLabel = formatTime(openingHours.lastEntry);
const generalHours = `${formatTime(openingHours.opens)}〜${formatTime(openingHours.closes)}`;
const beamHours = `${formatTime(openingHours.beamRifle.opens)}〜${formatTime(openingHours.beamRifle.closes)}`;
/** 英語の時間の範囲は en dash でつなぐ（8:30–21:00） */
const enRange = (text: string) => text.replace('〜', '–');

const schedulePhrases: Record<Locale, SchedulePhrases> = {
  ja: {
    bothServices: `${serviceLabels.ja.general}・${serviceLabels.ja.beam}とも`,
    serviceParts: { general: `${serviceLabels.ja.general}は`, beam: `、${serviceLabels.ja.beam}は` },
    regularText: { general: `${generalHours}（最終受付 ${lastEntryLabel}）`, beam: `受付 ${beamHours}` },
    closedDay: '休場日のため利用不可',
    loading: '予定を確認しています',
    failed: (regular) => `予定を確認できません（通常は ${regular}）`,
    pending: '確認中',
    afterEventUnknown: '大会終了後から利用可（終了時刻は未定）',
    afterEvent: (time) => `大会終了後から利用可（${time}ごろの見込み）`,
    closedAllDay: '終日利用不可',
    regular: (hours) => `利用可 ${hours}`,
    regularChanged: (hours) => `通常どおり利用可 ${hours}`,
    windows: (windows) => `${windows}利用可`,
    morningOnly: '午前のみ（12:00まで）',
    afternoonOnly: '午後のみ（12:00から）',
    until: (time) => `${time}まで`,
    from: (time) => `${time}から`,
    between: (from, to) => `${from}〜${to}`,
    windowSeparator: '、',
    shortLabels: {
      open: '開場',
      closed: '休場',
      available: '利用可',
      limited: '制限あり',
      unavailable: '利用不可',
      pending: '確認中',
      unknown: '未確認',
    },
    headlines: {
      closed: '休場日',
      unavailable: '利用不可',
      limited: '制限あり',
      pending: '確認中',
      open: '開場日',
      loading: '読み込み中',
      unknown: '未確認',
    },
    basis: {
      regular: '通常どおり',
      changed: '通常と異なる予定あり',
      pending: '利用できる時間を確認中',
      failed: '予定表を読み込めませんでした',
      loading: '予定表を読み込んでいます',
    },
    reasonSeparator: '・',
    withEvent: (reasons) => `${reasons}あり`,
    dueTo: (reasons) => `${reasons}のため`,
    receptionClosed: '本日の受付は終了しました',
    pastHours: '本日の受付時間を過ぎました',
    receptionClosedOpenUntil: (to) => `本日の受付は終了しました（${to}まで開場）`,
    openUntilLastEntry: (to, lastEntry) => `利用できます（${to}まで・最終受付 ${lastEntry}）`,
    acceptingUntil: (to) => `受付中（${to}まで）`,
    openUntil: (to) => `利用できます（${to}まで）`,
    todayFrom: (service, from, until) => `本日は${from}から${service === 'beam' ? '受付' : '利用可'}${until}`,
    resumeFrom: (from, until) => `${from}から再開${until}`,
    untilSuffix: (to) => `（${to}まで）`,
    updated: (date, time) => `${date} ${time}`,
    allDay: '終日',
    classNote: scheduleRules.classNote,
  },
  en: {
    bothServices: `${serviceLabels.en.general} & ${serviceLabels.en.beam.toLowerCase()}`,
    serviceParts: {
      general: `${serviceLabels.en.general}: `,
      beam: `; ${serviceLabels.en.beam.toLowerCase()}: `,
    },
    regularText: {
      general: `${enRange(generalHours)} (last entry ${lastEntryLabel})`,
      beam: `check-in ${enRange(beamHours)}`,
    },
    closedDay: 'Not available (closed day)',
    loading: 'Checking the schedule',
    failed: (regular) => `Could not check the schedule (usually ${regular})`,
    pending: 'To be confirmed',
    afterEventUnknown: 'Available after the event (end time not set)',
    afterEvent: (time) => `Available after the event (expected around ${time})`,
    closedAllDay: 'Not available all day',
    regular: (hours) => `Available, ${hours}`,
    regularChanged: (hours) => `Available as usual, ${hours}`,
    windows: (windows) => `Available ${windows}`,
    morningOnly: 'in the morning only (until 12:00)',
    afternoonOnly: 'in the afternoon only (from 12:00)',
    until: (time) => `until ${time}`,
    from: (time) => `from ${time}`,
    between: (from, to) => `${from}–${to}`,
    windowSeparator: ', ',
    shortLabels: {
      open: 'Open',
      closed: 'Closed',
      available: 'Open',
      limited: 'Limited',
      unavailable: 'N/A',
      pending: 'TBC',
      unknown: 'Unknown',
    },
    headlines: {
      closed: 'Closed',
      unavailable: 'Not available',
      limited: 'Limited',
      pending: 'To be confirmed',
      open: 'Open',
      loading: 'Loading',
      unknown: 'Unknown',
    },
    basis: {
      regular: 'As usual',
      changed: 'Schedule differs from usual',
      pending: 'Available hours being confirmed',
      failed: 'Could not load the schedule',
      loading: 'Loading the schedule',
    },
    reasonSeparator: ' / ',
    withEvent: (reasons) => `Event: ${reasons}`,
    dueTo: (reasons) => `Due to ${reasons}`,
    receptionClosed: 'Entry has closed for today',
    pastHours: "Today's entry hours have passed",
    receptionClosedOpenUntil: (to) => `Entry has closed for today (open until ${to})`,
    openUntilLastEntry: (to, lastEntry) => `Open now (until ${to}, last entry ${lastEntry})`,
    acceptingUntil: (to) => `Check-in open (until ${to})`,
    openUntil: (to) => `Open now (until ${to})`,
    todayFrom: (service, from, until) => `${service === 'beam' ? 'Check-in' : 'Available'} from ${from} today${until}`,
    resumeFrom: (from, until) => `Resumes at ${from}${until}`,
    untilSuffix: (to) => ` (until ${to})`,
    updated: (date, time) => `${date}, ${time}`,
    allDay: 'All day',
    classNote: `${scheduleRules.classNote.match(/^[\d:]+〜[\d:]+/)![0].replace('〜', '–')} may be busy because of the rifle shooting class`,
  },
};

/** 時間帯を「13:00から」「12:00まで」「午前のみ（12:00まで）」「10:00〜12:00」などで表す */
function describeWindows(service: ServiceKey, windows: readonly TimeWindow[], locale: Locale): string {
  const regular = regularWindows[service];
  const text = schedulePhrases[locale];
  return windows
    .map(({ from, to }) => {
      if (from === regular.from && to === NOON) return text.morningOnly;
      if (from === NOON && to === regular.to) return text.afternoonOnly;
      if (from === regular.from) return text.until(formatMinutes(to));
      if (to === regular.to) return text.from(formatMinutes(from));
      return text.between(formatMinutes(from), formatMinutes(to));
    })
    .join(text.windowSeparator);
}

/** その日の一般練習・ビーム体験の状況を一文で表す（時刻によらない） */
export function describeService(
  service: ServiceKey,
  status: ServiceStatus,
  facility: FacilityStatus,
  locale: Locale,
): string {
  const text = schedulePhrases[locale];
  if (!facility.open) return text.closedDay;
  switch (status.basis) {
    case 'loading':
      return text.loading;
    case 'failed':
      return text.failed(text.regularText[service]);
    case 'pending':
      return text.pending;
  }
  if (status.afterEvent) {
    return status.afterEvent.expected === undefined
      ? text.afterEventUnknown
      : text.afterEvent(formatMinutes(status.afterEvent.expected));
  }
  if (status.windows.length === 0) return text.closedAllDay;
  if (isRegular(service, status.windows)) {
    return status.basis === 'regular'
      ? text.regular(text.regularText[service])
      : text.regularChanged(text.regularText[service]);
  }
  return text.windows(describeWindows(service, status.windows, locale));
}

export function serviceTone(service: ServiceKey, status: ServiceStatus, facility: FacilityStatus): StatusTone {
  if (!facility.open) return 'unavailable';
  if (status.basis === 'loading' || status.basis === 'failed') return 'unknown';
  if (status.basis === 'pending') return 'pending';
  if (status.afterEvent) return 'limited';
  if (status.windows.length === 0) return 'unavailable';
  return isRegular(service, status.windows) ? 'available' : 'limited';
}

/** マスに出す一語の種類。休場日は closed、施設が開いていれば一般練習とビーム体験を合わせた状況 */
export function dayShortKey(day: DayStatus, focus?: ServiceKey): DayShortKey {
  if (!day.facility.open) return 'closed';
  const tones = (focus ? [focus] : (['general', 'beam'] as const)).map((key) =>
    serviceTone(key, day[key], day.facility),
  );
  if (tones.includes('unknown')) return 'unknown';
  if (tones.includes('pending')) return 'pending';
  if (tones.every((tone) => tone === 'available')) return focus ? 'available' : 'open';
  if (tones.every((tone) => tone === 'unavailable')) return 'unavailable';
  return 'limited';
}

/** マスに出す一語の文字（週間の帯・月の予定表。「開場」「休場」「制限あり」など） */
export function shortLabel(key: DayShortKey, locale: Locale): string {
  return schedulePhrases[locale].shortLabels[key];
}

/** マスに出す短い文字。休場日は「休場」、施設が開いていれば一般練習とビーム体験を合わせた状況 */
export function dayShortLabel(day: DayStatus, focus: ServiceKey | undefined, locale: Locale): string {
  return shortLabel(dayShortKey(day, focus), locale);
}

/**
 * その日の見出しの一語の種類（「本日の利用案内」の日付の横・日付の詳しい案内の冒頭）
 *
 * 月の表のマス（dayShortKey）と同じ語にそろえ、「開場」だけを「開場日」と書く。
 * 大会などで一般練習・ビーム体験とも終日使えない日は、開場していても「利用不可」とする（「開場日」だけを読んで来場しないように）。
 * 予定表を読み込む前は「読み込み中」、読み込めなかったときは「未確認」として、利用できるかが決まっていないことを示す
 * （通常の休場日だけは、予定表がなくても休場日と書く）。
 */
export function dayHeadline(day: DayStatus): DayHeadline {
  if (!day.facility.open) return 'closed';
  if (day.facility.basis === 'loading') return 'loading';
  if (day.facility.basis === 'failed') return 'unknown';
  const key = dayShortKey(day);
  return key === 'available' ? 'open' : key === 'closed' ? 'unknown' : key;
}

/** 見出しの一語の文字（「開場日」「休場日」「利用不可」など） */
export function headlineLabel(headline: DayHeadline, locale: Locale): string {
  return schedulePhrases[locale].headlines[headline];
}

/**
 * joinServiceTexts の文を、種目の名前の部分（「一般練習は」など）と答え（「終日利用不可」など）に分けたもの
 *
 * 画面では答えを1つのまとまりとして組み、「終日利用」「不可」のように答えの途中で折り返さないために使う。
 */
export function serviceTextParts(texts: Record<ServiceKey, string>, locale: Locale): { label: string; text: string }[] {
  const text = schedulePhrases[locale];
  if (texts.general === texts.beam) {
    return [{ label: locale === 'ja' ? text.bothServices : `${text.bothServices}: `, text: texts.general }];
  }
  return [
    { label: text.serviceParts.general, text: texts.general },
    { label: text.serviceParts.beam, text: texts.beam },
  ];
}

/** 一般練習・ビーム体験の文を一文にまとめる。同じなら「一般練習・ビーム体験とも終日利用不可」 */
export function joinServiceTexts(texts: Record<ServiceKey, string>, locale: Locale): string {
  return serviceTextParts(texts, locale)
    .map((part) => part.label + part.text)
    .join('');
}

/** 両方の項目が同じ答えのときの項目名（「一般練習・ビーム体験とも」） */
export function bothServicesLabel(locale: Locale): string {
  return schedulePhrases[locale].bothServices;
}

/** 休場・制限の理由をつなぐ（予定のタイトルはそのまま、通常の休場日の語だけをその言語にする） */
export function joinReasons(reasons: readonly string[], locale: Locale): string {
  return reasons.map((reason) => localizeClosureReason(reason, locale)).join(schedulePhrases[locale].reasonSeparator);
}

/**
 * 予定表で変更を確かめた種目に添える、理由の一言
 *
 * 利用を止めた・限った種目は「冬季ランクリスト競技会のため」、予定があっても通常どおりの種目は「講習会あり」とする。
 * 一方だけ休止する日に両方へ「講習会のため」と添えると、通常どおりの種目まで止まったように読めるため。
 */
export function changedNote(service: ServiceKey, day: DayStatus, locale: Locale): string {
  const text = schedulePhrases[locale];
  const reasons = joinReasons(day[service].reasons, locale);
  if (!reasons) return text.basis.changed;
  return serviceTone(service, day[service], day.facility) === 'available'
    ? text.withEvent(reasons)
    : text.dueTo(reasons);
}

/** 根拠の短い説明（「通常どおり」「通常と異なる予定あり」など） */
export function basisLabel(basis: Basis, locale: Locale): string {
  return schedulePhrases[locale].basis[basis];
}

/** 混雑などの注意（ServiceStatus の note）の文。注意は射撃教室の混雑だけなので、言語ごとの決まった文にする */
export function serviceNoteText(status: ServiceStatus, locale: Locale): string {
  return status.note ? classNoteText(locale) : '';
}

/** 射撃教室のある日の混雑の注意（「17:00〜20:00は、ライフル射撃教室のため混み合うことがあります」） */
export function classNoteText(locale: Locale): string {
  return schedulePhrases[locale].classNote;
}

/** 大会・臨時休場などで、その日は終日利用できないと予定表で確かめた（休場日を除く） */
function isClosedAllDay(status: ServiceStatus): boolean {
  return status.basis === 'changed' && !status.afterEvent && status.windows.length === 0;
}

/** 利用できる時間があった日の、受付の時間を過ぎた後の文（「本日の受付は終了しました」） */
export function receptionClosedText(locale: Locale): string {
  return schedulePhrases[locale].receptionClosed;
}

/** 利用できたかが確かめられていない日（確認中・予定表を読めない）の、通常の受付の時間を過ぎた後の文（「本日の受付時間を過ぎました」） */
export function pastHoursText(locale: Locale): string {
  return schedulePhrases[locale].pastHours;
}

/**
 * 今この時刻の状況を一文で表す（「本日の一般練習」の欄）
 *
 * 時刻で文を変えるのは、その日に利用できる時間がある（あった）ときだけ。
 * 休場日と、大会・臨時休場で終日利用できない日は、受付の時間を過ぎても describeService と同じ文（終日利用不可など）にする。
 * 「本日の受付は終了しました」と書くと、その日は通常どおり、または時間を変えて開いていたと読めるため。
 * 確認中・予定表を読めない日は、受付の時間までは describeService と同じ文、過ぎたら開いていたかに触れない文にする。
 */
export function describeServiceNow(
  service: ServiceKey,
  status: ServiceStatus,
  facility: FacilityStatus,
  minutes: number,
  locale: Locale,
): string {
  const text = schedulePhrases[locale];
  if (!facility.open || status.basis === 'loading' || isClosedAllDay(status)) {
    return describeService(service, status, facility, locale);
  }
  const unconfirmed = status.basis === 'failed' || status.basis === 'pending';
  if (minutes >= regularWindows[service].to) return unconfirmed ? text.pastHours : text.receptionClosed;
  if (unconfirmed || status.afterEvent) return describeService(service, status, facility, locale);

  const windows = status.windows;
  const last = windows.at(-1)!;
  const regular = regularWindows[service];
  const current = windows.find((window) => window.from <= minutes && minutes < window.to);
  if (current) {
    if (service === 'general' && current.to === regular.to) {
      if (minutes >= lastEntry) return text.receptionClosedOpenUntil(formatMinutes(current.to));
      return text.openUntilLastEntry(formatMinutes(current.to), lastEntryLabel);
    }
    return service === 'beam'
      ? text.acceptingUntil(formatMinutes(current.to))
      : text.openUntil(formatMinutes(current.to));
  }
  const next = windows.find((window) => minutes < window.from);
  if (next) {
    const until = next.to === regular.to && service === 'general' ? '' : text.untilSuffix(formatMinutes(next.to));
    return next === windows[0]
      ? text.todayFrom(service, formatMinutes(next.from), until)
      : text.resumeFrom(formatMinutes(next.from), until);
  }
  return minutes >= last.to ? text.receptionClosed : describeService(service, status, facility, locale);
}

// ─── 日付・月 ───────────────────────────────────────────

/** 2026-12 の形の月 */
export type MonthKey = string;

export function monthOf(date: DateKey): MonthKey {
  return date.slice(0, 7);
}

/** 月をずらす（2026-12 → 2027-01） */
export function addMonths(month: MonthKey, count: number): MonthKey {
  const [year, value] = month.split('-').map(Number) as [number, number];
  const index = year * 12 + (value - 1) + count;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

/** 日付の範囲（両端を含む）にかかる月 */
export function monthsBetween(from: DateKey, to: DateKey): MonthKey[] {
  const months: MonthKey[] = [];
  for (let month = monthOf(from); month <= monthOf(to); month = addMonths(month, 1)) months.push(month);
  return months;
}

/** 2026-12-05T00:12:00Z → 12月5日 9:12 / Dec 5, 9:12（日本時間） */
export function formatUpdated(iso: string, locale: Locale): string {
  const { date, minutes } = toJapanTime(new Date(iso));
  return schedulePhrases[locale].updated(formatMonthDayShort(date, locale), formatMinutes(minutes));
}

/** 予定の時刻の表示（終日 / 9:00〜16:15） */
export function formatEventTime(event: ScheduleEvent, date: DateKey, locale: Locale): string {
  const window = eventWindowOn(event, date);
  if (!window) return schedulePhrases[locale].allDay;
  const to = window.to === DAY_MINUTES ? '24:00' : formatMinutes(window.to);
  return schedulePhrases[locale].between(formatMinutes(window.from), to);
}
