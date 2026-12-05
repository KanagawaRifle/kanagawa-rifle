'use client';

import { clsx } from 'clsx';
import Link from 'next/link';
import { useMemo } from 'react';

import { deadlineFor, documentLabels, documentsFor, documentStatusLabels, matchSeries } from '@/lib/competition-series';
import { addDays } from '@/lib/japanese-holidays';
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
  type ScheduleEvent,
} from '@/lib/range-schedule';
import { formatDate, shootingRange } from '@/lib/shooting-range';

import { ApplicationContacts } from './application-contacts';
import { useRangeSchedule } from '../_lib/schedule-client';
import { compactLink, inlineLink } from '../_lib/styles';
import { useJapanNow } from '../_lib/use-japan-now';

/** 先の予定を読み込む月数（今月を含む） */
const MONTH_COUNT = 4;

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

/**
 * 次回の大会。予定表の大会を、申込締切・申込先・資料・一般利用への影響とあわせて並べる
 *
 * 開催日は予定表（Google カレンダー）から読み、申込先・資料は lib/competition-series.ts から取る。
 */
export function UpcomingCompetitions() {
  const now = useJapanNow();
  const today = now?.date;
  const months = useMemo(
    () => (today ? Array.from({ length: MONTH_COUNT }, (_, index) => addMonths(monthOf(today), index)) : []),
    [today],
  );
  const schedule = useRangeSchedule(months);

  if (!today || schedule.state === 'loading') {
    return <p className={clsx(reserved, 'text-sm text-stone-700')}>予定表から次回の大会を読み込んでいます…</p>;
  }
  if (schedule.state === 'error') {
    return (
      <p className={clsx(reserved, 'text-sm text-stone-800')}>
        <span className="font-bold text-red-700">予定表を読み込めませんでした。</span>
        開催日は、下の各大会の案内か射撃場（
        <a href={`tel:${shootingRange.telephone}`} className={clsx(inlineLink, 'tabular-nums')}>
          {shootingRange.telephone}
        </a>
        ）でご確認ください。
        <button type="button" onClick={schedule.retry} className={clsx(inlineLink, 'ml-1')}>
          もう一度読み込む
        </button>
      </p>
    );
  }

  const events = schedule.events
    .filter((event) => event.endDate >= today && !isNotice(event))
    .filter((event) => matchSeries(event.title) && matchSeries(event.title)!.key !== 'class')
    .filter((event, index, all) => all.findIndex((other) => other.id === event.id) === index)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  if (events.length === 0) {
    return (
      <p className={clsx(reserved, 'text-sm text-stone-800')}>
        今後{MONTH_COUNT}か月の予定表に、大会はまだ載っていません。
      </p>
    );
  }

  return (
    <div className={reserved}>
      <ol className="divide-y divide-stone-200 border-y border-stone-300">
        {events.map((event) => {
          const series = matchSeries(event.title)!;
          const offsite = eventKind(event) === 'offsite';
          const deadline = deadlineFor(series, event.startDate);
          const documents = documentsFor(series, event.startDate);
          const entryList = documents?.entryList ?? series.entryList;
          return (
            <li key={event.id} className="py-4">
              <h3 className="font-bold text-stone-900">
                <span className="text-range-800 tabular-nums">
                  {formatMonthDay(event.startDate)}
                  {event.endDate !== event.startDate && `〜${formatMonthDay(event.endDate)}`}
                </span>
                <span className="ml-2">{event.title}</span>
                {event.startDate <= today && <span className="ml-2 text-sm text-red-700">開催中</span>}
              </h3>
              <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-x-3 gap-y-1.5 text-sm">
                <dt className="text-range-700 font-bold">申込締切</dt>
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
                <dt className="text-range-700 font-bold">申込方法</dt>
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
                <dt className="text-range-700 font-bold">資料</dt>
                <dd>
                  <ul className="space-y-0.5">
                    {documents ? (
                      (Object.keys(documentLabels) as (keyof typeof documentLabels)[]).map((key) => {
                        const document = documents.documents[key];
                        return (
                          <li key={key}>
                            {documentLabels[key]}：
                            {document.status === 'published' ? (
                              <>
                                {/* PDF は新しいタブで開き、当サイトのページ（ランクリストの成績）は同じタブで開く */}
                                {document.url.endsWith('.pdf') ? (
                                  <a
                                    href={document.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={compactLink}
                                  >
                                    {documentLabels[key]}を開く
                                    <span className="sr-only">（PDF・新しいタブで開きます）</span>
                                  </a>
                                ) : (
                                  <Link href={document.url} className={compactLink}>
                                    {documentLabels[key]}を開く
                                  </Link>
                                )}
                                {document.revised && (
                                  <span className="text-stone-700">
                                    （最終改訂 {formatDate(document.revised)}
                                    {document.revisedNote && `・${document.revisedNote}`}）
                                  </span>
                                )}
                              </>
                            ) : (
                              documentStatusLabels[document.status]
                            )}
                          </li>
                        );
                      })
                    ) : (
                      <li>
                        <Link href={series.href} className={compactLink}>
                          {series.name}の案内（要項・過去の成績）
                        </Link>
                      </li>
                    )}
                    {entryList && (
                      <li>
                        <a href={entryList.url} target="_blank" rel="noopener noreferrer" className={compactLink}>
                          {entryList.label}
                          <span className="sr-only">（新しいタブで開きます）</span>
                        </a>
                      </li>
                    )}
                  </ul>
                </dd>
                <dt className="text-range-700 font-bold">一般利用</dt>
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
      <p className="mt-2 text-xs text-stone-700">
        予定表の更新：{schedule.updated ? formatUpdated(schedule.updated) : '不明'}
        。大会の日の一般練習・ビーム体験の可否が「確認中」のときは、射撃場へお問い合わせください。
      </p>
    </div>
  );
}
