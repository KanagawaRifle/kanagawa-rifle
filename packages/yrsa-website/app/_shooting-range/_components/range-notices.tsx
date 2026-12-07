'use client';

import { clsx } from 'clsx';
import { useMemo } from 'react';

import type { Locale } from '@/lib/i18n';
import { addDays, type DateKey } from '@/lib/japanese-holidays';
import { formatFullDate, formatMonthDay, toJapanTime } from '@/lib/range-days';
import type { NoticeSnapshot } from '@/lib/range-notice-snapshot';
import {
  buildNotices,
  NOTICE_DAYS,
  type NoticeCategory,
  noticeCategoryLabels,
  type RangeNotice,
} from '@/lib/range-notices';
import { formatUpdated, monthsBetween } from '@/lib/range-schedule';
import { sanitizeHtml } from '@/lib/sanitize';
import { shootingRange } from '@/lib/shooting-range';

import { MoreLink } from './more-link';
import { useRangeSchedule } from '../_lib/schedule-client';
import { inlineLink } from '../_lib/styles';
import { useJapanNow } from '../_lib/use-japan-now';

/** 種類の文字の色。枠で囲まず、色だけにも頼らず、種類の名前を文字で示す */
const categoryClass: Record<NoticeCategory, string> = {
  closure: 'text-red-700',
  opening: 'text-range-800',
  restriction: 'text-amber-800',
  notice: 'text-stone-700',
};

/**
 * お知らせの一覧の文（言語ごと）。お知らせの件名と担当者が書いた説明は日本語のまま出す（英語のページでは lang="ja" を付ける）
 */
const text = {
  ja: {
    periodSeparator: '〜',
    snapshot: (time: string) => `${time}時点の予定表による一覧です。`,
    snapshotNoscript: 'JavaScript が無効のため、最新の予定表に更新できません。',
    failedLatest: '最新の予定表を読み込めませんでした。',
    failed: '予定表を読み込めませんでした。',
    stale: (time: string) => `下の一覧は${time}時点の内容で、その後の変更が入っていないことがあります。`,
    callBefore: '臨時休場などは射撃場（',
    callAfter: '）へお問い合わせください。',
    retry: 'もう一度読み込む',
    updated: '予定表の更新：',
    unknown: '不明',
    loading: '予定表からお知らせを読み込んでいます…',
    noscript: (telephone: string) =>
      `JavaScript が無効のため、お知らせを表示できません。臨時休場などは射撃場（${telephone}）へお問い合わせください。`,
    none: '現在、お知らせはありません。',
    posted: '掲載',
    revised: '更新',
    dateSeparator: '・',
    all: (count: number) => `すべてのお知らせ（${count}件）`,
  },
  en: {
    periodSeparator: ' – ',
    snapshot: (time: string) => `This list is based on the schedule as of ${time}.`,
    snapshotNoscript: ' It cannot be updated because JavaScript is turned off.',
    failedLatest: 'Could not load the latest schedule. ',
    failed: 'Could not load the schedule. ',
    stale: (time: string) => `The list below is as of ${time} and may not include later changes. `,
    callBefore: 'For temporary closures and other changes, please call the range (',
    callAfter: ').',
    retry: 'Try again',
    updated: 'Schedule updated: ',
    unknown: 'unknown',
    loading: 'Loading notices from the schedule…',
    noscript: (telephone: string) =>
      `Notices cannot be shown because JavaScript is turned off. For temporary closures and other changes, please call the range (${telephone}).`,
    none: 'There are no notices at the moment.',
    posted: 'Posted',
    revised: 'Updated',
    dateSeparator: ' · ',
    all: (count: number) => `All notices (${count})`,
  },
} satisfies Record<Locale, unknown>;

/** 12月29日（火）〜1月3日（日） / Tue, Dec 29 – Sun, Jan 3 */
function formatPeriod(notice: RangeNotice, locale: Locale): string {
  if (notice.startDate === notice.endDate) return formatMonthDay(notice.startDate, locale);
  return `${formatMonthDay(notice.startDate, locale)}${text[locale].periodSeparator}${formatMonthDay(notice.endDate, locale)}`;
}

