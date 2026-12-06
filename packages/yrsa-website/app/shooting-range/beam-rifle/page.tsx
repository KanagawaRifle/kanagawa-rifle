import Image from 'next/image';
import Link from 'next/link';

import { FAQSchema, type FAQItem } from '@/components';
import { ExternalLinkIcon } from '@/components/icons';
import {
  airGunPermit,
  beamRifleExperience,
  beamRifleHoursLabel,
  beamRifleRental,
  beamRifleTotals,
  disabilityDiscount,
  facility,
  familyExample,
  formatTime,
  formatYen,
  openingHours,
  rangePhotos,
  shootingRange,
  shootingRangePlaceId,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
  ticketFlow,
  visitInfo,
  youthPrograms,
} from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { FaqList } from '../_components/faq-list';
import { BeamRifleTotalTable } from '../_components/fee-tables';
import { InfoList, type InfoItem } from '../_components/info-list';
import { JsonLd } from '../_components/json-ld';
import { hasPhoto, PhotoSlot } from '../_components/photo-slot';
import { RangeCalendar } from '../_components/range-calendar';
import { RangeHeader } from '../_components/range-header';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { RangeStatusPanel } from '../_components/range-status';
import { StepList } from '../_components/step-list';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import {
  figures,
  inlineLink,
  noteList,
  pageContainer,
  prose,
  sectionStack,
  subHeading,
  tableHead,
  textLink,
} from '../_lib/styles';

const eligibility = openingHours.beamRifle.eligibility;
/**
 * 体験1時間の料金（レンタル料込み）。市外から訪れる人が払う料金を先に出し、市内の料金を添える
 *
 * 市内の料金だけを「〜から」と書くと、市外から来る人には実際の額より安く見える。
 */
const { adult: adultTotal, child: childTotal } = familyExample;
const nonResidentFees = `大人${formatYen(adultTotal.nonResident)}・小中学生${formatYen(childTotal.nonResident)}`;
const residentFees = `大人${formatYen(adultTotal.resident)}・小中学生${formatYen(childTotal.resident)}`;
const title = `ビームライフル射撃体験【神奈川県横須賀市】予約不要・${eligibility}`;
const description = `神奈川県横須賀市の${shootingRange.name}では、銃の所持許可がなくてもビームライフルで射撃体験ができます。予約不要、${eligibility}、受付${beamRifleHoursLabel}。1時間、係員が説明・指導し、座って台に載せて撃てます。料金は1時間・レンタル料込みで${nonResidentFees}（横須賀市内の方は${residentFees}）。`;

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

/**
 * 体験の要点。項目名と短い答えを先に見せる
 *
 * 料金は緑の面の中でいちばん大きく出すので、ここには含めない（ExperienceOverview の先頭に置く）。
 */
const keyFacts: InfoItem[] = [
  {
    label: '対象',
    answer: eligibility,
    children: '銃の所持許可は要りません。小学生だけでも利用でき、保護者の付き添いやご家族の見学もできます。',
  },
  {
    label: '受付時間',
    answer: beamRifleHoursLabel,
    children: `${openingHours.closedDay}休場（${openingHours.closedDayNote}）。`,
  },
  { label: '体験時間', answer: '1時間', children: '係員が説明・指導します。' },
  {
    label: '予約',
    answer: '不要',
    children: (
      <>
        大会などで休止する日があります。
        <a href="#dates" className="underline decoration-white/60 underline-offset-[0.2em] hover:decoration-white">
          体験できる日
        </a>
        をご確認ください。
      </>
    ),
  },
  { label: '車椅子', answer: '射座まで入って射撃できます' },
];

/** 料金の区分と金額。市外から訪れる人が払う額を大きく出す */
const overviewFees = [
  { label: '大人', amount: adultTotal.nonResident },
  { label: '小中学生', amount: childTotal.nonResident },
];

