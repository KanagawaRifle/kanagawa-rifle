import Image from 'next/image';
import Link from 'next/link';

import {
  accessSummary,
  beamRifleExperience,
  beamRifleHoursLabel,
  certifications,
  facility,
  familyExample,
  formatTime,
  formatYen,
  hourlyFees,
  openingHours,
  openingHoursLabel,
  rangeHistory,
  shootingRange,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  visitInfo,
} from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { FactRow, FactTable } from './_components/fact-table';
import { JsonLd } from './_components/json-ld';
import { KeepParens } from './_components/keep-parens';
import { RangeCalendar } from './_components/range-calendar';
import { RangeNav, RangeOverviewTitle } from './_components/range-header';
import { RangeNotices } from './_components/range-notices';
import { RangeSection } from './_components/range-section';
import { RangeShare } from './_components/range-share';
import { RangeStatusPanel } from './_components/range-status';
import { createRangeMetadata } from './_lib/metadata';
import { rangeEntries, rangePages } from './_lib/pages';
import {
  figures,
  infoBody,
  infoLabel,
  inlineLink,
  pageContainer,
  phoneLink,
  prose,
  sectionBand,
  sectionHeading,
  sectionStack,
  textLink,
} from './_lib/styles';

const closedWeekday = openingHours.closedDay.replace('毎週', '');
const title = '射撃場【神奈川県横須賀市】くりはま花の国エアライフル射撃場';
const description = `神奈川県横須賀市の市営エアライフル射撃場。日本ライフル射撃協会公認、${facility.distance}・${facility.lanes}。銃の所持許可がなくても${openingHours.beamRifle.eligibility}ならビームライフルで射撃体験ができます。予約不要、${openingHoursLabel}、${closedWeekday}休場。${accessSummary.transit}、${accessSummary.busStopWalk}。`;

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
  // 共有画像の上の白い帯に施設名が入るので、ここには所在地を書く（lib/server/opengraph.tsx の射撃場のテーマ）
  ogImage: { title: '射撃場案内', subtitle: '神奈川県横須賀市・くりはま花の国' },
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
/**
 * 冒頭の紹介文。見出しが施設名なので名前は繰り返さず、公認・射座数など表にある事実も書かない
 *
 * 末尾の「ビームライフルで射撃を体験」は体験のページへのリンクにする。
 */
const intro = `横須賀市の公園「${shootingRange.park}」の中にある市営の射撃場で、${shootingRange.alternateName}とも呼ばれています。エアライフル・エアピストルの練習や競技会に使われているほか、銃の所持許可をお持ちでない方も、`;

const events = [
  { href: '/competitions/monthly', name: '月例会', note: '毎月開催の射撃大会' },
  {
    href: '/competitions/rifle-shooting-class',
    name: 'ライフル射撃教室',
    note: '小学4年生〜中学3年生・毎週火曜日・木曜日',
  },
  { href: '/competitions/rank-list', name: '冬季ランクリスト', note: '全国ランキング大会' },
];

/**
 * 体験の案内の料金。市外から訪れる人が払う料金を大きく出し、市内の料金を下に添える
 *
 * 市内の料金だけでは、市外から来る人には実際の額の半額ほどに見える。
 */
const experienceFees = [
  { label: '大人', amount: familyExample.adult.nonResident },
  { label: '小中学生', amount: familyExample.child.nonResident },
];

/** 体験の案内の料金の下に並べる要点。詳しい内容は体験のページにある */
const experienceFacts = [
  { label: '対象', value: openingHours.beamRifle.eligibility, note: '銃の所持許可は要りません' },
  { label: '受付', value: beamRifleHoursLabel, note: '予約不要・体験は1時間' },
];

const narrowMedia = '(max-width: 639px)';

/**
 * 射場の写真。ページの最初に画面の幅いっぱいに置く（観光施設の案内と同じく、どんな場所かを最初に見せる）
 *
 * 幅 768px 未満は的の並ぶ下の方を残して、上の天井を切って低く表示する（640px 未満は 2:1 に切り出した写真 narrow）。
 * 768px 以上は写真（1280×394）の縦横比をほぼそのまま見せ（幅 1280px で 400px、幅に合わせて高く、最大 600px）、明るい天井に施設名を載せる。
 * 高さを 400px で止めると、幅 1440px 以上では写真の上下が切られ、本日の利用案内が的に、所在地の行が番号札に近づいた。
 * 高さは先に決めておき、写真が届いても下の内容が動かないようにする。
 * どの幅でも最初の画面に入り、最も大きな要素（LCP）になりうるので、遅延読み込みにせず先に読み込む。
 * 写真は見出し・本日の利用案内・入口の後ろに書き、見た目の順だけを先頭にする（読み上げでは施設名と本日の案内を先に読む）。
 */
