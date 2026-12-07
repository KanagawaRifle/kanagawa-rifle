import Link from 'next/link';

import { FAQSchema, type FAQItem } from '@/components';
import {
  accessSummary,
  airGunPermit,
  barrierFree,
  beamRifleHoursLabel,
  beamRifleRental,
  disabilityDiscount,
  facility,
  formatTime,
  formatYen,
  hourlyFees,
  openingHours,
  openingHoursLabel,
  parkingNote,
  parkLinks,
  parkSiteLabel,
  shootingRange,
  shootingRangeAddress,
  shootingRangePlaceId,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  ticketFlow,
  visitInfo,
} from '@/lib/shooting-range';

import { FacilityTables } from '../_components/facility-tables';
import { FactRow, FactTable } from '../_components/fact-table';
import { FaqList } from '../_components/faq-list';
import { HourlyFeeTable } from '../_components/fee-tables';
import { InfoList, type InfoItem } from '../_components/info-list';
import { JsonLd } from '../_components/json-ld';
import { LazyRangeCalendar } from '../_components/lazy-range-calendar';
import { headPhotos, RangeHeader } from '../_components/range-header';
import { PhotoCredits } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { RangeStatusPanel } from '../_components/range-status';
import { StepList } from '../_components/step-list';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { figures, inlineLink, noteList, pageContainer, sectionStack, subHeading } from '../_lib/styles';

/**
 * ビームライフル体験は体験のページ（beam-rifle/page.tsx）の題にあるので、ここの題には入れない（同じ語で2ページが検索結果を取り合わない）
 *
 * 料金は市外の料金を先に出す（市内の料金だけを「〜から」と書くと、市外から来る人には実際の額の半分に見える）。
 */
const title = '料金・営業時間・利用方法【くりはま花の国エアライフル射撃場】';
const description = `${shootingRange.name}（神奈川県横須賀市）の料金・営業時間・利用方法。大人1時間${formatYen(hourlyFees[0].nonResident)}（横須賀市内の方は${formatYen(hourlyFees[0].resident)}）、${openingHoursLabel}、${openingHours.closedDay.replace('毎週', '')}休場。予約不要、お支払いは現金のみ。銃の所持許可がなくても${openingHours.beamRifle.eligibility}ならビームライフルで射撃体験ができます。`;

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

/** 開場時間の表の時刻。答えを先に読めるよう大きくする */
const timeValue = `${figures} text-lg font-bold sm:text-2xl`;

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
        answer: `${visitInfo.closure}。臨時休場や大会による利用の制限は、射撃場のお知らせのページに載せます。`,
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
        // 一般練習を使える人の条件。体験のページの「体験・教室の違い」と同じ内容（lib/shooting-range.ts の airGunPermit）
        question: 'エアライフル・エアピストルを撃つのに資格は要りますか？',
        answer: `はい。${airGunPermit.requirement}。${airGunPermit.procedure}。銃の所持許可をお持ちでない方は、ビームライフルで射撃を体験できます（${openingHours.beamRifle.eligibility}）。`,
      },
      {
        question: '予約は必要ですか？',
        answer: `${visitInfo.reservation}。ただし、大会などで利用できない日があるので、来場前に利用カレンダーをご確認ください。`,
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
        answer: `はい、${visitInfo.wheelchair}。${barrierFree.parking}。${barrierFree.route}。${barrierFree.ticketMachine}。${barrierFree.toilet}。${barrierFree.carer}。${barrierFree.parkPath}。`,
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
        answer: `はい。${parkingNote}${facility.parking.overflow}は公園の${facility.parking.overflowFee}駐車場です。料金と現在の運用は、くりはま花の国のホームページの交通アクセスとお知らせでご確認ください。`,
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
  { id: 'facility', label: '施設・設備' },
  { id: 'schedule', label: '利用カレンダー' },
  { id: 'faq', label: 'よくある質問' },
];

const flowSteps = [
  { title: '利用券の購入', body: `${ticketFlow.buy}。${ticketFlow.notAtReception}。` },
  { title: '受付', body: `${ticketFlow.reception}。` },
  { title: 'お帰りの際', body: `${ticketFlow.leave}。` },
];