/** 体験でできること（協会に確認、2026-12-05）。時間と指導は概要の表にあるので、ここには書かない */
const experienceText = `${beamRifleExperience.seated}。${beamRifleExperience.score}。${beamRifleExperience.record}。標的は${facility.targets[1]}です。`;

const steps = [
  {
    title: '利用券の購入',
    body: `${ticketFlow.buy}。${ticketFlow.notAtReception}。ビームライフル体験の受付は${formatTime(openingHours.beamRifle.closes)}までです。`,
  },
  { title: '受付', body: `${ticketFlow.reception}。` },
  { title: '説明', body: '係員がビームライフルの使い方を説明します。' },
  { title: '射撃（1時間）', body: '係員の指導を受けながら射撃します。' },
  { title: 'お帰りの際', body: `${ticketFlow.leave}。` },
];

const preparation: InfoItem[] = [
  { label: '持ち物', answer: 'お支払い用の現金' },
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
      '弾の代わりに光線で標的をねらうライフルで、競技にも使われています。BB弾を使うエアガン（トイガン）とは別のものです。',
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
      .join('、')}です。`,
  },
  {
    question: 'ビームライフル体験に予約は必要ですか？',
    answer: `${visitInfo.reservation}。大会などで体験を休止する日があるので、来場前に「体験できる日」をご確認ください。`,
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
  { id: 'dates', label: '体験できる日' },
  { id: 'what', label: '体験の内容' },
  { id: 'steps', label: '当日の流れ' },
  { id: 'fees', label: '料金' },
  { id: 'preparation', label: '服装・持ち物' },
  { id: 'programs', label: '体験・教室・キッズ大会' },
  { id: 'faq', label: 'よくある質問' },
  { id: 'related', label: '関連情報' },
];

export default function BeamRiflePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <FAQSchema items={faqItems} />
      <RangeHeader current="beamRifle" lead={intro} toc={toc} />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="overview" title="体験の概要" band="green">
          <ExperienceOverview />
        </RangeSection>

        <RangeSection id="dates" title="体験できる日">
          <p className="mb-4 text-sm leading-relaxed text-stone-700">大会などで体験を休止する日・時間があります。</p>
          <div className="space-y-10">
            {/* 本日の欄は本文の幅いっぱいに置き、欄の中で本日の2項目と1週間の帯を左右に並べる（range-status.tsx） */}
            <RangeStatusPanel
              headingLevel={3}
              calendarHref="#dates-calendar"
              services={['beam', 'general']}
              focus="beam"
            />
            <div id="dates-calendar" className="scroll-mt-16">
              <RangeCalendar focus="beam" />
            </div>
          </div>
        </RangeSection>

        {/*
          写真があれば、幅 1024px 以上では文を左に大きく組み、写真（と説明）を右に並べる。
          写真がまだないあいだは空の列を置かず、文だけを読みやすい行の長さで組む
        */}
        <RangeSection id="what" title="体験の内容">
          {hasPhoto(rangePhotos.beamExperience, rangePhotos.beamScreen) ? (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
              <p className={`${prose} text-lg leading-[2] text-stone-800 sm:text-xl sm:leading-[2]`}>
                {experienceText}
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:pt-2">
                <PhotoSlot photo={rangePhotos.beamExperience} />
                <PhotoSlot photo={rangePhotos.beamScreen} />
              </div>
            </div>
          ) : (
            <p className={`${prose} max-w-[46rem] text-lg leading-[2] text-stone-800 sm:text-xl sm:leading-[2]`}>
              {experienceText}
            </p>
          )}
        </RangeSection>

        <RangeSection id="steps" title="当日の流れ" band>
          <StepList steps={steps} />
          <p className="mt-4 text-sm text-stone-700">
            ※駐車場や公園の入口から射撃場までの道順は
            <Link href={`${rangePages.access.href}#in-park`} className={inlineLink}>
              アクセス・駐車場
            </Link>
            をご覧ください。
          </p>
        </RangeSection>

        <RangeSection id="fees" title="料金">
          {/* 幅 1024px 以上では、1人ずつの表と親子の例を左右に並べる */}
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <BeamRifleTotalTable />
            <FamilyExample />
          </div>
          <ul className={noteList}>
            <li>
              施設利用料（1時間）とレンタル料（{formatYen(beamRifleRental.general)}、小中高生は
              {formatYen(beamRifleRental.student)}）の合計です。
            </li>
            <li>お支払いは券売機で、現金のみです。</li>
            <li>市内料金は、横須賀市内に在住・在勤・在学の方の料金です。</li>
            <li>{disabilityDiscount}。対象となる料金は射撃場にお問い合わせください。</li>
          </ul>
          <Link href={`${rangePages.guide.href}#fees`} className={`${textLink} mt-2 text-sm`}>
            施設利用料金の表（利用案内・料金）
          </Link>
        </RangeSection>

        <RangeSection id="preparation" title="服装・持ち物">
          <InfoList label="服装・持ち物・場内の設備" items={preparation} />
        </RangeSection>

        <RangeSection id="programs" title="体験・教室・キッズ大会の違い">
          {/* 2行の短い文なので、文節で折り返して2行の長さをそろえる（「できません」と「が、」の間で分かれない） */}
          <p className="mb-5 max-w-[42rem] text-sm leading-relaxed text-balance [word-break:auto-phrase] text-stone-800">
            対象の学年が違います。小学4年生のお子さまは、ビームライフル体験（{eligibility}
            ）はできませんが、ライフル射撃教室には申し込めます。
          </p>
          <ProgramTable />
        </RangeSection>

        <RangeSection id="faq" title="よくある質問" band>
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
          <ul className="divide-y divide-stone-200 border-y border-stone-200 border-t-stone-300" role="list">
            <RelatedItem
              title="ライフル射撃教室・キッズ大会"
              body="協会が開く教室（小学4年生〜中学3年生）と、中学2年生までが出場できるキッズ大会です。"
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
        </RangeSection>

        <RangeShare path={rangePages.beamRifle.href} title={title} />
      </div>
    </>
  );
}

