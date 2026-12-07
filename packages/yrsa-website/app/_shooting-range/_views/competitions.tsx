import Link from 'next/link';

import {
  competitionSeries,
  entryListLabel,
  fiscalYearLabel,
  rankListFiscalYears,
  seriesText,
} from '@/lib/competition-series';
import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';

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
import { createRangeMetadata, rangePageJsonLd } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, noteList, pageContainer, sectionStack, subHeading, tableHead } from '../_lib/styles';

/**
 * 大会・教室のページの文（言語ごと）
 *
 * lead は冒頭の文。表の中身は繰り返さず、大会の日に一般利用が止まることを先に伝える。
 * 大会名・申込方法・締切の書き方は lib/competition-series.ts（seriesText）から取る。
 * 大会の案内のページ・申込フォーム・要項は日本語だけなので、英語のリンクには「（日本語）」と書く。
 */
const text = {
  ja: {
    title: '大会・教室【くりはま花の国エアライフル射撃場】',
    description: `${rangeInfo.ja.name}（神奈川県横須賀市）で開く大会・教室の日程、申込締切、申込先、要項・射座割・成績。月例会（G4）、冬季ランクリスト（G3）、キッズ大会、ライフル射撃教室。大会の日の一般練習・ビーム体験の可否も確認できます。`,
    keywords: ['射撃 大会 神奈川', '月例会', 'ランクリスト', 'キッズ大会', 'ライフル射撃教室', 'くりはま花の国'],
    ogImage: { title: '大会・教室', subtitle: '日程・申込締切・要項・成績' },
    lead: 'この射撃場では、毎月の月例会のほか、冬季ランクリストやキッズ大会を開いています。大会の日は、一般練習やビームライフル体験ができない時間があります。',
    toc: [
      { id: 'upcoming', label: '次回の大会' },
      { id: 'series', label: '申込方法・資料' },
      { id: 'class', label: '教室' },
    ],
    upcoming: '次回の大会',
    series: '申込方法・資料',
    caption: '大会ごとの申込方法・締切・資料',
    competition: '大会',
    methods: '申込方法・締切',
    documentsSeparator: '、',
    documents: '要項・成績',
    deadline: (label: string) => `締切：${label}`,
    note: (note: string) => `${note}。`,
    source: (source: string) => <>（{source}による）</>,
    form: '申込フォーム',
    formNewTab: (name: string) => `（${name}・新しいタブで開きます）`,
    guide: (name: string) => `${name}の案内`,
    results: '成績の一覧',
    newTab: '（新しいタブで開きます）',
    rankListDocuments: (year: string) => `${year} 冬季ランクリスト（G3）の資料`,
    notes: ['「公開予定」の資料は、公開しだいここに載せます。', '過去の年度の資料は、各大会の案内のページにあります。'],
    classes: '教室',
    classCaption: (name: string) => `${name}の案内`,
    target: '対象',
    schedule: '日時',
    application: '申込',
    subsidy: '補助',
    sentence: (text: string) => `${text}。`,
    programs: '体験・教室・キッズ大会の違い（対象の学年・申込方法）',
  },
  en: {
    title: 'Competitions & Classes | Kurihama Flower Park Air Rifle Range',
    description: `Dates, entry deadlines and how to apply for competitions and classes at the ${rangeInfo.en.name} in Yokosuka, Kanagawa, with rules, start lists and results: the Monthly Match (G4), Winter Rank List (G3), Kids Competition and Rifle Shooting Class. You can also check whether practice and the beam rifle are available on competition days.`,
    keywords: [
      'shooting competition Kanagawa',
      'air rifle match',
      'Monthly Match',
      'Winter Rank List',
      'Kids Competition',
      'Rifle Shooting Class',
      'Kurihama Flower Park',
    ],
    ogImage: { title: 'Competitions & Classes', subtitle: 'Dates, deadlines, rules and results' },
    lead: 'Besides the Monthly Match held every month, this range hosts the Winter Rank List and a kids competition. On competition days, practice and the beam rifle experience are not available at some times.',
    toc: [
      { id: 'upcoming', label: 'Next competitions' },
      { id: 'series', label: 'How to apply & documents' },
      { id: 'class', label: 'Classes' },
    ],
    upcoming: 'Next competitions',
    series: 'How to apply & documents',
    caption: 'How to apply, deadlines and documents for each competition',
    competition: 'Competition',
    methods: 'How to apply & deadline',
    documentsSeparator: ', ',
    documents: 'Rules & results',
    deadline: (label: string) => `Deadline: ${label}`,
    note: (note: string) => `${note}.`,
    // 申込方法の根拠（要項の項目）は日本語のデータなので、そのまま lang="ja" で出す
    source: (source: string) => (
      <>
        (Source: <span lang="ja">{source}</span>)
      </>
    ),
    form: 'Entry form (Japanese)',
    formNewTab: (name: string) => ` (${name}, opens in a new tab)`,
    guide: (name: string) => `${name} details (Japanese)`,
    results: 'Results (Japanese)',
    newTab: ' (opens in a new tab)',
    rankListDocuments: (year: string) => `${year} Winter Rank List (G3) documents`,
    notes: [
      'Documents marked "To be published" will be added here once they are published.',
      'Documents from past years are on the page for each competition (Japanese).',
    ],
    classes: 'Classes',
    classCaption: (name: string) => `About the ${name}`,
    target: 'Who',
    schedule: 'When',
    application: 'How to apply',
    subsidy: 'Subsidy',
    sentence: (text: string) => `${text}.`,
    programs: 'Beam rifle experience, class and kids competition compared (grades, how to apply)',
  },
} satisfies Record<Locale, unknown>;

