import { ExternalLink } from 'lucide-react';
import Link from 'next/link';

import { FAQSchema, type FAQItem } from '@/components';
import {
  airGunPermit,
  beamRifleExperience,
  beamRifleHoursLabel,
  beamRifleRental,
  beamRifleTotals,
  disabilityDiscount,
  facility,
  formatTime,
  formatYen,
  openingHours,
  shootingRange,
  shootingRangePlaceId,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  visitInfo,
} from '@/lib/shooting-range';

import { FaqList } from '../_components/faq-list';
import { BeamRifleTotalTable } from '../_components/fee-tables';
import { InfoList, type InfoItem } from '../_components/info-list';
import { JsonLd } from '../_components/json-ld';
import { RangeHeader } from '../_components/range-header';
import { RangeSection } from '../_components/range-section';
import { StepList } from '../_components/step-list';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, subHeading, textLink } from '../_lib/styles';

const eligibility = openingHours.beamRifle.eligibility;
/** 大人・市内の合計額（料金の「〜から」に使う。hourlyFees の先頭が大人） */
const lowestTotal = beamRifleTotals[0]!.resident;
const title = `ビームライフル射撃体験【神奈川県横須賀市】予約不要・${eligibility}`;
const description = `神奈川県横須賀市の${shootingRange.name}では、銃の所持許可がなくてもビームライフルで射撃体験ができます。予約不要、${eligibility}、受付${beamRifleHoursLabel}。1時間、係員が説明・指導し、座って台に載せて撃てます。料金は大人${formatYen(lowestTotal)}（市内・レンタル料込み）から。`;

export const metadata = createRangeMetadata({
  path: rangePages.beamRifle.href,
  title,
  description,
  keywords: [
    '射撃体験',
    '射撃体験 神奈川',
    'ビームライフル',
    'ビームライフル 体験',
    '射撃 体験 子供',
    '横須賀 体験',
    'くりはま花の国',
  ],
  ogImage: { title: 'ビームライフル射撃体験', subtitle: `予約不要・${eligibility}` },
});

/** 体験の要点。項目名と短い答えを先に見せる */
const keyFacts: InfoItem[] = [
  {
    label: '対象',
    answer: eligibility,
    children: `銃の所持許可は不要です。${visitInfo.children}。ご家族の見学もできます。`,
  },
  {
    label: '受付時間',
    answer: beamRifleHoursLabel,
    children: `${openingHours.closedDay}休場（${openingHours.closedDayNote}）。`,
  },
  { label: '時間・指導', answer: '1時間', children: '係員が説明・指導します。' },
  { label: '予約', answer: '不要', children: '大会等で利用できない日があります。' },
  {
    label: '料金',
    answer: `大人 ${formatYen(lowestTotal)}〜`,
    children: '施設利用料（1時間）とレンタル料の合計。お支払いは現金のみです。',
  },
  { label: '車椅子', answer: '車椅子のまま射撃できます', children: '射座まで移動できます。' },
];

/** 体験でできること（協会に確認、2026-12-05）。時間と指導は概要の表にある */
const experiencePoints = Object.values(beamRifleExperience);

const steps = [
  {
    title: '利用券の購入',
    body: `アーチェリー場手前の事務所の券売機で、利用券をお求めください（現金のみ）。ビームライフル体験の受付は${formatTime(openingHours.beamRifle.closes)}までです。`,
  },
  {
    title: '受付',
    body: 'アーチェリー場を抜けた先のエアライフル場に入り、受付で利用券をお渡しください。',
  },
  { title: '説明', body: '係員がビームライフルの使い方を説明します。' },
  { title: '射撃（1時間）', body: '係員の指導を受けながら射撃します。' },
  { title: 'お帰りの際', body: '利用券にご利用時間を記載してお返しします。' },
];

const preparation: InfoItem[] = [
  { label: '持ち物', answer: '現金', children: '券売機は現金のみです。' },
  { label: '服装・靴', answer: '指定はありません', children: '外履きのままお入りいただけます。' },
  { label: '飲食', answer: '場内で飲食できます' },
  { label: '冷暖房', answer: 'あり' },
];