/**
 * 体験の概要（施設の緑の面）。料金を大きく出し、対象・受付時間などを2列に並べる（幅 1024px 以上は料金を左の列に置く）
 *
 * 料金は市外から訪れる人が払う額を先に大きく出し、市内の料金を下に添える。一覧は「項目名：答え」の順に読み上げられる。
 * 射場の写真は、幅 768px 以上ではページの見出しの後ろにあるので、狭い画面でだけ一覧の下に置く。
 */
function ExperienceOverview() {
  return (
    <div className="grid gap-10">
      <ul
        aria-label="ビームライフル体験の概要"
        className="grid border-t border-white/40 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-12"
        role="list"
      >
        {/* 幅 1024px 以上では、料金を左の列に縦に大きく置き、残りの5項目を右の2列に並べる */}
        <li className="border-b border-white/25 pt-4 pb-6 sm:col-span-2 lg:col-span-1 lg:row-span-3">
          <p className="text-range-100 text-sm">
            料金<span className="sr-only">：</span>
          </p>
          <div className="mt-2">
            {/* 区分と金額を1行ずつ大きく組む。文字の並びと読み上げは「大人 1,470円・小中学生 930円」 */}
            {overviewFees.map((fee, index) => (
              <p key={fee.label} className="flex items-baseline gap-4 tabular-nums">
                {index > 0 && <span className="sr-only">・</span>}
                <span className="text-range-100 w-[5.5rem] shrink-0 text-base sm:text-lg">{fee.label} </span>
                <span
                  className={`${figures} text-[2.5rem] leading-[1.2] font-bold tracking-[0.02em] whitespace-nowrap sm:text-[3.25rem]`}
                >
                  {formatYen(fee.amount)}
                </span>
              </p>
            ))}
            <p className="text-range-50 mt-3 text-[0.9375rem] leading-relaxed">
              1時間・レンタル料込み（施設利用料とレンタル料の合計）。横須賀市内に在住・在勤・在学の方は、
              <span className="whitespace-nowrap">大人 {formatYen(adultTotal.resident)}</span>・
              <span className="whitespace-nowrap">小中学生 {formatYen(childTotal.resident)}</span>です。
            </p>
          </div>
        </li>
        {keyFacts.map(({ label, answer, children }, index) => (
          // 項目が奇数のときは、最後の項目を2列ぶんに広げて、各列の下端の罫線の高さをそろえる
          <li
            key={label}
            className={cn(
              'border-b border-white/25 py-4',
              index === keyFacts.length - 1 && keyFacts.length % 2 === 1 && 'sm:col-span-2',
            )}
          >
            <p className="text-range-100 text-sm">
              {label}
              <span className="sr-only">：</span>
            </p>
            <div className="mt-1">
              <p className={`${figures} text-lg leading-snug font-bold sm:text-xl`}>{answer}</p>
              {children && <div className="text-range-50 mt-1 text-sm leading-relaxed">{children}</div>}
            </div>
          </li>
        ))}
      </ul>
      <RangePhoto />
    </div>
  );
}

