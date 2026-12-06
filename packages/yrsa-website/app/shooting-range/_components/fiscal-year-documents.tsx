'use client';

import { useMemo } from 'react';

import { documentLabels, documentStatusLabels, type FiscalYearDocuments } from '@/lib/competition-series';
import { documentKeys, fiscalYearDocuments } from '@/lib/event-documents';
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
export function FiscalYearDocumentList({ seriesKey, year }: { seriesKey: string; year: FiscalYearDocuments }) {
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
    <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-300 text-sm">
      {documentKeys.map((key) => {
        const document = documents[key];
        return (
          <li key={key} className="grid grid-cols-[5rem_1fr] gap-x-3 py-2.5">
            <span className="text-range-700 font-bold">{documentLabels[key]}</span>
            <span>
              {document.status === 'published' ? (
                <DocumentLink documentKey={key} document={document} className={inlineLink} />
              ) : (
                <span className="font-bold text-stone-800">{documentStatusLabels[document.status]}</span>
              )}
            </span>
          </li>
        );
      })}
      {year.entryList && (
        <li className="grid grid-cols-[5rem_1fr] gap-x-3 py-2.5">
          <span className="text-range-700 font-bold">{year.entryList.label}</span>
          <a href={year.entryList.url} target="_blank" rel="noopener noreferrer" className={inlineLink}>
            申込の受付状況を見る
            <span className="sr-only">（新しいタブで開きます）</span>
          </a>
        </li>
      )}
    </ul>
  );
}