/** ISO 8601 の日時を、日本時間の日付（2026年11月19日 / November 19, 2026）にする */
function formatJapanDate(iso: string, locale: Locale): string {
  return formatFullDate(toJapanTime(new Date(iso)).date, locale);
}

interface RangeNoticesProps {
  locale: Locale;
  /** 載せる件数の上限（施設トップの告知欄）。省くとすべて */
  limit?: number;
  /** 上限を超えたときの「すべてのお知らせ」のリンク先 */
  moreHref?: string;
  /** お知らせの見出しのレベル */
  headingLevel?: 3 | 4;
  /**
   * 予定表を読む前から取っておく高さ（Tailwind のクラス）
   *
   * お知らせのページのように一覧の下に内容があり、最初の画面に入るときは、画面の下端より先まで取っておく。
   * 一覧が伸び縮みしても見えている内容がずれない（CLS にならない）。
   */
  reserveClass?: string;
  /**
   * サーバーで予定表から作った一覧（lib/range-notice-snapshot.ts）
   *
   * 最新の予定表を読むまでと、読めなかったとき（JavaScript が動かないときも）は、この一覧を作った日時とともに出す。
   */
  snapshot?: NoticeSnapshot;
}

/** サーバーで作った一覧を出すときの、いつの予定表から作ったかの一行（最新の予定表を読むまで・JavaScript が無効のとき） */
function SnapshotNote({ locale, snapshot }: { locale: Locale; snapshot: Extract<NoticeSnapshot, { state: 'ready' }> }) {
  const t = text[locale];
  return (
    <p className="mt-3 text-xs leading-relaxed text-stone-600">
      {t.snapshot(formatUpdated(snapshot.checkedAt, locale))}
      <noscript>{t.snapshotNoscript}</noscript>
    </p>
  );
}

/** 予定表を読めなかったときの案内。電話と、もう一度読み込むボタン */
function ErrorNote({
  locale,
  retry,
  checked,
  className,
}: {
  locale: Locale;
  retry: () => void;
  /** サーバーで作った一覧を代わりに出しているときの、その日時 */
  checked?: string;
  className?: string;
}) {
  const t = text[locale];
  return (
    <p role="status" className={clsx('text-sm text-stone-800', className)}>
      <span className="font-bold text-red-700">{checked ? t.failedLatest : t.failed}</span>
      {checked && t.stale(checked)}
      {t.callBefore}
      <a href={`tel:${shootingRange.telephone}`} className={clsx(inlineLink, 'whitespace-nowrap tabular-nums')}>
        {shootingRange.telephone}
      </a>
      {t.callAfter}
      <button type="button" onClick={retry} className={clsx(inlineLink, 'ml-1')}>
        {t.retry}
      </button>
    </p>
  );
}

/**
 * 射撃場のお知らせの一覧（臨時休場・臨時開場・大会による利用制限・担当者のお知らせ）
 *
 * 予定表から作るので、担当者が予定表を書き換えれば配布なしで変わる（lib/range-notices.ts）。
 * 期間の終わったお知らせは出さない。
 */
