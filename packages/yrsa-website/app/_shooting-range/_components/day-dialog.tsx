'use client';

import { clsx } from 'clsx';
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { deadlineFor, entryListLabel, matchSeries, seriesText } from '@/lib/competition-series';
import { eventDocuments } from '@/lib/event-documents';
import type { Locale } from '@/lib/i18n';
import { type DateKey, holidayNameIn } from '@/lib/japanese-holidays';
import { formatMonthDay, localizeClosureReason } from '@/lib/range-days';
import {
  basisLabel,
  changedNote,
  type DayEvent,
  dayHeadline,
  type DayStatus,
  describeService,
  eventWindowOn,
  formatEventTime,
  formatUpdated,
  headlineLabel,
  joinReasons,
  joinServiceTexts,
  type ScheduleSnapshot,
  type ServiceKey,
  serviceLabels,
  serviceNoteText,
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

/**
 * 日付の詳しい案内の文（言語ごと）。予定のタイトル・予定表のメモ・説明に書いた可否の行（「13:00から」など）は
 * 担当者が日本語で書くので、どの言語でもそのまま出す
 */
const text = {
  ja: {
    pending: (reasons: string) => (
      <>
        {reasons}があるため、利用できる時間を確認中です。来場前に射撃場（{telLink}）へお問い合わせください。
      </>
    ),
    failed: <>大会・臨時休場がないか、射撃場（{telLink}）へお問い合わせください。</>,
    note: (note: string) => `${note}。`,
    impact: {
      closure: '射撃場は休場です。',
      opening: '通常の休場日ですが、開場します。',
      class: '一般利用はできます。',
      offsite: '会場は射撃場の外です。射撃場の利用には影響しません。',
      notice: 'お知らせです。一般練習・ビーム体験には影響しません。',
      unknown: '一般練習・ビーム体験に影響があるかは確認中です。',
    },
    pendingValue: '確認中',
    impactLabel: '一般利用への影響：',
    seriesLink: (name: string) => (
      <>
        {name}の案内<span className="whitespace-nowrap">（要項・申込方法）</span>
      </>
    ),
    deadline: (date: string, label: string) => `申込締切：${date}（${label}）`,
    closed: '・締切済み',
    methods: (methods: string) => `申込方法：${methods}`,
    newTab: '（新しいタブで開きます）',
    results: '成績の一覧',
    memo: '予定表のメモ',
    closedDay: (reason: string) => `休場日（${reason}）`,
    basis: (basis: string, unconfirmed: boolean) => `（${basis}${unconfirmed ? '。利用の可否は未確定です' : ''}）`,
    events: 'この日の予定',
    updated: (date: string) => `予定表の更新：${date}。`,
    mayChange: '予定は変わることがあります。確認は射撃場（',
    mayChangeAfter: '）へ。',
    title: (date: string) => `${date}の利用案内`,
    close: '閉じる',
  },
  en: {
    pending: (reasons: string) => (
      <>
        Available hours are being confirmed because of {reasons}. Please call the range ({telLink}) before you come.
      </>
    ),
    failed: <>Please call the range ({telLink}) to check for competitions or temporary closures.</>,
    note: (note: string) => `${note}.`,
    impact: {
      closure: 'The range is closed.',
      opening: 'Usually a closed day, but the range is open.',
      class: 'The range is open for general use.',
      offsite: 'Held at another venue. No effect on the range.',
      notice: 'A notice. No effect on practice or the beam rifle.',
      unknown: 'Whether practice or the beam rifle is affected is being confirmed.',
    },
    pendingValue: 'To be confirmed',
    impactLabel: 'Effect on general use: ',
    seriesLink: (name: string) => <>{name}: rules and how to apply (Japanese)</>,
    deadline: (date: string, label: string) => `Entry deadline: ${date} (${label})`,
    closed: ' (closed)',
    methods: (methods: string) => `How to apply: ${methods}`,
    newTab: ' (opens in a new tab)',
    results: 'Results (Japanese)',
    memo: 'Notes from the schedule (Japanese)',
    closedDay: (reason: string) => `Closed (${reason})`,
    basis: (basis: string, unconfirmed: boolean) => ` (${basis}${unconfirmed ? '. Availability not confirmed' : ''})`,
    events: 'Events on this day',
    updated: (date: string) => `Schedule updated: ${date}. `,
    mayChange: 'Plans may change. To check, call the range (',
    mayChangeAfter: ').',
    title: (date: string) => `Status for ${date}`,
    close: 'Close',
  },
} satisfies Record<Locale, unknown>;

/** 一般練習・ビーム体験の文の下に添える、根拠と次にすること */
function ServiceNote({ locale, day, service }: { locale: Locale; day: DayStatus; service: ServiceKey }) {
  const status = day[service];
  if (!day.facility.open) return null;
  const t = text[locale];
  switch (status.basis) {
    case 'pending':
      return t.pending(joinReasons(status.reasons, locale));
    case 'failed':
      return t.failed;
    case 'changed':
      return <>{changedNote(service, day, locale)}</>;
    default:
      return status.note ? <>{t.note(serviceNoteText(status, locale))}</> : null;
  }
}

/** 注記の中身が同じかを見分ける鍵（根拠・理由・注意が同じなら同じ文になる） */
function noteKey(day: DayStatus, service: ServiceKey): string {
  const status = day[service];
  if (!day.facility.open || status.basis === 'regular' || status.basis === 'loading') return status.note ?? '';
  if (status.basis === 'changed') return `changed|${changedNote(service, day, 'ja')}`;
  return [status.basis, ...status.reasons].join('|');
}

/** 一般練習・ビーム体験の状況の一覧。両方の注記が同じなら、一覧の下に一度だけ書く */
export function ServiceList({
  locale,
  day,
  services,
}: {
  locale: Locale;
  day: DayStatus;
  services: readonly ServiceKey[];
}) {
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
              <dt className="text-sm text-stone-600">{serviceLabels[locale][service]}</dt>
              <dd className="min-w-0">
                <p className={clsx('leading-snug font-bold [word-break:auto-phrase]', toneText[tone])}>
                  {describeService(service, day[service], day.facility, locale)}
                </p>
                {!shared && (
                  <p className="mt-0.5 text-xs leading-relaxed text-stone-700 empty:hidden">
                    <ServiceNote locale={locale} day={day} service={service} />
                  </p>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      {shared && (
        <p className="border-t border-stone-200 py-2 text-xs leading-relaxed text-stone-700">
          <ServiceNote locale={locale} day={day} service={services[0]!} />
        </p>
      )}
    </div>
  );
}

/** 予定1件の、一般利用への影響と大会の案内 */
function EventItem({ locale, item, date, today }: { locale: Locale; item: DayEvent; date: DateKey; today?: DateKey }) {
  const t = text[locale];
  const { event, kind } = item;
  const series = matchSeries(event.title);
  const names = series && seriesText(series, locale);
  const values = serviceValuesOn(event, date);
  const deadline = series && kind === 'event' ? deadlineFor(series, event.startDate) : undefined;
  // 年度の資料に、予定の説明に書いた資料（射座割・成績など）を重ねる。大会の種類が分からない予定でも、説明に書いた資料は載せる
  const documents = eventDocuments(series, event, date);
  const hasResults = documents.items.some((document) => document.key === 'results');
  const time = formatEventTime(event, date, locale);
  const allDay = !eventWindowOn(event, date);
  // 日本語以外のページでは、予定のタイトルと担当者の書いた文に lang="ja" を付ける（読み上げが日本語として読む）
  const ja = locale === 'ja' ? undefined : 'ja';

  // 射撃教室の混雑の注意は、上の一般練習の欄に添えてあるので繰り返さない
  const impact = {
    ...t.impact,
    event:
      values.general || values.beam
        ? joinServiceTexts({ general: values.general ?? t.pendingValue, beam: values.beam ?? t.pendingValue }, locale)
        : t.impact.unknown,
  }[kind];

  return (
    <li className="py-3">
      <p className="font-bold text-stone-900">
        <span lang={ja}>{event.title}</span>
        {/* 射撃教室は予定表では終日の予定なので「終日」と出さない（時間は一般練習の欄の注意にある） */}
        {!(kind === 'class' && allDay) && <span className="ml-2 text-sm font-normal text-stone-700">{time}</span>}
      </p>
      {/* 予定の案内は短い行の並びなので、文節で折り返す（狭い画面で「終」「日不可」のように語の途中で分かれない） */}
      <p className="mt-1 text-sm [word-break:auto-phrase] text-stone-800">
        <span className="font-bold">{t.impactLabel}</span>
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
              <Link href={series.href} hrefLang={ja} className={inlineLink}>
                {t.seriesLink(names!.name)}
              </Link>
            </li>
          )}
          {deadline && names?.deadline && (
            <li>
              {t.deadline(formatMonthDay(deadline, locale), names.deadline)}
              {today && deadline < today && <span className="font-bold">{t.closed}</span>}
            </li>
          )}
          {names?.methods && kind === 'event' && <li>{t.methods(names.methods)}</li>}
          {documents.items.map(({ key, document }) => (
            <DocumentItem key={key} locale={locale} documentKey={key} document={document} />
          ))}
          {documents.entryList && (
            <li>
              <a
                href={documents.entryList.url}
                target="_blank"
                rel="noopener noreferrer"
                hrefLang={ja}
                className={compactLink}
              >
                {entryListLabel(documents.entryList, locale)}
                <span className="sr-only">{t.newTab}</span>
              </a>
            </li>
          )}
          {series?.results && !hasResults && (
            <li>
              <Link href={series.results} hrefLang={ja} className={compactLink}>
                {t.results}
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
            {t.memo}
            <span
              aria-hidden="true"
              className="relative h-3 w-3 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-stone-700 after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-stone-700 group-open:after:hidden"
            />
          </summary>
          <div
            lang={ja}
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
export function DayDetails({
  locale,
  day,
  schedule,
  today,
}: {
  locale: Locale;
  day: DayStatus;
  schedule: ScheduleSnapshot;
  today?: DateKey;
}) {
  const t = text[locale];
  return (
    <div className="space-y-4">
      {/* 太字にしない。すぐ下の一般練習・ビーム体験の欄が太字で、この行だけ太字だと見出しに見える */}
      <p className="text-sm">
        <span className="text-stone-900">
          {day.facility.open
            ? headlineLabel(dayHeadline(day), locale)
            : t.closedDay(localizeClosureReason(day.facility.reason ?? '', locale))}
        </span>
        {day.holiday && <span className="ml-2 text-stone-700">{holidayNameIn(day.holiday, locale)}</span>}
        {/*
          「通常どおり」は書かない。大会の日に「開場日（通常どおり）」と読めて、一般利用できると誤解されるため。
          読み込み中・読み込めないときは、見出しの語（読み込み中・未確認）の理由として、利用の可否が決まっていないことを書く
        */}
        {day.facility.basis !== 'regular' && (
          <span className="ml-2 text-xs text-stone-600">
            {t.basis(
              basisLabel(day.facility.basis, locale),
              day.facility.open && (day.facility.basis === 'loading' || day.facility.basis === 'failed'),
            )}
          </span>
        )}
      </p>
      <ServiceList locale={locale} day={day} services={['general', 'beam']} />
      {day.events.length > 0 && (
        <section aria-label={t.events}>
          <h3 className="text-sm font-bold text-stone-900">{t.events}</h3>
          <ul className="divide-y divide-stone-200">
            {day.events.map((item) => (
              <EventItem
                key={`${item.event.id}-${item.event.title}`}
                locale={locale}
                item={item}
                date={day.date}
                today={today}
              />
            ))}
          </ul>
        </section>
      )}
      <p className="text-xs leading-relaxed text-stone-700">
        {schedule.state === 'ready' && schedule.updated && t.updated(formatUpdated(schedule.updated, locale))}
        {t.mayChange}
        {telLink}
        {t.mayChangeAfter}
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
  locale,
  date,
  onClose,
  getDay,
  schedule,
  today,
}: {
  locale: Locale;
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
              {text[locale].title(formatMonthDay(day.date, locale))}
            </h2>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4 sm:px-5">
            <DayDetails locale={locale} day={day} schedule={schedule} today={today} />
          </div>
          <div className="flex justify-end border-t border-stone-200 px-4 py-3 sm:px-5">
            <button
              type="button"
              onClick={close}
              className="bg-park-700 hover:bg-park-800 focus-visible:ring-range-600 min-h-11 px-5 text-sm font-bold text-white transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {text[locale].close}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
