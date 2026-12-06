'use client';

import { clsx } from 'clsx';
import Link from 'next/link';
import { useMemo } from 'react';

import { deadlineFor, matchSeries } from '@/lib/competition-series';
import { eventDocuments } from '@/lib/event-documents';
import { addDays, type DateKey } from '@/lib/japanese-holidays';
import { formatMonthDay } from '@/lib/range-days';
import {
  addMonths,
  describeService,
  eventKind,
  formatUpdated,
  getDayStatus,
  isNotice,
  joinServiceTexts,
  monthOf,
  monthsBetween,
  type ScheduleEvent,
} from '@/lib/range-schedule';
import { shootingRange } from '@/lib/shooting-range';

import { ApplicationContacts } from './application-contacts';
import { DocumentItem } from './document-item';
import { useRangeSchedule } from '../_lib/schedule-client';
import { compactLink, inlineLink } from '../_lib/styles';
import { useJapanNow } from '../_lib/use-japan-now';

/** 先の予定を読み込む月数（今月を含む） */
const MONTH_COUNT = 4;

/** 終わった大会を載せる日数。成績は大会の後に公開するので、その間も資料を載せておく */
const RECENT_DAYS = 30;

/**
 * 一覧の高さ。予定表を読む前から最初の画面の下端より先まで取っておき、一覧が伸び縮みしても見えている内容をずらさない
 */
const reserved = 'min-h-[36rem]';

/** 大会の日（最大3日）を並べる */
function eventDays(event: ScheduleEvent) {
  const days = [];
  for (let date = event.startDate; date <= event.endDate && days.length < 3; date = addDays(date, 1)) days.push(date);
  return days;
}

/** 開催日（12月5日（土）〜12月6日（日）） */
function formatDates(event: ScheduleEvent) {
  return `${formatMonthDay(event.startDate)}${event.endDate !== event.startDate ? `〜${formatMonthDay(event.endDate)}` : ''}`;
}

/** 予定表の大会（教室・お知らせを除く。同じ予定は1つにする） */
function competitionsOf(events: readonly ScheduleEvent[]) {
  return events
    .filter((event) => !isNotice(event) && matchSeries(event.title) && matchSeries(event.title)!.key !== 'class')
    .filter((event, index, all) => all.findIndex((other) => other.id === event.id) === index);
}

/**
 * 終わった大会の成績・資料（終わってから RECENT_DAYS 日のあいだ）
 *
 * 成績は大会の後に予定表へ書き足すので、次回の大会の一覧から外れた後もここに載せる。
 */
