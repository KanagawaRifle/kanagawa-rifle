import {
  type CompetitionSeries,
  type DocumentKey,
  documentLabels,
  documentsFor,
  type DocumentStatus,
  type FiscalYearDocuments,
  matchSeries,
} from './competition-series';
import type { DateKey } from './japanese-holidays';
import { descriptionLines, type ScheduleEvent } from './range-schedule';

/**
 * 予定表に書いた大会の資料（要項・射座割・成績）
 *
 * 担当者がその回の予定の説明に資料を書けば、コードを書き換えて配布しなくても、射撃場のページに載る。
 * 次の2つの書き方を読む（全角・半角のどちらでもよい）。
 *
 * - 行の頭に資料の名前と「：」を書き、URL を続ける（「射座割：https://…」）。
 *   URL の後ろに括弧で添えた文（「（12/3更新）」）も載せる。URL の代わりに「公開予定」「未掲載」「該当なし」とも書ける。
 * - 資料の名前を文字にしたリンク（Google カレンダーの画面で「実施要項」の文字にリンクを付けたもの）。
 *
 * 名前は「要項」（実施要項・大会要項）、「射座割」（射座表）、「成績」（結果）を含むかで見分ける。
 * http・https 以外の URL は載せない。
 */

export const documentKeys = Object.keys(documentLabels) as DocumentKey[];

/** 資料の名前。行の頭やリンクの文字に含まれるかで見分ける */
const documentNames: readonly (readonly [DocumentKey, RegExp])[] = [
  ['details', /要項/],
  ['startLists', /射座割|射座表/],
  ['results', /成績|結果/],
];

/** URL の代わりに書く、資料が無い状態の語 */
const statusWords: readonly (readonly [Exclude<DocumentStatus['status'], 'published'>, RegExp])[] = [
  ['planned', /^公開予定/],
  ['unpublished', /^未掲載/],
  ['none', /^(?:該当なし|なし)/],
];

