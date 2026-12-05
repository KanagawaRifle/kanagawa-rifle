import Link from 'next/link';

import { FAQSchema, type FAQItem } from '@/components';
import {
  accessSummary,
  beamRifleHoursLabel,
  beamRifleRental,
  disabilityDiscount,
  facility,
  feeRevisionDate,
  formatTime,
  formatYen,
  hourlyFees,
  openingHours,
  openingHoursLabel,
  parkLinks,
  parkSiteLabel,
  parkingNote,
  shootingRange,
  shootingRangeAddress,
  shootingRangePlaceId,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  visitInfo,
} from '@/lib/shooting-range';

import { FactRow, FactTable } from '../_components/fact-table';
import { FaqList } from '../_components/faq-list';
import { HourlyFeeTable } from '../_components/fee-tables';
import { InfoList, type InfoItem } from '../_components/info-list';
import { JsonLd } from '../_components/json-ld';
import { LazyModernCalendar } from '../_components/lazy-modern-calendar';
import { RangeHeader } from '../_components/range-header';
import { RangeSection } from '../_components/range-section';
import { RangeStatusPanel } from '../_components/range-status';
import { StepList } from '../_components/step-list';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, subHeading } from '../_lib/styles';

const title = '料金・営業時間・ビームライフル体験【くりはま花の国エアライフル射撃場】';
const description = `${shootingRange.name}（神奈川県横須賀市）の料金・営業時間・利用方法。大人1時間${formatYen(hourlyFees[0].resident)}（市内）から、${openingHoursLabel}、${openingHours.closedDay.replace('毎週', '')}休場。予約不要、お支払いは現金のみ。銃の所持許可がなくても${openingHours.beamRifle.eligibility}ならビームライフルで射撃体験ができます。`;

export const metadata = createRangeMetadata({
  path: rangePages.guide.href,
  title,
  description,
  ogImage: { title: '利用案内', subtitle: '営業時間・料金・利用方法' },
});

/** 1時間あたりの料金の文章表現（0円は「無料」） */
function hourlyFeeText(amount: number): string {
  return amount === 0 ? '無料' : `1時間${formatYen(amount)}`;
}

const rentalText = `${formatYen(beamRifleRental.general)}（小中高生は${formatYen(beamRifleRental.student)}）`;
const groupHours = `${formatTime(openingHours.group.opens)}〜${formatTime(openingHours.group.closes)}`;

/** 1時間あたりの料金の Offer。単位（UN/CEFACT の HUR = 1時間）を明示する */
function hourlyOffer(name: string, amount: number) {
  const price = String(amount);
  return {
    '@type': 'Offer',
    name,
    price,
    priceCurrency: 'JPY',
    priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'JPY', unitCode: 'HUR' },
  };
}

/**
 * よくある質問（分類ごと）
 *
 * ビームライフル体験についての質問は、体験のページ（beam-rifle/page.tsx）に載せる。同じ質問を2ページに載せない。
 */
