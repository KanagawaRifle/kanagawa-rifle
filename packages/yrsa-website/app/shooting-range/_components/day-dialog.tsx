'use client';

import { clsx } from 'clsx';
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import {
  deadlineFor,
  documentLabels,
  documentsFor,
  documentStatusLabels,
  type DocumentStatus,
  matchSeries,
} from '@/lib/competition-series';
import type { DateKey } from '@/lib/japanese-holidays';
import { formatMonthDay } from '@/lib/range-days';
import {
  basisLabels,
  type DayEvent,
  dayHeadline,
  type DayStatus,
  describeService,
  formatEventTime,
  formatUpdated,
  joinServiceTexts,
  type ScheduleSnapshot,
  type ServiceKey,
  serviceLabels,
  serviceTone,
  serviceValuesOn,
} from '@/lib/range-schedule';
import { sanitizeHtml } from '@/lib/sanitize';
import { formatDate, shootingRange } from '@/lib/shooting-range';

import { compactLink, inlineLink, toneText } from '../_lib/styles';

const telLink = (
  <a href={`tel:${shootingRange.telephone}`} className={clsx(inlineLink, 'whitespace-nowrap tabular-nums')}>
    {shootingRange.telephone}
  </a>
);

/** 一般練習・ビーム体験の文の下に添える、根拠と次にすること */
function ServiceNote({ day, service }: { day: DayStatus; service: ServiceKey }) {
  const status = day[service];
  if (!day.facility.open) return null;
  const reasons = status.reasons.join('・');
  switch (status.basis) {
    case 'pending':
      return (
        <>
          {reasons}があるため、利用できる時間を確認中です。来場前に射撃場（{telLink}）へお問い合わせください。
        </>
      );
    case 'failed':
      return <>大会・臨時休場がないか、射撃場（{telLink}）へお問い合わせください。</>;
    case 'changed':
      return <>{reasons ? `${reasons}のため` : basisLabels.changed}</>;
    default:
      return status.note ? <>{status.note}。</> : null;
  }
}

/** 注記の中身が同じかを見分ける鍵（根拠・理由・注意が同じなら同じ文になる） */
function noteKey(day: DayStatus, service: ServiceKey): string {
  const status = day[service];
  if (!day.facility.open || status.basis === 'regular' || status.basis === 'loading') return status.note ?? '';
  return [status.basis, ...status.reasons].join('|');
}

