import Link from 'next/link';

import { ExternalLinkIcon, NavigationIcon, PhoneIcon } from '@/components/icons';
import {
  accessSummary,
  arrivalOrder,
  barrierFree,
  beamRifleHoursLabel,
  disabilityDiscount,
  facility,
  overflowWalk,
  parkLinks,
  parkingSummary,
  type RangePhoto,
  rangePhotos,
  shootingRange,
  shootingRangeAddress,
  shootingRangeDirectionsUrl,
  shootingRangeMapEmbedUrl,
  shootingRangeMapUrl,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  ticketFlow,
} from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { FactRow, FactTable } from '../_components/fact-table';
import { JsonLd } from '../_components/json-ld';
import { PhotoSlot } from '../_components/photo-slot';
import { RangeHeader } from '../_components/range-header';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import {
  inlineLink,
  noteList,
  pageContainer,
  primaryAction,
  secondaryAction,
  sectionBand,
  sectionStack,
  subHeading,
} from '../_lib/styles';

const title = 'アクセス・駐車場【くりはま花の国エアライフル射撃場】';
const description = `${shootingRange.name}（${shootingRangeAddress}）への行き方。${accessSummary.transit}、${accessSummary.busStopWalk}。お車は横浜横須賀道路 佐原ICから。射撃場専用の無料駐車場（${parkingSummary}）あり。`;

export const metadata = createRangeMetadata({
  path: rangePages.access.href,
  title,
  description,
  ogImage: { title: 'アクセス', subtitle: '交通案内・駐車場' },
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    shootingRangeWebPageSchema({ path: rangePages.access.href, name: title, description }),
    {
      ...shootingRangePlaceSchema(),
      parkingFacility: {
        '@type': 'ParkingFacility',
        name: facility.parking.name,
        isAccessibleForFree: true,
        totalSpaces: facility.parking.regular + facility.parking.accessible,
      },
    },
  ],
};

interface Step {
  title: string;
  description?: React.ReactNode;
  /** 次の地点までの所要時間 */
  duration?: string;
  /** その地点の写真（まだなければ「写真を準備しています」の枠） */
  photo?: RangePhoto;
}

const carRoute: Step[] = [
  { title: '佐原IC（横浜横須賀道路）', description: '県道27号を久里浜方面へ', duration: '約1分' },
  { title: '佐原交差点を右折', description: '久里浜港方面へ直進', duration: '約10〜15分' },
  { title: '「くりはま花の国」の看板を右折', description: '海側に近い方の交差点', photo: rangePhotos.carSign },
  { title: shootingRange.name, description: '右折してすぐ右側' },
];

/** 公園の案内へのリンク（料金・運用は書き写さず、最新の案内へつなぐ） */
function ParkLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={inlineLink}>
      {children}
      <span className="sr-only">（くりはま花の国のホームページ・新しいタブで開きます）</span>
    </a>
  );
}

/**
 * 駐車場から受付までを、来場者が移動する順に並べる
 *
 * 写真がまだない地点も、説明（description）と写真の説明（rangePhotos の caption）だけで道順が分かるようにする。
 * 券売機（アーチェリー場の手前の事務所）と受付（アーチェリー場を抜けた先の射撃場）は別の場所なので、順番を取り違えないよう番号で示す。
 */
const arrivalSteps: Step[] = [
  {
    title: `1. ${facility.parking.name}`,
    description: `${parkingSummary}・無料です。台数が少ないので、満車のことがあります。満車のときは2へ。`,
    photo: rangePhotos.parking,
  },
  {
    title: `2. 満車のときは ${facility.parking.overflowName}（${facility.parking.overflowFee}）`,
    description: (
      <>
        公園の{facility.parking.overflowFee}駐車場です。射撃場までは{overflowWalk.route}、{overflowWalk.distance}・徒歩
        {overflowWalk.minutes}です（{overflowWalk.source}）。料金と入庫できる時間は
        <ParkLink href={parkLinks.access}>公園の交通アクセス</ParkLink>
        、臨時の運用は
        <ParkLink href={parkLinks.news}>公園のお知らせ</ParkLink>
        でご確認ください。公園の中から射撃場へは、{accessSummary.inPark}（{accessSummary.inParkNote}）。
      </>
    ),
    photo: rangePhotos.overflowJunction,
  },
  {
    title: '3. 券売機で利用券を買う',
    description: `${ticketFlow.buy}。${ticketFlow.notAtReception}。先にここで買ってから進みます。`,
    photo: rangePhotos.ticketMachine,
  },
  {
    title: '4. アーチェリー場を抜ける',
    description: '射撃場（エアライフル場）は、アーチェリー場を抜けた先にあります。',
    photo: rangePhotos.archeryPath,
  },
  {
    title: `5. 射撃場の受付`,
    description: `受付で利用券をお渡しください。ビームライフル体験の受付は${beamRifleHoursLabel}です。`,
    photo: rangePhotos.reception,
  },
];

