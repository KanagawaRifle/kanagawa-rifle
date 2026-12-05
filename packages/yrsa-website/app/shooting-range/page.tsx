import Image from 'next/image';
import Link from 'next/link';

import {
  accessSummary,
  beamRifleHoursLabel,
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
import { RangeHeader } from './_components/range-header';
import { RangeSection } from './_components/range-section';
import { RangeStatusPanel } from './_components/range-status';
import { createRangeMetadata } from './_lib/metadata';
import { rangePages } from './_lib/pages';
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
/** 640px 未満では高さ半分に切り抜くため、写真（3.25:1）は表示幅の 1.625 倍で描かれる */
const heroSizes = '(min-width: 896px) 864px, (min-width: 640px) calc(100vw - 2rem), calc((100vw - 2rem) * 1.625)';
/** 冒頭の紹介文。末尾の「ビームライフルで射撃を体験できます」は体験のページへのリンクにする */
const intro = `${shootingRange.name}（${shootingRange.alternateName}）は、横須賀市の公園「${shootingRange.park}」の中にある市営のライフル射撃場です。日本ライフル射撃協会の公認射撃場で、エアライフル・エアピストルの練習や競技会に使われています。銃の所持許可をお持ちでない方も、`;

const events = [
  { href: '/competitions/monthly', name: '月例会（G4）', note: '毎月開催の射撃大会' },
  { href: '/competitions/rifle-shooting-class', name: 'ライフル射撃教室', note: '初心者向け射撃教室' },
  { href: '/competitions/rank-list', name: '冬季ランクリスト（G3）', note: '全国ランキング大会' },
];

export default function ShootingRangePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RangeHeader current="overview" />

      <div className="container mx-auto max-w-4xl space-y-12 px-4 py-6 sm:py-8">
        <div className="space-y-5">
          <p className="leading-loose text-stone-800">
            {intro}
            <Link href={rangePages.beamRifle.href} className={inlineLink}>
              ビームライフルで射撃を体験
            </Link>
            できます。
          </p>
          {/* 要点の文章を先に置き、写真はその下。写真は最初の画面に入るので遅延読み込みせず優先して取得する */}
          <picture className="block overflow-hidden rounded-sm bg-stone-100">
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
              className="aspect-[2/1] w-full object-cover sm:aspect-auto sm:h-auto"
            />
          </picture>
        </div>

        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          <RangeStatusPanel scheduleHref={`${rangePages.guide.href}#schedule`} />

          <RangeSection id="quick-info" title="基本情報" hideTitle>
            <dl className="border-t border-stone-300 text-sm">
              <Fact label="開場時間" value={openingHoursLabel}>
                最終受付 {formatTime(openingHours.lastEntry)}・ビームライフル体験の受付 {beamRifleHoursLabel}
              </Fact>
              <Fact label="休場日" value={openingHours.closedDay}>
                {openingHours.closedDayNote}・{openingHours.yearEndClosure}
                <Link href={`${rangePages.guide.href}#schedule`} className={inlineLink}>
                  予定を見る
                </Link>
              </Fact>
              <Fact label="利用料金（1時間）" value={`大人 ${formatYen(adultFee.resident)}〜`}>
                小中学生は市内{formatYen(childFee.resident)}。現金のみ
                <Link href={`${rangePages.guide.href}#fees`} className={inlineLink}>
                  料金表
                </Link>
              </Fact>
              <Fact label="アクセス" value={accessSummary.transit}>
                無料駐車場あり（{parkingSummary}）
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

        <RangeSection id="events" title="この射撃場で開く競技会・教室">
          <ul className="divide-y divide-stone-300 border-y border-stone-300" role="list">
            {events.map((event) => (
              <li key={event.href}>
                <Link href={event.href} className={listLink}>
                  <span className={listLinkLabel}>{event.name}</span>
                  <span className="ml-2 text-sm text-stone-700">{event.note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/competitions" className={`${textLink} mt-3 text-sm`}>
            すべての競技会を見る
          </Link>
        </RangeSection>
      </div>
    </>
  );
}

/** 基本情報の1行。項目名を左に、答えと補足を右に置く（表の形）。dl の中の div には dt と dd しか置けない */
function Fact({ label, value, children }: { label: string; value: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={infoRow}>
      <dt className={infoLabel}>{label}</dt>
      <dd className={infoBody}>
        <span className="block text-base leading-snug font-bold text-stone-900 tabular-nums">{value}</span>
        <span className="mt-0.5 block text-stone-700 [&_a]:ml-1 [&_a]:whitespace-nowrap">{children}</span>
      </dd>
    </div>
  );
}