export function competitionsMetadata(locale: Locale) {
  const t = text[locale];
  return createRangeMetadata({
    locale,
    page: 'competitions',
    title: t.title,
    description: t.description,
    keywords: t.keywords,
    ogImage: t.ogImage,
  });
}

/**
 * 申込方法・資料の表の2つ目の欄の中の割り付け。見出しの行と各行で同じにして、申込方法・締切と要項・成績の頭をそろえる
 *
 * 幅 640px 以上は左右に並べ、狭い画面は上下に並べる。
 */
const seriesCellGrid = 'block sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] sm:gap-x-6';

/** 射撃場で開く大会（射撃場の外で開く大会・教室を除く） */
const rangeSeries = competitionSeries.filter((series) => ['monthly', 'rank-list', 'kids'].includes(series.key));
const currentRankList = rankListFiscalYears[0]!;

export function CompetitionsView({ locale }: { locale: Locale }) {
  const t = text[locale];
  const pages = rangePages[locale];
  const classProgram = rangeInfo[locale].youthPrograms.find((program) => program.key === 'class')!;
  // 協会の大会の案内・申込フォーム・申込状況の一覧は日本語だけ。英語のページから案内するときは hrefLang を付ける
  const jaOnly = locale === 'ja' ? undefined : 'ja';
  return (
    <>
      <JsonLd data={rangePageJsonLd({ locale, page: 'competitions', name: t.title, description: t.description })} />
      {/*
        導入の文。次回の大会は予定表を読んでから描くので、最初から出ているこの文を最も大きな文字の塊にしておく
        （無いと、予定表の後に現れる大会名が LCP になり、読み込みを待つことになる）
      */}
      <RangeHeader locale={locale} current="competitions" lead={t.lead} toc={t.toc} />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="upcoming" title={t.upcoming}>
          <UpcomingCompetitions locale={locale} />
        </RangeSection>

        <RangeSection id="series" title={t.series} band>
          {/*
            幅 360px でも横に流さずに収まるよう、最小幅を付けない。
            文節で折り返し、文節が列より長いとき（「ランクリスト（G3）の」など）だけ途中で折り返す（無いと表が画面の幅を超える）。
            申込方法・締切と要項・成績は1つの欄にまとめ、欄の中で、幅 640px 以上は左右に、狭い画面は上下に並べる
            （3列にすると、幅 360px では電話番号やメールアドレスが途中で折り返された）。見出しの行も同じ割り付けで2つの名前を置く
          */}
          <div>
            <table className="w-full border-collapse text-sm [overflow-wrap:anywhere] [word-break:auto-phrase]">
              <caption className="sr-only">{t.caption}</caption>
              <thead>
                <tr className="border-b border-stone-400 text-left">
                  <th scope="col" className={`${tableHead} w-[6.5rem] pt-0 pl-0 sm:w-[11rem]`}>
                    {t.competition}
                  </th>
                  <th scope="col" className={`${tableHead} pt-0`}>
                    <span className={seriesCellGrid}>
                      <span>{t.methods}</span>
                      <span className="max-sm:sr-only">
                        <span className="sm:hidden">{t.documentsSeparator}</span>
                        {t.documents}
                      </span>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 border-b border-stone-200 align-top">
                {rangeSeries.map((series) => {
                  const names = seriesText(series, locale);
                  return (
                    <tr key={series.key}>
                      <th scope="row" className="py-3.5 pr-2 text-left font-bold text-stone-900">
                        {names.name}
                      </th>
                      <td className="px-2 py-3.5 text-stone-800 sm:px-3">
                        <div className={seriesCellGrid}>
                          <div>
                            {names.methods}
                            {names.deadline && (
                              <span className="mt-1 block font-bold">{t.deadline(names.deadline)}</span>
                            )}
                            <ApplicationContacts
                              locale={locale}
                              contacts={series.application?.contacts}
                              className="mt-1"
                            />
                            {names.note && (
                              <span className="mt-1 block text-xs text-stone-800">{t.note(names.note)}</span>
                            )}
                            {series.application?.source && (
                              <span className="mt-1 block text-xs text-stone-700">
                                {t.source(series.application.source)}
                              </span>
                            )}
                            {series.application?.form && (
                              <a
                                href={series.application.form}
                                target="_blank"
                                rel="noopener noreferrer"
                                hrefLang={jaOnly}
                                className={`${inlineLink} mt-1 inline-flex min-h-6 items-center`}
                              >
                                {t.form}
                                <span className="sr-only">{t.formNewTab(names.name)}</span>
                              </a>
                            )}
                          </div>
                          {/* 狭い画面では、申込方法の下に細い罫線を引いて資料へのリンクを続ける */}
                          <div className="max-sm:mt-3 max-sm:border-t max-sm:border-stone-200 max-sm:pt-2">
                            <Link
                              href={series.href}
                              hrefLang={jaOnly}
                              className={`${inlineLink} inline-flex min-h-6 items-center`}
                            >
                              {t.guide(names.name)}
                            </Link>
                            {series.results && (
                              <Link
                                href={series.results}
                                hrefLang={jaOnly}
                                className={`${inlineLink} mt-1 flex min-h-6 items-center`}
                              >
                                {t.results}
                              </Link>
                            )}
                            {series.entryList && (
                              <a
                                href={series.entryList.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                hrefLang={jaOnly}
                                className={`${inlineLink} mt-1 flex min-h-6 items-center`}
                              >
                                {entryListLabel(series.entryList, locale)}
                                <span className="sr-only">{t.newTab}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h3 className={`${subHeading} mt-12`}>{t.rankListDocuments(fiscalYearLabel(currentRankList, locale))}</h3>
          <FiscalYearDocumentList locale={locale} seriesKey="rank-list" year={currentRankList} />
          <ul className={noteList}>
            {t.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </RangeSection>

        {/* 教室の名前を小見出しにして、対象・日時・申込・補助を表で読ませる（1つの長い文に詰めない） */}
        <RangeSection id="class" title={t.classes}>
          <div className="max-w-3xl">
            <h3 className={`${subHeading} mb-3`}>{classProgram.name}</h3>
            <FactTable caption={t.classCaption(classProgram.name)}>
              <FactRow label={t.target}>
                <span className="font-bold">{classProgram.target}</span>
              </FactRow>
              <FactRow label={t.schedule}>{classProgram.schedule}</FactRow>
              <FactRow label={t.application}>{t.sentence(classProgram.application)}</FactRow>
              <FactRow label={t.subsidy}>{t.sentence(classProgram.note ?? '')}</FactRow>
            </FactTable>
          </div>
          <MoreLink href={`${pages.beamRifle.href}#programs`} className="mt-3 text-[0.9375rem]">
            {t.programs}
          </MoreLink>
        </RangeSection>

        <PhotoCredits locale={locale} photos={[headPhotos.competitions.photo]} />

        <RangeShare locale={locale} path={pages.competitions.href} title={t.title} />
      </div>
    </>
  );
}
