'use client';

import jaLocale from '@fullcalendar/core/locales/ja';
import googleCalendarPlugin from '@fullcalendar/google-calendar';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import * as Dialog from '@radix-ui/react-dialog';
import { useRef, useState } from 'react';

import { env } from '@/lib/env';
import { sanitizeHtml } from '@/lib/sanitize';

import styles from './terminal-calendar.module.css';
import { useFullCalendarA11y } from '../../_components/use-full-calendar-a11y';

interface EventDetail {
  title: string;
  start: Date | null;
  end: Date | null;
  allDay: boolean;
  location: string;
  description: string;
  url: string;
}

function formatDate(date: Date | null, allDay: boolean): string {
  if (!date) return '';
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  };
  if (!allDay) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  return date.toLocaleDateString('ja-JP', options);
}

function formatDateRange(start: Date | null, end: Date | null, allDay: boolean): string {
  if (!start) return '';
  const startStr = formatDate(start, allDay);
  if (!end || start.getTime() === end.getTime()) {
    return startStr;
  }
  if (allDay) {
    const adjustedEnd = new Date(end);
    adjustedEnd.setDate(adjustedEnd.getDate() - 1);
    if (start.getTime() === adjustedEnd.getTime()) {
      return startStr;
    }
    return `${startStr} ~ ${formatDate(adjustedEnd, allDay)}`;
  }
  if (start.toDateString() === end.toDateString()) {
    return `${startStr} ~ ${end.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}`;
  }
  return `${startStr} ~ ${formatDate(end, allDay)}`;
}

function getFiscalYearRange(year: number) {
  return {
    start: new Date(year, 3, 1), // 4月1日
    end: new Date(year + 1, 3, 1), // 翌年4月1日（validRangeはendを含まないため）
    fiscalYear: year,
  };
}

function getCurrentFiscalYear() {
  const today = new Date();
  return today.getMonth() < 3 ? today.getFullYear() - 1 : today.getFullYear();
}

export function TerminalCalendar() {
  const [selectedEvent, setSelectedEvent] = useState<EventDetail | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fiscalYear, setFiscalYear] = useState(getCurrentFiscalYear());
  // 最初の予定を読み込み終えるまで、後ろのコマンドの行を隠す（terminal.module.css の .afterCalendar）
  const wrapperRef = useRef<HTMLDivElement>(null);
  // 一覧の表に年度の名前を付け、日付の見出しを行の見出しとして読ませる（use-full-calendar-a11y.ts）
  useFullCalendarA11y(wrapperRef);

  const fiscalYearRange = getFiscalYearRange(fiscalYear);

  return (
    <div ref={wrapperRef} className={styles.wrapper} data-calendar-loading="">
      <FullCalendar
        key={fiscalYear}
        plugins={[listPlugin, googleCalendarPlugin]}
        initialView="list"
        views={{
          list: {
            type: 'list',
            duration: { months: 12 },
          },
        }}
        googleCalendarApiKey={env.GOOGLE_CALENDAR_API_KEY}
        eventSources={[
          {
            googleCalendarId: env.GOOGLE_CALENDAR_ID_ANNUAL,
          },
        ]}
        locale={jaLocale}
        customButtons={{
          prevFiscalYear: {
            text: '前年度',
            click: () => setFiscalYear((prev) => prev - 1),
          },
          nextFiscalYear: {
            text: '次年度',
            click: () => setFiscalYear((prev) => prev + 1),
          },
          currentFiscalYear: {
            text: '今年度',
            click: () => setFiscalYear(getCurrentFiscalYear()),
          },
        }}
        headerToolbar={{
          left: 'prevFiscalYear,nextFiscalYear currentFiscalYear',
          center: 'title',
          right: '',
        }}
        visibleRange={{
          start: fiscalYearRange.start,
          end: fiscalYearRange.end,
        }}
        validRange={{
          start: fiscalYearRange.start,
          end: fiscalYearRange.end,
        }}
        initialDate={fiscalYearRange.start}
        titleFormat={() => `${fiscalYearRange.fiscalYear}年度`}
        height="auto"
        loading={(isLoading) => {
          // 状態を変えて描き直すと、FullCalendar が予定を読み込み直す（eventSources などが新しい値になる）ので、
          // 属性を直接外す。予定は同じ処理の中で描かれるので、次の描画の前に外す
          if (!isLoading) {
            requestAnimationFrame(() => wrapperRef.current?.removeAttribute('data-calendar-loading'));
          }
        }}
        eventClick={(info) => {
          info.jsEvent.preventDefault();
          const event = info.event;
          setSelectedEvent({
            title: event.title,
            start: event.start,
            end: event.end,
            allDay: event.allDay,
            location: event.extendedProps.location || '',
            description: event.extendedProps.description || '',
            url: event.url || '',
          });
          setIsModalOpen(true);
        }}
        noEventsContent="予定されているイベントはありません"
      />

      {/* 予定の詳細。Radix の Dialog で Esc・フォーカスの閉じ込め・閉じたあとのフォーカスの戻りを扱う */}
      <Dialog.Root open={isModalOpen} onOpenChange={setIsModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
          <Dialog.Content className={styles.dialog}>
            <p className={styles.dialogTitlebar} aria-hidden="true">
              yrsa@rifle: ~/projects
            </p>
            {selectedEvent && (
              <div className={styles.dialogScreen}>
                <p aria-hidden="true">
                  <span className={styles.user}>yrsa@rifle</span>:<span className={styles.path}>~/projects</span>$
                  calendar --show
                </p>
                <Dialog.Title className={styles.eventTitle}>{selectedEvent.title}</Dialog.Title>
                <Dialog.Description asChild>
                  <dl className={styles.fields}>
                    <dt>date:</dt>
                    <dd>{formatDateRange(selectedEvent.start, selectedEvent.end, selectedEvent.allDay)}</dd>
                    {selectedEvent.location && (
                      <>
                        <dt>location:</dt>
                        <dd>{selectedEvent.location}</dd>
                      </>
                    )}
                  </dl>
                </Dialog.Description>
                {selectedEvent.description && (
                  <>
                    <p className={styles.fieldLabel}>description:</p>
                    <div
                      className={styles.description}
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(selectedEvent.description) }}
                    />
                  </>
                )}
                <p className={styles.actions}>
                  {selectedEvent.url && (
                    <a href={selectedEvent.url} target="_blank" rel="noopener noreferrer" className={styles.action}>
                      Open in Calendar
                      <span className="sr-only">（Google カレンダー、新しいタブで開きます）</span>
                    </a>
                  )}
                  <Dialog.Close className={styles.action}>Close [Esc]</Dialog.Close>
                </p>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
