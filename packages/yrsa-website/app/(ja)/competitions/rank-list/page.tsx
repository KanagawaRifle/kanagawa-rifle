import type { Metadata } from 'next';
import Image from 'next/image';

import {
  competitionSeries,
  contactEntries,
  type DocumentKey,
  documentLabels,
  documentStatusLabels,
  type DocumentStatus,
  rankListFiscalYears,
} from '@/lib/competition-series';
import { parseDateKey } from '@/lib/japanese-holidays';
import { pageAlternates } from '@/lib/metadata';
import { getOpengraphImageUrl } from '@/lib/server';

import iconRankListImage from '../_assets/icon-rank-list.gif';
import { ScrollRegion, Win95Button, Win95Toolbar, Win95Window } from '../_components';

export const metadata: Metadata = {
  title: '冬季ランクリスト（G3）',
  description: '冬季ランクリスト競技会（G3）の大会要項。毎年12月・1月・2月に開催。',
  alternates: pageAlternates('/competitions/rank-list'),
  openGraph: {
    images: [
      {
        url: getOpengraphImageUrl({
          title: '冬季ランクリスト（G3）',
          subtitle: '大会要項',
          theme: 'win95',
        }),
        width: 1200,
        height: 630,
      },
    ],
  },
};

/**
 * 申込方法・申込先・締切。射撃場の大会・教室のページと同じデータ（lib/competition-series.ts）から書く
 *
 * 令和8年度の要項（18. 参加申込）は申込フォーム・メール・FAX だけを挙げるので、電話での申込は案内しない。
 */
const application = competitionSeries.find((series) => series.key === 'rank-list')!.application!;
const contacts = contactEntries(application.contacts, 'ja');
const entryList = rankListFiscalYears[0]!.entryList;

/** 表のボタンの文字（射座割は「射座」と短く書く） */
const buttonLabels: Record<DocumentKey, string> = { details: '要項', startLists: '射座', results: '成績' };

/** 2026-12-05〜2026-12-06 → 12/5〜6 */
function formatRound({ start, end }: { start: string; end: string }): string {
  const from = parseDateKey(start);
  const to = parseDateKey(end);
  return from.month === to.month
    ? `${from.month}/${from.day}〜${to.day}`
    : `${from.month}/${from.day}〜${to.month}/${to.day}`;
}

/**
 * 資料のマス。掲載済みならボタン、まだなら「公開予定」「未掲載」などの文字にする（「-」だけでは意味が分からないため）
 *
 * PDF は新しいタブで開き、当サイトのページ（成績の結果のページ）は同じタブで開く。
 */
function DocumentCell({ documentKey, document }: { documentKey: DocumentKey; document: DocumentStatus }) {
  if (document.status !== 'published') {
    return <span>{documentStatusLabels[document.status]}</span>;
  }
  return (
    <>
      <Win95Button href={document.url} external={document.url.endsWith('.pdf')}>
        {buttonLabels[documentKey]}
      </Win95Button>
      {document.revised && (
        <span className="mt-0.5 block text-xs">
          {parseDateKey(document.revised).month}/{parseDateKey(document.revised).day}
          {document.revisedNote ?? '改訂'}
        </span>
      )}
    </>
  );
}

export default function RankListPage() {
  return (
    <div className="w95-desktop">
      <Win95Window
        title="冬季ランクリスト（G3） - 横須賀市ライフル射撃協会"
        closeHref="/competitions"
        closeLabel="競技会の一覧へ戻る"
        status={['冬季ランクリスト（G3）要項', '横須賀市ライフル射撃協会']}
        className="mx-auto max-w-4xl"
      >
        <Win95Toolbar backHref="/competitions" />

        <div className="w95-field flex justify-center">
          <Image src={iconRankListImage} alt="冬季ランクリスト" />
        </div>

        <section className="w95-group flex flex-col gap-2">
          <h2 className="w95-group-title">参加ご希望の方はくりはま花の国射撃場まで！！</h2>
          <p>申込フォームからのお申し込みが便利です</p>
          <div>
            <Win95Button href={application.form!} variant="primary" external>
              申込フォーム
            </Win95Button>
          </div>
          <p>{contacts.map((contact) => contact.label).join('・')}でもお申し込みいただけます</p>
          <div className="w95-field">
            {contacts.map((contact) => (
              <p key={contact.label} className="font-bold">
                {contact.label}：{contact.href ? <a href={contact.href}>{contact.value}</a> : contact.value}
              </p>
            ))}
          </div>
          <p className="text-xs">
            ※申込方法は{application.source}によります。{application.note}。
          </p>
          {entryList && (
            <p>
              申込状況は
              <a href={entryList.url} target="_blank" rel="noopener noreferrer">
                {entryList.label}
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
              でご確認ください
            </p>
          )}
          <p className="font-bold">申込締切：各大会の{application.deadline!.label}（令和8年度の要項による）</p>
          <p>キャンセルは、期日の前日までにご連絡ください。</p>
          <p className="font-bold">参加費は当日受付でお支払いください。</p>
          <p className="font-bold text-[#800000]">注意： 射座入りは開始時間の25分前です。</p>
        </section>

        <ScrollRegion label="ランクリストの日程" className="w95-field w95-flush overflow-x-auto">
          <table className="w95-table">
            <thead>
              <tr>
                <th className="text-left">年度</th>
                <th className="text-center">要項</th>
                <th className="text-center">射座</th>
                <th className="text-center">成績</th>
              </tr>
            </thead>
            <tbody>
              {rankListFiscalYears.map((fy) => (
                <tr key={fy.year}>
                  <td>
                    <span className="font-bold">{fy.label}</span>
                    {fy.rounds && <span className="block text-xs">{fy.rounds.map(formatRound).join('・')}</span>}
                  </td>
                  {(Object.keys(documentLabels) as DocumentKey[]).map((key) => (
                    <td key={key} className="text-center">
                      <DocumentCell documentKey={key} document={fy.documents[key]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>

        <section className="w95-group">
          <h2 className="w95-group-title">大会概要</h2>
          <p>
            毎年、12月・1月・2月、計6回全国の射撃場において、ARピストル・ARライフルのランキング大会を行っています。
            ランキング大会は「公認競技会の格付規定」に基づいて日本ライフル射撃協会の会員内で競い合います。
          </p>
        </section>

        <p className="w95-note">
          PDFファイルは新しいタブで開きます。「公開予定」は要項で当協会のホームページに掲載するとしている資料、「未掲載」はこのページに載せていない資料です。
        </p>
      </Win95Window>
    </div>
  );
}
