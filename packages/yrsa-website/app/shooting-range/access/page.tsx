import { ExternalLink, Navigation, Phone } from 'lucide-react';
import Link from 'next/link';

import {
  accessSummary,
  facility,
  parkingSummary,
  shootingRange,
  shootingRangeAddress,
  shootingRangeDirectionsUrl,
  shootingRangeMapUrl,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
} from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { FactRow, FactTable } from '../_components/fact-table';
import { JsonLd } from '../_components/json-ld';
import { RangeHeader } from '../_components/range-header';
import { RangeSection } from '../_components/range-section';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, primaryAction, secondaryAction } from '../_lib/styles';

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

const mapEmbedUrl =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3259.3896962305!2d139.7098156!3d35.2216028!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6018160a9d95ef45%3A0xee17e2df6fda3bcb!2z44GP44KK44Gv44G-6Iqx44Gu5Zu944Ko44Ki44Op44Kk44OV44Or5bCE5pKD5aC0!5e0!3m2!1sja!2sjp!4v1705050269951!5m2!1sja!2sjp';

interface Step {
  title: string;
  description?: string;
  /** 次の地点までの所要時間 */
  duration?: string;
}

const carRoute: Step[] = [
  { title: '佐原IC（横浜横須賀道路）', description: '県道27号を久里浜方面へ', duration: '約1分' },
  { title: '佐原交差点を右折', description: '久里浜港方面へ直進', duration: '約10〜15分' },
  { title: '「くりはま花の国」の看板を右折', description: '海側に近い方の交差点' },
  { title: shootingRange.name, description: '右折してすぐ右側' },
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
      <RangeHeader current="access" eyebrow={shootingRange.name} />

      <div className="container mx-auto max-w-4xl space-y-12 px-4 py-6 sm:py-8">
        <RangeSection id="location" title="所在地">
          <address className="text-base text-stone-900 not-italic">
            〒{shootingRange.address.postalCode} {shootingRangeAddress}
          </address>
          <p className="mt-1 text-sm text-stone-600">公園「{shootingRange.park}」の中にあります。</p>
          {/* 経路検索は地図より先に出し、狭い画面でもスクロールせずに押せるようにする */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <a
              href={shootingRangeDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryAction} flex-1`}
            >
              <Navigation aria-hidden="true" className="h-4 w-4" />
              Google マップで経路を調べる
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
            <a
              href={shootingRangeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${secondaryAction} flex-1`}
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              大きな地図で見る
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
            <a href={`tel:${shootingRange.telephone}`} className={`${secondaryAction} flex-1`}>
              <Phone aria-hidden="true" className="h-4 w-4" />
              <span>電話する（{shootingRange.telephone}）</span>
            </a>
          </div>
          <iframe
            className="mt-4 aspect-[4/3] w-full rounded-sm border border-stone-300 sm:aspect-video"
            src={mapEmbedUrl}
            title={`${shootingRange.name}の地図`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </RangeSection>

        <RangeSection id="by-car" title="お車でお越しの場合">
          <RouteSteps label="佐原ICからの道順" steps={carRoute} />
          <div className="mt-5">
            <FactTable caption="駐車場">
              <FactRow label={facility.parking.name}>{parkingSummary}（無料）</FactRow>
              <FactRow label="満車のとき">{facility.parking.overflow}をご利用ください</FactRow>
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

        <RangeSection id="in-park" title="公園内の場所">
          <p className="leading-relaxed text-stone-800">
            {`射撃場（エアライフル場）は、アーチェリー場を抜けた先にあります。公園の中からは、${accessSummary.inPark}。利用券はアーチェリー場手前の事務所の券売機でお求めください。`}
          </p>
          <p className="mt-3 text-sm text-stone-700">
            ※利用券の購入から受付までの手順は、
            <Link href={`${rangePages.guide.href}#flow`} className={inlineLink}>
              ご利用の流れ
            </Link>
            をご覧ください。
          </p>
        </RangeSection>
      </div>
    </>
  );
}

/** 地点を枠で囲んで縦に並べ、所要時間は地点のあいだの下向きの三角に添える（施設の交通案内と同じ読み方） */
function RouteSteps({ label, steps }: { label: string; steps: Step[] }) {
  return (
    <ol aria-label={label} className="max-w-xl">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.title}>
            <div
              className={cn(
                'px-4 py-2.5',
                isLast ? 'border-range-800 bg-range-50 border-2' : 'border border-stone-300 bg-white',
              )}
            >
              <p className="font-bold text-stone-900">{step.title}</p>
              {step.description && <p className="text-sm text-stone-700">{step.description}</p>}
            </div>
            {!isLast && (
              <p className="flex min-h-10 items-center gap-3 pl-5 text-sm text-stone-700 tabular-nums before:border-x-[9px] before:border-t-[10px] before:border-x-transparent before:border-t-stone-400">
                {step.duration}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
