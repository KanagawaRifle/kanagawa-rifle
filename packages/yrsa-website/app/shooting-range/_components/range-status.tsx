'use client';

// tailwind-merge（cn）はクラスの衝突がないこの部品では不要。ブラウザに送るコードを減らすため clsx だけを使う
import { clsx } from 'clsx';
import { useCallback, useEffect, useMemo } from 'react';

import { ArrowRightIcon } from '@/components/icons';
import { addDays, type DateKey } from '@/lib/japanese-holidays';
import { formatMonthDay, weekdayLabel } from '@/lib/range-days';
import {
  changedNote,
  dayHeadline,
  type DayStatus,
  dayShortLabel,
  describeServiceNow,
  formatUpdated,
  getDayStatus,
  monthsBetween,
  pastHoursText,
  type ServiceKey,
  serviceLabels,
  serviceTone,
  type StatusTone,
} from '@/lib/range-schedule';
import { beamRifleHoursLabel, openingHoursLabel, shootingRange } from '@/lib/shooting-range';

import { DayDialog, useDayDialog } from './day-dialog';
import { NoticesFallback } from './notices-link';
import { useRangeSchedule, useWarmUpThisWeek } from '../_lib/schedule-client';
import {
  dayLabelClass,
  displayFont,
  figures,
  growUnderline,
  inlineLink,
  pageContainer,
  todayMark,
  toneText,
} from '../_lib/styles';
import { useJapanNow } from '../_lib/use-japan-now';
import { useSwapMotion } from '../_lib/use-swap-motion';

const DAY_COUNT = 7;

/** 1週間の帯。日付が分かる前の空の枠と同じ高さにして、表示が切り替わってもずれないようにする */
const stripClass = 'grid h-[4.5rem] grid-cols-7';

/** 予定表を読み込む前（サーバーで描くとき・JavaScript が動くまで）に出す、通常の時間 */
const regularLines: Record<ServiceKey, string> = {
  general: `通常は ${openingHoursLabel}`,
  beam: `通常は受付 ${beamRifleHoursLabel}`,
};

/**
 * 予定表を読み込むまでの一行。通常の時間を上に出していても、大会・臨時休場で使えない日がありうるので、可否が決まっていないと書く
 *
 * 幅 360px の画面でも1行に収める（2行になると、読み込み後に欄の高さが変わって下の内容がずれる）。
 */
const loadingDetail = '予定表の読み込み中は、利用の可否が未確定です';

/**
 * 本日の利用案内が確定した（予定表を読めた・読めなかった）時を、ページの性能の記録（User Timing）に残す
 *
 * 「ページを開いてから本日の利用案内が確定するまでの時間」を、Lighthouse・ブラウザの開発ツール・実際の利用者の計測で
 * 同じ名前（range-today-settled）で読めるようにする。1ページで最初の1回だけ記録する。
 */
export const TODAY_SETTLED_MARK = 'range-today-settled';

function useTodaySettledMark(state: 'loading' | 'ready' | 'error') {
  useEffect(() => {
    if (state === 'loading' || typeof performance === 'undefined' || typeof performance.mark !== 'function') return;
    if (performance.getEntriesByName(TODAY_SETTLED_MARK, 'mark').length > 0) return;
    performance.mark(TODAY_SETTLED_MARK, { detail: { state } });
  }, [state]);
}

/** 曜日の文字の色。カレンダーと同じく、土曜日は青、日曜日・祝日は赤 */
function weekdayColor(day: DayStatus): string {
  if (day.holiday || weekdayLabel(day.date) === '日') return 'text-red-700';
  if (weekdayLabel(day.date) === '土') return 'text-blue-700';
  return 'text-stone-700';
}

/**
 * 「本日」の欄の大きな文字の一文
 *
 * 予定表を読む前・読めないときは短い文にし、通常の時間は下の行に回す（欄の高さが変わって下の内容がずれないようにする）。
 */
function headlineOf(service: ServiceKey, today: DayStatus | undefined, minutes: number | undefined): string {
  if (!today || minutes === undefined) return regularLines[service];
  const text = describeServiceNow(service, today[service], today.facility, minutes);
  return today.facility.open && today[service].basis === 'failed' && text !== pastHoursText
    ? '予定を確認できません'
    : text;
}

