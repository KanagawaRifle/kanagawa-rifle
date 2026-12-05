'use client';

import { clsx } from 'clsx';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { addDays, type DateKey, parseDateKey, toDateKey, weekdayOf } from '@/lib/japanese-holidays';
import { formatMonthDay } from '@/lib/range-days';
import {
  addMonths,
  type DayStatus,
  dayShortLabel,
  describeService,
  formatUpdated,
  getDayStatus,
  joinServiceTexts,
  type MonthKey,
  monthOf,
  type ServiceKey,
  serviceLabels,
} from '@/lib/range-schedule';
import { shootingRange } from '@/lib/shooting-range';

import { DayDialog, useDayDialog } from './day-dialog';
import { useRangeSchedule } from '../_lib/schedule-client';
import { inlineLink } from '../_lib/styles';
import { useJapanNow } from '../_lib/use-japan-now';

const weekdays = ['日', '月', '火', '水', '木', '金', '土'] as const;
/** 前後に動ける月の数 */
const MONTH_RANGE = 12;

/** 予定表の凡例（マスの文字と意味）。dayShortLabel（lib/range-schedule.ts）が出す語に合わせる */
const legendCommon = [
  ['制限あり', '時間などに制限があります'],
  ['利用不可', '大会などで終日使えません'],
  ['確認中', '大会などがあり、射撃場に確認中です'],
  ['休場', '休場日'],
  ['未確認', '予定表を読み込めていません'],
] as const;
const legend = [['開場', '一般練習・ビーム体験とも通常どおり'], ...legendCommon] as const;
const legendFocused = [['利用可', '通常どおり'], ...legendCommon] as const;

const buttonBase =
  'inline-flex min-h-11 items-center rounded-sm border px-3 text-sm font-bold focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';
const navButton = `${buttonBase} border-stone-400 bg-white text-stone-900 hover:border-range-700 hover:text-range-800 disabled:cursor-not-allowed disabled:opacity-50`;
const submitButton = `${buttonBase} border-range-800 bg-range-800 text-white hover:bg-range-900`;

function daysInMonth(month: MonthKey): DateKey[] {
  const { year, month: value } = parseDateKey(`${month}-01`);
  const count = new Date(Date.UTC(year, value, 0)).getUTCDate();
  return Array.from({ length: count }, (_, index) => toDateKey(year, value, index + 1));
}

/** 2026-12 → 2026年12月 */
function formatMonth(month: MonthKey): string {
  const { year, month: value } = parseDateKey(`${month}-01`);
  return `${year}年${value}月`;
}

/** マスと一覧に載せる予定（射撃場の外の予定・射撃教室・通常の休場日の予定は載せない） */
function notableEvents(day: DayStatus) {
  return day.events.filter(
    ({ kind }) => kind === 'event' || kind === 'opening' || (kind === 'closure' && day.facility.basis === 'changed'),
  );
}

/** 日付のボタンで読み上げる詳しい状況（祝日・休場の理由・一般練習・ビーム体験・予定）。画面ではマスの短い文字だけを見せる */
function dayDetails(day: DayStatus): string {
  const parts = day.holiday ? [day.holiday] : [];
  if (!day.facility.open) parts.push(`（${day.facility.reason}）`);
  else
    for (const service of ['general', 'beam'] as const) {
      parts.push(`${serviceLabels[service]} ${describeService(service, day[service], day.facility)}`);
    }
  // 休場の予定は理由として上で読み上げたので、予定の名前としては繰り返さない
  parts.push(...notableEvents(day).flatMap(({ event, kind }) => (kind === 'closure' ? [] : [event.title])));
  return `、${parts.join('、')}`;
}

