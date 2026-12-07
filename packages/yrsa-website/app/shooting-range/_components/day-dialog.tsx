'use client';

import { clsx } from 'clsx';
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { deadlineFor, matchSeries } from '@/lib/competition-series';
import { eventDocuments } from '@/lib/event-documents';
import type { DateKey } from '@/lib/japanese-holidays';
import { formatMonthDay } from '@/lib/range-days';
import {
  basisLabels,
  changedNote,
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
import { shootingRange } from '@/lib/shooting-range';

import { DocumentItem } from './document-item';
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
      return <>{changedNote(service, day)}</>;
    default:
      return status.note ? <>{status.note}。</> : null;
  }
}

/** 注記の中身が同じかを見分ける鍵（根拠・理由・注意が同じなら同じ文になる） */
function noteKey(day: DayStatus, service: ServiceKey): string {
  const status = day[service];
  if (!day.facility.open || status.basis === 'regular' || status.basis === 'loading') return status.note ?? '';
  if (status.basis === 'changed') return `changed|${changedNote(service, day)}`;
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
            // 項目名と答えは1行目のベースラインでそろえる（本日の利用案内の欄と同じ）
            <div key={service} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-x-3 py-2.5">
              <dt className="text-sm text-stone-600">{serviceLabels[service]}</dt>
              <dd className="min-w-0">
                <p className={clsx('leading-snug font-bold [word-break:auto-phrase]', toneText[tone])}>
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

/** 予定1件の、一般利用への影響と大会の案内 */
function EventItem({ item, date, today }: { item: DayEvent; date: DateKey; today?: DateKey }) {
  const { event, kind } = item;
  const series = matchSeries(event.title);
  const values = serviceValuesOn(event, date);
  const deadline = series && kind === 'event' ? deadlineFor(series, event.startDate) : undefined;
  // 年度の資料に、予定の説明に書いた資料（射座割・成績など）を重ねる。大会の種類が分からない予定でも、説明に書いた資料は載せる
  const documents = eventDocuments(series, event, date);
  const hasResults = documents.items.some((document) => document.key === 'results');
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
      {/* 予定の案内は短い行の並びなので、文節で折り返す（狭い画面で「終」「日不可」のように語の途中で分かれない） */}
      <p className="mt-1 text-sm [word-break:auto-phrase] text-stone-800">
        <span className="font-bold">一般利用への影響：</span>
        {impact}
      </p>
      {kind !== 'closure' && (series || documents.items.length > 0) && (
        <ul className="mt-1.5 space-y-0.5 text-sm [word-break:auto-phrase] text-stone-800">
          {series && (
            <li>
              {/*
                リンクを行の中の文字として置き、括弧の前で折り返す（狭い画面で「申込方」「法）」のように分かれない）。
                行の高さが 24px を超えるので、押しやすい大きさ（WCAG 2.5.8）は保てる
              */}
              <Link href={series.href} className={inlineLink}>
                {series.name}の案内<span className="whitespace-nowrap">（要項・申込方法）</span>
              </Link>
            </li>
          )}
          {deadline && series?.application?.deadline && (
            <li>
              申込締切：{formatMonthDay(deadline)}（{series.application.deadline.label}）
              {today && deadline < today && <span className="font-bold">・締切済み</span>}
            </li>
          )}
          {series?.application && kind === 'event' && <li>申込方法：{series.application.methods}</li>}
          {documents.items.map(({ key, document }) => (
            <DocumentItem key={key} documentKey={key} document={document} />
          ))}
          {documents.entryList && (
            <li>
              <a href={documents.entryList.url} target="_blank" rel="noopener noreferrer" className={compactLink}>
                {documents.entryList.label}
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
            </li>
          )}
          {series?.results && !hasResults && (
            <li>
              <Link href={series.results} className={compactLink}>
                成績の一覧
              </Link>
            </li>
          )}
        </ul>
      )}
      {event.descriptionHtml && (
        // 開閉の印は、よくある質問（faq-list.tsx）と同じ CSS の細い線の「＋」「−」にする（ブラウザの三角の印は出さない）
        // 開閉に合わせて高さを滑らかに伸び縮みさせる（data-range-details。app/globals.css）
        <details className="group mt-1.5 text-sm" data-range-details="">
          <summary className="focus-visible:ring-range-600 inline-flex min-h-6 cursor-pointer list-none items-center gap-2 font-bold text-stone-900 underline decoration-transparent underline-offset-4 hover:decoration-current focus-visible:ring-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
            予定表のメモ
            <span
              aria-hidden="true"
              className="relative h-3 w-3 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-stone-700 after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-stone-700 group-open:after:hidden"
            />
          </summary>
          <div
            className="[&_a]:text-range-800 mt-1 leading-relaxed text-stone-800 [&_a]:underline [&_li]:my-0.5 [&_ul]:list-disc [&_ul]:pl-4"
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
      // 開くときは、暗くなる背景の上に少し下から現れる（app/globals.css の「射撃場のページの動き」。閉じるときは動かさない）
      data-range-dialog=""
      // 見出しと「閉じる」を上下に固定し、間の案内だけを動かす（狭い画面でも、下まで動かさずに閉じられる）。
      // 開いていないダイアログを隠す既定の表示を消さないよう、並べ方（flex）は開いているときだけにする。
      // 暗くした背景で白い欄が十分に浮くので、黒い枠線は付けない
      className="m-auto max-h-[85dvh] w-[min(34rem,calc(100vw-1.5rem))] overflow-hidden bg-white p-0 text-stone-800 backdrop:bg-stone-900/60 open:flex open:flex-col"
      onClick={(event) => {
        // 背景（ダイアログの外側）を押したら閉じる
        if (event.target === event.currentTarget) close();
      }}
    >
      {day && (
        <>
          <div className="mx-4 flex items-start justify-between gap-3 border-b border-stone-300 pt-4 pb-2.5 sm:mx-5 sm:pt-5">
            <h2
              id={titleId}
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-bold tracking-[0.04em] text-stone-900 focus:outline-none"
            >
              {formatMonthDay(day.date)}の利用案内
            </h2>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4 sm:px-5">
            <DayDetails day={day} schedule={schedule} today={today} />
          </div>
          <div className="flex justify-end border-t border-stone-200 px-4 py-3 sm:px-5">
            <button
              type="button"
              onClick={close}
              className="bg-park-700 hover:bg-park-800 focus-visible:ring-range-600 min-h-11 px-5 text-sm font-bold text-white transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              閉じる
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
