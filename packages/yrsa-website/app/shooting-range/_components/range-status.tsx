'use client';

// tailwind-merge（cn）はクラスの衝突がないこの部品では不要。ブラウザに送るコードを減らすため clsx だけを使う
import { clsx } from 'clsx';
import Link from 'next/link';
import { startTransition, useEffect, useState } from 'react';

import {
  closureLabels,
  formatMonthDay,
  getRangeStatus,
  type RangeDay,
  type RangeStatus,
  upcomingDays,
  weekdayLabel,
} from '@/lib/range-days';
import { beamRifleHoursLabel, formatTime, openingHours, openingHoursLabel } from '@/lib/shooting-range';

/** 表示を更新する間隔。開場状況は分単位で変わる */
const TICK_MS = 30_000;
const MINUTE_MS = 60_000;
const DAY_COUNT = 7;

/** 同じ分のあいだは同じ値を返し、無駄な再描画をしない */
function currentMinute(): number {
  return Math.floor(Date.now() / MINUTE_MS);
}

/**
 * 今の時刻（分単位）。サーバーとハイドレーションの間は日時が分からないので null を返す
 *
 * ハイドレーションの直後に同期で描き直すと、ページ全体のハイドレーションが一度に走って
 * メインスレッドを長く止める（Lighthouse の TBT が悪化した）。手の空いたときに、中断できる更新で反映する。
 */
function useMinute(): number | null {
  const [minute, setMinute] = useState<number | null>(null);
  useEffect(() => {
    const update = () => startTransition(() => setMinute(currentMinute()));
    // requestIdleCallback がないブラウザ（Safari）では次のタスクで反映する
    let cancelFirst: () => void;
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(update, { timeout: 1000 });
      cancelFirst = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(update, 0);
      cancelFirst = () => window.clearTimeout(id);
    }
    const timer = window.setInterval(update, TICK_MS);
    return () => {
      cancelFirst();
      window.clearInterval(timer);
    };
  }, []);
  return minute;
}

const closingTime = formatTime(openingHours.closes);
const lastEntry = formatTime(openingHours.lastEntry);
const beamClosing = formatTime(openingHours.beamRifle.closes);

/** 開場状況の見出しと補足 */
function describeStatus(status: RangeStatus | null) {
  if (!status) {
    return {
      tone: 'neutral',
      headline: `開場時間 ${openingHoursLabel}`,
      detail: `${openingHours.closedDay}休場（${openingHours.closedDayNote}）`,
      beam: `ビームライフル体験の受付 ${beamRifleHoursLabel}`,
    } as const;
  }
  const next = status.nextOpen ? `次の開場日は${formatMonthDay(status.nextOpen)}` : '';
  const beam = {
    closed: `ビームライフル体験の受付 ${beamRifleHoursLabel}`,
    before: `ビームライフル体験の受付 ${beamRifleHoursLabel}`,
    accepting: `ビームライフル体験：受付中（${beamClosing}まで）`,
    ended: 'ビームライフル体験：本日の受付は終了しました',
  }[status.beamRifle];

  switch (status.phase) {
    case 'closed':
      return {
        tone: 'closed',
        headline: '本日は休場日です',
        detail: `${closureLabels[status.closure!]}。${next}`,
        beam,
      } as const;
    case 'before-open':
      return {
        tone: 'soon',
        headline: '本日は開場日です',
        detail: `${formatTime(openingHours.opens)}に開場します（最終受付 ${lastEntry}）`,
        beam,
      } as const;
    case 'open':
      return { tone: 'open', headline: '開場中', detail: `${closingTime}まで（最終受付 ${lastEntry}）`, beam } as const;
    case 'entry-closed':
      return { tone: 'ended', headline: '本日の受付は終了しました', detail: next, beam } as const;
    case 'after-close':
      return { tone: 'ended', headline: '本日は閉場しました', detail: next, beam } as const;
  }
}

/** 1週間の帯。日付が分かる前の空の枠と同じ高さにして、表示が切り替わってもずれないようにする */
const stripClass = 'grid h-20 grid-cols-7';