/**
 * 射場の写真（体験の概要の一覧の下。幅 768px 未満だけ）。射撃場の写真から中央の射座を 2:1 に切り出したもの（hero-narrow）を、
 * 4:3 の枠で的の並ぶ辺りを見せる
 *
 * 最初の画面より下にあり、幅 768px 以上では出さない（隠した遅延読み込みの画像は読み込まれない）ので、遅延読み込みにする。
 */
function RangePhoto() {
  const { heroImage } = shootingRange;
  return (
    <picture className="block aspect-[4/3] bg-white/10 md:hidden">
      <source type="image/avif" srcSet={`${heroImage.narrow.avif} ${heroImage.narrow.width}w`} sizes="100vw" />
      <source type="image/webp" srcSet={`${heroImage.narrow.webp} ${heroImage.narrow.width}w`} sizes="100vw" />
      <Image
        src={heroImage.jpg}
        alt={heroImage.alt}
        width={heroImage.width}
        height={heroImage.height}
        loading="lazy"
        className="h-full w-full object-cover object-[50%_70%]"
      />
    </picture>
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
    <li className="py-5">
      <h3 className={subHeading}>{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-stone-700">{body}</p>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={`${textLink} text-sm`}>
          {label}
          <ExternalLinkIcon className="h-4 w-4 shrink-0" />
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

/**
 * 親子で体験するときの合計額の例。料金表から計算するので、改定しても表と食い違わない
 *
 * 市内料金・市外料金は人ごとに決まるので、2人とも市内・2人とも市外の場合を示す。
 */
function FamilyExample() {
  const { adult, child, resident, nonResident } = familyExample;
  const rows = [
    { area: '2人とも市内料金', total: resident, adult: adult.resident, child: child.resident },
    { area: '2人とも市外料金', total: nonResident, adult: adult.nonResident, child: child.nonResident },
  ];
  return (
    <div className="max-w-xl">
      <table className="w-full border-collapse text-sm tabular-nums">
        <caption className="pb-3 text-left font-bold [word-break:auto-phrase] text-stone-900">
          例：大人1人と小学生1人が、それぞれ1時間体験する場合
        </caption>
        <thead>
          <tr className="border-b border-stone-400">
            <th scope="col" className={`${tableHead} pl-0 text-left`}>
              区分
            </th>
            <th scope="col" className={`${tableHead} text-right`}>
              2人の合計
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 border-b border-stone-200">
          {rows.map((row) => (
            <tr key={row.area}>
              <th scope="row" className="py-3.5 pr-3 text-left font-normal text-stone-700">
                {row.area}
              </th>
              <td className="px-3 py-3.5 text-right">
                <span className={`${figures} block text-xl font-bold text-stone-900 sm:text-2xl`}>
                  {formatYen(row.total)}
                </span>
                <span className="block text-xs text-stone-700">
                  大人 {formatYen(row.adult)}＋小学生 {formatYen(row.child)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-relaxed text-stone-700">
        市内料金・市外料金は、1人ずつ在住・在勤・在学で決まります。
      </p>
    </div>
  );
}

/** 一般体験・定期教室・キッズ大会を、対象・申込方法・開催日で見比べる表 */
function ProgramTable() {
  const links: Record<(typeof youthPrograms)[number]['key'], { href: string; label: string }> = {
    experience: { href: '#dates', label: '体験できる日' },
    class: { href: '/competitions/rifle-shooting-class', label: '教室の案内' },
    kids: { href: '/competitions/rifle-shooting-class', label: 'キッズ大会の要項' },
  };
  const link = (key: (typeof youthPrograms)[number]['key']) =>
    links[key].href.startsWith('#') ? (
      <a href={links[key].href} className={inlineLink}>
        {links[key].label}
      </a>
    ) : (
      <Link href={links[key].href} className={inlineLink}>
        {links[key].label}
      </Link>
    );
  return (
    <div>
      {/* 狭い画面では表を横に流さず、制度ごとに縦に並べる（対象を先に読める） */}
      <ul className="divide-y divide-stone-200 border-y border-stone-200 border-t-stone-300 sm:hidden">
        {youthPrograms.map((program) => (
          <li key={program.key} className="py-4">
            <h3 className="font-bold text-stone-900">{program.name}</h3>
            <dl className="mt-2 grid grid-cols-[4.5rem_1fr] gap-x-2 gap-y-1.5 text-sm">
              <dt className="text-stone-600">対象</dt>
              <dd className="font-bold text-stone-900">{program.target}</dd>
              <dt className="text-stone-600">申込方法</dt>
              <dd className="text-stone-800">
                {program.application}
                {'note' in program && <span className="mt-0.5 block text-xs text-stone-700">{program.note}</span>}
              </dd>
              <dt className="text-stone-600">開催日</dt>
              <dd className="text-stone-800">
                {program.schedule}
                <span className="mt-0.5 block">{link(program.key)}</span>
              </dd>
            </dl>
          </li>
        ))}
      </ul>
      <table className="hidden w-full border-collapse text-sm [word-break:auto-phrase] sm:table">
        <caption className="sr-only">ビームライフル体験・ライフル射撃教室・キッズ大会の対象・申込方法・開催日</caption>
        <thead>
          <tr className="border-b border-stone-400 text-left">
            <th scope="col" className={`${tableHead} w-[10rem] pt-0 pl-0`}>
              制度
            </th>
            <th scope="col" className={`${tableHead} w-[8rem] pt-0`}>
              対象
            </th>
            <th scope="col" className={`${tableHead} pt-0`}>
              申込方法
            </th>
            <th scope="col" className={`${tableHead} pt-0`}>
              開催日
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 border-b border-stone-200 align-top">
          {youthPrograms.map((program) => (
            <tr key={program.key}>
              <th scope="row" className="py-3.5 pr-3 text-left font-bold text-stone-900">
                {program.name}
              </th>
              <td className="px-3 py-3.5 font-bold text-stone-900">{program.target}</td>
              <td className="px-3 py-3.5 text-stone-800">
                {program.application}
                {'note' in program && <span className="mt-1 block text-xs text-stone-700">{program.note}</span>}
              </td>
              <td className="px-3 py-3.5 text-stone-800">
                {program.schedule}
                <span className="mt-1 block">{link(program.key)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-relaxed text-stone-700">
        教室・キッズ大会の申込先：射撃場（電話・FAX{' '}
        <a href={`tel:${shootingRange.telephone}`} className={`${inlineLink} whitespace-nowrap tabular-nums`}>
          {shootingRange.telephone}
        </a>
        、メール{' '}
        <a href={`mailto:${shootingRange.email}`} className={`${inlineLink} break-all`}>
          {shootingRange.email}
        </a>
        ）
      </p>
    </div>
  );
}