/** 「本日」の欄の、文の下に添える一行 */
function detailOf(service: ServiceKey, today: DayStatus, nextOpen?: DateKey): string {
  const status = today[service];
  if (!today.facility.open) {
    return `${today.facility.reason}${nextOpen ? `。次の開場日は${formatMonthDay(nextOpen)}` : ''}`;
  }
  const reasons = status.reasons.join('・');
  switch (status.basis) {
    case 'pending':
      return `${reasons}のため確認中。射撃場へお問い合わせください`;
    case 'failed':
      return `${regularLines[service]}。大会・臨時休場は電話で確認を`;
    case 'loading':
      // 一般練習・ビーム体験で同じ文にし、下の共通の一行を読み込みの前後で同じ要素のまま使う
      return loadingDetail;
    case 'changed':
      return changedNote(service, today);
    default:
      return status.note ?? '';
  }
}

interface RangeStatusPanelProps {
  /** 見出しのレベル。ページの見出し構造に合わせる */
  headingLevel?: 2 | 3;
  /** 月の予定表（日付を指定して調べる場所）へのリンク先 */
  calendarHref: string;
  /** 「本日」の欄に出す項目。体験のページではビーム体験を先にする */
  services?: readonly ServiceKey[];
  /** 週間の帯のマスに、この項目だけの状況を出す（体験のページではビーム体験） */
  focus?: ServiceKey;
}

/**
 * 本日の一般練習・ビーム体験と、今日から1週間の利用案内
 *
 * 予定表（Google カレンダー）を読み、休場日・大会の日の可否は lib/range-schedule.ts で決める。
 * 月の予定表・体験のページと同じ予定・同じ判定を使うので、表示は食い違わない。
 * 静的ページなので日時はブラウザで求め、それまでは通常の時間を表示する（JavaScript なしでも読める）。
 */