const faqGroups: { title: string; items: FAQItem[] }[] = [
  {
    title: '開場時間・休場日',
    items: [
      {
        question: '開場時間は何時から何時までですか？',
        answer: `${formatTime(openingHours.opens)}から${formatTime(openingHours.closes)}までです。最終受付は${formatTime(openingHours.lastEntry)}です。初心者の方のビームライフル体験は、${formatTime(openingHours.beamRifle.opens)}から${formatTime(openingHours.beamRifle.closes)}まで受け付けています。`,
      },
      {
        question: '休場日はいつですか？',
        answer: `${openingHours.closedDay}が休場日です。月曜日が祝日の場合は開場し、祝日明けの最初の平日が休場日になります。また、${openingHours.yearEndClosure}も休場です。`,
      },
      {
        question: '天候などで休場することはありますか？',
        answer: `${visitInfo.closure}。`,
      },
    ],
  },
  {
    title: '料金・お支払い',
    items: [
      {
        question: '利用料金はいくらですか？',
        answer: `${hourlyFees
          .map(
            (fee) => `${fee.category}は市内${hourlyFeeText(fee.resident)}、市外${hourlyFeeText(fee.nonResident)}です。`,
          )
          .join('')}ビームライフルを使う場合は、別途レンタル料${rentalText}がかかります。`,
      },
      {
        question: '支払い方法を教えてください。',
        answer: `${visitInfo.payment}。${visitInfo.ticket}。`,
      },
      {
        question: '障害者手帳の割引はありますか？',
        answer: `はい、${disabilityDiscount}。対象となる料金は射撃場にお問い合わせください。`,
      },
    ],
  },
  {
    title: 'ご利用について',
    items: [
      {
        question: '予約は必要ですか？',
        answer: `${visitInfo.reservation}。ただし、大会等で利用できない日がありますので、来場前にスケジュールをご確認ください。`,
      },
      {
        question: '団体で利用できますか？',
        answer: `団体でのご利用は${groupHours}です。人数や日時は射撃場にお問い合わせください。`,
      },
      {
        question: '見学はできますか？',
        answer: `はい、${visitInfo.observation}。`,
      },
      {
        question: '服装や靴の決まりはありますか？',
        answer: `${visitInfo.dress}。${visitInfo.food}。`,
      },
      {
        question: '車椅子でも利用できますか？',
        answer: `はい、${visitInfo.wheelchair}。`,
      },
      {
        question: 'ペレットや標的紙は射撃場で手に入りますか？',
        answer: `はい。射撃場で${facility.supplies}。`,
      },
      {
        question: 'ビームピストルは使えますか？',
        answer: `ビームピストル用の射座が${facility.beamPistol.lanes}つあります。ただし、ビームピストルの貸し出しはしていません。`,
      },
      {
        question: 'BB弾を使うエアガン（トイガン）は使えますか？',
        answer:
          'いいえ。当射撃場は銃刀法による空気銃の射撃場で、BB弾を使用するトイガン（玩具）はご利用いただけません。銃をお持ちでない方は、ビームライフルで射撃を体験できます。',
      },
    ],
  },
  {
    title: '場所・駐車場',
    items: [
      {
        question: '射撃場はどこにありますか？',
        answer: `${shootingRangeAddress}の公園「${shootingRange.park}」の中にあります。${accessSummary.transit}、${accessSummary.busStopWalk}です。`,
      },
      {
        question: '駐車場はありますか？',
        answer: `はい。${parkingNote}`,
      },
    ],
  },
];

const faqItems = faqGroups.flatMap((group) => group.items);

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    shootingRangeWebPageSchema({ path: rangePages.guide.href, name: title, description }),
    {
      '@type': 'Service',
      name: 'エアライフル射撃場利用',
      provider: { '@id': shootingRangePlaceId },
      offers: [
        ...hourlyFees.flatMap((fee) => [
          hourlyOffer(`${fee.category}（1時間・市内）`, fee.resident),
          hourlyOffer(`${fee.category}（1時間・市外）`, fee.nonResident),
        ]),
        {
          '@type': 'Offer',
          name: 'ビームライフルレンタル',
          price: String(beamRifleRental.general),
          priceCurrency: 'JPY',
        },
        {
          '@type': 'Offer',
          name: 'ビームライフルレンタル（小中高生）',
          price: String(beamRifleRental.student),
          priceCurrency: 'JPY',
        },
      ],
    },
    shootingRangePlaceSchema(),
  ],
};

/**
 * 料金・時間を先に、読み込みの重いカレンダーは後ろに置く
 *
 * ビームライフル体験・団体利用は、利用者ごとの節を設けず、開場時間の表の行で時間の違いを示す。
 */
const toc = [
  { id: 'hours', label: '開場時間・休場日' },
  { id: 'fees', label: '利用料金' },
  { id: 'before-visit', label: 'ご来場の前に' },
  { id: 'flow', label: 'ご利用の流れ' },
  { id: 'schedule', label: 'スケジュール' },
  { id: 'rules', label: 'ご利用上の注意' },
  { id: 'faq', label: 'よくある質問' },
];

