import Image from 'next/image';
import Link from 'next/link';

import {
  accessSummary,
  beamRifleExperience,
  beamRifleHoursLabel,
  beamRifleTotals,
  certifications,
  facility,
  formatTime,
  formatYen,
  hourlyFees,
  openingHours,
  openingHoursLabel,
  parkingSummary,
  rangeHistory,
  shootingRange,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  visitInfo,
} from '@/lib/shooting-range';

import { FactRow, FactTable } from './_components/fact-table';
import { JsonLd } from './_components/json-ld';
import { RangeCalendar } from './_components/range-calendar';
import { RangeHeader } from './_components/range-header';
import { RangeNotices } from './_components/range-notices';
import { RangeSection } from './_components/range-section';
import { RangeStatusPanel } from './_components/range-status';
import { createRangeMetadata } from './_lib/metadata';
import { rangeEntries, rangePages } from './_lib/pages';
import { infoBody, infoLabel, infoRow, inlineLink, listLink, listLinkLabel, textLink } from './_lib/styles';

const closedWeekday = openingHours.closedDay.replace('毎週', '');
const title = '射撃場【神奈川県横須賀市】くりはま花の国エアライフル射撃場';
const description = `神奈川県横須賀市の市営エアライフル射撃場。日本ライフル射撃協会公認、${facility.distance}・${facility.lanes}。銃の所持許可がなくても${openingHours.beamRifle.eligibility}ならビームライフルで射撃体験ができます。予約不要、${openingHoursLabel}、${closedWeekday}休場。${accessSummary.transit}。`;

export const metadata = createRangeMetadata({
  path: rangePages.overview.href,
  title,
  description,
  keywords: [
    '射撃場',
    '神奈川県 射撃場',
    '横須賀市 射撃場',
    'エアライフル射撃場',
    'くりはま花の国',
    'ライフル射撃',
    'ビームライフル体験',
    '射撃体験',
  ],
  ogImage: { title: '射撃場案内', subtitle: shootingRange.name },
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    shootingRangeWebPageSchema({ path: rangePages.overview.href, name: title, description }),
    shootingRangePlaceSchema(),
  ],
};

const adultFee = hourlyFees[0];
const childFee = hourlyFees[2];
/** ビームライフル体験1時間の大人・市内の合計（hourlyFees の先頭が大人） */
const beamRifleFrom = beamRifleTotals[0]!.resident;
/** 640px 以上の写真の表示幅。640px 未満は 2:1 に切り出した写真（narrow）を画面の端から端まで出す */
const heroSizes = '(min-width: 896px) 864px, calc(100vw - 2rem)';
const narrowMedia = '(max-width: 639px)';
/**
 * 冒頭の紹介文。見出しが施設名なので名前は繰り返さず、公認・射座数など表にある事実も書かない
 *
 * 末尾の「ビームライフルで射撃を体験」は体験のページへのリンクにする。
 */
const intro = `横須賀市の公園「${shootingRange.park}」の中にある市営の射撃場で、${shootingRange.alternateName}とも呼ばれています。エアライフル・エアピストルの練習や競技会に使われているほか、銃の所持許可をお持ちでない方も、`;

const events = [
  { href: '/competitions/monthly', name: '月例会（G4）', note: '毎月開催の射撃大会' },
  {
    href: '/competitions/rifle-shooting-class',
    name: 'ライフル射撃教室',
    note: '小学4年生〜中学3年生・毎週火曜日・木曜日',
  },
  { href: '/competitions/rank-list', name: '冬季ランクリスト（G3）', note: '全国ランキング大会' },
];

/** 体験の案内に並べる要点。詳しい内容は体験のページにある */
const experienceFacts = [
  { label: '対象', value: openingHours.beamRifle.eligibility },
  { label: '受付時間', value: beamRifleHoursLabel },
  { label: '予約', value: '不要' },
  { label: '料金（1時間）', value: `大人 ${formatYen(beamRifleFrom)}〜`, note: '市内・レンタル料込み' },
];

/**
 * 写真。狭い画面では「本日の利用案内」と目的別の入口の後ろ（最初の画面の外）に置くので、遅延読み込みにする
 */
