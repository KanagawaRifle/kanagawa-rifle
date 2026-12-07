'use client';

import { clsx } from 'clsx';
import Link from 'next/link';
import { Fragment, useMemo } from 'react';

import { contactEntries, deadlineFor, matchSeries } from '@/lib/competition-series';
import { eventDocuments } from '@/lib/event-documents';
import { addDays, type DateKey, parseDateKey } from '@/lib/japanese-holidays';
import { formatMonthDay, weekdayLabel } from '@/lib/range-days';
import {
  addMonths,
  describeService,
  eventKind,
  formatUpdated,
  getDayStatus,
  isNotice,
  monthOf,
  monthsBetween,
  type ScheduleEvent,
} from '@/lib/range-schedule';
import { shootingRange } from '@/lib/shooting-range';

import { ApplicationContacts } from './application-contacts';
import { DocumentItem } from './document-item';
import { ServiceTexts } from './service-texts';
import { useRangeSchedule } from '../_lib/schedule-client';
import { compactLink, figures, inlineLink, listAction, secondaryAction } from '../_lib/styles';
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

/** 2026-12-05 → 12/5 */
function slashDate(date: DateKey) {
  const { month, day } = parseDateKey(date);
  return `${month}/${day}`;
}

/**
 * 一覧の左の列の大きな日付（幅 768px 以上）。競技場の日程表のように、数字を大きく、曜日を小さく添える
 *
 * 見出し（h3）にも同じ日付を文字で入れてあるので（読み上げ・検索用）、こちらは読み上げない。
 */