export function RangeNotices({
  locale,
  limit,
  moreHref,
  headingLevel = 3,
  reserveClass = 'min-h-24',
  snapshot,
}: RangeNoticesProps) {
  const t = text[locale];
  const now = useJapanNow();
  const today: DateKey | undefined = now?.date;
  const until = today ? addDays(today, NOTICE_DAYS) : undefined;
  const months = useMemo(() => (today && until ? monthsBetween(today, until) : []), [today, until]);
  const schedule = useRangeSchedule(months);
  const ready = snapshot?.state === 'ready' ? snapshot : undefined;

  // 最新の予定表を読めた: その一覧。読む前・読めなかった: サーバーで作った一覧（今日より前に終わったものは除く）
  if (today && until && schedule.state === 'ready') {
    return (
      <NoticeList
        locale={locale}
        notices={buildNotices(schedule, today, until, locale)}
        limit={limit}
        moreHref={moreHref}
        headingLevel={headingLevel}
        reserveClass={reserveClass}
        footer={
          <p className="mt-3 text-xs leading-relaxed text-stone-600">
            {t.updated}
            {schedule.updated ? formatUpdated(schedule.updated, locale) : t.unknown}
          </p>
        }
      />
    );
  }
  const failed = schedule.state === 'error';
  if (ready) {
    const notices = today ? ready.notices.filter((notice) => notice.endDate >= today) : ready.notices;
    return (
      <NoticeList
        locale={locale}
        notices={notices}
        limit={limit}
        moreHref={moreHref}
        headingLevel={headingLevel}
        reserveClass={reserveClass}
        header={
          failed ? (
            <ErrorNote
              locale={locale}
              retry={schedule.retry}
              checked={formatUpdated(ready.checkedAt, locale)}
              className="mb-4"
            />
          ) : null
        }
        footer={failed ? null : <SnapshotNote locale={locale} snapshot={ready} />}
      />
    );
  }

  if (failed) return <ErrorNote locale={locale} retry={schedule.retry} className={reserveClass} />;
  return (
    <p className={clsx(reserveClass, 'text-sm text-stone-700')}>
      {t.loading}
      <noscript>{t.noscript(shootingRange.telephone)}</noscript>
    </p>
  );
}

/** お知らせの一覧。header は一覧の上（読めなかったときの案内）、footer は下（いつの予定表か） */
function NoticeList({
  locale,
  notices,
  limit,
  moreHref,
  headingLevel,
  reserveClass,
  header,
  footer,
}: {
  locale: Locale;
  notices: RangeNotice[];
  limit?: number;
  moreHref?: string;
  headingLevel: 3 | 4;
  reserveClass: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const Heading = `h${headingLevel}` as const;
  const shown = limit ? notices.slice(0, limit) : notices;
  const t = text[locale];
  // 日本語以外のページでは、件名と担当者の書いた説明に lang="ja" を付ける（読み上げが日本語として読む）
  const ja = locale === 'ja' ? undefined : 'ja';
  return (
    <div className={reserveClass}>
      {header}
      {notices.length === 0 ? (
        <p className="text-sm text-stone-800">{t.none}</p>
      ) : (
        <ul className="divide-y divide-stone-200 border-y border-stone-200 border-t-stone-300">
          {shown.map((notice) => (
            // 幅 768px 以上では、施設のお知らせの一覧のように左の列に種類と期間を置き、右に件名と説明を続ける
            <li key={notice.key} className="py-4 md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:gap-x-8 md:py-5">
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm md:block md:pt-0.5">
                <span className={clsx('font-bold md:block', categoryClass[notice.category])}>
                  {noticeCategoryLabels[locale][notice.category]}
                </span>
                <span className="text-stone-700 tabular-nums md:mt-1 md:block md:text-stone-800">
                  {formatPeriod(notice, locale)}
                </span>
              </p>
              <div>
                <Heading lang={ja} className="mt-1 text-base font-bold text-stone-900 sm:text-[1.0625rem] md:mt-0">
                  {notice.title}
                </Heading>
                {notice.summary && <p className="mt-0.5 text-sm leading-relaxed text-stone-700">{notice.summary}</p>}
                {notice.descriptionHtml && (
                  <div
                    lang={ja}
                    className="[&_a]:text-range-800 mt-1 text-sm leading-relaxed text-stone-700 [&_a]:underline [&_li]:my-0.5 [&_ul]:list-disc [&_ul]:pl-4"
                    // 担当者が予定表に書いた HTML なので、危険な要素を除いてから表示する
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(notice.descriptionHtml) }}
                  />
                )}
                {(notice.created || notice.updated) && (
                  <p className="mt-1 text-xs text-stone-600">
                    {notice.created && (
                      <>
                        {t.posted} {formatJapanDate(notice.created, locale)}
                      </>
                    )}
                    {notice.created && notice.updated && t.dateSeparator}
                    {notice.updated && (
                      <>
                        {t.revised} {formatJapanDate(notice.updated, locale)}
                      </>
                    )}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {footer}
      {moreHref && limit && notices.length > limit && (
        <MoreLink href={moreHref} className="mt-4">
          {t.all(notices.length)}
        </MoreLink>
      )}
    </div>
  );
}