/** ビームライフル体験についての質問。射撃場全般の質問は利用案内のページにある */
const faqItems: FAQItem[] = [
  {
    question: '銃を持っていなくても射撃体験はできますか？',
    answer: `はい。ビームライフル（光線銃）をお貸しするので、銃の所持許可がなくても射撃を体験できます。${eligibility}の方がご利用いただけます。`,
  },
  {
    question: 'ビームライフルとはどんなものですか？',
    answer:
      '弾の代わりに光線で標的をねらうライフルで、競技にも使われています。弾は出ません。BB弾を使うエアガン（トイガン）ではありません。',
  },
  {
    question: 'まったくの初心者でも大丈夫ですか？',
    answer: `はい。${visitInfo.beginner}。${beamRifleExperience.seated}。`,
  },
  {
    question: '何歳から体験できますか？小学生だけでも行けますか？',
    answer: `${eligibility}の方が体験できます。${visitInfo.children}。`,
  },
  {
    question: '体験の受付時間と所要時間を教えてください。',
    answer: `受付は${beamRifleHoursLabel}で、体験は1時間です。${openingHours.closedDay}（${openingHours.closedDayNote}）と${openingHours.yearEndClosure}は休場です。`,
  },
  {
    question: '体験にはいくらかかりますか？',
    answer: `施設利用料（1時間）とレンタル料の合計で、${beamRifleTotals
      .map((total) => `${total.category}は市内${formatYen(total.resident)}・市外${formatYen(total.nonResident)}`)
      .join('、')}です。お支払いは現金のみです。`,
  },
  {
    question: 'ビームライフル体験に予約は必要ですか？',
    answer: `${visitInfo.reservation}。大会等で利用できない日があるので、来場前にスケジュールをご確認ください。`,
  },
  {
    question: '得点は分かりますか？記録は持ち帰れますか？',
    answer: `はい。${beamRifleExperience.score}。${beamRifleExperience.record}。`,
  },
  {
    question: '何を持っていけばよいですか？',
    answer: `お支払い用の現金をお持ちください（券売機は現金のみです）。${visitInfo.dress}。`,
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    shootingRangeWebPageSchema({ path: rangePages.beamRifle.href, name: title, description }),
    {
      '@type': 'Service',
      name: 'ビームライフル射撃体験',
      serviceType: '射撃体験',
      description: `銃の所持許可がなくても、ビームライフル（光線銃）で射撃を体験できます。${visitInfo.beginner}。`,
      provider: { '@id': shootingRangePlaceId },
      areaServed: { '@type': 'State', name: '神奈川県' },
      audience: { '@type': 'PeopleAudience', audienceType: `${eligibility}の初心者` },
      hoursAvailable: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: openingHours.openDays,
        opens: openingHours.beamRifle.opens,
        closes: openingHours.beamRifle.closes,
      },
      offers: beamRifleTotals.flatMap((total) =>
        [
          ['市内', total.resident],
          ['市外', total.nonResident],
        ].map(([area, price]) => ({
          '@type': 'Offer',
          name: `${total.category}（${area}・1時間・レンタル料込み）`,
          price: String(price),
          priceCurrency: 'JPY',
        })),
      ),
    },
    shootingRangePlaceSchema(),
  ],
};

/** 冒頭の説明。対象・時間・料金は直後の表に任せ、ここではビームライフルが何かだけを述べる */
const intro = `ビームライフルは、弾の代わりに光線で標的をねらうライフルです。${shootingRange.name}では、銃の所持許可をお持ちでない方も、ビームライフルを借りて射撃を体験できます。`;

const toc = [
  { id: 'overview', label: '体験の概要' },
  { id: 'what', label: '体験の内容' },
  { id: 'steps', label: '当日の流れ' },
  { id: 'fees', label: '料金の目安' },
  { id: 'preparation', label: '服装・持ち物' },
  { id: 'faq', label: 'よくある質問' },
  { id: 'related', label: '関連情報' },
];

