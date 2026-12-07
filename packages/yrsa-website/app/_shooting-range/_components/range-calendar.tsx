'use client';

import { clsx } from 'clsx';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { ArrowLeftIcon, ArrowRightIcon } from '@/components/icons';
import type { Locale } from '@/lib/i18n';
import { addDays, type DateKey, holidayNameIn, parseDateKey, toDateKey, weekdayOf } from '@/lib/japanese-holidays';
import { formatMonthDay, localizeClosureReason } from '@/lib/range-days';
import {
  addMonths,
  dayShortKey,
  type DayShortKey,
  type DayStatus,
  describeService,
  formatUpdated,
  getDayStatus,
  type MonthKey,
  monthOf,
  type ServiceKey,
  serviceLabels,
  shortLabel,
} from '@/lib/range-schedule';
import { shootingRange } from '@/lib/shooting-range';

import { CalendarPlaceholder } from './calendar-placeholder';
import { DayDialog, useDayDialog } from './day-dialog';
import { NoticesFallback } from './notices-link';
import { ServiceTexts } from './service-texts';
import { useRangeSchedule } from '../_lib/schedule-client';
import { dayLabelClass, figures, inlineLink, todayMark } from '../_lib/styles';
import { useJapanNow } from '../_lib/use-japan-now';

/** 前後に動ける月の数 */
const MONTH_RANGE = 12;

/** 予定表の凡例の順（マスの語の種類。dayShortKey が出す語に合わせる） */
const legendKeys = ['limited', 'unavailable', 'pending', 'closed', 'unknown'] as const satisfies readonly DayShortKey[];