const transitRoute: Step[] = [
  { title: '京急久里浜駅', description: '京浜急行電鉄久里浜線', duration: '徒歩1分' },
  {
    title: '京急久里浜駅バス停（2番乗り場）',
    description: '久7系統 東京湾フェリー行き',
    duration: 'バス約5分',
  },
  { title: 'JVCケンウッド前バス停', description: '下車', duration: '徒歩6分' },
  { title: shootingRange.name },
];

export default function ShootingRangeAccessPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <RangeHeader current="access" />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="location" title="所在地">
          <address className="text-lg font-bold text-stone-900 not-italic">
            〒{shootingRange.address.postalCode} {shootingRangeAddress}
          </address>
          <p className="mt-1 text-sm text-stone-700">公園「{shootingRange.park}」の中にあります。</p>
          {/* 経路検索は地図より先に出し、狭い画面でもスクロールせずに押せるようにする */}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <a
              href={shootingRangeDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryAction} flex-1`}
            >
              <NavigationIcon className="h-4 w-4" />
              Google マップで経路を調べる
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
            <a
              href={shootingRangeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${secondaryAction} flex-1`}
            >
              <ExternalLinkIcon className="h-4 w-4" />
              大きな地図で見る
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
            <a href={`tel:${shootingRange.telephone}`} className={`${secondaryAction} flex-1`}>
              <PhoneIcon className="h-4 w-4" />
              <span>電話する（{shootingRange.telephone}）</span>
            </a>
          </div>
          {/*
            地図の埋め込みは幅 640px 以上でだけ出す。狭い画面では、Google マップの下端の「キーボード ショートカット」のボタンが
            隣のリンクと詰まり（約14px）、押しやすい大きさ（WCAG 2.5.8、axe の target-size）に届かない。幅によって出たり
            出なかったりするので、幅の調整では直せない。スマートフォンでは上の「経路を調べる」「大きな地図で見る」で地図のアプリを開く
            （隠した遅延読み込みの iframe は読み込まれない）
          */}
          <iframe
            // 各ページの末尾の「射撃場へのお問い合わせ」の地図は、この地図があるページでは出さない（range-contact.tsx）
            data-range-map=""
            className="mt-4 hidden aspect-video w-full border border-stone-200 sm:block"
            src={shootingRangeMapEmbedUrl}
            title={`${shootingRange.name}の地図`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </RangeSection>

        <RangeSection id="in-park" title="駐車場から受付まで">
          {/* 写真を見る前に、立ち寄る順番を一行で示す（券売機と受付は別の場所） */}
          <p className="mb-6 max-w-[42rem] text-sm leading-relaxed [word-break:auto-phrase] text-stone-800">
            {arrivalOrder.join(' → ')}
          </p>
          <RouteSteps label="駐車場から受付までの順路" steps={arrivalSteps} photoBeside />
          <p className="mt-4 text-sm text-stone-700">
            ※利用券の購入から受付までの手順は、
            <Link href={`${rangePages.guide.href}#flow`} className={inlineLink}>
              ご利用の流れ
            </Link>
            をご覧ください。
          </p>
        </RangeSection>

        {/* 車と電車・バスの道順は、薄い灰色の面に左右に並べる（幅 1024px 以上）。来る手段の違う2つを見比べられる */}
        <div className={`${sectionBand} grid gap-y-16 lg:grid-cols-2 lg:gap-x-16`}>
          <RangeSection id="by-car" title="お車でお越しの場合">
            <RouteSteps label="佐原ICからの道順" steps={carRoute} />
            <div className="mt-8 border-t border-stone-300 pt-1">
              <FactTable caption="駐車場">
                <FactRow label={facility.parking.name}>{parkingSummary}（無料）</FactRow>
                <FactRow label="満車のとき">
                  {facility.parking.overflow}（公園の{facility.parking.overflowFee}駐車場）をご利用ください。
                  <span className="mt-1 block text-stone-700">
                    料金・運用：<ParkLink href={parkLinks.access}>公園の交通アクセス</ParkLink>・
                    <ParkLink href={parkLinks.news}>お知らせ</ParkLink>
                  </span>
                </FactRow>
              </FactTable>
            </div>
          </RangeSection>

          <RangeSection id="by-train" title="電車・バスでお越しの場合">
            <RouteSteps label="京急久里浜駅からの道順" steps={transitRoute} />
            <p className="mt-4 text-sm text-stone-700">
              ※バスの時刻は
              <a href={accessSummary.busTimetableUrl} target="_blank" rel="noopener noreferrer" className={inlineLink}>
                京浜急行バスの時刻・運賃検索
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
              で、出発地を「京急久里浜駅」、到着地を「JVCケンウッド前」としてお調べください。
            </p>
          </RangeSection>
        </div>

        <RangeSection id="barrier-free" title="バリアフリー">
          <FactTable caption="バリアフリーの情報（確認できたもの）">
            <FactRow label="駐車場">
              {barrierFree.parking}。
              <span className="mt-1 block text-stone-700">
                {barrierFree.overflowParking}（<ParkLink href={parkLinks.parkingNotice}>公園のお知らせ</ParkLink>）。
              </span>
            </FactRow>
            <FactRow label="公園の中からの道">
              {barrierFree.parkPath}（台風被害による一部開園中の
              <ParkLink href={parkLinks.partialOpeningNotice}>公園のお知らせ</ParkLink>
              、2026年10月19日）。
            </FactRow>
            <FactRow label="射座">{barrierFree.lanes}。</FactRow>
            <FactRow label="料金の減免">
              {disabilityDiscount}。対象となる料金（施設利用料・レンタル料）は射撃場にお問い合わせください。
            </FactRow>
          </FactTable>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <PhotoSlot photo={rangePhotos.accessibleParking} />
            <PhotoSlot photo={rangePhotos.rangeEntrance} />
          </div>
          <h3 className={`${subHeading} mt-8`}>確認中の項目（来場前にお問い合わせください）</h3>
          <ul className={noteList}>
            {barrierFree.unconfirmed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-stone-800">
            確認でき次第、このページに掲載します。車椅子でお越しの方や介助が必要な方は、来場前に射撃場（
            <a href={`tel:${shootingRange.telephone}`} className={`${inlineLink} whitespace-nowrap tabular-nums`}>
              {shootingRange.telephone}
            </a>
            ）へお問い合わせください。
          </p>
        </RangeSection>

        <RangeShare path={rangePages.access.href} title={title} />
      </div>
    </>
  );
}

