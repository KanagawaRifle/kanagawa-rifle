'use client';

// tailwind-merge（cn）はクラスの衝突がないこの部品では不要。ブラウザに送るコードを減らすため clsx だけを使う
import { clsx } from 'clsx';
import { useMemo } from 'react';

import { ArrowRightIcon } from '@/components/icons';
import type { Locale } from '@/lib/i18n';
import { addDays } from '@/lib/japanese-holidays';
import { formatMonthDay } from '@/lib/range-days';
import {
  bothServicesLabel,
  dayHeadline,
  getDayStatus,
  headlineLabel,
  monthsBetween,
  serviceLabels,
  serviceTone,
  type StatusTone,
} from '@/lib/range-schedule';
import { shootingRange } from '@/lib/shooting-range';

import { NoticesFallback } from './notices-link';
import { useRangeSchedule, useWarmUpThisWeek } from '../_lib/schedule-client';
import { displayFont, growUnderline, pageContainer, toneText } from '../_lib/styles';
import { DAY_COUNT, detailOf, headlineOf, loadingDetail, useTodaySettledMark } from '../_lib/today-status';
import { useJapanNow } from '../_lib/use-japan-now';
import { useSwapMotion } from '../_lib/use-swap-motion';

/**
 * 本日の利用案内を一行の帯に縮めたもの（施設トップの最初の画面。写真と施設名の帯のすぐ下）
 *
 * 最初の画面の主役を施設と体験にし、本日の可否は一行で読めるようにする（大きな欄に「終日利用不可」の赤い文字が並ぶと、
 * 閉まっている施設の案内のように見えた。2026-12-06）。判定と文は RangeStatusPanel と同じ（lib/range-schedule.ts）。
 * 一行の帯のまま、見出しと答えは本文より大きく組む（本文と同じ大きさでは、ピンクの帯の下で目に留まらなかった。2026-12-07）。
 * 狭い画面では、答えが項目名の後ろに収まらなければ次の行に大きく置く。
 * 1週間の帯は置かず、月の予定（利用カレンダー）へのリンクを添える。
 * 予定表を読む前後で高さが変わらないよう、理由の一行は空でも高さを取っておく。
 */
/**
 * 本日の帯の答え。状況の語（「利用できます」「受付中」「休場日のため利用不可」）を大きく、続く括弧の中の時刻
 * （「（21:00まで・最終受付 20:00）」）を本文に近い大きさで組む
 *
 * 答え全体を大きくすると、開場日の長い答えが2〜3行に折り返し、帯が最初の画面からはみ出した（2026-12-07）。
 * 状況の語だけを施設の色（利用可は緑・利用不可は赤など）にし、時刻は墨色にする。文字の並びと読み上げは元の答えのまま。
 */
function TodayAnswer({ text, tone }: { text: string; tone: StatusTone }) {
  // 日本語は全角の括弧（「（21:00まで・最終受付 20:00）」）、英語は空白と半角の括弧（「 (until 21:00, last entry 20:00)」）
  const match = /^(.+?)(（[^（）]*）| \([^()]*\))$/.exec(text);
  const [main, detail] = match ? [match[1]!, match[2]!] : [text, ''];
  return (
    <dd className="leading-snug">
      {/* 幅 390px 未満は一段小さくし、「本日の受付は終了しました」も答えの列の1行に収める */}
      <span
        className={clsx('text-xl font-bold [word-break:auto-phrase] max-[389px]:text-lg sm:text-2xl', toneText[tone])}
      >
        {main}
      </span>
      {/* 英語の括弧の前の空白は塊の外に置く（inline-block の頭の空白は消え、「Not available(closed day)」と詰まった） */}
      {detail.startsWith(' ') && ' '}
      {detail && (
        <span className="inline-block text-[0.9375rem] font-bold text-stone-800 tabular-nums sm:text-base">
          {detail.trimStart()}
        </span>
      )}
    </dd>
  );
}

const todayLabel = 'text-sm whitespace-nowrap text-stone-600 sm:text-[0.9375rem]';

const text = {
  ja: {
    heading: '本日の利用案内',
    month: '月の予定を見る',
    today: '本日の',
    failed: '予定表を読み込めませんでした。',
    noscript: 'JavaScript が無効のため、本日の利用案内を表示できません。',
    call: (telephone: string) => `当日の状況は射撃場（${telephone}）へお問い合わせください。`,
    separator: '／',
  },
  en: {
    heading: "Today's status",
    month: 'See the month',
    today: 'Today: ',
    failed: 'Could not load the schedule. ',
    noscript: "Today's status cannot be shown because JavaScript is turned off. ",
    call: (telephone: string) => `For today's status, please call the range (${telephone}).`,
    separator: ' / ',
  },
} satisfies Record<Locale, unknown>;