function DateBlock({ event }: { event: ScheduleEvent }) {
  const range = event.endDate !== event.startDate;
  return (
    <p aria-hidden="true" className="hidden md:block">
      <span
        className={clsx(figures, 'block leading-none font-bold text-stone-900', range ? 'text-2xl' : 'text-[2.25rem]')}
      >
        {slashDate(event.startDate)}
        {range && (
          <>
            <span className="mx-0.5 text-stone-500">–</span>
            {slashDate(event.endDate)}
          </>
        )}
      </span>
      <span className="mt-1.5 block text-sm text-stone-600">
        {weekdayLabel(event.startDate)}
        {range && `〜${weekdayLabel(event.endDate)}`}
      </span>
    </p>
  );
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
    <div className="mt-12">
      <h3 className="text-lg font-bold text-stone-900">終わった大会の成績・資料</h3>
      <p className="mt-1 text-xs text-stone-700">大会が終わってから{RECENT_DAYS}日のあいだ載せます。</p>
      <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-300 text-[0.9375rem]">
        {events.map((event) => {
          const series = matchSeries(event.title)!;
          const documents = eventDocuments(series, event, event.startDate);
          const hasResults = documents.items.some((document) => document.key === 'results');
          return (
            // 幅 768px 以上は、日付と大会名を左、資料を右に並べ、資料は大会名の行にそろえる（次回の大会の一覧と同じく、資料は間を空けて横に並べる）
            <li
              key={event.id}
              className="py-3.5 md:grid md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] md:items-end md:gap-x-8"
            >
              {/*
                日付を小さく上に、大会名をその下に置く（次回の大会の一覧の狭い画面と同じ組み方）。日付の後ろに続けると、
                2日間の大会では左の列に収まらず、「冬季ランクリス」「ト競技会」と名前の途中で折り返した
              */}
              <p className="font-bold text-stone-900">
                <span className="block text-sm font-normal text-stone-700 tabular-nums">{formatDates(event)}</span>
                <span className="mt-0.5 block">{event.title}</span>
              </p>
              <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-0.5 text-stone-800 md:mt-0">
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
                      {series.name}の案内<span className="inline-block">（要項・過去の成績）</span>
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
      <ol className="border-t border-stone-900">
        {events.map((event) => {
          const series = matchSeries(event.title)!;
          const offsite = eventKind(event) === 'offsite';
          const deadline = deadlineFor(series, event.startDate);
          const closed = deadline !== undefined && deadline < today;
          const contacts = contactEntries(series.application?.contacts);
          const documents = eventDocuments(series, event, event.startDate);
          return (
            /*
              競技場の日程表のように、幅 768px 以上は左の列に大きな日付、右に大会名・締切・射撃場の利用・資料、右端に申込を置く。
              申込締切などの項目名の列を立てた表にはしない（申込書のように見えた。2026-12-07）。
              大会ごとに同じ電話・FAX・メールを並べず、申込先は開閉できる欄に入れる（申込方法の文は見えるところに置く）
            */
            <li
              key={event.id}
              className="border-b border-stone-200 py-6 md:grid md:grid-cols-[8.5rem_minmax(0,1fr)] md:gap-x-8 md:py-8 lg:grid-cols-[9.5rem_minmax(0,1fr)_14rem]"
            >
              <DateBlock event={event} />
              <div className="min-w-0">
                <h3 className="font-bold text-stone-900">
                  {/* 幅 768px 以上は左の大きな日付が見えるので、見出しの日付は読み上げだけにする */}
                  <span className="block text-sm font-normal text-stone-700 tabular-nums md:sr-only">
                    {formatDates(event)}
                  </span>
                  <span className="mt-0.5 block text-xl leading-snug [word-break:auto-phrase] md:mt-0 md:text-2xl">
                    {event.title}
                    {/* 読み上げは「日付・大会名・開催中」の順 */}
                    {event.startDate <= today && (
                      <span className="ml-3 inline-block text-sm whitespace-nowrap text-red-700">開催中</span>
                    )}
                  </span>
                </h3>
                <dl className="mt-4 grid gap-x-8 gap-y-3 text-[0.9375rem] leading-relaxed sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-stone-600">申込締切</dt>
                    <dd className="mt-0.5 text-stone-900">
                      {deadline ? (
                        <>
                          <span className="font-bold">{formatMonthDay(deadline)}まで</span>（
                          {series.application!.deadline!.label}）
                          {closed && <span className="ml-1 font-bold">締切済み</span>}
                        </>
                      ) : (
                        '要項・案内でご確認ください'
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-stone-600">射撃場の一般利用</dt>
                    <dd className="mt-0.5 text-stone-900">
                      {offsite ? (
                        '会場は射撃場の外です。射撃場の利用には影響しません。'
                      ) : (
                        <ul className="space-y-0.5">
                          {eventDays(event).map((date) => {
                            const day = getDayStatus(date, schedule);
                            return (
                              <li key={date}>
                                <span className="font-bold tabular-nums">{formatMonthDay(date)}</span>{' '}
                                <ServiceTexts
                                  texts={{
                                    general: describeService('general', day.general, day.facility),
                                    beam: describeService('beam', day.beam, day.facility),
                                  }}
                                />
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-stone-600">資料</dt>
                    <dd className="mt-0.5">
                      {/* 資料は1行に間を空けて並べる（狭い画面では折り返す） */}
                      <ul className="flex flex-wrap gap-x-5 gap-y-0.5 text-stone-800">
                        {documents.items.map(({ key, document }) => (
                          <DocumentItem key={key} documentKey={key} document={document} />
                        ))}
                        {!documents.fiscalYear && (
                          <li>
                            <Link href={series.href} className={compactLink}>
                              {series.name}の案内<span className="inline-block">（要項・過去の成績）</span>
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
                  </div>
                </dl>
              </div>
              {/*
                申込。申込フォームがあればボタンにし（締切を過ぎた大会は目立たない形）、その下に申込方法の文と、
                電話・FAX・メールの宛先を開閉できる欄に入れる。幅 1024px 以上は右端の列、狭い画面では内容の下に置く
              */}
              <div className="mt-5 text-sm leading-relaxed text-stone-800 md:col-start-2 lg:col-start-3 lg:row-start-1 lg:mt-1">
                {series.application?.form && (
                  <a
                    href={series.application.form}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={clsx(closed ? secondaryAction : listAction, 'w-full sm:w-auto lg:w-full')}
                  >
                    申込フォームを開く
                    <span className="sr-only">（新しいタブで開きます）</span>
                  </a>
                )}
                {/*
                  申込方法は方法ごとに1つのまとまりにし、「メー」「ル」のように語の途中で折り返さない。文節で折り返す
                  （word-break: auto-phrase）と、大会の数だけ文節の解析が増え、モバイルの Lighthouse で一覧を描く処理が長くなった
                */}
                <p className={clsx(series.application?.form && 'mt-2', 'text-stone-700')}>
                  申込方法：
                  {series.application
                    ? series.application.methods.split('・').map((method, index) => (
                        <Fragment key={method}>
                          {index > 0 && '・'}
                          <span className="inline-block">{method}</span>
                        </Fragment>
                      ))
                    : '大会の案内でご確認ください'}
                </p>
                {contacts.length > 0 && (
                  // 申込先は、開閉に合わせて高さを滑らかに伸び縮みさせる（data-range-details。app/globals.css）
                  <details className="group mt-1" data-range-details="">
                    <summary className="focus-visible:ring-range-600 inline-flex min-h-8 cursor-pointer list-none items-center gap-1 font-bold text-stone-900 underline decoration-transparent hover:decoration-current focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                      <span aria-hidden="true" className="text-park-700 w-3 text-center group-open:hidden">
                        ＋
                      </span>
                      <span aria-hidden="true" className="text-park-700 hidden w-3 text-center group-open:inline">
                        −
                      </span>
                      {/* 宛先は申込方法に挙げたものだけ（電話を受けない大会は「FAX・メール」） */}
                      申込先（{contacts.map((entry) => entry.label).join('・')}）
                    </summary>
                    <ApplicationContacts contacts={series.application?.contacts} className="mt-1 pl-4" />
                  </details>
                )}
              </div>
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