const flowSteps = [
  {
    title: '利用券のご購入',
    body: 'アーチェリー場手前の事務所に券売機がございます。ご利用時間等に応じて利用券をお求めください（現金のみ）。',
  },
  {
    title: '受付',
    body: 'エアライフル場はアーチェリー場を抜けた先にございます。場内に入りましたら受付で購入した利用券をお渡しください。',
  },
  { title: 'お帰りの際', body: 'お預かりした利用券にご利用時間を記載しお返しいたします。' },
];

const rules = [
  '当射撃場は銃刀法による空気銃の射撃場です。BB弾を使用するトイガン（玩具）の射撃場ではございません。',
  '銃刀法による銃所持者でなくても楽しめるビームライフルをご用意しています。',
  '係員の指示に従い、安全にご利用ください。',
];

/** 臨時休場の案内のうち、公園のサイト名をリンクにする */
const [closureBefore, closureAfter] = visitInfo.closure.split(parkSiteLabel);

/** ご来場の前の案内。施設の利用案内の表のように、項目名と短い答えを先に見せる */
const beforeVisit: InfoItem[] = [
  {
    label: '予約',
    answer: '不要',
    children: (
      <>
        大会等で利用できない日があります。
        <a href="#schedule" className={inlineLink}>
          スケジュール
        </a>
        をご確認ください。
      </>
    ),
  },
  {
    label: 'お支払い',
    answer: '現金のみ',
    children: `券売機で利用券をお求めください。${visitInfo.ticket}。`,
  },
  { label: 'お子さま', answer: openingHours.beamRifle.eligibility, children: `${visitInfo.children}。` },
  { label: '見学', answer: 'できます' },
  { label: '服装・靴', answer: '指定はありません', children: '外履きのままお入りいただけます。' },
  { label: '飲食', answer: '場内で飲食できます' },
  {
    label: '車椅子',
    answer: '車椅子のまま射撃できます',
    children: `射座まで移動できます。${facility.parking.name}に障害者用の区画（${facility.parking.accessible}台）があります。`,
  },
  { label: '冷暖房', answer: 'あり' },
  { label: 'ペレット・標的紙', answer: '射撃場で頒布しています' },
  {
    label: '臨時休場',
    answer: 'ホームページでお知らせします',
    children: (
      <>
        {closureBefore}
        <a href={parkLinks.official} target="_blank" rel="noopener noreferrer" className={inlineLink}>
          {parkSiteLabel}
          <span className="sr-only">（新しいタブで開きます）</span>
        </a>
        {closureAfter}。
      </>
    ),
  },
];