/** ご来場の前の案内。施設の利用案内の表のように、項目名と短い答えを先に見せる */
const beforeVisit: InfoItem[] = [
  {
    label: '予約',
    answer: '不要',
    children: (
      <>
        大会などで利用できない日があります。
        <a href="#schedule" className={inlineLink}>
          利用カレンダー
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
  { label: 'お子さまの体験', answer: openingHours.beamRifle.eligibility, children: `${visitInfo.children}。` },
  { label: '見学', answer: 'できます' },
  { label: '服装・靴', answer: '指定はありません', children: '外履きのままお入りいただけます。' },
  { label: '飲食', answer: '場内で飲食できます' },
  {
    label: '車椅子',
    answer: '射座まで入って射撃できます',
    children: (
      <>
        射座まで移動できます。{facility.parking.name}の手前側に障害者用の区画（{facility.parking.accessible}
        台）があり、車椅子で使えるトイレもあります。駐車場から射座まで段差はありません（坂はあります）。詳しくは
        <Link href={`${rangePages.access.href}#barrier-free`} className={inlineLink}>
          バリアフリーの情報
        </Link>
        をご覧ください。
      </>
    ),
  },
  { label: '冷暖房', answer: 'あり' },
  { label: 'ペレット・標的紙', answer: '射撃場で頒布しています' },
  {
    label: '臨時休場',
    answer: '荒天などで休場することがあります',
    children: (
      <>
        <a href={parkLinks.official} target="_blank" rel="noopener noreferrer" className={inlineLink}>
          {parkSiteLabel}
          <span className="sr-only">（新しいタブで開きます）</span>
        </a>
        と、このサイトの
        <Link href={rangePages.news.href} className={inlineLink}>
          お知らせ
        </Link>
        に載せます。
      </>
    ),
  },
];

export default function ShootingRangeGuidePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <FAQSchema items={faqItems} />
      <RangeHeader current="guide" toc={toc} />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="hours" title="開場時間・休場日">
          {/* 表と「本日の利用案内」を横に並べるのは、表の答えの列に幅が取れる 1280px 以上だけにする */}
          <div className="grid gap-10 xl:grid-cols-[1fr_minmax(0,22rem)] xl:items-start">
            <div>
              <FactTable caption="開場時間の詳細">
                <FactRow label="開場時間">
                  <span className={timeValue}>{openingHoursLabel}</span>
                  <span className="ml-2 text-stone-600">（最終受付 {formatTime(openingHours.lastEntry)}）</span>
                </FactRow>
                <FactRow label="ビームライフル体験">
                  <span className={timeValue}>{beamRifleHoursLabel}</span>
                  <span className="ml-2 text-stone-600">（初心者の受付時間）</span>
                  <span className="mt-1 block text-stone-700">
                    {openingHours.beamRifle.eligibility}。1時間、係員が説明・指導します。詳しくは
                    <Link href={rangePages.beamRifle.href} className={inlineLink}>
                      ビームライフル射撃体験
                    </Link>
                    をご覧ください。
                  </span>
                </FactRow>
                <FactRow label="団体利用">
                  <span className={timeValue}>{groupHours}</span>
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
                  <span className={timeValue}>{openingHours.closedDay}</span>
                  <span className="mt-1 block text-stone-700">
                    月曜日が祝日の場合は開場し、祝日明けの最初の平日が休場日になります。
                  </span>
                  <span className="mt-1 block">{openingHours.yearEndClosure}</span>
                </FactRow>
              </FactTable>
              <p className="mt-3 text-sm text-stone-700">{openingHours.busy}</p>
            </div>
            <RangeStatusPanel headingLevel={3} calendarHref="#schedule" />
          </div>
        </RangeSection>

        <RangeSection id="fees" title="利用料金" band>
          {/*
            幅 1024px 以上では、料金表の右に補足を置く（表の右に空きを残さない）。補足は表の題と上端をそろえる
            （下端にそろえると、表の下の注記の分だけ補足が表の途中に浮いて見えた。2026-12-07）
          */}
          <div className="grid gap-x-16 lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:items-start">
            <HourlyFeeTable footer={<>ビームライフル利用は別途レンタル料{rentalText}がかかります。</>} />
            <ul className={`${noteList} lg:mt-0`}>
              <li>市内料金は、横須賀市内に在住・在勤・在学の方の料金です。</li>
              <li>{disabilityDiscount}。対象となる料金は射撃場にお問い合わせください。</li>
              <li>
                レンタル料を含めた体験1時間の合計は、
                <Link href={`${rangePages.beamRifle.href}#fees`} className={inlineLink}>
                  ビームライフル射撃体験の料金
                </Link>
                にあります。
              </li>
            </ul>
          </div>
        </RangeSection>

        <RangeSection id="before-visit" title="ご来場の前に">
          <InfoList label="ご来場の前に" items={beforeVisit} />
        </RangeSection>

        <RangeSection id="flow" title="ご利用の流れ">
          <StepList steps={flowSteps} />
          <p className="mt-4 text-sm text-stone-700">
            駐車場や公園の入口から射撃場までは
            <Link href={`${rangePages.access.href}#in-park`} className={inlineLink}>
              アクセス・駐車場
            </Link>
            をご覧ください。
          </p>
        </RangeSection>

        {/* 設備・駐車場・沿革などの表。施設トップは短い紹介文だけにし、表はここに置く（薄い灰色の面。前後の節は白） */}
        <RangeSection id="facility" title="施設・設備" band>
          <FacilityTables />
        </RangeSection>

        <RangeSection id="schedule" title="利用カレンダー">
          <LazyRangeCalendar />
        </RangeSection>

        <RangeSection id="faq" title="よくある質問" band>
          <div className="space-y-10">
            {faqGroups.map((group) => (
              <div key={group.title}>
                <h3 className={`${subHeading} border-b border-stone-300 pb-2`}>{group.title}</h3>
                <FaqList items={group.items} flush={false} />
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-stone-700">
            ビームライフル体験についてのご質問は、
            <Link href={`${rangePages.beamRifle.href}#faq`} className={inlineLink}>
              ビームライフル射撃体験のよくある質問
            </Link>
            をご覧ください。
          </p>
        </RangeSection>

        <PhotoCredits photos={[headPhotos.guide.photo]} />

        <RangeShare path={rangePages.guide.href} title={title} />
      </div>
    </>
  );
}
