'use client';

import jaLocale from '@fullcalendar/core/locales/ja';
import dayGridPlugin from '@fullcalendar/daygrid';
import googleCalendarPlugin from '@fullcalendar/google-calendar';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import { CalendarDays, MapPin } from 'lucide-react';
import { useState } from 'react';

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { env } from '@/lib/env';
import { sanitizeHtml } from '@/lib/sanitize';

import styles from './modern-calendar.module.css';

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
    return `${startStr} 〜 ${formatDate(adjustedEnd, allDay)}`;
  }
  if (start.toDateString() === end.toDateString()) {
    return `${startStr} 〜 ${end.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}`;
  }
  return `${startStr} 〜 ${formatDate(end, allDay)}`;
}

/** 幅の狭い画面では月表示の文字が潰れるため、予定の一覧表示から始める */
const NARROW_SCREEN_QUERY = '(max-width: 639px)';

function getInitialView(): 'dayGridMonth' | 'listMonth' {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'dayGridMonth';
  return window.matchMedia(NARROW_SCREEN_QUERY).matches ? 'listMonth' : 'dayGridMonth';
}

export function ModernCalendar() {
  const [selectedEvent, setSelectedEvent] = useState<EventDetail | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [initialView] = useState(getInitialView);

  return (
    <div className={styles.wrapper}>
      <FullCalendar
        plugins={[dayGridPlugin, listPlugin, googleCalendarPlugin]}
        initialView={initialView}
        googleCalendarApiKey={env.GOOGLE_CALENDAR_API_KEY}
        eventSources={[
          {
            googleCalendarId: env.GOOGLE_CALENDAR_ID_MAIN,
          },
          {
            googleCalendarId: env.GOOGLE_CALENDAR_ID_ANNUAL,
          },
        ]}
        locale={jaLocale}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,listMonth',
        }}
        views={{ listMonth: { buttonText: 'リスト' } }}
        // 矢印アイコンは名前のない画像として読み上げられるので、文字のボタンにする
        buttonIcons={false}
        buttonText={{ prev: '前の月', next: '次の月' }}
        // 日付のマスは日付だけを名前にしているが、予定の入ったマスでは中の予定の文字が名前に含まれなくなる。
        // 名前は中身（日付と予定）から決めさせる
        dayCellDidMount={({ el }) => el.removeAttribute('aria-labelledby')}
        height="auto"
        contentHeight="auto"
        aspectRatio={1.5}
        dayMaxEvents={3}
        eventDisplay="block"
        eventTimeFormat={{
          hour: '2-digit',
          minute: '2-digit',
          meridiem: false,
          hour12: false,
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
      />

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-sm border border-stone-300 bg-white p-0 shadow-lg">
          <div className="border-range-800 border-b-2 px-4 pt-4 pb-3">
            <DialogTitle className="text-base font-bold text-stone-900">{selectedEvent?.title}</DialogTitle>
          </div>

          <DialogDescription asChild>
            <div className="space-y-3 p-4 text-sm text-stone-700">
              {selectedEvent?.start && (
                <div className="flex items-start gap-2">
                  <CalendarDays aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
                  <p className="font-medium text-stone-900">
                    {formatDateRange(selectedEvent.start, selectedEvent.end, selectedEvent.allDay)}
                  </p>
                </div>
              )}

              {selectedEvent?.location && (
                <div className="flex items-start gap-2">
                  <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
                  <p>{selectedEvent.location}</p>
                </div>
              )}

              {selectedEvent?.description && (
                <div
                  className="[&_a]:text-range-700 [&_a:hover]:text-range-900 mt-3 border-t border-stone-200 pt-3 text-sm leading-relaxed [&_a]:underline [&_li]:my-1 [&_ul]:list-disc [&_ul]:pl-4"
                  // Sanitize HTML to prevent XSS attacks from calendar event descriptions
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(selectedEvent.description),
                  }}
                />
              )}

              <div className="mt-4 flex justify-end gap-2">
                {selectedEvent?.url && (
                  <a
                    href={selectedEvent.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:border-range-700 hover:text-range-800 focus-visible:ring-range-600 rounded-sm border border-stone-400 bg-white px-4 py-2 text-sm font-medium text-stone-900 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    Google カレンダーで開く
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-range-800 hover:bg-range-900 focus-visible:ring-range-600 rounded-sm px-4 py-2 text-sm font-medium text-white focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  閉じる
                </button>
              </div>
            </div>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </div>
  );
}
