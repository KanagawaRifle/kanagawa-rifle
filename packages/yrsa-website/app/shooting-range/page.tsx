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
import { RangeShare } from './_components/range-share';
import { RangeStatusPanel } from './_components/range-status';
import { createRangeMetadata } from './_lib/metadata';
import { rangeEntries, rangePages } from './_lib/pages';
import { infoBody, infoLabel, infoRow, inlineLink, listLink, listLinkLabel, textLink } from './_lib/styles';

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
/** 640〜767px の写真の表示幅。640px 未満は 2:1 に切り出した写真（narrow）を画面の端から端まで出す */
const heroSizes = 'calc(100vw - 2rem)';
const narrowMedia = '(max-width: 639px)';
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
 * 体験の案内に並べる要点。詳しい内容は体験のページにある
 *
 * 料金は、市外から訪れる人が払う料金を先に出し、市内の料金を添える（市内の料金だけでは、市外から来る人には実際の額の半額ほどに見える）。
 * value は「・」で区切った語ごとに折り返さない。
 */
const experienceFacts: { label: string; value: string[]; note: string; extra?: React.ReactNode }[] = [
  { label: '対象', value: [openingHours.beamRifle.eligibility], note: '銃の所持許可は要りません' },
  { label: '受付', value: [beamRifleHoursLabel], note: '予約不要・体験は1時間' },
  {
    label: '料金',
    value: [
      `大人 ${formatYen(familyExample.adult.nonResident)}`,
      `小中学生 ${formatYen(familyExample.child.nonResident)}`,
    ],
    note: '1時間・レンタル料込み',
    extra: (
      <>
        横須賀市内に在住・在勤・在学の方は、
        <span className="whitespace-nowrap">大人 {formatYen(familyExample.adult.resident)}</span>・
        <span className="whitespace-nowrap">小中学生 {formatYen(familyExample.child.resident)}</span>
      </>
    ),
  },
];

/** 透明な 1×1 の GIF。幅 768px 未満では帯の写真を読み込まないよう、picture の source に当たらないときはこれを使う */
const blankImage = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const bandMedia = '(min-width: 768px)';

/**
 * 幅 768px 以上で見出しの帯の右半分に置く写真。最初の画面に入るので先に読み込む
 *
 * 幅 768px 未満では source に当たらず透明な画像になり、写真を送らない（狭い画面の写真は本文の HeroPhoto）。
 * 帯は写真より横長で、object-cover で高さに合わせて拡大するので、幅によらず 1280px の写真を使う（640px の写真はぼやける）。
 */
function BandPhoto() {
  return (
    <picture className="block h-full bg-stone-300">
      <source media={bandMedia} type="image/avif" srcSet={shootingRange.heroImage.avif2x} />
      <source media={bandMedia} type="image/webp" srcSet={shootingRange.heroImage.webp2x} />
      <Image
        src={blankImage}
        alt=""
        width={shootingRange.heroImage.width}
        height={shootingRange.heroImage.height}
        loading="eager"
        fetchPriority="high"
        className="h-full w-full object-cover"
      />
    </picture>
  );
}

/**
 * 幅 768px 未満で出す写真。「本日の利用案内」と目的別の入口の後ろに置く
 *
 * 幅 360px・高さ 640px では最初の画面の外だが、背の高い画面（Lighthouse のモバイルの 412×823 など）では最初の画面に入り、
 * 最も大きな要素（LCP）になる。遅延読み込みだと配置が決まるまで読み始めず LCP が 1.8〜2.1 秒に遅れるので、先に読み込む
 * （幅 640px 未満の写真は約 15KB）。幅 768px 以上では見出しの帯に写真（BandPhoto）があるので隠すが、そこで選ばれる
 * 1280px の写真は BandPhoto と同じファイルなので、二重には送らない。
 */