const monthNamesEn = [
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

const text = {
  ja: {
    weekdays: ['日', '月', '火', '水', '木', '金', '土'],
    /** 2026-12 → 2026年12月 */
    month: (year: number, month: number) => `${year}年${month}月`,
    legend: {
      open: '一般練習・ビーム体験とも通常どおり',
      available: '通常どおり',
      limited: '時間などに制限があります',
      unavailable: '大会などで終日使えません',
      pending: '大会などがあり、射撃場に確認中です',
      closed: '休場日',
      unknown: '予定表を読み込めていません',
    } satisfies Record<DayShortKey, string>,
    prev: '前の月',
    next: '次の月',
    caption: (month: string) =>
      `${month}の利用案内。日付を選ぶと、その日の詳しい案内を開きます。矢印キーで日付を移動できます。`,
    cellsFocus: (service: string) => `マスは${service}の状況です。`,
    cells: 'マスは一般練習とビーム体験の状況です。',
    listHeading: (month: string) => `${month}の予定`,
    closed: (reason: string) => `休場（${reason}）`,
    noEvents: '大会や臨時の休場・開場の予定はありません。',
    failed: '予定表を読み込めませんでした。',
    loading: '予定表を読み込んでいます。',
    callBefore: '大会・臨時休場の有無は射撃場（',
    callAfter: '）へお問い合わせください。',
    retry: 'もう一度読み込む',
    updated: '予定表の更新：',
    detailSeparator: '、',
    reason: (reason: string) => `（${reason}）`,
  },
  en: {
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    month: (year: number, month: number) => `${monthNamesEn[month - 1]} ${year}`,
    legend: {
      open: 'Practice and beam rifle as usual',
      available: 'As usual',
      limited: 'Limited hours or other restrictions',
      unavailable: 'Not available all day (competition etc.)',
      pending: 'Event scheduled; being confirmed with the range',
      closed: 'Closed day',
      unknown: 'Schedule could not be loaded',
    } satisfies Record<DayShortKey, string>,
    prev: 'Previous month',
    next: 'Next month',
    caption: (month: string) =>
      `Range schedule for ${month}. Select a date for details. Use the arrow keys to move between dates.`,
    cellsFocus: (service: string) => `Each day shows the status of the ${service.toLowerCase()}.`,
    cells: 'Each day shows the status of practice and the beam rifle.',
    listHeading: (month: string) => `Events in ${month}`,
    closed: (reason: string) => `Closed (${reason})`,
    noEvents: 'No competitions or temporary closures or openings are scheduled.',
    failed: 'Could not load the schedule.',
    loading: 'Loading the schedule.',
    callBefore: 'To check for competitions or temporary closures, please call the range (',
    callAfter: ').',
    retry: 'Try again',
    updated: 'Schedule updated: ',
    detailSeparator: ', ',
    reason: (reason: string) => `(${reason})`,
  },
} satisfies Record<Locale, unknown>;

const focusRing =
  'focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';
/**
 * 前後の月へのボタン。枠で囲まず、ほかの「詳しく見る」のリンク（MoreLink）と同じく墨色の太字に公園のピンクの矢印を添える
 * （灰色の枠のボタンが2つ並ぶと、ブラウザの既定の部品のように見えた。2026-12-07）。押せない月は灰色にする
 */
const navButton = `group inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-bold text-stone-900 underline decoration-transparent underline-offset-4 enabled:hover:decoration-current disabled:cursor-not-allowed disabled:text-stone-400 ${focusRing}`;
const navArrow = 'text-park-700 h-[1em] w-[1em] shrink-0 group-disabled:text-stone-300';

function daysInMonth(month: MonthKey): DateKey[] {
  const { year, month: value } = parseDateKey(`${month}-01`);
  const count = new Date(Date.UTC(year, value, 0)).getUTCDate();
  return Array.from({ length: count }, (_, index) => toDateKey(year, value, index + 1));
}

/** 2026-12 → 2026年12月 / December 2026 */
function formatMonth(month: MonthKey, locale: Locale): string {
  const { year, month: value } = parseDateKey(`${month}-01`);
  return text[locale].month(year, value);
}

/** マスと一覧に載せる予定（射撃場の外の予定・射撃教室・通常の休場日の予定は載せない） */
function notableEvents(day: DayStatus) {
  return day.events.filter(
    ({ kind }) => kind === 'event' || kind === 'opening' || (kind === 'closure' && day.facility.basis === 'changed'),
  );
}

/** 日付のボタンで読み上げる詳しい状況（祝日・休場の理由・一般練習・ビーム体験・予定）。画面ではマスの短い文字だけを見せる */
function dayDetails(day: DayStatus, locale: Locale): string {
  const t = text[locale];
  const parts = day.holiday ? [holidayNameIn(day.holiday, locale)] : [];
  if (!day.facility.open) parts.push(t.reason(localizeClosureReason(day.facility.reason ?? '', locale)));
  else
    for (const service of ['general', 'beam'] as const) {
      parts.push(`${serviceLabels[locale][service]} ${describeService(service, day[service], day.facility, locale)}`);
    }
  // 休場の予定は理由として上で読み上げたので、予定の名前としては繰り返さない
  parts.push(...notableEvents(day).flatMap(({ event, kind }) => (kind === 'closure' ? [] : [event.title])));
  return `${t.detailSeparator}${parts.join(t.detailSeparator)}`;
}

export interface RangeCalendarProps {
  locale: Locale;
  /** マスに出す項目。体験のページではビーム体験だけの状況を出す */
  focus?: ServiceKey;
  /**
   * 表の下に、その月の大会・臨時休場などの一覧を出すか
   *
   * 施設トップでは、上の「お知らせ」と同じ予定が並ぶので出さない。
   */
  showList?: boolean;
}

/**
 * 月の予定表。日付を選ぶと、その日の一般練習・ビーム体験と予定の詳しい案内を開く
 *
 * 別の日は、前後の月へのボタン（今月の前後12か月まで）と日付のボタンで調べる。表の下に日付の入力欄は置かない
 * （表の日付のボタンと同じことしかできず、予定を調べる部品がページに重なっていた。2026-12-07）。
 *
 * 施設トップの「本日」の欄と同じ予定・同じ判定（lib/range-schedule.ts）を使う。
 * 日付のボタンは矢印キーで移動でき（Tab で入るのは選んだ日付だけ）、Enter で詳しい案内を開き、閉じるとその日付に戻る。
 */
export function RangeCalendar({ locale, focus, showList = true }: RangeCalendarProps) {
  const t = text[locale];
  const now = useJapanNow();
  const today = now?.date;
  // 表示する月と、Tab で入る日付。利用者が動かすまでは今日（日付が分かるまでは null）
  const [chosenMonth, setMonth] = useState<MonthKey | null>(null);
  const [chosenCursor, setCursor] = useState<DateKey | null>(null);
  // 月を移った向き。表の日付を、移った向き（次の月なら右）から滑らせて入れ替える（app/globals.css の data-range-month-shift）
  const [shift, setShift] = useState<'next' | 'prev' | null>(null);
  const month = chosenMonth ?? (today ? monthOf(today) : null);
  const cursor = chosenCursor ?? today ?? null;
  const moveFocus = useRef(false);
  const tableRef = useRef<HTMLTableElement>(null);
  const listId = useId();

  const months = useMemo(() => (month ? [month] : []), [month]);
  const schedule = useRangeSchedule(months);
  const getDay = useCallback((date: DateKey) => getDayStatus(date, schedule), [schedule]);
  const dialog = useDayDialog();

  const firstMonth = today ? addMonths(monthOf(today), -MONTH_RANGE) : null;
  const lastMonth = today ? addMonths(monthOf(today), MONTH_RANGE) : null;
  const inRange = (target: MonthKey) => !!firstMonth && !!lastMonth && firstMonth <= target && target <= lastMonth;

  const goTo = (date: DateKey, focusAfter = true) => {
    if (!inRange(monthOf(date))) return;
    if (month && monthOf(date) !== month) setShift(monthOf(date) > month ? 'next' : 'prev');
    setMonth(monthOf(date));
    setCursor(date);
    moveFocus.current = focusAfter;
  };

  useEffect(() => {
    if (!moveFocus.current || !cursor) return;
    moveFocus.current = false;
    tableRef.current?.querySelector<HTMLButtonElement>(`[data-date="${cursor}"]`)?.focus();
  });

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, date: DateKey) => {
    const moves: Record<string, () => DateKey> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -weekdayOf(date)),
      End: () => addDays(date, 6 - weekdayOf(date)),
      PageUp: () => shiftMonth(date, -1),
      PageDown: () => shiftMonth(date, 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    goTo(move());
  };

  const dates = month ? daysInMonth(month) : [];
  const days = dates.map(getDay);
  const leading = month ? weekdayOf(`${month}-01`) : 0;
  const cells: (DayStatus | null)[] = [...Array.from({ length: leading }, () => null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));
  const listed = days.filter((day) => notableEvents(day).length > 0 || day.facility.basis === 'changed');

  return (
    <div>
      {month ? (
        <>
          {/* 月の名前を左に、前後の月へのボタンを右にまとめて置く */}
          <div className="flex items-center justify-between gap-3">
            <p
              aria-live="polite"
              className={clsx(figures, 'text-xl font-bold tracking-wide text-stone-900 sm:text-2xl')}
            >
              {formatMonth(month, locale)}
            </p>
            <div className="-mr-2 flex gap-1">
              <button
                type="button"
                className={navButton}
                disabled={!inRange(addMonths(month, -1))}
                onClick={() => goTo(`${addMonths(month, -1)}-01`, false)}
              >
                <ArrowLeftIcon className={navArrow} />
                {t.prev}
              </button>
              <button
                type="button"
                className={navButton}
                disabled={!inRange(addMonths(month, 1))}
                onClick={() => goTo(`${addMonths(month, 1)}-01`, false)}
              >
                {t.next}
                <ArrowRightIcon className={navArrow} />
              </button>
            </div>
          </div>

          <table ref={tableRef} className="mt-3 w-full table-fixed border-collapse text-center">
            <caption className="sr-only">{t.caption(formatMonth(month, locale))}</caption>
            <thead>
              <tr>
                {t.weekdays.map((weekday, index) => (
                  <th
                    key={weekday}
                    scope="col"
                    className={clsx(
                      // 曜日は日付の数字と同じ位置に揃える（狭い画面は中央、幅 640px 以上はマスの左）
                      'border-b border-stone-400 pb-1.5 text-xs font-normal sm:px-1.5 sm:text-left',
                      index === 0 ? 'text-red-700' : index === 6 ? 'text-blue-700' : 'text-stone-600',
                    )}
                  >
                    {weekday}
                  </th>
                ))}
              </tr>
            </thead>
            {/* 月が替わると日付の行を作り直し、移った向きから滑らせて入れる。選んでいた日付へは作り直した後にフォーカスを移す */}
            <tbody key={month} data-range-month-shift={shift ?? undefined}>
              {weeks.map((week) => (
                <tr key={week.find(Boolean)!.date}>
                  {week.map((day, index) =>
                    day ? (
                      <td key={day.date} className="border-b border-stone-200 p-0 align-top">
                        <button
                          type="button"
                          data-date={day.date}
                          tabIndex={day.date === cursor ? 0 : -1}
                          onFocus={() => setCursor(day.date)}
                          onKeyDown={(event) => onKeyDown(event, day.date)}
                          onClick={() => {
                            setCursor(day.date);
                            dialog.open(day.date);
                          }}
                          className={clsx(
                            'focus-visible:ring-range-600 flex h-full min-h-14 w-full flex-col items-center gap-0.5 px-0.5 py-1 hover:bg-stone-50 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset sm:min-h-[4.5rem] sm:items-start sm:px-1.5 sm:py-1.5 sm:text-left',
                            !day.facility.open && 'bg-stone-100',
                          )}
                        >
                          {/* 読み上げは「12月6日（日） 確認中 一般練習 確認中、…」の順。見えている文字はすべて名前に含める */}
                          <span className="sr-only">{formatMonthDay(day.date, locale)}</span>
                          <span
                            aria-hidden="true"
                            className={clsx(
                              figures,
                              'text-sm font-bold',
                              // 今日は数字を施設の色の丸で囲む（マスを枠で囲まない）
                              day.date === today
                                ? todayMark
                                : day.holiday || index === 0
                                  ? 'text-red-700'
                                  : index === 6
                                    ? 'text-blue-700'
                                    : 'text-stone-900',
                            )}
                          >
                            {Number(day.date.slice(8))}
                          </span>
                          <span
                            className={clsx(
                              'text-[0.6875rem] leading-tight',
                              dayLabelClass(day.facility.open, dayShortKey(day, focus)),
                            )}
                          >
                            {schedule.state === 'loading' ? '' : shortLabel(dayShortKey(day, focus), locale)}
                          </span>
                          {schedule.state !== 'loading' && <span className="sr-only">{dayDetails(day, locale)}</span>}
                          {notableEvents(day)[0] && (
                            <span
                              aria-hidden="true"
                              className="hidden w-full overflow-hidden text-[0.6875rem] leading-tight break-all text-stone-700 sm:line-clamp-2"
                            >
                              {notableEvents(day)[0]!.event.title}
                            </span>
                          )}
                        </button>
                      </td>
                    ) : (
                      <td key={`empty-${index}`} className="border-b border-stone-200" />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {/* 凡例。マスの文字の意味を、語ごとに短く書く。語はマスと同じ色にする（開場は緑、休場は赤） */}
          <div className="mt-3 text-[0.8125rem] leading-relaxed text-stone-600">
            <p>{focus ? t.cellsFocus(serviceLabels[locale][focus]) : t.cells}</p>
            <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
              {([focus ? 'available' : 'open', ...legendKeys] as const).map((key) => (
                <div key={key} className="flex gap-1">
                  <dt className={clsx('font-bold', dayLabelClass(key !== 'closed', key))}>{shortLabel(key, locale)}</dt>
                  <dd>{t.legend[key]}</dd>
                </div>
              ))}
            </dl>
          </div>

          {showList && (
            <section aria-labelledby={listId} className="mt-5">
              <h3 id={listId} className="text-base font-bold text-stone-900">
                {t.listHeading(formatMonth(month, locale))}
              </h3>
              {schedule.state === 'ready' ? (
                listed.length > 0 ? (
                  <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-300">
                    {listed.map((day) => (
                      <li key={day.date}>
                        <button
                          type="button"
                          onClick={() => dialog.open(day.date)}
                          className="focus-visible:ring-range-600 block w-full py-2.5 text-left hover:bg-stone-50 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                        >
                          {/* 幅 768px 以上では、お知らせの一覧と同じく左の列に日付を置き、右に予定と利用の可否を続ける */}
                          <span className="block text-sm md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:gap-x-8">
                            <span className="text-stone-700 tabular-nums md:row-span-2 md:text-stone-800">
                              {formatMonthDay(day.date, locale)}
                            </span>
                            <span className="ml-3 font-bold text-stone-900 md:ml-0">
                              {!day.facility.open
                                ? t.closed(localizeClosureReason(day.facility.reason ?? '', locale))
                                : notableEvents(day)
                                    .map(({ event }) => event.title)
                                    .join('・') || day.general.reasons.join('・')}
                            </span>
                            {day.facility.open && (
                              <span className="mt-0.5 block text-xs text-stone-700 md:col-start-2">
                                <ServiceTexts
                                  locale={locale}
                                  texts={{
                                    general: describeService('general', day.general, day.facility, locale),
                                    beam: describeService('beam', day.beam, day.facility, locale),
                                  }}
                                />
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-stone-700">{t.noEvents}</p>
                )
              ) : (
                <p className="mt-2 text-sm text-stone-700">{schedule.state === 'error' ? t.failed : t.loading}</p>
              )}
            </section>
          )}

          <p className="mt-4 text-xs leading-relaxed text-stone-700">
            {schedule.state === 'error' ? (
              <>
                <span className="font-bold text-red-700">{t.failed}</span>
                {locale === 'ja' ? '' : ' '}
                <NoticesFallback locale={locale} />
                {t.callBefore}
                <a
                  href={`tel:${shootingRange.telephone}`}
                  className={clsx(inlineLink, 'whitespace-nowrap tabular-nums')}
                >
                  {shootingRange.telephone}
                </a>
                {t.callAfter}
                <button type="button" onClick={schedule.retry} className={clsx(inlineLink, 'ml-1')}>
                  {t.retry}
                </button>
              </>
            ) : schedule.state === 'ready' && schedule.updated ? (
              <>
                {t.updated}
                {formatUpdated(schedule.updated, locale)}
              </>
            ) : null}
          </p>
        </>
      ) : (
        <CalendarPlaceholder locale={locale} />
      )}

      <DayDialog
        locale={locale}
        date={dialog.date}
        onClose={dialog.close}
        getDay={getDay}
        schedule={schedule}
        today={today}
      />
    </div>
  );
}

/** 同じ日の前後の月（月末で日がなければその月の末日） */
function shiftMonth(date: DateKey, count: number): DateKey {
  const target = addMonths(monthOf(date), count);
  const days = daysInMonth(target);
  const { day } = parseDateKey(date);
  return days[Math.min(day, days.length) - 1]!;
}