function HeroPhoto({ className }: { className?: string }) {
  return (
    <picture className={cn('block bg-stone-200', className)}>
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
        sizes="100vw"
      />
      <source
        type="image/webp"
        srcSet={`${shootingRange.heroImage.webp} 640w, ${shootingRange.heroImage.webp2x} 1280w`}
        sizes="100vw"
      />
      <Image
        src={shootingRange.heroImage.jpg}
        alt={shootingRange.heroImage.alt}
        width={shootingRange.heroImage.width}
        height={shootingRange.heroImage.height}
        loading="eager"
        fetchPriority="high"
        // 狭い画面は縦横比で高さを決め（幅 360px で約 144px）、768px 以上は枠の高さを埋める
        className="aspect-[5/2] w-full object-cover object-[50%_72%] sm:aspect-[3/1] md:aspect-auto md:h-full"
      />
    </picture>
  );
}

export default function ShootingRangePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RangeNav current="overview" />

      {/*
        最初の画面。射場の写真を画面の幅いっぱいに置く。幅 768px 以上では施設名を写真の上に載せ、写真の下の左に目的別の入口・紹介文、
        右に「本日の利用案内」を組む。「本日の利用案内」は写真の下端に重ね、施設の入口の案内板のように今日の開場を写真と一緒に見せる。
        狭い画面では、写真 → 施設名 → 本日の利用案内 → 入口 → 紹介文の順に縦に並べる。
        写真は低く切り出し、幅 360px・高さ 640px でも本日の一般練習・ビーム体験と1週間の帯が最初の画面に入るようにする
      */}
      <div className="relative flex flex-col">
        {/*
          施設名。幅 768px 以上では写真の上（明るい天井と奥の壁）に墨色の大きな文字で載せ、施設の看板のように見せる。
          写真は明るいので、文字の下に影や暗い膜は敷かない。的の番号札（写真の高さの約 58% の位置）より上に収める
        */}
        <div className={`${pageContainer} pt-3 sm:pt-6 md:absolute md:inset-x-0 md:top-0 md:z-10 md:pt-8 xl:pt-9`}>
          {/* 公園の名前は見出しの1行目にあるので、ここには市までの所在地を書く */}
          <RangeOverviewTitle subtitle={`${shootingRange.address.region}${shootingRange.address.locality}`} />
        </div>
        <div
          className={`${pageContainer} grid gap-y-5 pt-5 sm:gap-y-6 sm:pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] md:grid-rows-[auto_1fr] md:gap-x-10 md:pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-x-16`}
        >
          {/* 写真の下端の、的の台の下に掛けた布の高さ（約 4rem）だけ重ね、的は隠さない */}
          <div className="relative md:col-start-2 md:row-span-2 md:row-start-1 md:-mt-[5.5rem] xl:-mt-[6.5rem]">
            <RangeStatusPanel calendarHref="#days" />
          </div>
          <nav aria-label="目的から探す" className="md:col-start-1 md:row-start-1">
            <h2 className="mb-2 text-sm tracking-[0.04em] text-stone-600">目的から探す</h2>
            {/* 箱で囲まず、細い罫線の間に行き先を2列で並べる（左の列が狭い 768〜1023px は1列）。右端の「›」は CSS で描く */}
            <ul
              className="grid grid-cols-2 gap-x-4 border-t border-stone-300 sm:gap-x-8 md:grid-cols-1 lg:grid-cols-2"
              role="list"
            >
              {rangeEntries.map((entry) => (
                <li key={entry.page} className="border-b border-stone-200">
                  {/* 行き先の名前だけを書く（中身の列挙は各ページに任せる） */}
                  <Link
                    href={rangePages[entry.page].href}
                    className="group focus-visible:ring-range-600 flex h-full min-h-14 items-center gap-2 py-2 pr-1 after:ml-auto after:h-1.5 after:w-1.5 after:shrink-0 after:rotate-45 after:border-t-[1.5px] after:border-r-[1.5px] after:border-stone-500 hover:after:border-stone-900 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset md:min-h-16"
                  >
                    <span className="text-[0.9375rem] leading-snug font-bold [word-break:auto-phrase] text-stone-900 underline-offset-4 group-hover:underline sm:text-base md:text-lg md:tracking-[0.04em]">
                      {entry.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* 紹介文。幅 768px 以上では入口の下に置き、右の「本日の利用案内」と下端の高さを揃える */}
          <p
            className={`${prose} max-w-[40rem] leading-[1.95] text-stone-700 sm:text-[1.0625rem] md:col-start-1 md:row-start-2 md:pt-1`}
          >
            {intro}
            <Link href={rangePages.beamRifle.href} className={inlineLink}>
              ビームライフルで射撃を体験
            </Link>
            できます。
          </p>
        </div>
        <HeroPhoto className="order-first md:h-[clamp(22.5rem,31.25vw,37.5rem)]" />
      </div>

      <div className={`${pageContainer} ${sectionStack} pt-14 pb-20 sm:pt-20 sm:pb-24`}>
        {/*
          基本情報は、最初の画面のすぐ下に置く（観光施設の案内と同じく、開場時間・休場日・料金・行き方を探さずに読める）。
          施設の入口の案内板のように、来る人がまず確かめる開場時間を上の段に大きく出し（最終受付・体験の受付はその右に添える）、
          休場日・料金・アクセス・電話を下の段に並べる（幅 1024px 以上は4列）。欄は上の細い罫線だけで区切り、箱や縦の線では囲まない
        */}
        <section id="quick-info" aria-labelledby="quick-info-heading" className={`scroll-mt-16 ${sectionBand}`}>
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 sm:mb-8">
            <h2 id="quick-info-heading" className={`${sectionHeading} text-stone-900`}>
              基本情報
            </h2>
            <Link href={rangePages.guide.href} className={`${textLink} text-sm max-sm:min-h-8`}>
              利用案内・料金の詳細
            </Link>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-t border-stone-300 pt-4 pb-8 sm:col-span-2 md:grid md:grid-cols-[auto_minmax(0,1fr)] md:items-baseline-last md:gap-x-10 lg:col-span-4 lg:gap-x-14 lg:pb-10">
              <dt className={`${infoLabel} md:col-span-2`}>開場時間</dt>
              <dd className="mt-1">
                <span
                  className={`${figures} block text-[2.75rem] leading-none font-bold tracking-[0.02em] text-stone-900 sm:text-[3.5rem] lg:text-[4.25rem]`}
                >
                  {openingHoursLabel}
                </span>
              </dd>
              <dd className="mt-3 text-[0.9375rem] leading-relaxed text-stone-700 md:mt-0">
                最終受付 {formatTime(openingHours.lastEntry)}
                <br />
                ビームライフル体験の受付 <span className="whitespace-nowrap">{beamRifleHoursLabel}</span>
              </dd>
            </div>
            <Fact label="休場日" value={openingHours.closedDay}>
              {openingHours.closedDayNote}・<KeepParens text={openingHours.yearEndClosure} />{' '}
              <a href="#days" className={inlineLink}>
                予定を見る
              </a>
            </Fact>
            {/* 市外の料金を先に出す（「大人 300円〜」だけでは、市外から来る人の料金の半額に見える） */}
            <Fact
              label="施設利用料（1時間）"
              value={
                <>
                  大人 {formatYen(adultFee.nonResident)}
                  <span className="text-base whitespace-nowrap sm:text-lg">
                    （市内 {formatYen(adultFee.resident)}）
                  </span>
                </>
              }
            >
              小中学生は{formatYen(childFee.nonResident)}（市内は{formatYen(childFee.resident)}
              ）。ビームライフルはレンタル料が別にかかります。現金のみ{' '}
              <Link href={`${rangePages.guide.href}#fees`} className={inlineLink}>
                料金表
              </Link>
            </Fact>
            <Fact label="アクセス" value={accessSummary.transit}>
              {accessSummary.busStopWalk}。射撃場専用の無料駐車場あり{' '}
              <Link href={rangePages.access.href} className={inlineLink}>
                行き方
              </Link>
            </Fact>
            <Fact
              label="電話"
              value={
                <a href={`tel:${shootingRange.telephone}`} className={phoneLink}>
                  {shootingRange.telephone}
                </a>
              }
            >
              射撃場直通（FAX も同じ番号）
            </Fact>
          </dl>
        </section>

        <RangeSection id="news" title="お知らせ">
          <RangeNotices limit={3} moreHref={rangePages.news.href} />
        </RangeSection>
      </div>

      {/*
        体験の案内は画面の幅いっぱいの施設の緑の帯にして、お知らせのすぐ後に置く（観光で訪れる人の多くが目当てにする）。
        幅 1024px 以上では、左に見出し・説明・行き先、右に料金を大きく、その下に対象・受付を置く。
        狭い画面では見出し → 説明 → 料金 → 要点 → 行き先の順
      */}
      <section
        id="experience"
        aria-labelledby="experience-heading"
        className="bg-range-800 scroll-mt-16 text-white antialiased"
      >
        <div
          className={`${pageContainer} grid py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-20`}
        >
          <div className="lg:col-start-1 lg:row-start-1">
            <h2
              id="experience-heading"
              className="[font-feature-settings:'palt'] text-[1.75rem] leading-[1.3] font-bold tracking-[0.06em] [word-break:auto-phrase] sm:text-[2.5rem]"
            >
              ビームライフル射撃体験
            </h2>
            <p className={`${prose} text-range-50 mt-5 max-w-xl leading-[1.95] sm:mt-6 sm:text-lg sm:leading-[1.95]`}>
              {`係員が使い方を説明します。${beamRifleExperience.seated}。${beamRifleExperience.score}。`}
            </p>
          </div>
          {/* 料金の欄は2列ぶんの幅を取り、その下に対象・受付を2列で並べる（dl の中の div には dt と dd しか置けないので入れ子にしない） */}
          <dl className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-2 lg:self-start">
            <div className="mb-8 border-t border-white/40 pt-4 sm:col-span-2">
              <dt className="text-range-100 text-sm">料金</dt>
              <dd className="mt-2">
                {/* 区分と金額を1行ずつ大きく組む。読み上げと文字の並びは「大人 1,470円・小中学生 930円」 */}
                {experienceFees.map((fee, index) => (
                  <span key={fee.label} className="flex items-baseline gap-4 tabular-nums">
                    {index > 0 && <span className="sr-only">・</span>}
                    <span className="text-range-100 w-[5.5rem] shrink-0 text-base sm:text-lg">{fee.label} </span>
                    <span
                      className={`${figures} text-[2.5rem] leading-[1.2] font-bold tracking-[0.02em] sm:text-[3.25rem]`}
                    >
                      {formatYen(fee.amount)}
                    </span>
                  </span>
                ))}
                <span className="text-range-50 mt-3 block text-[0.9375rem]">1時間・レンタル料込み</span>
                <span className="text-range-100 mt-1 block text-sm leading-relaxed">
                  横須賀市内に在住・在勤・在学の方は、
                  <span className="whitespace-nowrap">大人 {formatYen(familyExample.adult.resident)}</span>・
                  <span className="whitespace-nowrap">小中学生 {formatYen(familyExample.child.resident)}</span>
                </span>
              </dd>
            </div>
            {experienceFacts.map((fact) => (
              <div key={fact.label} className="border-t border-white/40 py-4">
                <dt className="text-range-100 text-sm">{fact.label}</dt>
                <dd className="mt-1">
                  <span className={`${figures} block text-xl font-bold tracking-[0.04em] sm:text-2xl`}>
                    {fact.value}
                  </span>
                  <span className="text-range-100 mt-1 block text-sm">{fact.note}</span>
                </dd>
              </div>
            ))}
          </dl>
          {/* 行き先は2つ: 体験の流れと料金（主）と、体験できる日（来る日を決める人のため、月の表へ直接） */}
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 lg:col-start-1 lg:row-start-2 lg:mt-10 lg:mb-4 lg:self-end">
            <Link
              href={rangePages.beamRifle.href}
              className="text-range-900 hover:bg-range-50 focus-visible:ring-offset-range-800 inline-flex min-h-14 items-center bg-white px-8 font-bold tracking-[0.04em] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              体験の流れと料金
            </Link>
            <Link
              href={`${rangePages.beamRifle.href}#dates`}
              className="focus-visible:ring-offset-range-800 inline-flex min-h-10 items-center font-bold text-white underline decoration-white/60 underline-offset-[0.35em] hover:decoration-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              体験できる日を見る
            </Link>
          </div>
        </div>
      </section>

      <div className={`${pageContainer} ${sectionStack} pt-16 pb-20 sm:pt-20 sm:pb-24`}>
        {/* 月の表の下の予定の一覧は、上の「お知らせ」と同じ予定が並ぶので、施設トップでは出さない */}
        <RangeSection id="days" title="利用カレンダー">
          <RangeCalendar showList={false} />
        </RangeSection>

        {/*
          施設概要は薄い灰色の面に置く。幅 1024px 以上では、射場の設備（左）と、駐車場・沿革など（右）の2つの表を左右に並べ、
          長い1本の表にしない。射座・射撃距離・標的は答えを大きくして表の先頭に置く
          （大きな数字を横に並べる組み方は宣伝用のページの型なので、しない）
        */}
        <RangeSection id="facility" title="施設概要" band>
          <div className="grid lg:grid-cols-2 lg:gap-x-16">
            <FactTable caption="射場の設備">
              <FactRow label="射座">
                <span className={`${figures} text-xl font-bold`}>{facility.lanes}</span>
              </FactRow>
              <FactRow label="射撃距離">
                <span className={`${figures} text-xl font-bold`}>{facility.distance}</span>
              </FactRow>
              <FactRow label="標的">
                <span className="text-lg font-bold">電子標的（Meyton）</span>
                <br />
                <span className="text-stone-700">ビームライフル体験は興東電子のビーム標的</span>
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
            </FactTable>
            {/* 幅 1024px 未満は1つ目の表の下に続けて置くので、上端の罫線を引かず、1つの表のように読ませる */}
            <FactTable caption="駐車場・沿革など" className="max-lg:border-t-0">
              <FactRow label="駐車場">
                {facility.parking.name} {facility.parking.regular}台・無料（障害者用{facility.parking.accessible}台）
                <br />
                <span className="text-stone-700">
                  満車のときは{facility.parking.overflow}（公園の{facility.parking.overflowFee}駐車場）
                </span>
              </FactRow>
              <FactRow label="バリアフリー">
                {visitInfo.wheelchair}{' '}
                <Link href={`${rangePages.access.href}#barrier-free`} className={inlineLink}>
                  詳しく
                </Link>
              </FactRow>
              <FactRow label="沿革">{rangeHistory}</FactRow>
              <FactRow label="公認・指定">
                {certifications.map((certification, index) => (
                  <span key={certification}>
                    {index > 0 && <br />}
                    <KeepParens text={certification} />
                  </span>
                ))}
              </FactRow>
            </FactTable>
          </div>
        </RangeSection>

        {/* 大会・教室は、行き先ごとの欄を横に3つ並べる（幅 768px 以上）。縦の一覧が続く節と組み方を変える */}
        <RangeSection id="events" title="大会・教室">
          <ul className="grid gap-x-10 md:grid-cols-3" role="list">
            {events.map((event) => (
              <li key={event.href} className="border-t border-stone-300">
                <Link
                  href={event.href}
                  className="group focus-visible:ring-range-600 block py-5 hover:bg-stone-50 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset md:pb-8"
                >
                  <span className="text-range-800 block text-xl leading-snug font-bold tracking-[0.04em] underline-offset-4 group-hover:underline sm:text-[1.375rem]">
                    {event.name}
                  </span>
                  <span className="mt-2 block text-[0.9375rem] leading-relaxed text-stone-700">{event.note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col border-t border-stone-300 pt-3 sm:flex-row sm:gap-x-8">
            <Link href={rangePages.competitions.href} className={`${textLink} text-sm`}>
              次回の日程・申込締切・資料を見る
            </Link>
            <Link href="/competitions" className={`${textLink} text-sm`}>
              すべての競技会を見る
            </Link>
          </div>
        </RangeSection>

        <RangeShare path={rangePages.overview.href} title={title} />
      </div>
    </>
  );
}

/**
 * 基本情報の1つの欄。項目名・答え・補足の順に置く。dl の中の div には dt と dd しか置けない
 *
 * 欄の上に細い罫線を引いて区切る（縦の線や箱では囲まない）。薄い灰色の面に置くので、線は白地より一段濃い灰色（stone-300）にする。
 * リンクの前は空白で区切り、折り返しても行頭が字下がりしないようにする。
 */
function Fact({ label, value, children }: { label: string; value: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="border-t border-stone-300 pt-4 pb-6">
      <dt className={infoLabel}>{label}</dt>
      <dd className={`${infoBody} mt-1`}>
        {/* 答えは短い句なので文節で折り返す（狭い欄でも「バス」などの語の途中で切らない）。この欄の答えは本文より二段大きくする */}
        <span
          className={`${figures} block text-xl leading-snug font-bold [word-break:auto-phrase] text-stone-900 sm:text-[1.375rem]`}
        >
          {value}
        </span>
        {/* 補足は2〜3行の短い文なので、文節で折り返す（「徒歩6」「分」のように数と単位の間で分かれない） */}
        <span className="mt-1.5 block text-sm leading-relaxed [word-break:auto-phrase] text-stone-700 [&_a]:whitespace-nowrap">
          {children}
        </span>
      </dd>
    </div>
  );
}
