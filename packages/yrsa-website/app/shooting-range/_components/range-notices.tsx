'use client';

import { clsx } from 'clsx';
import { useMemo } from 'react';

import { addDays, type DateKey } from '@/lib/japanese-holidays';
import { formatMonthDay, toJapanTime } from '@/lib/range-days';
import type { NoticeSnapshot } from '@/lib/range-notice-snapshot';
import { buildNotices, NOTICE_DAYS, type NoticeCategory, type RangeNotice } from '@/lib/range-notices';
import { formatUpdated, monthsBetween } from '@/lib/range-schedule';
import { sanitizeHtml } from '@/lib/sanitize';
import { formatDate, shootingRange } from '@/lib/shooting-range';

import { MoreLink } from './more-link';
import { useRangeSchedule } from '../_lib/schedule-client';
import { inlineLink } from '../_lib/styles';
import { useJapanNow } from '../_lib/use-japan-now';

/** 種類の文字の色。枠で囲まず、色だけにも頼らず、種類の名前を文字で示す */
const categoryClass: Record<NoticeCategory, string> = {
  休場: 'text-red-700',
  臨時開場: 'text-range-800',
  利用制限: 'text-amber-800',
  お知らせ: 'text-stone-700',
};

/** 12月29日（火）〜1月3日（日） */
function formatPeriod(notice: RangeNotice): string {
  if (notice.startDate === notice.endDate) return formatMonthDay(notice.startDate);
  return `${formatMonthDay(notice.startDate)}〜${formatMonthDay(notice.endDate)}`;
}

/** ISO 8601 の日時を、日本時間の日付（2026年11月19日）にする */
function formatJapanDate(iso: string): string {
  return formatDate(toJapanTime(new Date(iso)).date);
}

interface RangeNoticesProps {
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
function SnapshotNote({ snapshot }: { snapshot: Extract<NoticeSnapshot, { state: 'ready' }> }) {
  return (
    <p className="mt-3 text-xs leading-relaxed text-stone-600">
      {formatUpdated(snapshot.checkedAt)}時点の予定表による一覧です。
      <noscript>JavaScript が無効のため、最新の予定表に更新できません。</noscript>
    </p>
  );
}

/** 予定表を読めなかったときの案内。電話と、もう一度読み込むボタン */
function ErrorNote({
  retry,
  checked,
  className,
}: {
  retry: () => void;
  /** サーバーで作った一覧を代わりに出しているときの、その日時 */
  checked?: string;
  className?: string;
}) {
  return (
    <p role="status" className={clsx('text-sm text-stone-800', className)}>
      <span className="font-bold text-red-700">
        {checked ? '最新の予定表を読み込めませんでした。' : '予定表を読み込めませんでした。'}
      </span>
      {checked && `下の一覧は${checked}時点の内容で、その後の変更が入っていないことがあります。`}
      臨時休場などは射撃場（
      <a href={`tel:${shootingRange.telephone}`} className={clsx(inlineLink, 'whitespace-nowrap tabular-nums')}>
        {shootingRange.telephone}
      </a>
      ）へお問い合わせください。
      <button type="button" onClick={retry} className={clsx(inlineLink, 'ml-1')}>
        もう一度読み込む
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
  limit,
  moreHref,
  headingLevel = 3,
  reserveClass = 'min-h-24',
  snapshot,
}: RangeNoticesProps) {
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
        notices={buildNotices(schedule, today, until)}
        limit={limit}
        moreHref={moreHref}
        headingLevel={headingLevel}
        reserveClass={reserveClass}
        footer={
          <p className="mt-3 text-xs leading-relaxed text-stone-600">
            予定表の更新：{schedule.updated ? formatUpdated(schedule.updated) : '不明'}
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
        notices={notices}
        limit={limit}
        moreHref={moreHref}
        headingLevel={headingLevel}
        reserveClass={reserveClass}
        header={
          failed ? <ErrorNote retry={schedule.retry} checked={formatUpdated(ready.checkedAt)} className="mb-4" /> : null
        }
        footer={failed ? null : <SnapshotNote snapshot={ready} />}
      />
    );
  }

  if (failed) return <ErrorNote retry={schedule.retry} className={reserveClass} />;
  return (
    <p className={clsx(reserveClass, 'text-sm text-stone-700')}>
      予定表からお知らせを読み込んでいます…
      <noscript>
        JavaScript が無効のため、お知らせを表示できません。臨時休場などは射撃場（{shootingRange.telephone}
        ）へお問い合わせください。
      </noscript>
    </p>
  );
}

/** お知らせの一覧。header は一覧の上（読めなかったときの案内）、footer は下（いつの予定表か） */
function NoticeList({
  notices,
  limit,
  moreHref,
  headingLevel,
  reserveClass,
  header,
  footer,
}: {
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
  return (
    <div className={reserveClass}>
      {header}
      {notices.length === 0 ? (
        <p className="text-sm text-stone-800">現在、お知らせはありません。</p>
      ) : (
        <ul className="divide-y divide-stone-200 border-y border-stone-200 border-t-stone-300">
          {shown.map((notice) => (
            // 幅 768px 以上では、施設のお知らせの一覧のように左の列に種類と期間を置き、右に件名と説明を続ける
            <li key={notice.key} className="py-4 md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:gap-x-8 md:py-5">
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm md:block md:pt-0.5">
                <span className={clsx('font-bold md:block', categoryClass[notice.category])}>{notice.category}</span>
                <span className="text-stone-700 tabular-nums md:mt-1 md:block md:text-stone-800">
                  {formatPeriod(notice)}
                </span>
              </p>
              <div>
                <Heading className="mt-1 text-base font-bold text-stone-900 sm:text-[1.0625rem] md:mt-0">
                  {notice.title}
                </Heading>
                {notice.summary && <p className="mt-0.5 text-sm leading-relaxed text-stone-700">{notice.summary}</p>}
                {notice.descriptionHtml && (
                  <div
                    className="[&_a]:text-range-800 mt-1 text-sm leading-relaxed text-stone-700 [&_a]:underline [&_li]:my-0.5 [&_ul]:list-disc [&_ul]:pl-4"
                    // 担当者が予定表に書いた HTML なので、危険な要素を除いてから表示する
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(notice.descriptionHtml) }}
                  />
                )}
                {(notice.created || notice.updated) && (
                  <p className="mt-1 text-xs text-stone-600">
                    {notice.created && <>掲載 {formatJapanDate(notice.created)}</>}
                    {notice.created && notice.updated && '・'}
                    {notice.updated && <>更新 {formatJapanDate(notice.updated)}</>}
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
          すべてのお知らせ（{notices.length}件）
        </MoreLink>
      )}
    </div>
  );
}