/** 一般練習・ビーム体験の状況の一覧。両方の注記が同じなら、一覧の下に一度だけ書く */
export function ServiceList({ day, services }: { day: DayStatus; services: readonly ServiceKey[] }) {
  const keys = services.map((service) => noteKey(day, service));
  const shared = services.length > 1 && keys[0] !== '' && keys.every((key) => key === keys[0]);
  return (
    <div className="border-y border-stone-200">
      <dl className="divide-y divide-stone-200">
        {services.map((service) => {
          const tone = serviceTone(service, day[service], day.facility);
          return (
            <div key={service} className="grid grid-cols-[5.5rem_1fr] gap-x-3 py-2.5">
              <dt className="text-range-700 pt-0.5 text-sm font-bold">{serviceLabels[service]}</dt>
              <dd className="min-w-0">
                <p className={clsx('leading-snug font-bold', toneText[tone])}>
                  {describeService(service, day[service], day.facility)}
                </p>
                {!shared && (
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-700 empty:hidden">
                    <ServiceNote day={day} service={service} />
                  </p>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      {shared && (
        <p className="border-t border-stone-200 py-2 text-xs leading-relaxed text-stone-700">
          <ServiceNote day={day} service={services[0]!} />
        </p>
      )}
    </div>
  );
}

function DocumentItem({ label, document }: { label: string; document: DocumentStatus }) {
  if (document.status !== 'published') {
    return (
      <li>
        {label}：<span className="text-stone-700">{documentStatusLabels[document.status]}</span>
      </li>
    );
  }
  return (
    <li>
      {label}：{/* PDF は新しいタブで開き、当サイトのページ（ランクリストの成績）は同じタブで開く */}
      {document.url.endsWith('.pdf') ? (
        <a href={document.url} target="_blank" rel="noopener noreferrer" className={compactLink}>
          {label}を開く
          <span className="sr-only">（PDF・新しいタブで開きます）</span>
        </a>
      ) : (
        <Link href={document.url} className={compactLink}>
          {label}を開く
        </Link>
      )}
      {document.revised && (
        <span className="text-stone-700">
          （最終改訂 {formatDate(document.revised)}
          {document.revisedNote && `・${document.revisedNote}`}）
        </span>
      )}
    </li>
  );
}

/** 予定1件の、一般利用への影響と大会の案内 */
function EventItem({ item, date, today }: { item: DayEvent; date: DateKey; today?: DateKey }) {
  const { event, kind } = item;
  const series = matchSeries(event.title);
  const values = serviceValuesOn(event, date);
  const deadline = series && kind === 'event' ? deadlineFor(series, event.startDate) : undefined;
  const documents = series ? documentsFor(series, date) : undefined;
  const entryList = documents?.entryList ?? series?.entryList;
  const time = formatEventTime(event, date);

  // 射撃教室の混雑の注意は、上の一般練習の欄に添えてあるので繰り返さない
  const impact = {
    closure: '射撃場は休場です。',
    opening: '通常の休場日ですが、開場します。',
    class: '一般利用はできます。',
    offsite: '会場は射撃場の外です。射撃場の利用には影響しません。',
    notice: 'お知らせです。一般練習・ビーム体験には影響しません。',
    event:
      values.general || values.beam
        ? joinServiceTexts({ general: values.general ?? '確認中', beam: values.beam ?? '確認中' })
        : '一般練習・ビーム体験に影響があるかは確認中です。',
  }[kind];

  return (
    <li className="py-3">
      <p className="font-bold text-stone-900">
        {event.title}
        {/* 射撃教室は予定表では終日の予定なので「終日」と出さない（時間は一般練習の欄の注意にある） */}
        {!(kind === 'class' && time === '終日') && (
          <span className="ml-2 text-sm font-normal text-stone-700">{time}</span>
        )}
      </p>
      <p className="mt-1 text-sm text-stone-800">
        <span className="font-bold">一般利用への影響：</span>
        {impact}
      </p>
      {series && kind !== 'closure' && (
        <ul className="mt-1.5 space-y-0.5 text-sm text-stone-800">
          <li>
            <Link href={series.href} className={compactLink}>
              {series.name}の案内（要項・申込方法）
            </Link>
          </li>
          {deadline && series.application?.deadline && (
            <li>
              申込締切：{formatMonthDay(deadline)}（{series.application.deadline.label}）
              {today && deadline < today && <span className="font-bold">・締切済み</span>}
            </li>
          )}
          {series.application && kind === 'event' && <li>申込方法：{series.application.methods}</li>}
          {documents &&
            (Object.keys(documentLabels) as (keyof typeof documentLabels)[]).map((key) => (
              <DocumentItem key={key} label={documentLabels[key]} document={documents.documents[key]} />
            ))}
          {entryList && (
            <li>
              <a href={entryList.url} target="_blank" rel="noopener noreferrer" className={compactLink}>
                {entryList.label}
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
            </li>
          )}
          {series.results && !documents && (
            <li>
              <Link href={series.results} className={compactLink}>
                成績の一覧
              </Link>
            </li>
          )}
        </ul>
      )}
      {event.descriptionHtml && (
        <details className="mt-1.5 text-sm">
          <summary className="text-range-800 cursor-pointer font-bold">予定表のメモ</summary>
          <div
            className="[&_a]:text-range-700 mt-1 leading-relaxed text-stone-800 [&_a]:underline [&_li]:my-0.5 [&_ul]:list-disc [&_ul]:pl-4"
            // 予定表の説明は担当者が書いた HTML なので、危険な要素を除いてから表示する
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(event.descriptionHtml) }}
          />
        </details>
      )}
    </li>
  );
}

/** ある日の利用案内（施設・一般練習・ビーム体験・予定）。ダイアログの中身 */
export function DayDetails({ day, schedule, today }: { day: DayStatus; schedule: ScheduleSnapshot; today?: DateKey }) {
  return (
    <div className="space-y-4">
      {/* 太字にしない。すぐ下の一般練習・ビーム体験の欄が太字で、この行だけ太字だと見出しに見える */}
      <p className="text-sm">
        <span className="text-stone-900">
          {day.facility.open ? dayHeadline(day) : `休場日（${day.facility.reason}）`}
        </span>
        {day.holiday && <span className="ml-2 text-stone-700">{day.holiday}</span>}
        {/*
          「通常どおり」は書かない。大会の日に「開場日（通常どおり）」と読めて、一般利用できると誤解されるため。
          読み込み中・読み込めないときは、見出しの語（読み込み中・未確認）の理由として、利用の可否が決まっていないことを書く
        */}
        {day.facility.basis !== 'regular' && (
          <span className="ml-2 text-xs text-stone-600">
            （{basisLabels[day.facility.basis]}
            {day.facility.open && (day.facility.basis === 'loading' || day.facility.basis === 'failed')
              ? '。利用の可否は未確定です'
              : ''}
            ）
          </span>
        )}
      </p>
      <ServiceList day={day} services={['general', 'beam']} />
      {day.events.length > 0 && (
        <section aria-label="この日の予定">
          <h3 className="text-sm font-bold text-stone-900">この日の予定</h3>
          <ul className="divide-y divide-stone-200">
            {day.events.map((item) => (
              <EventItem key={`${item.event.id}-${item.event.title}`} item={item} date={day.date} today={today} />
            ))}
          </ul>
        </section>
      )}
      <p className="text-xs leading-relaxed text-stone-700">
        {schedule.state === 'ready' && schedule.updated && <>予定表の更新：{formatUpdated(schedule.updated)}。</>}
        予定は変わることがあります。確認は射撃場（{telLink}）へ。
      </p>
    </div>
  );
}

/**
 * 日付の詳細を開くダイアログ（HTML の dialog 要素）
 *
 * Esc・閉じるボタンで閉じ、開く前にフォーカスのあった日付のボタンへフォーカスを戻す。
 * Radix のダイアログより送るコードが少ないので、最初の画面にある「本日」の欄からも開ける。
 */
export function useDayDialog() {
  const [date, setDate] = useState<DateKey | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const open = useCallback((next: DateKey) => {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDate(next);
  }, []);
  const close = useCallback(() => {
    setDate(null);
    // 日付のボタンが描き直されていても、同じ日付のボタンへ戻す
    const element = trigger.current;
    trigger.current = null;
    if (element?.isConnected) element.focus();
    else if (element?.dataset.date)
      document.querySelector<HTMLElement>(`[data-date="${element.dataset.date}"]`)?.focus();
  }, []);
  return { date, open, close };
}

export function DayDialog({
  date,
  onClose,
  getDay,
  schedule,
  today,
}: {
  date: DateKey | null;
  onClose: () => void;
  getDay: (date: DateKey) => DayStatus;
  schedule: ScheduleSnapshot;
  today?: DateKey;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !date) return;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    headingRef.current?.focus();
  }, [date]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const close = () => {
    const dialog = ref.current;
    if (dialog?.open && typeof dialog.close === 'function') dialog.close();
    else {
      // dialog 要素の showModal・close がないブラウザでは、open 属性だけで開閉する
      dialog?.removeAttribute('open');
      onClose();
    }
  };

  const day = date ? getDay(date) : null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="m-auto max-h-[85dvh] w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto rounded-sm border border-stone-300 bg-white p-0 text-stone-800 shadow-lg backdrop:bg-black/50"
      onClick={(event) => {
        // 背景（ダイアログの外側）を押したら閉じる
        if (event.target === event.currentTarget) close();
      }}
    >
      {day && (
        <div className="p-4 sm:p-5">
          <div className="border-range-800 flex items-start justify-between gap-3 border-b-2 pb-2">
            <h2
              id={titleId}
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-bold text-stone-900 focus:outline-none"
            >
              {formatMonthDay(day.date)}の利用案内
            </h2>
          </div>
          <div className="mt-3">
            <DayDetails day={day} schedule={schedule} today={today} />
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={close}
              className="bg-range-800 hover:bg-range-900 focus-visible:ring-range-600 min-h-11 rounded-sm px-5 text-sm font-bold text-white focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