export default function ShootingRangeGuidePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <FAQSchema items={faqItems} />
      <RangeHeader current="guide" eyebrow={shootingRange.name} />

      <div className="container mx-auto max-w-4xl space-y-12 px-4 py-6 sm:py-8">
        <nav aria-label="このページの内容" className="border border-stone-300 bg-stone-50 px-4 py-3">
          <p className="text-sm font-bold text-stone-900">このページの内容</p>
          <ol className="mt-1 grid grid-cols-2 gap-x-6 text-sm sm:grid-cols-4" role="list">
            {toc.map((item) => (
              <li key={item.id}>
                {/* 下向きの矢印は CSS で描く（項目の数だけ SVG を置かない） */}
                <a
                  href={`#${item.id}`}
                  className="text-range-800 focus-visible:ring-range-600 inline-flex min-h-10 items-center gap-2 before:mb-1 before:h-1.5 before:w-1.5 before:shrink-0 before:rotate-45 before:border-r-[1.5px] before:border-b-[1.5px] before:border-stone-400 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <RangeSection id="hours" title="開場時間・休場日">
          <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,22rem)] md:items-start">
            <div>
              <FactTable caption="開場時間の詳細">
                <FactRow label="開場時間">
                  <span className="tabular-nums">{openingHoursLabel}</span>
                  <span className="ml-2 text-stone-600">（最終受付 {formatTime(openingHours.lastEntry)}）</span>
                </FactRow>
                <FactRow label="ビームライフル体験">
                  <span className="tabular-nums">{beamRifleHoursLabel}</span>
                  <span className="ml-2 text-stone-600">（初心者の方の受付時間）</span>
                  <span className="mt-1 block text-stone-700">
                    {openingHours.beamRifle.eligibility}。1時間、係員が説明・指導します。詳しくは
                    <Link href={rangePages.beamRifle.href} className={inlineLink}>
                      ビームライフル射撃体験
                    </Link>
                    をご覧ください。
                  </span>
                </FactRow>
                <FactRow label="団体利用">
                  <span className="tabular-nums">{groupHours}</span>
                  <span className="mt-1 block text-stone-700">
                    人数・日時は、事前に射撃場（
                    <a
                      href={`tel:${shootingRange.telephone}`}
                      className={`${inlineLink} whitespace-nowrap tabular-nums`}
                    >
                      {shootingRange.telephone}
                    </a>
                    ）へお問い合わせください。
                  </span>
                </FactRow>
                <FactRow label="休場日">
                  {openingHours.closedDay}
                  <span className="mt-1 block text-stone-700">
                    月曜日が祝日の場合は開場し、祝日明けの最初の平日が休場日になります。
                  </span>
                  <span className="mt-1 block">{openingHours.yearEndClosure}</span>
                </FactRow>
              </FactTable>
              <p className="mt-3 text-sm text-stone-700">※{openingHours.busy}</p>
            </div>
            <RangeStatusPanel headingLevel={3} scheduleHref="#schedule" />
          </div>
        </RangeSection>

        <RangeSection id="fees" title="利用料金">
          <HourlyFeeTable footer={<>ビームライフル利用は別途レンタル料{rentalText}がかかります。</>} />
          <ul className="mt-2 space-y-1 text-sm text-stone-600">
            <li>※横須賀市内在住・在勤・在学の方は市内料金が適用されます。</li>
            <li>※{disabilityDiscount}。対象となる料金は射撃場にお問い合わせください。</li>
            <li>※市の条例改正に伴い、{feeRevisionDate}より施設利用料金が変更となりました。</li>
            <li>
              ※ビームライフル体験のレンタル料を含めた金額は、
              <Link href={`${rangePages.beamRifle.href}#fees`} className={inlineLink}>
                ビームライフル射撃体験の料金
              </Link>
              をご覧ください。
            </li>
          </ul>
        </RangeSection>

        <RangeSection id="before-visit" title="ご来場の前に">
          <InfoList label="ご来場の前に" items={beforeVisit} />
        </RangeSection>

        <RangeSection id="flow" title="ご利用の流れ">
          <StepList steps={flowSteps} />
          <p className="mt-4 text-sm text-stone-700">
            ※駐車場や公園の入口から射撃場までは
            <Link href={`${rangePages.access.href}#in-park`} className={inlineLink}>
              アクセス・駐車場
            </Link>
            をご覧ください。
          </p>
        </RangeSection>

        <RangeSection id="schedule" title="スケジュール">
          <p className="mb-3 text-sm text-stone-700">大会・教室などの予定です。予定を選ぶと詳細を表示します。</p>
          <LazyModernCalendar />
        </RangeSection>

        <RangeSection id="rules" title="ご利用上の注意">
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-stone-800 marker:text-stone-400">
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </RangeSection>

        <RangeSection id="faq" title="よくある質問">
          <div className="space-y-8">
            {faqGroups.map((group) => (
              <div key={group.title}>
                <h3 className={`${subHeading} mb-2`}>{group.title}</h3>
                <FaqList items={group.items} />
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-stone-700">
            ※ビームライフル体験についてのご質問は、
            <Link href={`${rangePages.beamRifle.href}#faq`} className={inlineLink}>
              ビームライフル射撃体験のよくある質問
            </Link>
            をご覧ください。
          </p>
        </RangeSection>
      </div>
    </>
  );
}
