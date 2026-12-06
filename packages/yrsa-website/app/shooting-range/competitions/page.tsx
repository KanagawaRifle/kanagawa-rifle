import Link from 'next/link';

import { competitionSeries, rankListFiscalYears } from '@/lib/competition-series';
import {
  shootingRange,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  youthPrograms,
} from '@/lib/shooting-range';

import { ApplicationContacts } from '../_components/application-contacts';
import { FactRow, FactTable } from '../_components/fact-table';
import { FiscalYearDocumentList } from '../_components/fiscal-year-documents';
import { JsonLd } from '../_components/json-ld';
import { MoreLink } from '../_components/more-link';
import { headPhotos, RangeHeader } from '../_components/range-header';
import { PhotoCredits } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { UpcomingCompetitions } from '../_components/upcoming-competitions';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, noteList, pageContainer, sectionStack, subHeading, tableHead } from '../_lib/styles';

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

/**
 * 申込方法・資料の表の2つ目の欄の中の割り付け。見出しの行と各行で同じにして、申込方法・締切と要項・成績の頭をそろえる
 *
 * 幅 640px 以上は左右に並べ、狭い画面は上下に並べる。
 */
const seriesCellGrid = 'block sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] sm:gap-x-6';

/** 射撃場で開く大会（射撃場の外で開く大会・教室を除く） */
const rangeSeries = competitionSeries.filter((series) => ['monthly', 'rank-list', 'kids'].includes(series.key));
const currentRankList = rankListFiscalYears[0]!;
const classProgram = youthPrograms.find((program) => program.key === 'class')!;

export default function ShootingRangeCompetitionsPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      {/*
        導入の文。次回の大会は予定表を読んでから描くので、最初から出ているこの文を最も大きな文字の塊にしておく
        （無いと、予定表の後に現れる大会名が LCP になり、読み込みを待つことになる）
      */}
      <RangeHeader current="competitions" lead={lead} toc={toc} />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="upcoming" title="次回の大会">
          <UpcomingCompetitions />
        </RangeSection>

        <RangeSection id="series" title="申込方法・資料" band>
          {/*
            幅 360px でも横に流さずに収まるよう、最小幅を付けない。
            文節で折り返し、文節が列より長いとき（「ランクリスト（G3）の」など）だけ途中で折り返す（無いと表が画面の幅を超える）。
            申込方法・締切と要項・成績は1つの欄にまとめ、欄の中で、幅 640px 以上は左右に、狭い画面は上下に並べる
            （3列にすると、幅 360px では電話番号やメールアドレスが途中で折り返された）。見出しの行も同じ割り付けで2つの名前を置く
          */}
          <div>
            <table className="w-full border-collapse text-sm [overflow-wrap:anywhere] [word-break:auto-phrase]">
              <caption className="sr-only">大会ごとの申込方法・締切・資料</caption>
              <thead>
                <tr className="border-b border-stone-400 text-left">
                  <th scope="col" className={`${tableHead} w-[6.5rem] pt-0 pl-0 sm:w-[11rem]`}>
                    大会
                  </th>
                  <th scope="col" className={`${tableHead} pt-0`}>
                    <span className={seriesCellGrid}>
                      <span>申込方法・締切</span>
                      <span className="max-sm:sr-only">
                        <span className="sm:hidden">、</span>要項・成績
                      </span>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 border-b border-stone-200 align-top">
                {rangeSeries.map((series) => (
                  <tr key={series.key}>
                    <th scope="row" className="py-3.5 pr-2 text-left font-bold text-stone-900">
                      {series.name}
                    </th>
                    <td className="px-2 py-3.5 text-stone-800 sm:px-3">
                      <div className={seriesCellGrid}>
                        <div>
                          {series.application?.methods}
                          {series.application?.deadline && (
                            <span className="mt-1 block font-bold">締切：{series.application.deadline.label}</span>
                          )}
                          <ApplicationContacts contacts={series.application?.contacts} className="mt-1" />
                          {series.application?.note && (
                            <span className="mt-1 block text-xs text-stone-800">{series.application.note}。</span>
                          )}
                          {series.application?.source && (
                            <span className="mt-1 block text-xs text-stone-700">
                              （{series.application.source}による）
                            </span>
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
                        </div>
                        {/* 狭い画面では、申込方法の下に細い罫線を引いて資料へのリンクを続ける */}
                        <div className="max-sm:mt-3 max-sm:border-t max-sm:border-stone-200 max-sm:pt-2">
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
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className={`${subHeading} mt-12`}>{currentRankList.label} 冬季ランクリスト（G3）の資料</h3>
          <FiscalYearDocumentList seriesKey="rank-list" year={currentRankList} />
          <ul className={noteList}>
            <li>「公開予定」の資料は、公開しだいここに載せます。</li>
            <li>過去の年度の資料は、各大会の案内のページにあります。</li>
          </ul>
        </RangeSection>

        {/* 教室の名前を小見出しにして、対象・日時・申込・補助を表で読ませる（1つの長い文に詰めない） */}
        <RangeSection id="class" title="教室">
          <div className="max-w-3xl">
            <h3 className={`${subHeading} mb-3`}>{classProgram.name}</h3>
            <FactTable caption={`${classProgram.name}の案内`}>
              <FactRow label="対象">
                <span className="font-bold">{classProgram.target}</span>
              </FactRow>
              <FactRow label="日時">{classProgram.schedule}</FactRow>
              <FactRow label="申込">{classProgram.application}。</FactRow>
              <FactRow label="補助">{classProgram.note}。</FactRow>
            </FactTable>
          </div>
          <MoreLink href={`${rangePages.beamRifle.href}#programs`} className="mt-3 text-[0.9375rem]">
            体験・教室・キッズ大会の違い（対象の学年・申込方法）
          </MoreLink>
        </RangeSection>

        <PhotoCredits photos={[headPhotos.competitions.photo]} />

        <RangeShare path={rangePages.competitions.href} title={title} />
      </div>
    </>
  );
}
