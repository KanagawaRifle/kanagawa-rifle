'use client';

import { clsx } from 'clsx';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { ArrowLeftIcon, ArrowRightIcon } from '@/components/icons';
import { addDays, type DateKey, parseDateKey, toDateKey, weekdayOf } from '@/lib/japanese-holidays';
import { formatMonthDay } from '@/lib/range-days';
import {
  addMonths,
  type DayStatus,
  dayShortLabel,
  describeService,
  formatUpdated,
  getDayStatus,
  type MonthKey,
  monthOf,
  type ServiceKey,
  serviceLabels,
} from '@/lib/range-schedule';
import { shootingRange } from '@/lib/shooting-range';

import { DayDialog, useDayDialog } from './day-dialog';
import { NoticesFallback } from './notices-link';
import { ServiceTexts } from './service-texts';
import { useRangeSchedule } from '../_lib/schedule-client';
import { dayLabelClass, figures, inlineLink, todayMark } from '../_lib/styles';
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

const focusRing =
  'focus-visible:ring-2 focus-visible:ring-range-600 focus-visible:ring-offset-2 focus-visible:outline-none';
/**
 * 前後の月へのボタン。枠で囲まず、ほかの「詳しく見る」のリンク（MoreLink）と同じく墨色の太字に公園のピンクの矢印を添える
 * （灰色の枠のボタンが2つ並ぶと、ブラウザの既定の部品のように見えた。2026-12-07）。押せない月は灰色にする
 */
const navButton = `group inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-bold text-stone-900 underline decoration-transparent underline-offset-4 enabled:hover:decoration-current disabled:cursor-not-allowed disabled:text-stone-400 ${focusRing}`;
const navArrow = 'text-park-700 h-[1em] w-[1em] shrink-0 group-disabled:text-stone-300';
/**
 * 日付の入力欄と、その日を調べるボタン。月の表を見ればたいてい足りる補助の操作なので、塗りつぶしのボタンにせず、
 * 入力欄とボタンを1本の枠につなげて検索欄のように組む（ピンクの塗りつぶしのボタンが表の下で目立ち、申込書の欄のように見えた。
 * 入力欄とボタンを離して置くと、枠の箱が2つ並んで見えた。2026-12-07）
 */
// 入力欄の枠は白地で 3:1 以上の灰色（stone-500）にして、入力できる場所だと分かるようにする（WCAG 1.4.11）
const dateInput = `min-h-11 border border-stone-500 bg-white px-3 text-base text-stone-900 hover:border-stone-900 ${focusRing}`;
const submitButton = `relative -ml-px inline-flex min-h-11 items-center border border-stone-500 bg-white px-4 text-sm font-bold text-stone-900 hover:border-stone-900 hover:bg-stone-50 ${focusRing}`;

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
  // 月を移った向き。表の日付を、移った向き（次の月なら右）から滑らせて入れ替える（app/globals.css の data-range-month-shift）
  const [shift, setShift] = useState<'next' | 'prev' | null>(null);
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
              {formatMonth(month)}
            </p>
            <div className="-mr-2 flex gap-1">
              <button
                type="button"
                className={navButton}
                disabled={!inRange(addMonths(month, -1))}
                onClick={() => goTo(`${addMonths(month, -1)}-01`, false)}
              >
                <ArrowLeftIcon className={navArrow} />
                前の月
              </button>
              <button
                type="button"
                className={navButton}
                disabled={!inRange(addMonths(month, 1))}
                onClick={() => goTo(`${addMonths(month, 1)}-01`, false)}
              >
                次の月
                <ArrowRightIcon className={navArrow} />
              </button>
            </div>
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
                          <span className="sr-only">{formatMonthDay(day.date)}</span>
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
                              dayLabelClass(day.facility.open, dayShortLabel(day, focus)),
                            )}
                          >
                            {schedule.state === 'loading' ? '' : dayShortLabel(day, focus)}
                          </span>
                          {schedule.state !== 'loading' && <span className="sr-only">{dayDetails(day)}</span>}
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
            <p>{focus ? `マスは${serviceLabels[focus]}の状況です。` : 'マスは一般練習とビーム体験の状況です。'}</p>
            <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
              {(focus ? legendFocused : legend).map(([term, meaning]) => (
                <div key={term} className="flex gap-1">
                  <dt className={clsx('font-bold', dayLabelClass(term !== '休場', term))}>{term}</dt>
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
                          className="focus-visible:ring-range-600 block w-full py-2.5 text-left hover:bg-stone-50 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                        >
                          {/* 幅 768px 以上では、お知らせの一覧と同じく左の列に日付を置き、右に予定と利用の可否を続ける */}
                          <span className="block text-sm md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:gap-x-8">
                            <span className="text-stone-700 tabular-nums md:row-span-2 md:text-stone-800">
                              {formatMonthDay(day.date)}
                            </span>
                            <span className="ml-3 font-bold text-stone-900 md:ml-0">
                              {!day.facility.open
                                ? `休場（${day.facility.reason}）`
                                : notableEvents(day)
                                    .map(({ event }) => event.title)
                                    .join('・') || day.general.reasons.join('・')}
                            </span>
                            {day.facility.open && (
                              <span className="mt-0.5 block text-xs text-stone-700 md:col-start-2">
                                <ServiceTexts
                                  texts={{
                                    general: describeService('general', day.general, day.facility),
                                    beam: describeService('beam', day.beam, day.facility),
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
            className="mt-6 flex flex-wrap items-end gap-y-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!inputDate || !inRange(monthOf(inputDate))) return;
              goTo(inputDate, false);
              dialog.open(inputDate);
            }}
          >
            <div>
              <label htmlFor={inputId} className="block text-sm text-stone-700">
                日付を指定して調べる
              </label>
              <input
                id={inputId}
                type="date"
                value={inputDate}
                min={firstMonth ? `${firstMonth}-01` : undefined}
                max={lastMonth ? daysInMonth(lastMonth).at(-1) : undefined}
                onChange={(event) => setInputDate(event.target.value)}
                className={clsx(dateInput, 'mt-1')}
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
                <NoticesFallback />
                大会・臨時休場の有無は射撃場（
                <a
                  href={`tel:${shootingRange.telephone}`}
                  className={clsx(inlineLink, 'whitespace-nowrap tabular-nums')}
                >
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
        <div className="flex min-h-[26rem] items-center justify-center border border-stone-200 text-sm text-stone-600">
          予定表を読み込んでいます…
          <noscript>
            JavaScript が無効のため、予定表を表示できません。
            <NoticesFallback />
            大会・臨時休場の有無は射撃場（{shootingRange.telephone}）へお問い合わせください。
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
