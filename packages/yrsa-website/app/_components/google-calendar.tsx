'use client';

import jaLocale from '@fullcalendar/core/locales/ja';
import dayGridPlugin from '@fullcalendar/daygrid';
import googleCalendarPlugin from '@fullcalendar/google-calendar';
import FullCalendar from '@fullcalendar/react';
import { useEffect, useRef, useState } from 'react';

import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { env } from '@/lib/env';
import { sanitizeHtml } from '@/lib/sanitize';

import styles from './google-calendar.module.css';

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

export function GoogleCalendar() {
  const [selectedEvent, setSelectedEvent] = useState<EventDetail | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // 矢印は名前の無い画像（role="img"）として描かれるので読み上げから外し、ボタンの名前は title にする。
  // ツールバーは描き直されることがあるので、カレンダーの中が変わるたびに付け直す
  useEffect(() => {
    const root = wrapperRef.current;
    if (!root) return;
    const hideIcons = () => {
      for (const icon of root.querySelectorAll('.fc-icon[role="img"]:not([aria-hidden])')) {
        icon.setAttribute('aria-hidden', 'true');
      }
    };
    hideIcons();
    const observer = new MutationObserver(hideIcons);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      <FullCalendar
        plugins={[dayGridPlugin, googleCalendarPlugin]}
        initialView="dayGridMonth"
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
          right: 'dayGridMonth',
        }}
        buttonHints={{ prev: '前の月', next: '次の月' }}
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
        <DialogContent
          className="max-w-md border-4 border-[#808080] bg-[#c0c0c0] p-0 shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#ffffff,inset_-2px_-2px_#808080,inset_2px_2px_#dfdfdf] sm:rounded-none"
          style={{ fontFamily: 'Comic Sans MS, cursive, sans-serif' }}
        >
          {/* タイトルバー */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-1">
            <DialogTitle className="truncate text-sm font-bold text-white">{selectedEvent?.title}</DialogTitle>
          </div>

          {/* 既定の文字色（灰色）と重ならないよう、クラスは DialogDescription に渡してまとめさせる */}
          <DialogDescription asChild className="space-y-3 p-4 text-sm text-black">
            <div>
              {selectedEvent?.start && (
                <div className="flex items-start gap-2">
                  <span className="shrink-0">日時：</span>
                  <span className="font-bold">
                    {formatDateRange(selectedEvent.start, selectedEvent.end, selectedEvent.allDay)}
                  </span>
                </div>
              )}

              {selectedEvent?.location && (
                <div className="flex items-start gap-2">
                  <span className="shrink-0">場所：</span>
                  <span>{selectedEvent.location}</span>
                </div>
              )}

              {selectedEvent?.description && (
                <div
                  className="mt-3 border-2 border-[#808080] bg-white p-3 shadow-[inset_1px_1px_#0a0a0a,inset_-1px_-1px_#ffffff] [&_a]:text-[#0000ff] [&_a]:underline [&_a:hover]:text-[#ff0000] [&_li]:my-1 [&_ul]:list-disc [&_ul]:pl-4"
                  // Sanitize HTML to prevent XSS attacks from calendar event descriptions
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(selectedEvent.description),
                  }}
                />
              )}

              {selectedEvent?.url && (
                <div className="mt-4 flex justify-center gap-2">
                  <a
                    href={selectedEvent.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-2 border-[#808080] bg-gradient-to-b from-[#e0e0e0] to-[#c0c0c0] px-4 py-1 font-bold text-black shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#ffffff] hover:from-[#f0f0f0] hover:to-[#d0d0d0] active:shadow-[inset_1px_1px_#0a0a0a,inset_-1px_-1px_#ffffff]"
                  >
                    Google カレンダーで開く
                  </a>
                </div>
              )}

              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="border-2 border-[#808080] bg-gradient-to-b from-[#e0e0e0] to-[#c0c0c0] px-6 py-1 font-bold text-black shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#ffffff] hover:from-[#f0f0f0] hover:to-[#d0d0d0] active:shadow-[inset_1px_1px_#0a0a0a,inset_-1px_-1px_#ffffff]"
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
