import Link from 'next/link';

import { ExternalLinkIcon, NavigationIcon, PhoneIcon } from '@/components/icons';
import { provisionalPhotos } from '@/lib/provisional-photos';
import {
  accessSummary,
  arrivalOrder,
  arrivalStops,
  barrierFree,
  beamRifleHoursLabel,
  disabilityDiscount,
  facility,
  overflowWalk,
  parkLinks,
  parkingSummary,
  parkingTotalSpaces,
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

import { AccessMap } from '../_components/access-map';
import { FactRow, FactTable } from '../_components/fact-table';
import { JsonLd } from '../_components/json-ld';
import { hasPhoto, PhotoSlot } from '../_components/photo-slot';
import { headPhotos, RangeHeader } from '../_components/range-header';
import { PhotoCredits, PhotoFigure } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import {
  inlineLink,
  pageContainer,
  primaryAction,
  secondaryAction,
  sectionBand,
  sectionStack,
  subHeading,
} from '../_lib/styles';

const title = 'アクセス・駐車場【くりはま花の国エアライフル射撃場】';
const description = `${shootingRange.name}（${shootingRangeAddress}）への行き方。${accessSummary.transit}、${accessSummary.busStopWalk}。お車は横浜横須賀道路 佐原ICから。射撃場専用駐車場（${parkingSummary}）あり。満車のときは${facility.parking.overflow}から徒歩${overflowWalk.minutes}。利用券は受付の手前の事務所の券売機で。`;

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
        totalSpaces: parkingTotalSpaces,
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
 * 駐車場から受付までを、来場者が移動する順に並べる（案内図 access-map.tsx と同じ印を付ける）
 *
 * 写真がなくても、この説明と案内図だけで道順が分かるようにする（写真は rangePhotos に src を書くと各地点の横に出る）。
 * 券売機（アーチェリー場の手前の事務所）と受付（その先の射撃場）は別の場所なので、順番を取り違えないよう印で示す。
 */
const { parking, office, reception, overflow, turn } = arrivalStops;

const fromParkingSteps: Step[] = [
  {
    title: `${parking.mark} ${parking.name}`,
    description: `${parkingSummary}です。台数が少ないので、満車のことがあります。満車のときは下の「満車のとき（第2駐車場から歩く）」へ。`,
    photo: rangePhotos.parking,
  },
  {
    title: `${office.mark} 事務所の券売機で利用券を買う`,
    description: `駐車場から施設へ入ると、アーチェリー場の手前に事務所があります。その券売機で利用券を買います（現金のみ）。${ticketFlow.notAtReception}。`,
    photo: rangePhotos.ticketMachine,
  },
  {
    title: 'アーチェリー場を抜ける',
    description: '射撃場（公園の園内マップでは「エアーライフル場」）は、アーチェリー場を抜けた先にあります。',
    photo: rangePhotos.archeryPath,
  },
  {
    title: `${reception.mark} ${reception.name}`,
    description: `受付で利用券をお渡しください。ビームライフル体験の受付は${beamRifleHoursLabel}です。`,
    photo: rangePhotos.reception,
  },
];

const fromOverflowSteps: Step[] = [
  {
    title: `${overflow.mark} ${facility.parking.overflowName}（${facility.parking.overflowFee}）`,
    description: (
      <>
        公園の{facility.parking.overflowFee}駐車場です。料金と入庫できる時間は
        <ParkLink href={parkLinks.access}>公園の交通アクセス</ParkLink>
        、臨時の運用は
        <ParkLink href={parkLinks.news}>公園のお知らせ</ParkLink>
        でご確認ください。駐車場を出たら、公園の中は通らず、公園を左手に見ながら公園の外の道を北へ進みます。
      </>
    ),
    duration: '北へ約350m',
  },
  {
    title: `${turn.mark} ${turn.name}を左へ`,
    description: '左（公園の方）へ入る道を曲がります。',
    duration: '約120m',
    photo: rangePhotos.overflowJunction,
  },
  {
    title: `${parking.mark} ${parking.name}`,
    description: `曲がった道の先が専用駐車場です。ここから先は、上の${office.mark}・${reception.mark}と同じです。`,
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
            className="mt-4 hidden aspect-video w-full border border-stone-200 sm:block print:hidden"
            src={shootingRangeMapEmbedUrl}
            title={`${shootingRange.name}の地図`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </RangeSection>

        <RangeSection id="in-park" title="駐車場から受付まで">
          {/* 最初に、利用券を買う場所と渡す場所を示す（券売機と受付は別の場所で、受付では買えない） */}
          <p className="max-w-[42rem] text-base leading-relaxed font-bold [word-break:auto-phrase] text-stone-900 sm:text-lg">
            利用券は{office.mark}事務所の券売機で先に買い、{reception.mark}射撃場の受付で渡します。
            {ticketFlow.notAtReception}。
          </p>
          {/* 印と地点の名前の間は折り返さない（行末に「→ ③」だけが残り、次の行から名前が始まった） */}
          <p className="mt-2 mb-8 max-w-[42rem] text-sm leading-relaxed [word-break:auto-phrase] text-stone-700">
            {arrivalOrder.map((stop) => stop.replace(' ', '\u00a0')).join(' → ')}
          </p>
          {/*
            幅 1024px 以上では、道順を左に、案内図を右に並べて見比べられるようにする（図は画面より高いので、上端に留めない）。
            狭い画面では、専用駐車場からの道順 → 第2駐車場からの道順 → 案内図の順に縦に並べる
          */}
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_25.625rem] lg:items-start lg:gap-x-14">
            <div className="space-y-12">
              <section aria-labelledby="from-parking-heading">
                <h3 id="from-parking-heading" className={`${subHeading} mb-4`}>
                  専用駐車場から
                </h3>
                <RouteSteps label="専用駐車場から受付までの順路" steps={fromParkingSteps} photoBeside />
              </section>
              <section aria-labelledby="from-overflow-heading">
                <h3 id="from-overflow-heading" className={`${subHeading} mb-1`}>
                  満車のとき（第2駐車場から歩く）
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-stone-700">
                  {overflowWalk.route}。{overflowWalk.distance}・徒歩{overflowWalk.minutes}（{overflowWalk.source}）。
                </p>
                <RouteSteps label="第2駐車場から専用駐車場までの道順" steps={fromOverflowSteps} photoBeside />
              </section>
            </div>
            <AccessMap className="mt-12 lg:mt-1" />
          </div>
          {/* 上の要約の文と同じ幅で折り返す（本文の幅いっぱいの1行は長すぎて読みにくく、最後の「い。」だけが次の行に残った） */}
          <p className="mt-8 max-w-[42rem] text-sm leading-relaxed text-stone-700">
            {/* 2つの文を1行に続けて書く（行を分けると、句点の後ろに空白が入る） */}
            {`公園の中から来る場合は、${accessSummary.inPark}（${accessSummary.inParkNote}）。利用券の購入から受付までの手順は、`}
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
                {/* 項目名の列（狭い画面で7字ほど）に収まらないので、「射撃場」の後ろで折り返せるようにする（「駐」「車場」と分かれない） */}
                <FactRow
                  label={
                    <>
                      {facility.parking.name.slice(0, 3)}
                      <wbr />
                      {facility.parking.name.slice(3)}
                    </>
                  }
                >
                  {parkingSummary}
                </FactRow>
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
            {/* 降りる駅と、バスに乗る駅前のバスターミナルの写真（仮置き。lib/provisional-photos.ts） */}
            <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4">
              <PhotoFigure photo={provisionalPhotos.stationSign} sizes="(min-width: 1024px) 16rem, 50vw" />
              <PhotoFigure photo={provisionalPhotos.busTerminal} sizes="(min-width: 1024px) 16rem, 50vw" />
            </div>
            <RouteSteps label="京急久里浜駅からの道順" steps={transitRoute} />
            <p className="mt-4 text-sm text-stone-700">
              バスの時刻は
              <a href={accessSummary.busTimetableUrl} target="_blank" rel="noopener noreferrer" className={inlineLink}>
                京浜急行バスの時刻・運賃検索
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
              で、出発地を「京急久里浜駅」、到着地を「JVCケンウッド前」としてお調べください。
            </p>
          </RangeSection>
        </div>

        <RangeSection id="barrier-free" title="バリアフリー">
          <FactTable caption="確認できた経路・設備">
            <FactRow label="駐車場">
              {barrierFree.parking}。
              <span className="mt-1 block text-stone-700">
                {barrierFree.overflowParking}（<ParkLink href={parkLinks.parkingNotice}>公園のお知らせ</ParkLink>）。
              </span>
            </FactRow>
            <FactRow label="第2駐車場から">{barrierFree.overflowRoute}。公園の中の連絡通路は通りません。</FactRow>
            <FactRow label="公園の中から">
              {barrierFree.parkPath}（台風被害による一部開園中の
              <ParkLink href={parkLinks.partialOpeningNotice}>公園のお知らせ</ParkLink>
              、2026年10月19日）。
            </FactRow>
            <FactRow label="段差・坂">{barrierFree.route}。</FactRow>
            <FactRow label="券売機">{barrierFree.ticketMachine}。</FactRow>
            <FactRow label="通路・出入口">{barrierFree.passages}。</FactRow>
            <FactRow label="射座">{barrierFree.lanes}。</FactRow>
            <FactRow label="トイレ">{barrierFree.toilet}。</FactRow>
            <FactRow label="料金の減免">
              {disabilityDiscount}。対象となる料金（施設利用料・レンタル料）は射撃場にお問い合わせください。
            </FactRow>
            <FactRow label="介助の方">{barrierFree.carer}。</FactRow>
          </FactTable>
          {hasPhoto(rangePhotos.accessibleParking, rangePhotos.rangeEntrance) && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <PhotoSlot photo={rangePhotos.accessibleParking} />
              <PhotoSlot photo={rangePhotos.rangeEntrance} />
            </div>
          )}
          <p className="mt-5 text-sm leading-relaxed text-stone-800">
            ほかにご不明な点は、来場前に射撃場（
            <a href={`tel:${shootingRange.telephone}`} className={`${inlineLink} whitespace-nowrap tabular-nums`}>
              {shootingRange.telephone}
            </a>
            ）へお問い合わせください。
          </p>
        </RangeSection>

        <PhotoCredits
          photos={[headPhotos.access.photo, provisionalPhotos.stationSign, provisionalPhotos.busTerminal]}
        />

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
 * photoBeside を付けると、幅 1024px 以上で写真（と説明）を各地点の文の右に並べる（写真がある地点だけ。
 * 写真が届いたら、文と写真を見比べながら進める）。
 * 地点が画面に入ったら、丸を出してから次の地点への線を上から下へ順に引き、線が届くころに次の丸を出す
 * （data-range-motion="line"・data-range-stop。app/globals.css）。
 */
function RouteSteps({ label, steps, photoBeside = false }: { label: string; steps: Step[]; photoBeside?: boolean }) {
  return (
    <ol aria-label={label} className={photoBeside ? 'max-w-xl lg:max-w-none' : 'max-w-xl'}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li
            key={step.title}
            data-range-motion="line"
            className="not-last:before:bg-park-200 relative grid grid-cols-[1.25rem_1fr] gap-x-4 pb-8 not-last:before:absolute not-last:before:top-4 not-last:before:-bottom-1 not-last:before:left-2.5 not-last:before:w-0.5 not-last:before:-translate-x-1/2 last:pb-0"
          >
            <span
              aria-hidden="true"
              data-range-stop=""
              className={cn(
                'border-park-700 relative z-10 mt-[0.4375rem] h-4 w-4 justify-self-center rounded-full border-2',
                isLast ? 'bg-park-700' : 'bg-white',
              )}
            />
            <div
              className={cn(
                // 写真の列は、その地点の写真があるときだけ取る（写真がないのに列を空けると、文が細い列に押し込まれる）
                photoBeside &&
                  step.photo?.src &&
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