interface RangeCalendarProps {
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
 * 施設トップの「本日」の欄と同じ予定・同じ判定（lib/range-schedule.ts）を使う。
 * 日付のボタンは矢印キーで移動でき（Tab で入るのは選んだ日付だけ）、Enter で詳しい案内を開き、閉じるとその日付に戻る。
 */
export function RangeCalendar({ focus, showList = true }: RangeCalendarProps) {
  const now = useJapanNow();
  const today = now?.date;
  // 表示する月と、Tab で入る日付。利用者が動かすまでは今日（日付が分かるまでは null）
  const [chosenMonth, setMonth] = useState<MonthKey | null>(null);
  const [chosenCursor, setCursor] = useState<DateKey | null>(null);
  const month = chosenMonth ?? (today ? monthOf(today) : null);
  const cursor = chosenCursor ?? today ?? null;
  const moveFocus = useRef(false);
  const tableRef = useRef<HTMLTableElement>(null);
  const inputId = useId();
  const [inputDate, setInputDate] = useState('');

  const months = useMemo(() => (month ? [month] : []), [month]);
  const schedule = useRangeSchedule(months);
  const getDay = useCallback((date: DateKey) => getDayStatus(date, schedule), [schedule]);
  const dialog = useDayDialog();

  const firstMonth = today ? addMonths(monthOf(today), -MONTH_RANGE) : null;
  const lastMonth = today ? addMonths(monthOf(today), MONTH_RANGE) : null;
  const inRange = (target: MonthKey) => !!firstMonth && !!lastMonth && firstMonth <= target && target <= lastMonth;

  const goTo = (date: DateKey, focusAfter = true) => {
    if (!inRange(monthOf(date))) return;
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
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              className={navButton}
              disabled={!inRange(addMonths(month, -1))}
              onClick={() => goTo(`${addMonths(month, -1)}-01`, false)}
            >
              前の月
            </button>
            <p aria-live="polite" className="text-lg font-bold text-stone-900 tabular-nums">
              {formatMonth(month)}
            </p>
            <button
              type="button"
              className={navButton}
              disabled={!inRange(addMonths(month, 1))}
              onClick={() => goTo(`${addMonths(month, 1)}-01`, false)}
            >
              次の月
            </button>
          </div>

          <table ref={tableRef} className="mt-3 w-full table-fixed border-collapse text-center">
            <caption className="sr-only">
              {formatMonth(month)}の利用案内。日付を選ぶと、その日の詳しい案内を開きます。矢印キーで日付を移動できます。
            </caption>
            <thead>
              <tr>
                {weekdays.map((weekday, index) => (
                  <th
                    key={weekday}
                    scope="col"
                    className={clsx(
                      'pb-1 text-xs font-bold',
                      index === 0 ? 'text-red-700' : index === 6 ? 'text-blue-700' : 'text-stone-700',
                    )}
                  >
                    {weekday}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week.find(Boolean)!.date}>
                  {week.map((day, index) =>
                    day ? (
                      <td key={day.date} className="border border-stone-300 p-0 align-top">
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
                            'hover:bg-range-50 focus-visible:ring-range-600 flex h-full min-h-14 w-full flex-col items-center gap-0.5 px-0.5 py-1 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset sm:min-h-[4.5rem]',
                            !day.facility.open && 'bg-stone-200',
                            day.date === today && 'outline-range-800 outline-2 -outline-offset-2',
                          )}
                        >
                          {/* 読み上げは「12月6日（日） 確認中 一般練習 確認中、…」の順。見えている文字はすべて名前に含める */}
                          <span className="sr-only">{formatMonthDay(day.date)}</span>
                          <span
                            aria-hidden="true"
                            className={clsx(
                              'text-sm font-bold tabular-nums',
                              day.holiday || index === 0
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
                              'text-[0.6875rem] leading-tight font-bold',
                              day.facility.open ? 'text-stone-800' : 'text-red-700',
                            )}
                          >
                            {schedule.state === 'loading' ? '' : dayShortLabel(day, focus)}
                          </span>
                          {schedule.state !== 'loading' && <span className="sr-only">{dayDetails(day)}</span>}
                          {notableEvents(day)[0] && (
                            <span
                              aria-hidden="true"
                              className="hidden w-full truncate text-[0.6875rem] leading-tight text-stone-700 sm:block"
                            >
                              {notableEvents(day)[0]!.event.title}
                            </span>
                          )}
                        </button>
                      </td>
                    ) : (
                      <td key={`empty-${index}`} className="border border-stone-200 bg-stone-50" />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {/* 凡例。マスの文字の意味を、語ごとに短く書く */}
          <div className="mt-2 text-xs leading-relaxed text-stone-700">
            <p>{focus ? `マスは${serviceLabels[focus]}の状況です。` : 'マスは一般練習とビーム体験の状況です。'}</p>
            <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
              {(focus ? legendFocused : legend).map(([term, meaning]) => (
                <div key={term} className="flex gap-1">
                  <dt className="font-bold text-stone-900">{term}</dt>
                  <dd>{meaning}</dd>
                </div>
              ))}
            </dl>
          </div>

          {showList && (
            <section aria-labelledby={`${inputId}-list`} className="mt-5">
              <h3 id={`${inputId}-list`} className="text-base font-bold text-stone-900">
                {formatMonth(month)}の予定
              </h3>
              {schedule.state === 'ready' ? (
                listed.length > 0 ? (
                  <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-300">
                    {listed.map((day) => (
                      <li key={day.date}>
                        <button
                          type="button"
                          onClick={() => dialog.open(day.date)}
                          className="hover:bg-range-50 focus-visible:ring-range-600 block w-full py-2.5 text-left focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                        >
                          <span className="text-range-800 block text-sm font-bold underline-offset-2">
                            {formatMonthDay(day.date)}
                            <span className="ml-2 text-stone-900">
                              {!day.facility.open
                                ? `休場（${day.facility.reason}）`
                                : notableEvents(day)
                                    .map(({ event }) => event.title)
                                    .join('・') || day.general.reasons.join('・')}
                            </span>
                          </span>
                          {day.facility.open && (
                            <span className="mt-0.5 block text-xs text-stone-700">
                              {joinServiceTexts({
                                general: describeService('general', day.general, day.facility),
                                beam: describeService('beam', day.beam, day.facility),
                              })}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-stone-700">大会や臨時の休場・開場の予定はありません。</p>
                )
              ) : (
                <p className="mt-2 text-sm text-stone-700">
                  {schedule.state === 'error' ? '予定表を読み込めませんでした。' : '予定表を読み込んでいます。'}
                </p>
              )}
            </section>
          )}

          <form
            className="mt-5 flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!inputDate || !inRange(monthOf(inputDate))) return;
              goTo(inputDate, false);
              dialog.open(inputDate);
            }}
          >
            <div>
              <label htmlFor={inputId} className="block text-sm font-bold text-stone-900">
                日付を指定して調べる
              </label>
              <input
                id={inputId}
                type="date"
                value={inputDate}
                min={firstMonth ? `${firstMonth}-01` : undefined}
                max={lastMonth ? daysInMonth(lastMonth).at(-1) : undefined}
                onChange={(event) => setInputDate(event.target.value)}
                className="focus-visible:ring-range-600 mt-1 min-h-11 rounded-sm border border-stone-400 px-2 text-base focus-visible:ring-2 focus-visible:outline-none"
              />
            </div>
            <button type="submit" className={submitButton}>
              この日の案内を見る
            </button>
          </form>

          <p className="mt-4 text-xs leading-relaxed text-stone-700">
            {schedule.state === 'error' ? (
              <>
                <span className="font-bold text-red-700">予定表を読み込めませんでした。</span>
                大会・臨時休場の有無は射撃場（
                <a href={`tel:${shootingRange.telephone}`} className={clsx(inlineLink, 'tabular-nums')}>
                  {shootingRange.telephone}
                </a>
                ）へお問い合わせください。
                <button type="button" onClick={schedule.retry} className={clsx(inlineLink, 'ml-1')}>
                  もう一度読み込む
                </button>
              </>
            ) : schedule.state === 'ready' && schedule.updated ? (
              <>予定表の更新：{formatUpdated(schedule.updated)}</>
            ) : null}
          </p>
        </>
      ) : (
        <div className="flex min-h-[26rem] items-center justify-center border border-stone-300 text-sm text-stone-600">
          予定表を読み込んでいます…
          <noscript>
            JavaScript が無効のため、予定表を表示できません。大会・臨時休場の有無は射撃場（{shootingRange.telephone}
            ）へお問い合わせください。
          </noscript>
        </div>
      )}

      <DayDialog date={dialog.date} onClose={dialog.close} getDay={getDay} schedule={schedule} today={today} />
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