function HeroPhoto() {
  return (
    <picture className="-mx-4 block bg-stone-200 sm:mx-0 md:hidden">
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
        loading="eager"
        fetchPriority="high"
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
      <RangeHeader current="overview" eyebrow="神奈川県横須賀市・くりはま花の国" photo={<BandPhoto />} />

      <div className="container mx-auto max-w-4xl space-y-12 px-4 pt-3 pb-12 sm:space-y-16 sm:pt-8">
        {/* 施設名のすぐ下に、本日の一般練習・ビーム体験と別の日の調べ方、目的別の入口を置く */}
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:items-start">
          <RangeStatusPanel calendarHref="#days" />
          <nav aria-label="目的から探す">
            <h2 className="mb-2 text-sm font-bold text-stone-900">目的から探す</h2>
            <ul className="grid grid-cols-2 gap-px border border-stone-300 bg-stone-300 md:grid-cols-1" role="list">
              {rangeEntries.map((entry) => (
                <li key={entry.page} className="bg-white">
                  {/* 行き先の名前だけを書く（中身の列挙は各ページに任せる）。右端の「›」は CSS で描く */}
                  <Link
                    href={rangePages[entry.page].href}
                    className="group hover:bg-range-50 focus-visible:ring-range-600 after:border-range-700 flex h-full min-h-14 items-center gap-2 px-3 py-2 after:ml-auto after:h-2 after:w-2 after:shrink-0 after:rotate-45 after:border-t-2 after:border-r-2 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                  >
                    <span className="text-range-800 text-[0.9375rem] leading-snug font-bold [word-break:auto-phrase] underline-offset-2 group-hover:underline sm:text-base">
                      {entry.label}
                    </span>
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
          <dl className="border-t border-stone-300 text-sm">
            <Fact label="開場時間" value={openingHoursLabel}>
              最終受付 {formatTime(openingHours.lastEntry)}
            </Fact>
            <Fact label="休場日" value={openingHours.closedDay}>
              {openingHours.closedDayNote}・{openingHours.yearEndClosure}{' '}
              <a href="#days" className={inlineLink}>
                予定を見る
              </a>
            </Fact>
            {/* 市外の料金を先に出す（「大人 300円〜」だけでは、市外から来る人の料金の半額に見える） */}
            <Fact
              label="施設利用料（1時間）"
              value={`大人 ${formatYen(adultFee.nonResident)}（市内 ${formatYen(adultFee.resident)}）`}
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
                <a href={`tel:${shootingRange.telephone}`} className={inlineLink}>
                  {shootingRange.telephone}
                </a>
              }
            >
              射撃場直通（FAX も同じ番号）
            </Fact>
          </dl>
        </RangeSection>
      </div>

      {/* 体験の案内は画面の幅いっぱいの濃い緑の帯にして、基本情報のすぐ後に置く（観光で訪れる人の多くが目当てにする） */}
      <section id="experience" aria-labelledby="experience-heading" className="bg-range-900 scroll-mt-16 text-white">
        <div className="container mx-auto max-w-4xl px-4 py-10 sm:py-12">
          <h2
            id="experience-heading"
            className="[font-feature-settings:'palt'] text-xl font-bold [word-break:auto-phrase] sm:text-2xl"
          >
            ビームライフル射撃体験
          </h2>
          <p className="text-range-100 mt-3 max-w-2xl text-sm leading-relaxed sm:text-[0.9375rem]">
            {`係員が使い方を説明します。${beamRifleExperience.seated}。${beamRifleExperience.score}。`}
          </p>
          <dl className="mt-5 max-w-2xl border-t border-white/25 text-sm sm:text-[0.9375rem]">
            {experienceFacts.map((fact) => (
              <div
                key={fact.label}
                className="grid grid-cols-[4rem_1fr] gap-x-3 border-b border-white/25 py-2.5 sm:grid-cols-[5rem_1fr]"
              >
                <dt className="text-range-200">{fact.label}</dt>
                <dd>
                  <span className="font-bold tabular-nums">
                    {fact.value.map((part, index) => (
                      <span key={part}>
                        {index > 0 && '・'}
                        <span className="whitespace-nowrap">{part}</span>
                      </span>
                    ))}
                  </span>
                  <span className="text-range-100 ml-2 text-xs sm:text-sm">（{fact.note}）</span>
                  {fact.extra && <span className="text-range-100 mt-0.5 block text-xs sm:text-sm">{fact.extra}</span>}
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
        </div>
      </section>

      <div className="container mx-auto max-w-4xl space-y-12 px-4 pt-12 pb-12 sm:space-y-16 sm:pt-16">
        {/* 月の表の下の予定の一覧は、上の「お知らせ」と同じ予定が並ぶので、施設トップでは出さない */}
        <RangeSection id="days" title="利用カレンダー">
          <RangeCalendar showList={false} />
        </RangeSection>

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
                  {certification}
                </span>
              ))}
            </FactRow>
          </FactTable>
        </RangeSection>

        <RangeSection id="events" title="大会・教室">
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

        <RangeShare path={rangePages.overview.href} title={title} />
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