function HeroPhoto() {
  return (
    <picture className="-mx-4 block bg-stone-200 sm:mx-0">
      <source
        media={narrowMedia}
        type="image/avif"
        srcSet={`${shootingRange.heroImage.narrow.avif} ${shootingRange.heroImage.narrow.width}w`}
        sizes="100vw"
      />
      <source
        media={narrowMedia}
        type="image/webp"
        srcSet={`${shootingRange.heroImage.narrow.webp} ${shootingRange.heroImage.narrow.width}w`}
        sizes="100vw"
      />
      <source
        type="image/avif"
        srcSet={`${shootingRange.heroImage.avif} 640w, ${shootingRange.heroImage.avif2x} 1280w`}
        sizes={heroSizes}
      />
      <source
        type="image/webp"
        srcSet={`${shootingRange.heroImage.webp} 640w, ${shootingRange.heroImage.webp2x} 1280w`}
        sizes={heroSizes}
      />
      <Image
        src={shootingRange.heroImage.jpg}
        alt={shootingRange.heroImage.alt}
        width={shootingRange.heroImage.width}
        height={shootingRange.heroImage.height}
        loading="lazy"
        // 640px 以上では縦横比を指定せず、width・height 属性の比で写真が届く前から高さを取っておく
        // （aspect-auto を指定すると属性の比が消え、写真が届いたときに下の内容が押し下げられる）
        className="w-full object-cover max-sm:aspect-[2/1] sm:h-auto"
      />
    </picture>
  );
}

