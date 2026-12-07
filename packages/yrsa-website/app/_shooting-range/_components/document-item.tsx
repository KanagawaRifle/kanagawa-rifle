import Link from 'next/link';

import { type DocumentKey, type DocumentStatus, documentTexts } from '@/lib/competition-series';
import type { Locale } from '@/lib/i18n';
import { formatFullDate } from '@/lib/range-days';

import { compactLink } from '../_lib/styles';

type PublishedDocument = Extract<DocumentStatus, { status: 'published' }>;

const text = {
  ja: {
    open: (label: string) => `${label}を開く`,
    newTab: (pdf: boolean) => `（${pdf ? 'PDF・' : ''}新しいタブで開きます）`,
    revised: (date: string) => `最終改訂 ${date}`,
    separator: '・',
    remark: (remark: string) => `（${remark}）`,
    item: (label: string) => `${label}：`,
  },
  en: {
    open: (label: string) => `Open the ${label.toLowerCase()} (Japanese)`,
    newTab: (pdf: boolean) => ` (${pdf ? 'PDF, ' : ''}opens in a new tab)`,
    revised: (date: string) => `revised ${date}`,
    separator: ', ',
    remark: (remark: string) => ` (${remark})`,
    item: (label: string) => `${label}: `,
  },
} satisfies Record<Locale, unknown>;

/** 年度の資料の添え書き（lib/competition-series.ts の revisedNote）の英語。予定表に書いた添え書き（note）は日本語のまま */
const revisedNotesEn: Record<string, string> = { 初版: 'first edition' };

/**
 * 最終改訂日と添え書き（「最終改訂 2026年9月10日・初版」「12/3更新」）。どちらも無ければ空
 *
 * 添え書きは担当者が日本語で書くので、英語のページでもそのまま出す。
 */
function documentRemark(document: PublishedDocument, locale: Locale): string {
  const t = text[locale];
  const date = document.revised ? formatFullDate(document.revised, locale) : '';
  const revised = document.revised
    ? `${t.revised(date)}${document.revisedNote ? `${t.separator}${locale === 'ja' ? document.revisedNote : (revisedNotesEn[document.revisedNote] ?? document.revisedNote)}` : ''}`
    : '';
  return [revised, document.note].filter(Boolean).join(t.separator);
}

/**
 * 掲載済みの資料のリンク（「射座割を開く」）と、最終改訂日・添え書き
 *
 * 当サイトのページ（「/」で始まる URL。冬季ランクリストの成績のページなど）は同じタブで開き、PDF やほかのサイトは新しいタブで開く。
 * 予定表に書いた資料は PDF とは限らないので、URL が .pdf で終わるときだけ「PDF」と読み上げる。
 */
export function DocumentLink({
  locale,
  documentKey,
  document,
  className = compactLink,
}: {
  locale: Locale;
  documentKey: DocumentKey;
  document: PublishedDocument;
  className?: string;
}) {
  const t = text[locale];
  const label = documentTexts[locale].labels[documentKey];
  const pdf = /\.pdf(?:$|[?#])/i.test(document.url);
  const remark = documentRemark(document, locale);
  const internal = document.url.startsWith('/') && !document.url.startsWith('//');
  return (
    <>
      {internal ? (
        <Link href={document.url} hrefLang={locale === 'ja' ? undefined : 'ja'} className={className}>
          {t.open(label)}
        </Link>
      ) : (
        <a
          href={document.url}
          target="_blank"
          rel="noopener noreferrer"
          hrefLang={locale === 'ja' ? undefined : 'ja'}
          className={className}
        >
          {t.open(label)}
          <span className="sr-only">{t.newTab(pdf)}</span>
        </a>
      )}
      {/* 添え書きは括弧ごと1つのまとまりにし、行に収まらなければまとめて次の行へ送る（「・初」「版）」のように分かれない） */}
      {remark && <span className="inline-block text-stone-700">{t.remark(remark)}</span>}
    </>
  );
}

/** 資料の1行（「射座割：射座割を開く」「成績：公開予定」） */
export function DocumentItem({
  locale,
  documentKey,
  document,
}: {
  locale: Locale;
  documentKey: DocumentKey;
  document: DocumentStatus;
}) {
  const labels = documentTexts[locale];
  return (
    <li>
      {text[locale].item(labels.labels[documentKey])}
      {document.status === 'published' ? (
        <DocumentLink locale={locale} documentKey={documentKey} document={document} />
      ) : (
        <span className="text-stone-700">{labels.status[document.status]}</span>
      )}
    </li>
  );
}