/** 行の頭の「射座割：」「【成績】：」（全角・半角をそろえた後の文で見る） */
const labelPrefix = /^【?([^】:]{1,20}?)】?:([\s\S]*)$/;
/** 文の中の URL（括弧や日本語の文字の前で切る） */
const bareUrl = /https?:\/\/[\w\-.~:/?#[\]@!$&*+,;=%]+/g;
/** URL の後ろに付いた句読点は URL に含めない */
const trailingPunctuation = /[.,;:!?]+$/;
/** 添え書き（「(12/3更新)」） */
const noteInBrackets = /\(([^()]+)\)/;

function documentKeyOf(name: string): DocumentKey | undefined {
  return documentNames.find(([, pattern]) => pattern.test(name))?.[0];
}

function parseUrl(raw: string): URL | undefined {
  try {
    return new URL(raw.trim());
  } catch {
    return undefined;
  }
}

/**
 * 資料として載せてよい URL にする。http・https 以外（javascript: など）や読めない URL は undefined
 *
 * Google カレンダーの画面で付けたリンクは https://www.google.com/url?q=（元の URL）&… になることがあるので、元の URL に戻す。
 */
export function documentUrl(raw: string): string | undefined {
  let url = parseUrl(raw);
  if (url && /^(?:www\.)?google\.[a-z.]+$/i.test(url.hostname) && url.pathname === '/url') {
    const target = url.searchParams.get('q');
    url = target ? parseUrl(target) : undefined;
  }
  return url && (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : undefined;
}

/** 予定の説明に書いた資料（書いていない資料は入らない） */
export type CalendarDocuments = Partial<Record<DocumentKey, DocumentStatus>>;

/** 予定の説明から資料を読む。同じ資料を2度書いたときは先の行を使う */
export function calendarDocuments(event: Pick<ScheduleEvent, 'descriptionHtml'>): CalendarDocuments {
  const found: CalendarDocuments = {};
  const put = (key: DocumentKey, document: DocumentStatus) => {
    found[key] ??= document;
  };

  for (const line of descriptionLines(event.descriptionHtml)) {
    const prefix = labelPrefix.exec(line.text.normalize('NFKC'));
    const key = prefix ? documentKeyOf(prefix[1]!) : undefined;
    if (prefix && key) {
      // 「射座割：」の行。リンクの href、なければ文の中の URL を使う
      const rest = prefix[2]!;
      const candidates = [
        ...line.links.map((link) => link.href),
        ...(line.text.match(bareUrl) ?? []).map((url) => url.replace(trailingPunctuation, '')),
      ];
      const url = candidates.map(documentUrl).find((value) => value !== undefined);
      if (url) {
        const note = noteInBrackets.exec(rest.replace(bareUrl, ''))?.[1]?.trim();
        put(key, { status: 'published', url, ...(note && { note }) });
      } else {
        const value = rest.replace(/\s+/g, '');
        const status = statusWords.find(([, pattern]) => pattern.test(value))?.[0];
        if (status) put(key, { status });
      }
      continue;
    }
    // 資料の名前を文字にしたリンク（「実施要項」「射座割」）
    for (const link of line.links) {
      const linkKey = documentKeyOf(link.text.normalize('NFKC'));
      const url = linkKey ? documentUrl(link.href) : undefined;
      if (linkKey && url) put(linkKey, { status: 'published', url });
    }
  }
  return found;
}

/**
 * 年度の資料（saved）と予定表の資料（calendar）のどちらを載せるか
 *
 * 予定表の方が新しいので、予定表に書いた資料を先にする。ただし、掲載済みの資料は予定表の「公開予定」などの語で隠さない。
 * 同じ URL なら、最終改訂日を書いてある年度の資料を使う。
 */
function choose(saved: DocumentStatus | undefined, calendar: DocumentStatus | undefined): DocumentStatus | undefined {
  if (!calendar) return saved;
  if (saved?.status !== 'published') return calendar;
  if (calendar.status !== 'published' || calendar.url === saved.url) return saved;
  return calendar;
}

/** その回の資料 */
export interface EventDocuments {
  /** 載せる資料（要項・射座割・成績の順） */
  items: { key: DocumentKey; document: DocumentStatus }[];
  /** 年度の資料（lib/competition-series.ts）がある回か。あれば要項・射座割・成績の3つとも載せる */
  fiscalYear: boolean;
  /** 申込状況の一覧（受付名簿・参加者名簿） */
  entryList?: { url: string; label: string };
}

/**
 * その回の資料。年度の資料に、予定の説明に書いた資料を重ねる
 *
 * 年度の資料が無い大会（月例会など）は、予定の説明に書いた資料だけを載せる。
 */
export function eventDocuments(
  series: CompetitionSeries | undefined,
  event: ScheduleEvent,
  date: DateKey,
): EventDocuments {
  const year = series ? documentsFor(series, date) : undefined;
  const fromCalendar = calendarDocuments(event);
  const items = documentKeys.flatMap((key) => {
    const document = choose(year?.documents[key], fromCalendar[key]);
    return document ? [{ key, document }] : [];
  });
  const entryList = year?.entryList ?? series?.entryList;
  return { items, fiscalYear: year !== undefined, ...(entryList && { entryList }) };
}

/**
 * 年度の資料に、その年度の回の予定に書いた資料を重ねる（射撃場の大会のページの、年度の資料の一覧）
 *
 * 掲載済みの資料は、後の回に書いたものを使う（射座割の最新版など）。掲載済みが無ければ、後の回に書いた状態の語を使う。
 */
export function fiscalYearDocuments(
  seriesKey: string,
  year: FiscalYearDocuments,
  events: readonly ScheduleEvent[],
): Record<DocumentKey, DocumentStatus> {
  const rounds = year.rounds ?? [];
  const written = events
    .filter(
      (event) =>
        matchSeries(event.title)?.key === seriesKey &&
        rounds.some((round) => event.startDate <= round.end && round.start <= event.endDate),
    )
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map(calendarDocuments);
  const result = { ...year.documents };
  for (const key of documentKeys) {
    const documents = written.flatMap((documentsOfRound) => documentsOfRound[key] ?? []);
    const calendar = documents.find((document) => document.status === 'published') ?? documents[0];
    result[key] = choose(year.documents[key], calendar) ?? year.documents[key];
  }
  return result;
}
