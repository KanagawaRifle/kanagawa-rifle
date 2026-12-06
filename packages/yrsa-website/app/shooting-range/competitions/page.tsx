import Link from 'next/link';

import { competitionSeries, documentLabels, documentStatusLabels, rankListFiscalYears } from '@/lib/competition-series';
import {
  formatDate,
  shootingRange,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  youthPrograms,
} from '@/lib/shooting-range';

import { ApplicationContacts } from '../_components/application-contacts';
import { JsonLd } from '../_components/json-ld';
import { PageToc } from '../_components/page-toc';
import { RangeHeader } from '../_components/range-header';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { UpcomingCompetitions } from '../_components/upcoming-competitions';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, noteList, textLink } from '../_lib/styles';

const title = '大会・教室【くりはま花の国エアライフル射撃場】';
const description = `${shootingRange.name}（神奈川県横須賀市）で開く大会・教室の日程、申込締切、申込先、要項・射座割・成績。月例会（G4）、冬季ランクリスト（G3）、キッズ大会、ライフル射撃教室。大会の日の一般練習・ビーム体験の可否も確認できます。`;

export const metadata = createRangeMetadata({
  path: rangePages.competitions.href,
  title,
  description,
  keywords: ['射撃 大会 神奈川', '月例会', 'ランクリスト', 'キッズ大会', 'ライフル射撃教室', 'くりはま花の国'],
  ogImage: { title: '大会・教室', subtitle: '日程・申込締切・要項・成績' },
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    shootingRangeWebPageSchema({ path: rangePages.competitions.href, name: title, description }),
    shootingRangePlaceSchema(),
  ],
};

/** 冒頭の文。表の中身は繰り返さず、大会の日に一般利用が止まることを先に伝える */
const lead =
  'この射撃場では、毎月の月例会のほか、冬季ランクリストやキッズ大会を開いています。大会の日は、一般練習やビームライフル体験ができない時間があります。';

const toc = [
  { id: 'upcoming', label: '次回の大会' },
  { id: 'series', label: '申込方法・資料' },
  { id: 'class', label: '教室' },
];

/** 射撃場で開く大会（射撃場の外で開く大会・教室を除く） */
const rangeSeries = competitionSeries.filter((series) => ['monthly', 'rank-list', 'kids'].includes(series.key));
const currentRankList = rankListFiscalYears[0]!;
const classProgram = youthPrograms.find((program) => program.key === 'class')!;

export default function ShootingRangeCompetitionsPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RangeHeader current="competitions" eyebrow={shootingRange.name} />

      <div className="container mx-auto max-w-4xl space-y-14 px-4 pt-6 pb-12 sm:space-y-16 sm:pt-8">
        {/*
          冒頭の文。次回の大会は予定表を読んでから描くので、最初から出ているこの文を最も大きな文字の塊にしておく
          （無いと、予定表の後に現れる大会名が LCP になり、読み込みを待つことになる）
        */}
        <p className="leading-loose text-stone-800 sm:text-[1.0625rem]">{lead}</p>
        <PageToc items={toc} />

        <RangeSection id="upcoming" title="次回の大会">
          <UpcomingCompetitions />
        </RangeSection>

        <RangeSection id="series" title="申込方法・資料">
          {/*
            幅 360px でも横に流さずに収まるよう、最小幅を付けない。
            文節で折り返し、文節が列より長いとき（「ランクリスト（G3）の」など）だけ途中で折り返す（無いと表が画面の幅を超える）
          */}
          <div>
            <table className="w-full border-collapse border-t border-stone-300 text-sm [overflow-wrap:anywhere] [word-break:auto-phrase]">
              <caption className="sr-only">大会ごとの申込方法・締切・資料</caption>
              <thead>
                <tr className="bg-range-50 text-left">
                  <th scope="col" className="w-[6.5rem] px-2 py-2 font-bold text-stone-900 sm:w-[11rem]">
                    大会
                  </th>
                  <th scope="col" className="px-2 py-2 font-bold text-stone-900">
                    申込方法・締切
                  </th>
                  <th scope="col" className="px-2 py-2 font-bold text-stone-900">
                    要項・成績
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 border-b border-stone-300 align-top">
                {rangeSeries.map((series) => (
                  <tr key={series.key}>
                    <th scope="row" className="text-range-800 px-2 py-3 text-left font-bold">
                      {series.name}
                    </th>
                    <td className="px-2 py-3 text-stone-800">
                      {series.application?.methods}
                      {series.application?.deadline && (
                        <span className="mt-1 block font-bold">締切：{series.application.deadline.label}</span>
                      )}
                      <ApplicationContacts contacts={series.application?.contacts} className="mt-1" />
                      {series.application?.note && (
                        <span className="mt-1 block text-xs text-stone-800">{series.application.note}。</span>
                      )}
                      {series.application?.source && (
                        <span className="mt-1 block text-xs text-stone-700">（{series.application.source}による）</span>
                      )}
                      {series.application?.form && (
                        <a
                          href={series.application.form}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${inlineLink} mt-1 inline-flex min-h-6 items-center`}
                        >
                          申込フォーム
                          <span className="sr-only">（{series.name}・新しいタブで開きます）</span>
                        </a>
                      )}
                    </td>
                    <td className="px-2 py-3 text-stone-800">
                      <Link href={series.href} className={`${inlineLink} inline-flex min-h-6 items-center`}>
                        {series.name}の案内
                      </Link>
                      {series.results && (
                        <Link href={series.results} className={`${inlineLink} mt-1 flex min-h-6 items-center`}>
                          成績の一覧
                        </Link>
                      )}
                      {series.entryList && (
                        <a
                          href={series.entryList.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${inlineLink} mt-1 flex min-h-6 items-center`}
                        >
                          {series.entryList.label}
                          <span className="sr-only">（新しいタブで開きます）</span>
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-8 text-base font-bold text-stone-900">
            {currentRankList.label} 冬季ランクリスト（G3）の資料
          </h3>
          <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-300 text-sm">
            {(Object.keys(documentLabels) as (keyof typeof documentLabels)[]).map((key) => {
              const document = currentRankList.documents[key];
              return (
                <li key={key} className="grid grid-cols-[5rem_1fr] gap-x-3 py-2.5">
                  <span className="text-range-700 font-bold">{documentLabels[key]}</span>
                  <span>
                    {document.status === 'published' ? (
                      <>
                        {/* PDF は新しいタブで開き、当サイトのページ（成績）は同じタブで開く */}
                        {document.url.endsWith('.pdf') ? (
                          <a href={document.url} target="_blank" rel="noopener noreferrer" className={inlineLink}>
                            {documentLabels[key]}を開く
                            <span className="sr-only">（PDF・新しいタブで開きます）</span>
                          </a>
                        ) : (
                          <Link href={document.url} className={inlineLink}>
                            {documentLabels[key]}を開く
                          </Link>
                        )}
                        {document.revised && (
                          <span className="ml-1 text-stone-700">
                            最終改訂 {formatDate(document.revised)}
                            {document.revisedNote && `（${document.revisedNote}）`}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="font-bold text-stone-800">{documentStatusLabels[document.status]}</span>
                    )}
                  </span>
                </li>
              );
            })}
            {currentRankList.entryList && (
              <li className="grid grid-cols-[5rem_1fr] gap-x-3 py-2.5">
                <span className="text-range-700 font-bold">{currentRankList.entryList.label}</span>
                <a
                  href={currentRankList.entryList.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inlineLink}
                >
                  申込の受付状況を見る
                  <span className="sr-only">（新しいタブで開きます）</span>
                </a>
              </li>
            )}
          </ul>
          <ul className={noteList}>
            <li>「公開予定」の資料は、公開しだいここに載せます。</li>
            <li>過去の年度の資料は、各大会の案内のページにあります。</li>
          </ul>
        </RangeSection>

        <RangeSection id="class" title="教室">
          <p className="text-sm leading-relaxed text-stone-800">
            {classProgram.name}：{classProgram.target}、{classProgram.schedule}。{classProgram.application}。
          </p>
          <p className="mt-1 text-sm text-stone-700">{classProgram.note}。</p>
          <Link href={`${rangePages.beamRifle.href}#programs`} className={`${textLink} mt-2 text-sm`}>
            体験・教室・キッズ大会の違い（対象の学年・申込方法）
          </Link>
        </RangeSection>

        <RangeShare path={rangePages.competitions.href} title={title} />
      </div>
    </>
  );
}