export function RangeStatusPanel({
  headingLevel = 2,
  calendarHref,
  services = ['general', 'beam'],
  focus,
}: RangeStatusPanelProps) {
  const now = useJapanNow();
  const today = now?.date;
  const lastDay = today ? addDays(today, DAY_COUNT - 1) : undefined;
  const months = useMemo(() => (today && lastDay ? monthsBetween(today, lastDay) : []), [today, lastDay]);
  const schedule = useRangeSchedule(months);
  const getDay = useCallback((date: DateKey) => getDayStatus(date, schedule), [schedule]);
  const days = useMemo(
    () => (today ? Array.from({ length: DAY_COUNT }, (_, index) => getDay(addDays(today, index))) : null),
    [today, getDay],
  );
  const dialog = useDayDialog();
  useTodaySettledMark(schedule.state);
  const Heading = `h${headingLevel}` as const;
  const SubHeading = `h${headingLevel + 1}` as 'h3' | 'h4';

  const todayStatus = days?.[0];
  const nextOpen = days?.slice(1).find((day) => day.facility.open && schedule.state === 'ready')?.date;
  const details = services.map((service) => (todayStatus ? detailOf(service, todayStatus, nextOpen) : loadingDetail));
  const sharedDetail =
    services.length > 1 && details[0] && details.every((detail) => detail === details[0]) ? details[0] : null;
  /**
   * 一般練習とビーム体験が同じ答え（休場日・同じ大会で終日利用不可など）なら1行にまとめる（赤い同じ文を2行並べない。2026-12-07）
   *
   * 予定表を読むまでは2行で描き、読んだ後に1行へまとめる。欄の高さは2行ぶん取ってあるので、下の内容は動かない。
   */
  const sameAnswer =
    todayStatus !== undefined &&
    services.length > 1 &&
    services.every(
      (service) =>
        headlineOf(service, todayStatus, now?.minutes) === headlineOf(services[0]!, todayStatus, now?.minutes) &&
        serviceTone(service, todayStatus[service], todayStatus.facility) ===
          serviceTone(services[0]!, todayStatus[services[0]!], todayStatus.facility),
    );
  // 予定表を読んで答えが替わったら（2行が1行にまとまるときも）、答えの欄を少し下から入れ直す（use-swap-motion.ts）
  const answersRef = useSwapMotion<HTMLDListElement>(
    [sameAnswer, ...services.map((service) => headlineOf(service, todayStatus, now?.minutes))].join('|'),
  );

  return (
    // 置き場所の幅に合わせて内側の余白を変える（利用案内のページの右の列のように幅 28rem 未満なら詰める）
    <div className="@container flex flex-col">
      {/*
        幅 640px 以上では細い枠で囲んだ白い欄にする（施設の「本日の営業案内」の欄。面は塗らず、角丸・影も付けない）。
        狭い画面では最初の画面の高さを抑えるため、枠を付けずに細い罫線で上下を区切る
      */}
      <section
        aria-labelledby="range-status-heading"
        className="flex-1 border-y border-stone-300 bg-white sm:border sm:px-6 sm:pt-3 sm:pb-1 sm:@max-md:px-4"
      >
        {/* 欄が狭いとき（幅 28rem 未満）は見出しを一段小さくして日付と1行に収める。それでも収まらなければ日付を次の行に送る */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-stone-300 py-2 sm:py-3">
          <Heading
            id="range-status-heading"
            className={clsx(displayFont, 'whitespace-nowrap text-stone-900 sm:text-lg sm:@max-md:text-base')}
          >
            本日の利用案内
          </Heading>
          <p className="text-sm whitespace-nowrap text-stone-700 tabular-nums">
            {todayStatus ? (
              <>
                {formatMonthDay(todayStatus.date)}
                {/*
                月の表のマスと同じ語（大会で終日使えない日は「開場日」ではなく「利用不可」）。
                予定表を読むまでは「読み込み中」、読めなければ「未確認」とし、通常の開場日として「開場日」とは書かない
              */}
                <span className="ml-2 font-bold text-stone-900">{dayHeadline(todayStatus)}</span>
              </>
            ) : (
              ' '
            )}
          </p>
        </div>

        {/*
          欄が広いとき（幅 42rem 以上。体験のページの「体験できる日」、幅 1280px 未満の利用案内のページ）は、本日の2項目を左に、1週間の帯を右に並べる
          （1列のまま広げると帯が間延びし、狭く置くと右に大きな空きが残る）
        */}
        <div className="@2xl:grid @2xl:grid-cols-2 @2xl:gap-x-10">
          {/* 予定表を読む前後で高さが変わって下の内容がずれないよう、2項目と共通の一行の高さを取っておく */}
          <div className="min-h-[8rem] py-1">
            <dl ref={answersRef} className="divide-y divide-stone-300/70">
              {(sameAnswer ? services.slice(0, 1) : services).map((service, index) => {
                const tone = todayStatus ? serviceTone(service, todayStatus[service], todayStatus.facility) : 'unknown';
                return (
                  // 項目名と答えは1行目の文字の並び（ベースライン）でそろえる（大きさの違う文字を上下の中央でそろえると項目名が浮いて見える）。
                  // 2つをまとめた行の項目名（「一般練習・ビーム体験とも」）は項目名の列に収まらず、「ビー」「ム体験とも」のように
                  // 語の途中で折り返したので（2026-12-07）、列に分けず、項目名の後ろに答えを続けて、収まらなければ答えを次の行に送る
                  <div
                    key={service}
                    className={clsx(
                      'items-baseline gap-x-2 py-2',
                      sameAnswer
                        ? 'flex flex-wrap gap-x-3 gap-y-0.5'
                        : 'grid grid-cols-[5.25rem_1fr] sm:grid-cols-[6.5rem_1fr]',
                    )}
                  >
                    {/* 欄の見出しが「本日の利用案内」なので、画面では「本日の」を繰り返さない（読み上げでは付ける） */}
                    <dt className={clsx('text-sm leading-tight text-stone-600', sameAnswer && 'whitespace-nowrap')}>
                      <span className="sr-only">本日の</span>
                      {sameAnswer
                        ? `${services.map((key) => serviceLabels[key]).join('・')}とも`
                        : serviceLabels[service]}
                    </dt>
                    <dd className="min-w-0">
                      {/* 短い句なので文節で折り返す（狭い欄でも「終了しまし」「た」のように語の途中で分かれない） */}
                      <p className={clsx('leading-snug font-bold [word-break:auto-phrase] sm:text-lg', toneText[tone])}>
                        {headlineOf(service, todayStatus, now?.minutes)}
                      </p>
                      {!sharedDetail && details[index] && (
                        <p className="mt-0.5 text-xs leading-relaxed [word-break:auto-phrase] text-stone-700">
                          {details[index]}
                        </p>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
            {/*
          一般練習とビーム体験の理由が同じ（休場・同じ大会で確認中など）なら、一度だけ書く。
          この一行はサーバーで描いたときからある要素の文字だけを差し替え、予定表を読んだ後に新しい大きな文字として現れないようにする
          （作り直すと、Lighthouse の LCP が予定表の読み込みを待つことになる）
        */}
            <p className="border-t border-stone-300/70 py-1.5 text-xs leading-relaxed text-stone-700 empty:hidden">
              {sharedDetail ?? ''}
            </p>
          </div>

          <div className="border-t border-stone-300 @2xl:border-t-0">
            <div className="flex items-baseline justify-between gap-3 pt-2">
              <SubHeading className="text-sm text-stone-600">別の日を調べる</SubHeading>
              <a href={calendarHref} className={clsx(inlineLink, 'text-sm whitespace-nowrap')}>
                月のカレンダー
              </a>
            </div>
            {days ? (
              <ol
                aria-label="今日から1週間の利用案内"
                className={clsx(stripClass, 'mt-1.5 border-y border-stone-300/70')}
              >
                {days.map((day, index) => {
                  const label = dayShortLabel(day, focus);
                  return (
                    <li key={day.date}>
                      <button
                        type="button"
                        data-date={day.date}
                        onClick={() => dialog.open(day.date)}
                        className={clsx(
                          'focus-visible:ring-range-600 flex h-full w-full flex-col items-center justify-center gap-0.5 text-center hover:bg-white focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
                          // 休場日は薄い灰色で塗る。今日は日付の数字を施設の色の丸で囲む
                          !day.facility.open && 'bg-stone-900/[0.05]',
                        )}
                      >
                        <span className="sr-only">
                          {formatMonthDay(day.date)}
                          {day.holiday && `・${day.holiday}`}
                        </span>
                        <span aria-hidden="true" className={clsx('text-xs', weekdayColor(day))}>
                          {weekdayLabel(day.date)}
                          {day.holiday && '・祝'}
                        </span>
                        <span
                          aria-hidden="true"
                          className={clsx(
                            figures,
                            'text-base leading-none font-bold',
                            index === 0 ? todayMark : 'text-stone-900',
                          )}
                        >
                          {Number(day.date.slice(8))}
                        </span>
                        {/* 読み込み中も1行分の高さを取り、語が現れたときに日付の数字が上へずれないようにする */}
                        <span
                          className={clsx(
                            'min-h-[1.25em] text-[0.6875rem] leading-tight tracking-normal',
                            dayLabelClass(day.facility.open, label),
                          )}
                        >
                          {schedule.state === 'loading' ? <span className="sr-only">読み込み中</span> : label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            ) : (
              // 日付が分かるまでの空の枠。高さを揃えて、表示が切り替わったときに下の内容がずれないようにする
              <div aria-hidden="true" className={clsx(stripClass, 'mt-1.5 border-y border-stone-300/70')} />
            )}
          </div>
        </div>

        {/* 読み込む前と後で同じ1行の高さにする（読み込めなかったときの案内だけは2行以上になる） */}
        <p className="min-h-9 py-2 text-xs leading-relaxed text-stone-600">
          {schedule.state === 'error' ? (
            <>
              <span className="font-bold text-red-700">予定表を読み込めませんでした。</span>
              <NoticesFallback />
              当日の状況は射撃場（
              <a href={`tel:${shootingRange.telephone}`} className={clsx(inlineLink, 'whitespace-nowrap tabular-nums')}>
                {shootingRange.telephone}
              </a>
              ）へ。
              <button type="button" onClick={schedule.retry} className={clsx(inlineLink, 'ml-1 underline')}>
                もう一度読み込む
              </button>
            </>
          ) : schedule.state === 'ready' ? (
            <>予定表の更新：{schedule.updated ? formatUpdated(schedule.updated) : '不明'}</>
          ) : (
            '予定表（大会・臨時休場）を読み込んでいます。'
          )}
        </p>
        <noscript>
          <p className="border-t border-stone-300 py-2 text-xs text-stone-700">
            JavaScript が無効のため、当日の予定を表示できません。
            <NoticesFallback />
            当日の状況は射撃場（{shootingRange.telephone}）へお問い合わせください。
          </p>
        </noscript>

        <DayDialog date={dialog.date} onClose={dialog.close} getDay={getDay} schedule={schedule} today={today} />
      </section>
    </div>
  );
}

/**
 * 本日の利用案内を一行の帯に縮めたもの（施設トップの最初の画面。写真と施設名の帯のすぐ下）
 *
 * 最初の画面の主役を施設と体験にし、本日の可否は一行で読めるようにする（大きな欄に「終日利用不可」の赤い文字が並ぶと、
 * 閉まっている施設の案内のように見えた。2026-12-06）。判定と文は RangeStatusPanel と同じ（lib/range-schedule.ts）。
 * 一行の帯のまま、見出しと答えは本文より大きく組む（本文と同じ大きさでは、ピンクの帯の下で目に留まらなかった。2026-12-07）。
 * 狭い画面では、答えが項目名の後ろに収まらなければ次の行に大きく置く。
 * 1週間の帯は置かず、月の予定（利用カレンダー）へのリンクを添える。
 * 予定表を読む前後で高さが変わらないよう、理由の一行は空でも高さを取っておく。
 */
/**
 * 本日の帯の答え。状況の語（「利用できます」「受付中」「休場日のため利用不可」）を大きく、続く括弧の中の時刻
 * （「（21:00まで・最終受付 20:00）」）を本文に近い大きさで組む
 *
 * 答え全体を大きくすると、開場日の長い答えが2〜3行に折り返し、帯が最初の画面からはみ出した（2026-12-07）。
 * 状況の語だけを施設の色（利用可は緑・利用不可は赤など）にし、時刻は墨色にする。文字の並びと読み上げは元の答えのまま。
 */
function TodayAnswer({ text, tone }: { text: string; tone: StatusTone }) {
  const match = /^(.+?)(（[^（）]*）)$/.exec(text);
  const [main, detail] = match ? [match[1]!, match[2]!] : [text, ''];
  return (
    <dd className="leading-snug">
      {/* 幅 390px 未満は一段小さくし、「本日の受付は終了しました」も答えの列の1行に収める */}
      <span
        className={clsx('text-xl font-bold [word-break:auto-phrase] max-[389px]:text-lg sm:text-2xl', toneText[tone])}
      >
        {main}
      </span>
      {detail && (
        <span className="inline-block text-[0.9375rem] font-bold text-stone-800 tabular-nums sm:text-base">
          {detail}
        </span>
      )}
    </dd>
  );
}

const todayLabel = 'text-sm whitespace-nowrap text-stone-600 sm:text-[0.9375rem]';

export function RangeTodayStrip({ calendarHref }: { calendarHref: string }) {
  const now = useJapanNow();
  const today = now?.date;
  const lastDay = today ? addDays(today, DAY_COUNT - 1) : undefined;
  const months = useMemo(() => (today && lastDay ? monthsBetween(today, lastDay) : []), [today, lastDay]);
  // 施設トップの帯だけ、日付が届く前に今週の予定表を読み始める（schedule-client.ts）
  useWarmUpThisWeek();
  const schedule = useRangeSchedule(months);
  const days = useMemo(
    () =>
      today ? Array.from({ length: DAY_COUNT }, (_, index) => getDayStatus(addDays(today, index), schedule)) : null,
    [today, schedule],
  );
  useTodaySettledMark(schedule.state);
  const todayStatus = days?.[0];
  const nextOpen = days?.slice(1).find((day) => day.facility.open && schedule.state === 'ready')?.date;
  const services = ['general', 'beam'] as const;
  const answers = services.map((service) => ({
    service,
    text: headlineOf(service, todayStatus, now?.minutes),
    tone: todayStatus ? serviceTone(service, todayStatus[service], todayStatus.facility) : ('unknown' as const),
  }));
  const details = services.map((service) => (todayStatus ? detailOf(service, todayStatus, nextOpen) : loadingDetail));
  const note = details[0] === details[1] ? details[0] : details.filter(Boolean).join('／');
  // 一般練習とビーム体験が同じ答え（休場日・同じ大会で終日利用不可など）なら1行にまとめ、赤い同じ文を2回並べない
  const same =
    todayStatus !== undefined && answers[0]?.text === answers[1]?.text && answers[0]?.tone === answers[1]?.tone;
  // 予定表を読んで答えが替わったら（2行が1行にまとまるときも）、答えの欄を少し下から入れ直す（use-swap-motion.ts）
  const answersRef = useSwapMotion<HTMLDListElement>([same, ...answers.map(({ text }) => text)].join('|'));

  return (
    <section aria-labelledby="range-today-heading" className="border-b border-stone-300 bg-white">
      {/*
        幅 768px 以上は2段にする: 上の段に見出し・日付と月の予定へのリンク、下の段に一般練習・ビーム体験の答えと理由。
        狭い画面は、見出し・日付 → 答え → 理由 → リンクの順に縦に並べる
      */}
      <div
        className={clsx(
          pageContainer,
          'grid gap-x-10 gap-y-1 pt-3 pb-1.5 sm:pt-4 sm:pb-2.5 md:grid-cols-[minmax(0,1fr)_auto] md:items-baseline',
        )}
      >
        <div className="flex items-baseline justify-between gap-x-4 md:justify-start md:gap-x-6">
          <h2
            id="range-today-heading"
            className={clsx(displayFont, 'text-xl whitespace-nowrap text-stone-900 max-[359px]:text-lg sm:text-2xl')}
          >
            本日の利用案内
          </h2>
          <p className="text-sm whitespace-nowrap text-stone-700 tabular-nums sm:text-base">
            {todayStatus ? (
              <>
                {formatMonthDay(todayStatus.date)}
                <span className="ml-2 font-bold text-stone-900">{dayHeadline(todayStatus)}</span>
              </>
            ) : (
              ' '
            )}
          </p>
        </div>
        <a
          href={calendarHref}
          className="group focus-visible:ring-range-600 inline-flex min-h-9 items-center gap-1.5 text-sm font-bold whitespace-nowrap text-stone-900 focus-visible:ring-2 focus-visible:outline-none max-md:order-last max-md:justify-self-start"
        >
          <span className={growUnderline}>月の予定を見る</span>
          <ArrowRightIcon className="text-park-700 h-[1em] w-[1em] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </a>
        <dl ref={answersRef} className="flex flex-wrap gap-x-10 gap-y-1 md:col-span-2">
          {same ? (
            <div className="flex flex-wrap items-baseline gap-x-3">
              <dt className={todayLabel}>
                <span className="sr-only">本日の</span>
                {serviceLabels.general}・{serviceLabels.beam}とも
              </dt>
              <TodayAnswer text={answers[0]!.text} tone={answers[0]!.tone} />
            </div>
          ) : (
            answers.map(({ service, text, tone }) => (
              // 狭い画面では項目名の列を取り、答えの時刻が折り返しても項目名の下に回り込まない（項目名だけの行を作らない）
              <div
                key={service}
                className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-x-3 md:flex md:flex-wrap"
              >
                <dt className={todayLabel}>
                  <span className="sr-only">本日の</span>
                  {serviceLabels[service]}
                </dt>
                <TodayAnswer text={text} tone={tone} />
              </div>
            ))
          )}
        </dl>
        <p className="min-h-[1.25rem] text-xs leading-relaxed text-stone-600 sm:text-[0.8125rem] md:col-span-2">
          {schedule.state === 'error' ? (
            <>
              予定表を読み込めませんでした。
              <NoticesFallback />
            </>
          ) : (
            note
          )}
        </p>
        {/* JavaScript が動かないと答えが「読み込み中」のまま残るので、確かめる先を示す */}
        <noscript>
          <p className="text-xs leading-relaxed text-stone-700 sm:text-[0.8125rem] md:col-span-2">
            JavaScript が無効のため、本日の利用案内を表示できません。
            <NoticesFallback />
            当日の状況は射撃場（{shootingRange.telephone}）へお問い合わせください。
          </p>
        </noscript>
      </div>
    </section>
  );
}