export default function ShootingRangePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RangeHeader current="overview" eyebrow="神奈川県横須賀市・くりはま花の国" />

      <div className="container mx-auto max-w-4xl space-y-12 px-4 pt-4 pb-12 sm:space-y-16 sm:pt-8">
        {/* 施設名のすぐ下に、本日の一般練習・ビーム体験と別の日の調べ方、目的別の入口を置く */}
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:items-start">
          <RangeStatusPanel calendarHref="#days" />
          <nav aria-label="目的から探す">
            <h2 className="mb-2 text-sm font-bold text-stone-900">目的から探す</h2>
            <ul className="grid grid-cols-2 gap-px border border-stone-300 bg-stone-300 md:grid-cols-1" role="list">
              {rangeEntries.map((entry) => (
                <li key={entry.page} className="bg-white">
                  <Link
                    href={rangePages[entry.page].href}
                    className="group hover:bg-range-50 focus-visible:ring-range-600 flex h-full min-h-16 flex-col justify-center px-3 py-2 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                  >
                    <span className="text-range-800 text-[0.9375rem] font-bold [word-break:auto-phrase] underline-offset-2 group-hover:underline sm:text-base">
                      {entry.label}
                    </span>
                    <span className="mt-0.5 text-xs leading-snug text-stone-700">{entry.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <HeroPhoto />

        <p className="leading-loose text-stone-800 sm:text-[1.0625rem]">
          {intro}
          <Link href={rangePages.beamRifle.href} className={inlineLink}>
            ビームライフルで射撃を体験
          </Link>
          できます。
        </p>

        <RangeSection id="news" title="お知らせ">
          <RangeNotices limit={3} moreHref={rangePages.news.href} />
        </RangeSection>

        <RangeSection id="quick-info" title="基本情報">
          <dl className="border-range-800 border-t-2 text-sm">
            <Fact label="開場時間" value={openingHoursLabel}>
              最終受付 {formatTime(openingHours.lastEntry)}
            </Fact>
            <Fact label="休場日" value={openingHours.closedDay}>
              {openingHours.closedDayNote}・{openingHours.yearEndClosure}{' '}
              <a href="#days" className={inlineLink}>
                予定を見る
              </a>
            </Fact>
            <Fact label="施設利用料（1時間）" value={`大人 ${formatYen(adultFee.resident)}〜`}>
              小中学生は市内{formatYen(childFee.resident)}。ビームライフルはレンタル料が別にかかります。現金のみ{' '}
              <Link href={`${rangePages.guide.href}#fees`} className={inlineLink}>
                料金表
              </Link>
            </Fact>
            <Fact label="アクセス" value={accessSummary.transit}>
              射撃場専用の無料駐車場あり{' '}
              <Link href={rangePages.access.href} className={inlineLink}>
                行き方
              </Link>
            </Fact>
            <Fact
              label="電話"
              value={
                <a href={`tel:${shootingRange.telephone}`} className={inlineLink}>
                  {shootingRange.telephone}
                </a>
              }
            >
              射撃場直通（FAX も同じ番号）
            </Fact>
          </dl>
        </RangeSection>

        <RangeSection id="days" title="日ごとの利用案内">
          <p className="mb-3 text-sm leading-relaxed text-stone-700">
            休場日・大会の日の一般練習とビーム体験の可否です。日付を選ぶと、その日の予定・大会の案内を表示します。
          </p>
          <RangeCalendar />
        </RangeSection>

        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="bg-range-900 -mx-4 scroll-mt-16 px-4 py-8 text-white sm:mx-0 sm:px-8 sm:py-9"
        >
          <h2
            id="experience-heading"
            className="[font-feature-settings:'palt'] text-xl font-bold [word-break:auto-phrase] sm:text-2xl"
          >
            ビームライフル射撃体験
          </h2>
          <p className="text-range-100 mt-3 max-w-2xl text-sm leading-relaxed sm:text-[0.9375rem]">
            {`係員が使い方を説明します。${beamRifleExperience.seated}。${beamRifleExperience.score}。`}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-px border border-white/20 bg-white/20 sm:grid-cols-4">
            {experienceFacts.map((fact) => (
              <div key={fact.label} className="bg-range-900 px-3 py-3 sm:px-4">
                <dt className="text-range-200 text-xs">{fact.label}</dt>
                <dd className="mt-1 text-base leading-snug font-bold tabular-nums sm:text-lg">
                  {fact.value}
                  {fact.note && <span className="text-range-200 block text-xs font-normal">{fact.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <Link
            href={rangePages.beamRifle.href}
            className="bg-range-gold text-range-900 focus-visible:ring-offset-range-900 mt-6 inline-flex min-h-12 items-center gap-3 rounded-sm px-5 text-sm font-bold after:h-2 after:w-2 after:rotate-45 after:border-t-2 after:border-r-2 after:border-current hover:bg-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            体験の流れと料金
          </Link>
        </section>

        <RangeSection id="facility" title="施設概要">
          <FactTable caption="射撃場の施設情報">
            <FactRow label="射座数">{facility.lanes}</FactRow>
            <FactRow label="射撃距離">{facility.distance}</FactRow>
            <FactRow label="標的">
              {facility.targets.map((target, index) => (
                <span key={target}>
                  {index > 0 && <br />}
                  {target}
                </span>
              ))}
            </FactRow>
            <FactRow label="ビームピストル">{facility.beamPistol.lanes}射座（銃の貸し出しはありません）</FactRow>
            <FactRow label="使用可能な銃">
              {facility.guns}
              <br />
              <span className="text-stone-700">※BB弾を使うトイガン（玩具）は使えません</span>
            </FactRow>
            <FactRow label="形式">{facility.structure}</FactRow>
            <FactRow label="空調">{facility.airConditioning}</FactRow>
            <FactRow label="ペレット・標的紙">射撃場で頒布しています</FactRow>
            <FactRow label="駐車場">
              {facility.parking.name}：{parkingSummary}（無料）
              <br />
              満車のときは{facility.parking.overflow}
            </FactRow>
            <FactRow label="バリアフリー">{visitInfo.wheelchair}</FactRow>
            <FactRow label="沿革">{rangeHistory}</FactRow>
            <FactRow label="公認・指定">
              {certifications.map((certification, index) => (
                <span key={certification}>
                  {index > 0 && <br />}
                  {certification}
                </span>
              ))}
            </FactRow>
          </FactTable>
        </RangeSection>

        <RangeSection id="events" title="この射撃場で開く大会・教室">
          <ul className="border-t border-stone-300" role="list">
            {events.map((event) => (
              <li key={event.href} className="border-b border-stone-200">
                <Link href={event.href} className={listLink}>
                  <span className="min-w-0">
                    <span className={`${listLinkLabel} block`}>{event.name}</span>
                    <span className="mt-0.5 block text-sm text-stone-700">{event.note}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-x-6">
            <Link href={rangePages.competitions.href} className={`${textLink} text-sm`}>
              次回の日程・申込締切・資料を見る
            </Link>
            <Link href="/competitions" className={`${textLink} text-sm`}>
              すべての競技会を見る
            </Link>
          </div>
        </RangeSection>
      </div>
    </>
  );
}

/** 基本情報の1行。項目名を左に、答えと補足を右に置く（表の形）。dl の中の div には dt と dd しか置けない。リンクの前は空白で区切り、折り返しても行頭が字下がりしないようにする */
function Fact({ label, value, children }: { label: string; value: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={infoRow}>
      <dt className={infoLabel}>{label}</dt>
      <dd className={infoBody}>
        <span className="block text-base leading-snug font-bold text-stone-900 tabular-nums sm:text-lg">{value}</span>
        <span className="mt-1 block leading-relaxed text-stone-700 [&_a]:whitespace-nowrap">{children}</span>
      </dd>
    </div>
  );
}