export function RangeTodayStrip({ locale, calendarHref }: { locale: Locale; calendarHref: string }) {
  const t = text[locale];
  const now = useJapanNow();
  const today = now?.date;
  const lastDay = today ? addDays(today, DAY_COUNT - 1) : undefined;
  const months = useMemo(() => (today && lastDay ? monthsBetween(today, lastDay) : []), [today, lastDay]);
  // 施設トップの帯だけ、日付が届く前に今週の予定表を読み始める（schedule-client.ts）
  useWarmUpThisWeek();
  const schedule = useRangeSchedule(months);
  const days = useMemo(
    () =>
      today ? Array.from({ length: DAY_COUNT }, (_, index) => getDayStatus(addDays(today, index), schedule)) : null,
    [today, schedule],
  );
  useTodaySettledMark(schedule.state);
  const todayStatus = days?.[0];
  const nextOpen = days?.slice(1).find((day) => day.facility.open && schedule.state === 'ready')?.date;
  const services = ['general', 'beam'] as const;
  const answers = services.map((service) => ({
    service,
    text: headlineOf(service, todayStatus, now?.minutes, locale),
    tone: todayStatus ? serviceTone(service, todayStatus[service], todayStatus.facility) : ('unknown' as const),
  }));
  const details = services.map((service) =>
    todayStatus ? detailOf(service, todayStatus, locale, nextOpen) : loadingDetail(locale),
  );
  const note = details[0] === details[1] ? details[0] : details.filter(Boolean).join(t.separator);
  // 一般練習とビーム体験が同じ答え（休場日・同じ大会で終日利用不可など）なら1行にまとめ、赤い同じ文を2回並べない
  const same =
    todayStatus !== undefined && answers[0]?.text === answers[1]?.text && answers[0]?.tone === answers[1]?.tone;
  // 予定表を読んで答えが替わったら（2行が1行にまとまるときも）、答えの欄を少し下から入れ直す（use-swap-motion.ts）
  const answersRef = useSwapMotion<HTMLDListElement>([same, ...answers.map(({ text }) => text)].join('|'));

  return (
    <section aria-labelledby="range-today-heading" className="border-b border-stone-300 bg-white">
      {/*
        幅 768px 以上は2段にする: 上の段に見出し・日付と月の予定へのリンク、下の段に一般練習・ビーム体験の答えと理由。
        狭い画面は、見出し・日付 → 答え → 理由 → リンクの順に縦に並べる
      */}
      <div
        className={clsx(
          pageContainer,
          'grid gap-x-10 gap-y-1 pt-3 pb-1.5 sm:pt-4 sm:pb-2.5 md:grid-cols-[minmax(0,1fr)_auto] md:items-baseline',
        )}
      >
        <div className="flex items-baseline justify-between gap-x-4 md:justify-start md:gap-x-6">
          <h2
            id="range-today-heading"
            className={clsx(displayFont, 'text-xl whitespace-nowrap text-stone-900 max-[359px]:text-lg sm:text-2xl')}
          >
            {t.heading}
          </h2>
          <p className="text-sm whitespace-nowrap text-stone-700 tabular-nums sm:text-base">
            {todayStatus ? (
              <>
                {formatMonthDay(todayStatus.date, locale)}
                <span className="ml-2 font-bold text-stone-900">{headlineLabel(dayHeadline(todayStatus), locale)}</span>
              </>
            ) : (
              ' '
            )}
          </p>
        </div>
        <a
          href={calendarHref}
          className="group focus-visible:ring-range-600 inline-flex min-h-9 items-center gap-1.5 text-sm font-bold whitespace-nowrap text-stone-900 focus-visible:ring-2 focus-visible:outline-none max-md:order-last max-md:justify-self-start"
        >
          <span className={growUnderline}>{t.month}</span>
          <ArrowRightIcon className="text-park-700 h-[1em] w-[1em] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </a>
        <dl ref={answersRef} className="flex flex-wrap gap-x-10 gap-y-1 md:col-span-2">
          {same ? (
            <div className="flex flex-wrap items-baseline gap-x-3">
              <dt className={todayLabel}>
                <span className="sr-only">{t.today}</span>
                {bothServicesLabel(locale)}
              </dt>
              <TodayAnswer text={answers[0]!.text} tone={answers[0]!.tone} />
            </div>
          ) : (
            answers.map(({ service, text, tone }) => (
              // 狭い画面では項目名の列を取り、答えの時刻が折り返しても項目名の下に回り込まない（項目名だけの行を作らない）
              <div
                key={service}
                className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-x-3 md:flex md:flex-wrap"
              >
                <dt className={todayLabel}>
                  <span className="sr-only">{t.today}</span>
                  {serviceLabels[locale][service]}
                </dt>
                <TodayAnswer text={text} tone={tone} />
              </div>
            ))
          )}
        </dl>
        <p className="min-h-[1.25rem] text-xs leading-relaxed text-stone-600 sm:text-[0.8125rem] md:col-span-2">
          {schedule.state === 'error' ? (
            <>
              {t.failed}
              <NoticesFallback locale={locale} />
            </>
          ) : (
            note
          )}
        </p>
        {/* JavaScript が動かないと答えが「読み込み中」のまま残るので、確かめる先を示す */}
        <noscript>
          <p className="text-xs leading-relaxed text-stone-700 sm:text-[0.8125rem] md:col-span-2">
            {t.noscript}
            <NoticesFallback locale={locale} />
            {t.call(shootingRange.telephone)}
          </p>
        </noscript>
      </div>
    </section>
  );
}