/**
 * 道順を路線図のように描く。地点を丸で示して縦の線でつなぎ、所要時間は線の横に添える
 *
 * 手順の一覧（StepList）と同じく、線は薄い施設の色、丸は施設の色の白抜きにして、目的地（射撃場）だけ塗りつぶす。
 * 線と丸は CSS で描き、読み上げは地点名・説明・写真・所要時間の順になる。
 * photoBeside を付けると、幅 1024px 以上で写真（と説明）を各地点の文の右に並べる（本文の幅いっぱいに使う道順。
 * 左半分だけに縦に長く並び、右に大きな空きが残るのを避ける。写真が届いたら、文と写真を見比べながら進める）。
 */
function RouteSteps({ label, steps, photoBeside = false }: { label: string; steps: Step[]; photoBeside?: boolean }) {
  return (
    <ol aria-label={label} className={photoBeside ? 'max-w-xl lg:max-w-none' : 'max-w-xl'}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li
            key={step.title}
            className="not-last:before:bg-range-200 relative grid grid-cols-[1.25rem_1fr] gap-x-4 pb-8 not-last:before:absolute not-last:before:top-4 not-last:before:-bottom-1 not-last:before:left-2.5 not-last:before:w-0.5 not-last:before:-translate-x-1/2 last:pb-0"
          >
            <span
              aria-hidden="true"
              className={cn(
                'border-range-800 relative z-10 mt-[0.4375rem] h-4 w-4 justify-self-center rounded-full border-2',
                isLast ? 'bg-range-800' : 'bg-white',
              )}
            />
            <div
              className={cn(
                photoBeside &&
                  'lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,22rem)] lg:content-start lg:justify-between lg:gap-x-12',
              )}
            >
              <p className="leading-relaxed font-bold tracking-[0.04em] text-stone-900 lg:col-start-1">{step.title}</p>
              {step.description && (
                <p className="mt-0.5 text-sm leading-relaxed text-stone-700 lg:col-start-1">{step.description}</p>
              )}
              {step.photo && (
                <PhotoSlot
                  photo={step.photo}
                  className={cn('mt-2', photoBeside && 'lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-1')}
                />
              )}
              {step.duration && (
                <p className="mt-2 text-sm text-stone-600 tabular-nums lg:col-start-1">{step.duration}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
