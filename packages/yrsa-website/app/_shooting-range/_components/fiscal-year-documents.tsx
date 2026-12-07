'use client';

import { useMemo } from 'react';

import { documentTexts, entryListLabel, type FiscalYearDocuments } from '@/lib/competition-series';
import { documentKeys, fiscalYearDocuments } from '@/lib/event-documents';
import type { Locale } from '@/lib/i18n';
import { monthsBetween } from '@/lib/range-schedule';

import { DocumentLink } from './document-item';
import { useRangeSchedule } from '../_lib/schedule-client';
import { inlineLink } from '../_lib/styles';

/**
 * 年度の資料の一覧（要項・射座割・成績・受付名簿）
 *
 * 最初は lib/competition-series.ts の年度の資料を描き、予定表を読めたら、その年度の回の予定に書いた資料を重ねる。
 * 担当者が予定表に射座割・成績を書けば、上の「次回の大会」とこの一覧の両方に載り、食い違わない。
 * 予定表を読めないときは、年度の資料のまま出す。
 */
const text = {
  ja: { entries: '申込の受付状況を見る', newTab: '（新しいタブで開きます）' },
  en: { entries: 'See the entries (Japanese)', newTab: ' (opens in a new tab)' },
} satisfies Record<Locale, unknown>;

export function FiscalYearDocumentList({
  locale,
  seriesKey,
  year,
}: {
  locale: Locale;
  seriesKey: string;
  year: FiscalYearDocuments;
}) {
  const labels = documentTexts[locale];
  const months = useMemo(() => {
    const rounds = year.rounds ?? [];
    if (rounds.length === 0) return [];
    const starts = rounds.map((round) => round.start).sort();
    const ends = rounds.map((round) => round.end).sort();
    return monthsBetween(starts[0]!, ends.at(-1)!);
  }, [year]);
  const schedule = useRangeSchedule(months);
  const documents = schedule.state === 'ready' ? fiscalYearDocuments(seriesKey, year, schedule.events) : year.documents;

  return (
    <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-300 text-sm">
      {documentKeys.map((key) => {
        const document = documents[key];
        return (
          <li key={key} className="grid grid-cols-[5rem_1fr] gap-x-3 py-2.5">
            <span className="text-stone-600">{labels.labels[key]}</span>
            <span>
              {document.status === 'published' ? (
                <DocumentLink locale={locale} documentKey={key} document={document} className={inlineLink} />
              ) : (
                <span className="font-bold text-stone-800">{labels.status[document.status]}</span>
              )}
            </span>
          </li>
        );
      })}
      {year.entryList && (
        <li className="grid grid-cols-[5rem_1fr] gap-x-3 py-2.5">
          <span className="text-stone-600">{entryListLabel(year.entryList, locale)}</span>
          <a
            href={year.entryList.url}
            target="_blank"
            rel="noopener noreferrer"
            hrefLang={locale === 'ja' ? undefined : 'ja'}
            className={inlineLink}
          >
            {text[locale].entries}
            <span className="sr-only">{text[locale].newTab}</span>
          </a>
        </li>
      )}
    </ul>
  );
}