export default function BeamRiflePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <FAQSchema items={faqItems} />
      <RangeHeader current="beamRifle" eyebrow={shootingRange.name} />

      <div className="container mx-auto max-w-4xl space-y-12 px-4 py-6 sm:py-8">
        <p className="leading-loose text-stone-800">{intro}</p>

        <nav aria-label="このページの内容" className="border border-stone-300 bg-stone-50 px-4 py-3">
          <p className="text-sm font-bold text-stone-900">このページの内容</p>
          <ol className="mt-1 grid grid-cols-2 gap-x-6 text-sm sm:grid-cols-4" role="list">
            {toc.map((item) => (
              <li key={item.id}>
                {/* 下向きの矢印は CSS で描く（利用案内のページの目次と同じ形） */}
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

        <RangeSection id="overview" title="体験の概要">
          <InfoList label="ビームライフル体験の概要" items={keyFacts} />
        </RangeSection>

        <RangeSection id="what" title="体験の内容">
          <ul className="marker:text-range-800 list-disc space-y-1.5 pl-5 leading-relaxed text-stone-900">
            {experiencePoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-stone-700">※標的は{facility.targets[1]}です。</p>
        </RangeSection>

        <RangeSection id="steps" title="当日の流れ">
          <StepList steps={steps} />
          <p className="mt-4 text-sm text-stone-700">
            ※駐車場や公園の入口から射撃場までの道順は
            <Link href={`${rangePages.access.href}#in-park`} className={inlineLink}>
              アクセス・駐車場
            </Link>
            をご覧ください。
          </p>
        </RangeSection>

        <RangeSection id="fees" title="料金の目安">
          <BeamRifleTotalTable />
          <ul className="mt-2 space-y-1 text-sm text-stone-600">
            <li>
              ※施設利用料（1時間）とレンタル料（{formatYen(beamRifleRental.general)}、小中高生は
              {formatYen(beamRifleRental.student)}）の合計です。
            </li>
            <li>※お支払いは現金のみです。合計額を目安に現金をご用意ください。</li>
            <li>※横須賀市内在住・在勤・在学の方は市内料金が適用されます。</li>
            <li>※{disabilityDiscount}。対象となる料金は射撃場にお問い合わせください。</li>
          </ul>
          <Link href={`${rangePages.guide.href}#fees`} className={`${textLink} mt-2 text-sm`}>
            施設利用料金の表（利用案内・料金）
          </Link>
        </RangeSection>

        <RangeSection id="preparation" title="服装・持ち物">
          <InfoList label="服装・持ち物・場内の設備" items={preparation} />
        </RangeSection>

        <RangeSection id="faq" title="よくある質問">
          <FaqList items={faqItems} />
          <p className="mt-4 text-sm text-stone-700">
            ※開場時間・休場日・駐車場などについては、
            <Link href={`${rangePages.guide.href}#faq`} className={inlineLink}>
              利用案内・料金のよくある質問
            </Link>
            をご覧ください。
          </p>
        </RangeSection>

        <RangeSection id="related" title="関連情報">
          <ul className="divide-y divide-stone-300 border-y border-stone-300" role="list">
            <RelatedItem
              title="ライフル射撃教室・キッズ大会"
              body="協会が開く初心者向けの教室です。キッズ大会には中学2年生まで出場できます。"
              href="/competitions/rifle-shooting-class"
            />
            <RelatedItem title="月例会" body="この射撃場で毎月開く射撃大会です。" href="/competitions/monthly" />
            <RelatedItem
              title="エアライフル・エアピストル"
              body={`${airGunPermit.requirement}。${airGunPermit.procedure}。`}
              href={airGunPermit.policeGuide.url}
              external
              linkLabel={airGunPermit.policeGuide.label}
            />
          </ul>
          <p className="mt-4 text-sm text-stone-700">
            教室や競技のことは、射撃場（電話・FAX{' '}
            <a href={`tel:${shootingRange.telephone}`} className={`${inlineLink} whitespace-nowrap tabular-nums`}>
              {shootingRange.telephone}
            </a>
            ）にご相談ください。
          </p>
        </RangeSection>
      </div>
    </>
  );
}

/** 関連情報の1項目。見出し・説明・リンクの順に置く */
function RelatedItem({
  title,
  body,
  href,
  external = false,
  linkLabel,
}: {
  title: string;
  body: string;
  href: string;
  external?: boolean;
  linkLabel?: string;
}) {
  const label = linkLabel ?? `${title}を見る`;
  return (
    <li className="py-4">
      <h3 className={subHeading}>{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-stone-800">{body}</p>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={`${textLink} text-sm`}>
          {label}
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="sr-only">（新しいタブで開きます）</span>
        </a>
      ) : (
        <Link href={href} className={`${textLink} text-sm`}>
          {label}
        </Link>
      )}
    </li>
  );
}
