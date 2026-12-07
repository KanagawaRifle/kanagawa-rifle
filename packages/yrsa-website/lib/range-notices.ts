import type { Locale } from './i18n';
import { addDays, type DateKey } from './japanese-holidays';
import {
  type DayStatus,
  describeService,
  eventKind,
  eventWindowOn,
  formatMinutes,
  getDayStatus,
  isNotice,
  joinServiceTexts,
  noticeTitle,
  type ScheduleSnapshot,
  serviceTone,
} from './range-schedule';

/**
 * 射撃場のお知らせ
 *
 * お知らせも予定表（Google カレンダー）だけから作る。担当者が予定表を書き換えれば、配布なしでお知らせのページに出る。
 *
 * - 休場: タイトルに「休場」「定休日」がある予定のうち、通常の休場日（月曜・祝日明け）だけではないもの。年末年始も載せる
 * - 臨時開場: 「臨時開場」の予定
 * - 利用制限: 大会などで一般練習・ビーム体験を止める・制限する予定（可否が確認中のものも載せる。通常どおりなら載せない）
 * - お知らせ: タイトルが「お知らせ：」で始まる予定。予定の期間（掲載期間）が終わると出なくなる
 *
 * 射撃教室と射撃場の外の予定は載せない。予定の最後の日を過ぎたお知らせは載せない。
 */
export type NoticeCategory = 'notice' | 'closure' | 'opening' | 'restriction';

/** お知らせの種類の表示（言語ごと） */
export const noticeCategoryLabels: Record<Locale, Record<NoticeCategory, string>> = {
  ja: { notice: 'お知らせ', closure: '休場', opening: '臨時開場', restriction: '利用制限' },
  en: { notice: 'Notice', closure: 'Closed', opening: 'Special opening', restriction: 'Restricted' },
};

/** お知らせの一言（言語ごと）。予定のタイトルと担当者が書いた説明は日本語のまま */
const noticeTexts = {
  ja: {
    closedBetween: (from: string, to: string) => `${from}〜${to}は休場します`,
    closedAllDay: '射撃場は休場します（一般練習・ビーム体験とも利用できません）',
    opening: '通常の休場日ですが、開場します',
    variesByDay: (summary: string) => `${summary}（日によって異なります）`,
  },
  en: {
    closedBetween: (from: string, to: string) => `The range is closed ${from}–${to}`,
    closedAllDay: 'The range is closed (no practice or beam rifle)',
    opening: 'Usually a closed day, but the range is open',
    variesByDay: (summary: string) => `${summary} (varies by day)`,
  },
} satisfies Record<Locale, unknown>;

export interface RangeNotice {
  key: string;
  category: NoticeCategory;
  title: string;
  startDate: DateKey;
  endDate: DateKey;
  /** 一般利用への影響を一文で（お知らせで影響がなければ undefined） */
  summary?: string;
  /** 担当者が書いた説明（HTML。表示するときは sanitizeHtml を通す）。お知らせだけに付ける */
  descriptionHtml?: string;
  /** 担当者が「お知らせ：」で載せた予定を作った日時・最後に更新した日時（ISO 8601） */
  created?: string;
  updated?: string;
}

/** 一般練習・ビーム体験の文（「一般練習・ビーム体験とも終日利用不可」） */
function serviceSummary(day: DayStatus, locale: Locale): string {
  return joinServiceTexts(
    {
      general: describeService('general', day.general, day.facility, locale),
      beam: describeService('beam', day.beam, day.facility, locale),
    },
    locale,
  );
}

/** 範囲の日付（両端を含む） */
function datesBetween(from: DateKey, to: DateKey): DateKey[] {
  const dates: DateKey[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  return dates;
}

/** お知らせを載せる期間（今日から何日先まで）。ブラウザの一覧とサーバーで作る一覧で同じにする */
export const NOTICE_DAYS = 62;

const categoryOrder: Record<NoticeCategory, number> = { closure: 0, opening: 1, restriction: 2, notice: 3 };

/**
 * today から until までにかかる予定から、お知らせの一覧を作る（始まりの早い順）
 *
 * @param schedule 読み込んだ予定。読み込めていなければ空の一覧
 * @param locale 一般利用への影響の一文（summary）の言語
 */
export function buildNotices(
  schedule: ScheduleSnapshot,
  today: DateKey,
  until: DateKey,
  locale: Locale,
): RangeNotice[] {
  if (schedule.state !== 'ready') return [];
  const text = noticeTexts[locale];
  const summaryOf = (day: DayStatus) => serviceSummary(day, locale);
  const notices: RangeNotice[] = [];

  for (const event of schedule.events) {
    if (event.endDate < today || event.startDate > until) continue;
    const kind = eventKind(event);
    // 期間のうち、今日以降で載せる範囲の日の状況
    const days = datesBetween(
      event.startDate < today ? today : event.startDate,
      event.endDate > until ? until : event.endDate,
    ).map((date) => getDayStatus(date, schedule));
    const base = {
      key: `${event.id}|${event.title}|${event.startDate}`,
      startDate: event.startDate,
      endDate: event.endDate,
      // 掲載日・更新日は担当者が「お知らせ：」で載せたものだけに出す
      // （大会などの予定を作った日・書き換えた日は、来場する人には意味がない）
      ...(event.created && isNotice(event) && { created: event.created }),
      ...(event.updated && isNotice(event) && { updated: event.updated }),
    };

    if (isNotice(event)) {
      notices.push({
        ...base,
        category: 'notice',
        title: noticeTitle(event),
        ...(kind === 'event' && days[0] && { summary: summaryOf(days[0]) }),
        ...(event.descriptionHtml && { descriptionHtml: event.descriptionHtml }),
      });
      continue;
    }

    switch (kind) {
      case 'closure': {
        // 通常の休場日（月曜・祝日明け）に重なるだけの予定（繰り返しの定休日など）は載せない。年末年始は載せる
        const changed = days.some((day) => day.facility.basis === 'changed');
        if (!changed && !/年末年始/.test(event.title)) break;
        const window = eventWindowOn(event, event.startDate);
        notices.push({
          ...base,
          category: 'closure',
          title: event.title,
          summary: window
            ? text.closedBetween(formatMinutes(window.from), formatMinutes(window.to))
            : text.closedAllDay,
        });
        break;
      }
      case 'opening':
        notices.push({ ...base, category: 'opening', title: event.title, summary: text.opening });
        break;
      case 'event': {
        const first = days[0];
        if (!first || !first.facility.open) break;
        // 大会の日でも一般練習・ビーム体験が通常どおりなら、お知らせにしない
        const unaffected = days.every((day) =>
          (['general', 'beam'] as const).every(
            (service) => serviceTone(service, day[service], day.facility) === 'available',
          ),
        );
        if (unaffected) break;
        const summaries = [...new Set(days.filter((day) => day.facility.open).map(summaryOf))];
        notices.push({
          ...base,
          category: 'restriction',
          title: event.title,
          summary: summaries.length > 1 ? text.variesByDay(summaries[0]!) : summaries[0],
        });
        break;
      }
      default:
        break;
    }
  }

  return notices.sort(
    (a, b) =>
      a.startDate.localeCompare(b.startDate) ||
      categoryOrder[a.category] - categoryOrder[b.category] ||
      a.title.localeCompare(b.title, 'ja'),
  );
}
