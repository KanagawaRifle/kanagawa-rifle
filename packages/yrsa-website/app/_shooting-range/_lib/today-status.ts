/**
 * 本日の利用案内の文と判定（施設トップの一行の帯 range-today-strip.tsx と、体験・利用案内のページの欄 range-status.tsx で共有する）
 *
 * 2つの部品を別のファイルに分けたのは、施設トップで欄・1週間の帯・日付のダイアログのコードを読み込まないため
 * （同じファイルから書き出すと、使わない部品のコードもページに入った。2026-12-07）。
 */
import { useEffect } from 'react';

import type { Locale } from '@/lib/i18n';
import { type DateKey } from '@/lib/japanese-holidays';
import { formatMonthDay, localizeClosureReason } from '@/lib/range-days';
import {
  changedNote,
  type DayStatus,
  describeServiceNow,
  joinReasons,
  pastHoursText,
  type ServiceKey,
  serviceNoteText,
} from '@/lib/range-schedule';
import { beamRifleHoursLabel, openingHoursLabel } from '@/lib/shooting-range';

export const DAY_COUNT = 7;

/**
 * 本日の欄の文（言語ごと）
 *
 * loadingDetail は予定表を読み込むまでの一行。通常の時間を上に出していても、大会・臨時休場で使えない日がありうるので、
 * 可否が決まっていないと書く。幅 360px の画面でも1行に収める（2行になると、読み込み後に欄の高さが変わって下の内容がずれる）。
 * ブラウザで動く部品から読むので、文言の大きな表（lib/range-info.ts）は読み込まない（ページの JavaScript を増やさない）。
 */
const todayText = {
  ja: {
    regular: {
      general: `通常は ${openingHoursLabel}`,
      beam: `通常は受付 ${beamRifleHoursLabel}`,
    },
    loadingDetail: '予定表の読み込み中は、利用の可否が未確定です',
    failedHeadline: '予定を確認できません',
    nextOpen: (reason: string, date: string) => `${reason}。次の開場日は${date}`,
    pending: (reasons: string) => `${reasons}のため確認中。射撃場へお問い合わせください`,
    failed: (regular: string) => `${regular}。大会・臨時休場は電話で確認を`,
  },
  en: {
    regular: {
      general: `Usually ${openingHoursLabel.replace('〜', '–')}`,
      beam: `Usually check-in ${beamRifleHoursLabel.replace('〜', '–')}`,
    },
    loadingDetail: 'Availability is not confirmed until the schedule loads',
    failedHeadline: 'Schedule not available',
    nextOpen: (reason: string, date: string) => `${reason}. Next open day: ${date}`,
    pending: (reasons: string) => `Being confirmed (${reasons}). Please call the range`,
    failed: (regular: string) => `${regular}. Call to check for competitions or closures`,
  },
} satisfies Record<Locale, unknown>;

/** 予定表を読み込む前（サーバーで描くとき・JavaScript が動くまで）に出す、通常の時間 */
export function regularLine(service: ServiceKey, locale: Locale): string {
  return todayText[locale].regular[service];
}

/** 予定表を読み込むまでの一行 */
export function loadingDetail(locale: Locale): string {
  return todayText[locale].loadingDetail;
}

/**
 * 本日の利用案内が確定した（予定表を読めた・読めなかった）時を、ページの性能の記録（User Timing）に残す
 *
 * 「ページを開いてから本日の利用案内が確定するまでの時間」を、Lighthouse・ブラウザの開発ツール・実際の利用者の計測で
 * 同じ名前（range-today-settled）で読めるようにする。1ページで最初の1回だけ記録する。
 */
export const TODAY_SETTLED_MARK = 'range-today-settled';

export function useTodaySettledMark(state: 'loading' | 'ready' | 'error') {
  useEffect(() => {
    if (state === 'loading' || typeof performance === 'undefined' || typeof performance.mark !== 'function') return;
    if (performance.getEntriesByName(TODAY_SETTLED_MARK, 'mark').length > 0) return;
    performance.mark(TODAY_SETTLED_MARK, { detail: { state } });
  }, [state]);
}

/**
 * 「本日」の欄の大きな文字の一文
 *
 * 予定表を読む前・読めないときは短い文にし、通常の時間は下の行に回す（欄の高さが変わって下の内容がずれないようにする）。
 */
export function headlineOf(
  service: ServiceKey,
  today: DayStatus | undefined,
  minutes: number | undefined,
  locale: Locale,
): string {
  if (!today || minutes === undefined) return regularLine(service, locale);
  const text = describeServiceNow(service, today[service], today.facility, minutes, locale);
  return today.facility.open && today[service].basis === 'failed' && text !== pastHoursText(locale)
    ? todayText[locale].failedHeadline
    : text;
}

/** 「本日」の欄の、文の下に添える一行 */
export function detailOf(service: ServiceKey, today: DayStatus, locale: Locale, nextOpen?: DateKey): string {
  const status = today[service];
  const text = todayText[locale];
  if (!today.facility.open) {
    const reason = localizeClosureReason(today.facility.reason ?? '', locale);
    return nextOpen ? text.nextOpen(reason, formatMonthDay(nextOpen, locale)) : reason;
  }
  const reasons = joinReasons(status.reasons, locale);
  switch (status.basis) {
    case 'pending':
      return text.pending(reasons);
    case 'failed':
      return text.failed(regularLine(service, locale));
    case 'loading':
      // 一般練習・ビーム体験で同じ文にし、下の共通の一行を読み込みの前後で同じ要素のまま使う
      return text.loadingDetail;
    case 'changed':
      return changedNote(service, today, locale);
    default:
      return serviceNoteText(status, locale);
  }
}