/** 開場状況の文字の色。開場中は施設の色、休場日は赤 */
const toneText = {
  neutral: 'text-stone-900',
  open: 'text-range-800',
  soon: 'text-stone-900',
  ended: 'text-stone-800',
  closed: 'text-red-700',
} as const;

/** 曜日の文字の色。カレンダーと同じく、土曜日は青、日曜日・祝日は赤 */
function weekdayColor(day: RangeDay): string {
  if (day.holiday || weekdayLabel(day.date) === '日') return 'text-red-700';
  if (weekdayLabel(day.date) === '土') return 'text-blue-700';
  return 'text-stone-700';
}

interface RangeStatusPanelProps {
  /** 見出しのレベル。ページの見出し構造に合わせる */
  headingLevel?: 2 | 3;
  /** 大会・教室の予定へのリンク先 */
  scheduleHref: string;
}

/**
 * 本日の開場状況と、今日から1週間の開場日
 *
 * 祝日・年末年始を含めた休場日は lib/range-days.ts で決める。
 * 静的ページなので日時はブラウザで求め、それまでは通常の営業時間を表示する（JavaScript なしでも読める）。
 */
export function RangeStatusPanel({ headingLevel = 2, scheduleHref }: RangeStatusPanelProps) {
  const minute = useMinute();
  const now = minute === null ? null : new Date(minute * MINUTE_MS);
  const status = now ? getRangeStatus(now, openingHours) : null;
  const days = status ? upcomingDays(status.date, DAY_COUNT) : null;
  const text = describeStatus(status);
  const Heading = `h${headingLevel}` as const;

  return (
    <section aria-labelledby="range-status-heading" className="border-range-800 border bg-white">
      <div className="bg-range-800 flex items-baseline justify-between gap-4 px-4 py-2 text-white">
        <Heading id="range-status-heading" className="font-bold">
          本日の開場状況
        </Heading>
        <p className="text-sm tabular-nums">{status ? formatMonthDay(status.date) : ' '}</p>
      </div>

      <div className="min-h-[6.75rem] px-4 py-3">
        <p className={clsx('text-xl font-bold', toneText[text.tone])}>{text.headline}</p>
        <p className="mt-1 text-sm text-stone-800 tabular-nums">{text.detail}</p>
        <p className="mt-0.5 text-sm text-stone-600 tabular-nums">{text.beam}</p>
      </div>

      {days ? (
        <ol aria-label="今日から1週間の開場日" className={clsx(stripClass, 'border-t border-stone-300')} role="list">
          {days.map((day, index) => {
            const closed = Boolean(day.closure);
            return (
              <li
                key={day.date}
                className={clsx(
                  'flex flex-col items-center justify-center gap-0.5 border-l border-stone-300 text-center first:border-l-0',
                  // 休場日は施設のカレンダーと同じく灰色で塗る。今日は施設の色の枠で囲む
                  closed && 'bg-stone-200',
                  index === 0 && 'outline-range-800 outline-2 -outline-offset-2',
                )}
              >
                <span className="sr-only">
                  {formatMonthDay(day.date)}
                  {day.holiday && `・${day.holiday}`}
                </span>
                <span aria-hidden="true" className={clsx('text-xs', weekdayColor(day))}>
                  {weekdayLabel(day.date)}
                  {day.holiday && '・祝'}
                </span>
                <span aria-hidden="true" className="text-base font-bold text-stone-900 tabular-nums">
                  {Number(day.date.slice(8))}
                </span>
                <span className={clsx('text-xs font-bold', closed ? 'text-red-700' : 'text-stone-700')}>
                  {closed ? '休場' : '開場'}
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        // 日付が分かるまでの空の枠。高さを揃えて、表示が切り替わったときに下の内容がずれないようにする
        <div aria-hidden="true" className={clsx(stripClass, 'border-t border-stone-300')} />
      )}

      <p className="border-t border-stone-300 px-4 py-2 text-xs leading-relaxed text-stone-700">
        大会・教室の日は、一般利用できない時間があります。
        <Link
          href={scheduleHref}
          className="text-range-700 hover:text-range-900 focus-visible:ring-range-600 font-medium whitespace-nowrap underline underline-offset-2 focus-visible:ring-2 focus-visible:outline-none"
        >
          予定を見る
        </Link>
      </p>
    </section>
  );
}
