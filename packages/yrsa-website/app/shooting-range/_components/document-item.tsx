import Link from 'next/link';

import { type DocumentKey, documentLabels, type DocumentStatus, documentStatusLabels } from '@/lib/competition-series';
import { formatDate } from '@/lib/shooting-range';

import { compactLink } from '../_lib/styles';

type PublishedDocument = Extract<DocumentStatus, { status: 'published' }>;

/** 最終改訂日と添え書き（「最終改訂 2026年9月10日・初版」「12/3更新」）。どちらも無ければ空 */
function documentRemark(document: PublishedDocument): string {
  const revised = document.revised
    ? `最終改訂 ${formatDate(document.revised)}${document.revisedNote ? `・${document.revisedNote}` : ''}`
    : '';
  return [revised, document.note].filter(Boolean).join('・');
}

/**
 * 掲載済みの資料のリンク（「射座割を開く」）と、最終改訂日・添え書き
 *
 * 当サイトのページ（「/」で始まる URL。冬季ランクリストの成績のページなど）は同じタブで開き、PDF やほかのサイトは新しいタブで開く。
 * 予定表に書いた資料は PDF とは限らないので、URL が .pdf で終わるときだけ「PDF」と読み上げる。
 */
export function DocumentLink({
  documentKey,
  document,
  className = compactLink,
}: {
  documentKey: DocumentKey;
  document: PublishedDocument;
  className?: string;
}) {
  const label = documentLabels[documentKey];
  const pdf = /\.pdf(?:$|[?#])/i.test(document.url);
  const remark = documentRemark(document);
  const internal = document.url.startsWith('/') && !document.url.startsWith('//');
  return (
    <>
      {internal ? (
        <Link href={document.url} className={className}>
          {label}を開く
        </Link>
      ) : (
        <a href={document.url} target="_blank" rel="noopener noreferrer" className={className}>
          {label}を開く
          <span className="sr-only">（{pdf ? 'PDF・' : ''}新しいタブで開きます）</span>
        </a>
      )}
      {/* 添え書きは括弧ごと1つのまとまりにし、行に収まらなければまとめて次の行へ送る（「・初」「版）」のように分かれない） */}
      {remark && <span className="inline-block text-stone-700">（{remark}）</span>}
    </>
  );
}

/** 資料の1行（「射座割：射座割を開く」「成績：公開予定」） */
export function DocumentItem({ documentKey, document }: { documentKey: DocumentKey; document: DocumentStatus }) {
  return (
    <li>
      {documentLabels[documentKey]}：
      {document.status === 'published' ? (
        <DocumentLink documentKey={documentKey} document={document} />
      ) : (
        <span className="text-stone-700">{documentStatusLabels[document.status]}</span>
      )}
    </li>
  );
}