function RecentCompetitions({ events }: { events: readonly ScheduleEvent[] }) {
  if (events.length === 0) return null;
  return (
    <div className="mt-8">
      <h3 className="text-base font-bold text-stone-900">終わった大会の成績・資料</h3>
      <p className="mt-1 text-xs text-stone-700">大会が終わってから{RECENT_DAYS}日のあいだ載せます。</p>
      <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-300 text-sm">
        {events.map((event) => {
          const series = matchSeries(event.title)!;
          const documents = eventDocuments(series, event, event.startDate);
          const hasResults = documents.items.some((document) => document.key === 'results');
          return (
            <li key={event.id} className="py-3">
              <p className="font-bold text-stone-900">
                <span className="font-normal text-stone-700 tabular-nums">{formatDates(event)}</span>
                <span className="ml-3">{event.title}</span>
              </p>
              <ul className="mt-1 space-y-0.5 text-stone-800">
                {documents.items.map(({ key, document }) => (
                  <DocumentItem key={key} documentKey={key} document={document} />
                ))}
                {series.results && !hasResults && (
                  <li>
                    成績：
                    <Link href={series.results} className={compactLink}>
                      成績の一覧
                    </Link>
                  </li>
                )}
                {!documents.fiscalYear && (
                  <li>
                    <Link href={series.href} className={compactLink}>
                      {series.name}の案内（要項・過去の成績）
                    </Link>
                  </li>
                )}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * 次回の大会。予定表の大会を、申込締切・申込先・資料・一般利用への影響とあわせて並べる
 *
 * 開催日は予定表（Google カレンダー）から読み、申込先は lib/competition-series.ts から取る。
 * 資料は lib/competition-series.ts の年度の資料に、予定の説明に書いた資料を重ねる（lib/event-documents.ts）。
 * 終わった大会も、成績を載せるために RECENT_DAYS 日のあいだ下に並べる。
 */
export function UpcomingCompetitions() {
  const now = useJapanNow();
  const today = now?.date;
  const months = useMemo(() => {
    if (!today) return [];
    const last: DateKey = `${addMonths(monthOf(today), MONTH_COUNT - 1)}-01`;
    return monthsBetween(addDays(today, -RECENT_DAYS), last);
  }, [today]);
  const schedule = useRangeSchedule(months);

  if (!today || schedule.state === 'loading') {
    return <p className={clsx(reserved, 'text-sm text-stone-700')}>予定表から次回の大会を読み込んでいます…</p>;
  }
  if (schedule.state === 'error') {
    return (
      <p className={clsx(reserved, 'text-sm text-stone-800')}>
        <span className="font-bold text-red-700">予定表を読み込めませんでした。</span>
        開催日は、下の各大会の案内か射撃場（
        <a href={`tel:${shootingRange.telephone}`} className={clsx(inlineLink, 'whitespace-nowrap tabular-nums')}>
          {shootingRange.telephone}
        </a>
        ）でご確認ください。
        <button type="button" onClick={schedule.retry} className={clsx(inlineLink, 'ml-1')}>
          もう一度読み込む
        </button>
      </p>
    );
  }

  const competitions = competitionsOf(schedule.events);
  const events = competitions
    .filter((event) => event.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const recentFrom = addDays(today, -RECENT_DAYS);
  const recent = competitions
    .filter((event) => event.endDate < today && event.endDate >= recentFrom)
    .sort((a, b) => b.endDate.localeCompare(a.endDate));

  if (events.length === 0) {
    return (
      <div className={reserved}>
        <p className="text-sm text-stone-800">今後{MONTH_COUNT}か月の予定表に、大会はまだ載っていません。</p>
        <RecentCompetitions events={recent} />
      </div>
    );
  }

  return (
    <div className={reserved}>
      <ol className="divide-y divide-stone-200 border-y border-stone-200 border-t-stone-300">
        {events.map((event) => {
          const series = matchSeries(event.title)!;
          const offsite = eventKind(event) === 'offsite';
          const deadline = deadlineFor(series, event.startDate);
          const documents = eventDocuments(series, event, event.startDate);
          return (
            // 幅 768px 以上では、お知らせの一覧と同じく左の列に日付と大会名を置き、右に申込締切・申込方法などを続ける
            <li key={event.id} className="py-5 md:grid md:grid-cols-[16rem_minmax(0,1fr)] md:gap-x-8 md:py-7">
              <h3 className="font-bold text-stone-900">
                <span className="block text-sm font-normal text-stone-700 tabular-nums md:text-[0.9375rem] md:text-stone-800">
                  {formatDates(event)}
                </span>
                <span className="mt-0.5 block text-lg leading-snug [word-break:auto-phrase] md:mt-1 md:text-xl">
                  {event.title}
                  {/* 読み上げは「日付・大会名・開催中」の順 */}
                  {event.startDate <= today && (
                    <span className="ml-3 inline-block text-sm whitespace-nowrap text-red-700">開催中</span>
                  )}
                </span>
              </h3>
              <dl className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-2 text-sm sm:grid-cols-[7rem_1fr] md:mt-0.5">
                <dt className="text-stone-600">申込締切</dt>
                <dd>
                  {deadline ? (
                    <>
                      {formatMonthDay(deadline)}まで（{series.application!.deadline!.label}）
                      {deadline < today && <span className="ml-1 font-bold">締切済み</span>}
                    </>
                  ) : (
                    '要項・案内でご確認ください'
                  )}
                </dd>
                <dt className="text-stone-600">申込方法</dt>
                <dd>
                  {series.application ? series.application.methods : '大会の案内でご確認ください'}
                  <ApplicationContacts contacts={series.application?.contacts} />
                  {series.application?.form && (
                    // 申込方法の文（「…・FAX」）に続けて読めないよう、リンクは次の行に置く
                    <span className="block">
                      <a
                        href={series.application.form}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={compactLink}
                      >
                        申込フォームを開く
                        <span className="sr-only">（新しいタブで開きます）</span>
                      </a>
                    </span>
                  )}
                </dd>
                <dt className="text-stone-600">資料</dt>
                <dd>
                  <ul className="space-y-0.5">
                    {documents.items.map(({ key, document }) => (
                      <DocumentItem key={key} documentKey={key} document={document} />
                    ))}
                    {!documents.fiscalYear && (
                      <li>
                        <Link href={series.href} className={compactLink}>
                          {series.name}の案内（要項・過去の成績）
                        </Link>
                      </li>
                    )}
                    {documents.entryList && (
                      <li>
                        <a
                          href={documents.entryList.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={compactLink}
                        >
                          {documents.entryList.label}
                          <span className="sr-only">（新しいタブで開きます）</span>
                        </a>
                      </li>
                    )}
                  </ul>
                </dd>
                <dt className="text-stone-600">一般利用</dt>
                <dd>
                  {offsite ? (
                    '会場は射撃場の外です。射撃場の利用には影響しません。'
                  ) : (
                    <ul className="space-y-0.5">
                      {eventDays(event).map((date) => {
                        const day = getDayStatus(date, schedule);
                        return (
                          <li key={date} className="[word-break:auto-phrase]">
                            <span className="font-bold tabular-nums">{formatMonthDay(date)}</span>{' '}
                            {joinServiceTexts({
                              general: describeService('general', day.general, day.facility),
                              beam: describeService('beam', day.beam, day.facility),
                            })}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </dd>
              </dl>
            </li>
          );
        })}
      </ol>
      <RecentCompetitions events={recent} />
      <p className="mt-2 text-xs text-stone-700">
        予定表の更新：{schedule.updated ? formatUpdated(schedule.updated) : '不明'}
        。大会の日の一般練習・ビーム体験の可否が「確認中」のときは、射撃場へお問い合わせください。
      </p>
    </div>
  );
}
