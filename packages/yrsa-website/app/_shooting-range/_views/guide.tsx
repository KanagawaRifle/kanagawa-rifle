import Link from 'next/link';

import { FAQSchema, type FAQItem } from '@/components';
import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';
import {
  accessSummary,
  airGunPermit,
  barrierFree,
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
import { createRangeMetadata, rangePageJsonLd } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { figures, inlineLink, noteList, pageContainer, sectionStack, subHeading } from '../_lib/styles';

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
 * 利用案内のページの文（言語ごと）
 *
 * title・description: ビームライフル体験は体験のページ（_views/beam-rifle.tsx）の題にあるので、ここの題には入れない
 * （同じ語で2ページが検索結果を取り合わない）。料金は市外の料金を先に出す（市内の料金だけを「〜から」と書くと、
 * 市外から来る人には実際の額の半分に見える）。
 *
 * faqGroups: よくある質問（分類ごと）。ビームライフル体験についての質問は、体験のページに載せる。同じ質問を2ページに載せない。
 *
 * toc: 料金・時間を先に、読み込みの重いカレンダーは後ろに置く。
 * ビームライフル体験・団体利用は、利用者ごとの節を設けず、開場時間の表の行で時間の違いを示す。
 *
 * beforeVisit: ご来場の前の案内。施設の利用案内の表のように、項目名と短い答えを先に見せる。
 *
 * 日本語の文は lib/shooting-range.ts の文から組み立て、英語の文は同じ数（時刻・料金・台数）を lib/range-info.ts の英語の文に埋め込む。
 * 公園のホームページは日本語だけなので、英語のリンクには「（Japanese）」と書き、hrefLang="ja" を付ける。
 */
function guideText(locale: Locale) {
  const pages = rangePages[locale];
  if (locale === 'ja') {
    /** 1時間あたりの料金の文章表現（0円は「無料」） */
    const hourlyFeeText = (amount: number) => (amount === 0 ? '無料' : `1時間${formatYen(amount)}`);
    const rentalText = `${formatYen(beamRifleRental.general)}（小中高生は${formatYen(beamRifleRental.student)}）`;
    const groupHours = `${formatTime(openingHours.group.opens)}〜${formatTime(openingHours.group.closes)}`;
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
                (fee) =>
                  `${fee.category}は市内${hourlyFeeText(fee.resident)}、市外${hourlyFeeText(fee.nonResident)}です。`,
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
            <Link href={`${pages.access.href}#barrier-free`} className={inlineLink}>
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
            <Link href={pages.news.href} className={inlineLink}>
              お知らせ
            </Link>
            に載せます。
          </>
        ),
      },
    ];
    return {
      title: '料金・営業時間・利用方法【くりはま花の国エアライフル射撃場】',
      description: `${shootingRange.name}（神奈川県横須賀市）の料金・営業時間・利用方法。大人1時間${formatYen(hourlyFees[0].nonResident)}（横須賀市内の方は${formatYen(hourlyFees[0].resident)}）、${openingHoursLabel}、${openingHours.closedDay.replace('毎週', '')}休場。予約不要、お支払いは現金のみ。銃の所持許可がなくても${openingHours.beamRifle.eligibility}ならビームライフルで射撃体験ができます。`,
      ogImage: { title: '利用案内', subtitle: '営業時間・料金・利用方法' },
      service: {
        name: 'エアライフル射撃場利用',
        resident: (category: string) => `${category}（1時間・市内）`,
        nonResident: (category: string) => `${category}（1時間・市外）`,
        rental: 'ビームライフルレンタル',
        rentalStudent: 'ビームライフルレンタル（小中高生）',
      },
      faqGroups,
      toc: [
        { id: 'hours', label: '開場時間・休場日' },
        { id: 'fees', label: '利用料金' },
        { id: 'before-visit', label: 'ご来場の前に' },
        { id: 'flow', label: 'ご利用の流れ' },
        { id: 'facility', label: '施設・設備' },
        { id: 'schedule', label: '利用カレンダー' },
        { id: 'faq', label: 'よくある質問' },
      ],
      flowSteps: [
        { title: '利用券の購入', body: ticketFlowText('ja').buy },
        { title: '受付', body: ticketFlowText('ja').reception },
        { title: 'お帰りの際', body: ticketFlowText('ja').leave },
      ],
      beforeVisit,
      hours: {
        title: '開場時間・休場日',
        caption: '開場時間の詳細',
        open: '開場時間',
        lastEntry: <span className="ml-2 text-stone-600">（最終受付 {formatTime(openingHours.lastEntry)}）</span>,
        beamRifle: 'ビームライフル体験',
        beamRifleNote: <span className="ml-2 text-stone-600">（初心者の受付時間）</span>,
        beamRifleDetail: (
          <span className="mt-1 block text-stone-700">
            {openingHours.beamRifle.eligibility}。1時間、係員が説明・指導します。詳しくは
            <Link href={pages.beamRifle.href} className={inlineLink}>
              ビームライフル射撃体験
            </Link>
            をご覧ください。
          </span>
        ),
        group: '団体利用',
        groupHours,
        groupDetail: (telephone: React.ReactNode) => (
          <span className="mt-1 block text-stone-700">
            人数・日時は、事前に射撃場（
            {telephone}
            ）へお問い合わせください。
          </span>
        ),
        closed: '休場日',
        closedDetail: '月曜日が祝日の場合は開場し、祝日明けの最初の平日が休場日になります。',
      },
      fees: {
        title: '利用料金',
        footer: <>ビームライフル利用は別途レンタル料{rentalText}がかかります。</>,
        notes: [
          <li key="resident">市内料金は、横須賀市内に在住・在勤・在学の方の料金です。</li>,
          <li key="discount">{disabilityDiscount}。対象となる料金は射撃場にお問い合わせください。</li>,
          <li key="total">
            レンタル料を含めた体験1時間の合計は、
            <Link href={`${pages.beamRifle.href}#fees`} className={inlineLink}>
              ビームライフル射撃体験の料金
            </Link>
            にあります。
          </li>,
        ],
      },
      beforeVisitTitle: 'ご来場の前に',
      flow: {
        title: 'ご利用の流れ',
        note: (
          <p className="mt-4 text-sm text-stone-700">
            駐車場や公園の入口から射撃場までは
            <Link href={`${pages.access.href}#in-park`} className={inlineLink}>
              アクセス・駐車場
            </Link>
            をご覧ください。
          </p>
        ),
      },
      facilityTitle: '施設・設備',
      scheduleTitle: '利用カレンダー',
      faq: {
        title: 'よくある質問',
        note: (
          <p className="mt-6 text-sm text-stone-700">
            ビームライフル体験についてのご質問は、
            <Link href={`${pages.beamRifle.href}#faq`} className={inlineLink}>
              ビームライフル射撃体験のよくある質問
            </Link>
            をご覧ください。
          </p>
        ),
      },
    };
  }

  const info = rangeInfo[locale];
  const yen = info.formatYen;
  /** 1時間あたりの料金の文章表現（0円は「free」） */
  const hourlyFeeText = (amount: number) => (amount === 0 ? 'free' : `${yen(amount)} per hour`);
  const rentalText = `${yen(beamRifleRental.general)} (${yen(beamRifleRental.student)} for elementary to high school students)`;
  const parkSiteJa = `${info.parkSiteLabel.replace(/^the /, '')} (Japanese)`;
  const faqGroups: { title: string; items: FAQItem[] }[] = [
    {
      title: 'Hours & closed days',
      items: [
        {
          question: 'What are the opening hours?',
          answer: `The range is open from ${formatTime(openingHours.opens)} to ${formatTime(openingHours.closes)}. Last entry is at ${info.hours.lastEntry}. Check-in for the beam rifle experience for beginners is from ${formatTime(openingHours.beamRifle.opens)} to ${formatTime(openingHours.beamRifle.closes)}.`,
        },
        {
          question: 'When is the range closed?',
          answer: `The range is closed on Mondays. If Monday is a national holiday, the range is open and closes on the first weekday after the holiday instead. It is also closed during the ${info.hours.yearEndClosure}.`,
        },
        {
          question: 'Does the range close because of the weather?',
          answer: `${info.visitInfo.closure}. Temporary closures and restrictions for competitions are posted on the range's Notices page.`,
        },
      ],
    },
    {
      title: 'Fees & payment',
      items: [
        {
          question: 'How much does it cost?',
          answer: `${hourlyFees
            .map(
              (fee, index) =>
                `${info.feeCategories[index]}: ${hourlyFeeText(fee.resident)} at the Yokosuka rate, ${hourlyFeeText(fee.nonResident)} otherwise. `,
            )
            .join(
              '',
            )}The Yokosuka rate is for people who live, work or study in Yokosuka. If you use a beam rifle, there is an additional rental fee of ${rentalText}.`,
        },
        {
          question: 'How do I pay?',
          answer: `${info.visitInfo.payment}. ${info.visitInfo.ticket}.`,
        },
        {
          question: 'Is there a discount for disability certificate holders?',
          answer: `Yes. ${info.disabilityDiscount}. Please ask the range which fees are covered.`,
        },
      ],
    },
    {
      title: 'Using the range',
      items: [
        {
          // 一般練習を使える人の条件。体験のページの「体験・教室の違い」と同じ内容（lib/range-info.ts の airGunPermit）
          question: 'Do I need a license to shoot an air rifle or air pistol?',
          answer: `Yes. ${info.airGunPermit.requirement}. ${info.airGunPermit.procedure}. If you do not have a gun license, you can try beam rifle shooting (${info.hours.beamEligibility}).`,
        },
        {
          question: 'Do I need a reservation?',
          answer: `${info.visitInfo.reservation}. However, the range cannot be used on some days because of competitions and other events, so please check the range calendar before you come.`,
        },
        {
          question: 'Can groups use the range?',
          answer: `Groups can use the range during ${info.hours.group}. Please contact the range about the number of people and the date and time.`,
        },
        {
          question: 'Can I watch?',
          answer: `Yes. ${info.visitInfo.observation}.`,
        },
        {
          question: 'Is there a dress code or a rule about shoes?',
          answer: `${info.visitInfo.dress}. ${info.visitInfo.food}.`,
        },
        {
          question: 'Can wheelchair users use the range?',
          answer: `Yes. ${info.visitInfo.wheelchair}. ${info.barrierFree.parking}. ${info.barrierFree.route}. ${info.barrierFree.ticketMachine}. ${info.barrierFree.toilet}. ${info.barrierFree.carer}. ${info.barrierFree.parkPath}.`,
        },
        {
          question: 'Can I get pellets and target paper at the range?',
          answer: `Yes. ${info.facility.supplies} at the range.`,
        },
        {
          question: 'Can I use a beam pistol?',
          answer: `There is ${facility.beamPistol.lanes} firing point for beam pistols. However, beam pistols are not available for rental.`,
        },
        {
          question: 'Can I use airsoft guns (toy guns that fire BB pellets)?',
          answer:
            'No. This is an air gun range under the Firearms and Swords Control Law, and toy guns that fire BB pellets cannot be used. If you do not have a gun, you can try beam rifle shooting.',
        },
      ],
    },
    {
      title: 'Location & parking',
      items: [
        {
          question: 'Where is the range?',
          answer: `It is inside ${info.park}, ${info.address}. It is ${info.accessSummary.transit}, then a ${info.accessSummary.busStopWalk}.`,
        },
        {
          question: 'Is there parking?',
          answer: `Yes. ${info.parkingNote} ${info.facility.overflow} is the park's paid parking lot. For fees and current arrangements, check the access and news pages of the Kurihama Flower Park website (in Japanese).`,
        },
      ],
    },
  ];
  const beforeVisit: InfoItem[] = [
    {
      label: 'Reservations',
      answer: 'Not needed',
      children: (
        <>
          The range cannot be used on some days because of competitions and other events. Please check the{' '}
          <a href="#schedule" className={inlineLink}>
            range calendar
          </a>
          .
        </>
      ),
    },
    {
      label: 'Payment',
      answer: 'Cash only',
      children: `Buy a ticket from the ticket machine. ${info.visitInfo.ticket}.`,
    },
    { label: 'Children', answer: info.hours.beamEligibility, children: `${info.visitInfo.children}.` },
    { label: 'Watching', answer: 'Welcome' },
    { label: 'Dress & shoes', answer: 'No dress code', children: 'You can keep your outdoor shoes on.' },
    { label: 'Food & drink', answer: 'Allowed inside' },
    {
      label: 'Wheelchairs',
      answer: 'You can go to the firing point and shoot',
      children: (
        <>
          {`You can get all the way to the firing point. The range parking lot has ${facility.parking.accessible} accessible space at the near end, and there is a wheelchair-accessible toilet. There are no steps from the parking lot to the firing points (there is a slope). For details, see the `}
          <Link href={`${pages.access.href}#barrier-free`} className={inlineLink}>
            accessibility information
          </Link>
          .
        </>
      ),
    },
    { label: 'Climate', answer: 'Heated and air-conditioned' },
    { label: 'Pellets & target paper', answer: 'Available at the range' },
    {
      label: 'Temporary closures',
      answer: 'The range may close, for example in bad weather',
      children: (
        <>
          Closures are posted on the{' '}
          <a href={parkLinks.official} target="_blank" rel="noopener noreferrer" hrefLang="ja" className={inlineLink}>
            {parkSiteJa}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>{' '}
          and in this website&apos;s{' '}
          <Link href={pages.news.href} className={inlineLink}>
            Notices
          </Link>
          .
        </>
      ),
    },
  ];
  return {
    title: 'Fees, Hours and How to Use the Range | Kurihama Flower Park Air Rifle Range',
    description: `Fees, opening hours and how to use the ${info.name} in Yokosuka, Kanagawa. Adults ${yen(hourlyFees[0].nonResident)} per hour (${yen(hourlyFees[0].resident)} for people who live, work or study in Yokosuka), open ${info.hours.open}, closed on Mondays. No reservation needed; cash only. Without a gun license, anyone from 5th grade up can try beam rifle shooting.`,
    ogImage: { title: 'Guide & Fees', subtitle: 'Hours, fees and how to use the range' },
    service: {
      name: 'Air rifle range use',
      resident: (category: string) => `${category} (1 hour, Yokosuka rate)`,
      nonResident: (category: string) => `${category} (1 hour, standard rate)`,
      rental: 'Beam rifle rental',
      rentalStudent: 'Beam rifle rental (elementary to high school students)',
    },
    faqGroups,
    toc: [
      { id: 'hours', label: 'Hours & closed days' },
      { id: 'fees', label: 'Fees' },
      { id: 'before-visit', label: 'Before you visit' },
      { id: 'flow', label: 'How it works' },
      { id: 'facility', label: 'Facilities' },
      { id: 'schedule', label: 'Range calendar' },
      { id: 'faq', label: 'FAQ' },
    ],
    flowSteps: [
      { title: 'Buy a ticket', body: ticketFlowText('en').buy },
      { title: 'Reception', body: ticketFlowText('en').reception },
      { title: 'When you leave', body: ticketFlowText('en').leave },
    ],
    beforeVisit,
    hours: {
      title: 'Hours & closed days',
      caption: 'Opening hours and closed days',
      open: 'Opening hours',
      lastEntry: <span className="ml-2 text-stone-600">(last entry {info.hours.lastEntry})</span>,
      beamRifle: 'Beam rifle experience',
      beamRifleNote: <span className="ml-2 text-stone-600">(check-in for beginners)</span>,
      beamRifleDetail: (
        <span className="mt-1 block text-stone-700">
          {info.hours.beamEligibility}. Staff explain and coach you for 1 hour. For details, see{' '}
          <Link href={pages.beamRifle.href} className={inlineLink}>
            Beam Rifle Shooting Experience
          </Link>
          .
        </span>
      ),
      group: 'Groups',
      groupHours: info.hours.group,
      groupDetail: (telephone: React.ReactNode) => (
        <span className="mt-1 block text-stone-700">
          Please contact the range ({telephone}) in advance about the number of people and the date and time.
        </span>
      ),
      closed: 'Closed',
      closedDetail:
        'If Monday is a national holiday, the range is open and closes on the first weekday after the holiday instead.',
    },
    fees: {
      title: 'Fees',
      footer: <>Using a beam rifle costs an additional rental fee of {rentalText}.</>,
      notes: [
        <li key="resident">The Yokosuka rate is for people who live, work or study in Yokosuka.</li>,
        <li key="discount">{info.disabilityDiscount}. Please ask the range which fees are covered.</li>,
        <li key="total">
          The total for a 1-hour session including rental is listed under{' '}
          <Link href={`${pages.beamRifle.href}#fees`} className={inlineLink}>
            beam rifle experience fees
          </Link>
          .
        </li>,
      ],
    },
    beforeVisitTitle: 'Before you visit',
    flow: {
      title: 'How it works',
      note: (
        <p className="mt-4 text-sm text-stone-700">
          For the way from the parking lots and the park entrances to the range, see{' '}
          <Link href={`${pages.access.href}#in-park`} className={inlineLink}>
            Access & Parking
          </Link>
          .
        </p>
      ),
    },
    facilityTitle: 'Facilities',
    scheduleTitle: 'Range calendar',
    faq: {
      title: 'FAQ',
      note: (
        <p className="mt-6 text-sm text-stone-700">
          For questions about the beam rifle experience, see the{' '}
          <Link href={`${pages.beamRifle.href}#faq`} className={inlineLink}>
            beam rifle experience FAQ
          </Link>
          .
        </p>
      ),
    },
  };
}

/** ご利用の流れの3つの手順の文（言語ごと。lib/range-info.ts の ticketFlow） */
function ticketFlowText(locale: Locale) {
  const { ticketFlow } = rangeInfo[locale];
  const stop = locale === 'ja' ? '。' : '.';
  const space = locale === 'ja' ? '' : ' ';
  return {
    buy: `${ticketFlow.buy}${stop}${space}${ticketFlow.notAtReception}${stop}`,
    reception: `${ticketFlow.reception}${stop}`,
    leave: `${ticketFlow.leave}${stop}`,
  };
}

export function guideMetadata(locale: Locale) {
  const t = guideText(locale);
  return createRangeMetadata({
    locale,
    page: 'guide',
    title: t.title,
    description: t.description,
    ogImage: t.ogImage,
  });
}

/** 構造化データ。WebPage・射撃場の利用（料金の Offer）・射撃場（SportsActivityLocation）の順 */
function guideJsonLd(locale: Locale) {
  const t = guideText(locale);
  const info = rangeInfo[locale];
  const [webPage, place] = rangePageJsonLd({
    locale,
    page: 'guide',
    name: t.title,
    description: t.description,
  })['@graph'];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      webPage,
      {
        '@type': 'Service',
        name: t.service.name,
        provider: { '@id': shootingRangePlaceId },
        offers: [
          ...hourlyFees.flatMap((fee, index) => [
            hourlyOffer(t.service.resident(info.feeCategories[index]!), fee.resident),
            hourlyOffer(t.service.nonResident(info.feeCategories[index]!), fee.nonResident),
          ]),
          {
            '@type': 'Offer',
            name: t.service.rental,
            price: String(beamRifleRental.general),
            priceCurrency: 'JPY',
          },
          {
            '@type': 'Offer',
            name: t.service.rentalStudent,
            price: String(beamRifleRental.student),
            priceCurrency: 'JPY',
          },
        ],
      },
      place,
    ],
  };
}

export function GuideView({ locale }: { locale: Locale }) {
  const t = guideText(locale);
  const info = rangeInfo[locale];
  const pages = rangePages[locale];
  const faqItems = t.faqGroups.flatMap((group) => group.items);
  return (
    <>
      <JsonLd data={guideJsonLd(locale)} />
      <FAQSchema items={faqItems} />
      <RangeHeader locale={locale} current="guide" toc={t.toc} />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="hours" title={t.hours.title}>
          {/* 表と「本日の利用案内」を横に並べるのは、表の答えの列に幅が取れる 1280px 以上だけにする */}
          <div className="grid gap-10 xl:grid-cols-[1fr_minmax(0,22rem)] xl:items-start">
            <div>
              <FactTable caption={t.hours.caption}>
                <FactRow label={t.hours.open}>
                  <span className={timeValue}>{info.hours.open}</span>
                  {t.hours.lastEntry}
                </FactRow>
                <FactRow label={t.hours.beamRifle}>
                  <span className={timeValue}>{info.hours.beamRifle}</span>
                  {t.hours.beamRifleNote}
                  {t.hours.beamRifleDetail}
                </FactRow>
                <FactRow label={t.hours.group}>
                  <span className={timeValue}>{t.hours.groupHours}</span>
                  {t.hours.groupDetail(
                    <a
                      href={`tel:${shootingRange.telephone}`}
                      className={`${inlineLink} whitespace-nowrap tabular-nums`}
                    >
                      {shootingRange.telephone}
                    </a>,
                  )}
                </FactRow>
                <FactRow label={t.hours.closed}>
                  <span className={timeValue}>{info.hours.closedDay}</span>
                  <span className="mt-1 block text-stone-700">{t.hours.closedDetail}</span>
                  <span className="mt-1 block">{info.hours.yearEndClosure}</span>
                </FactRow>
              </FactTable>
              <p className="mt-3 text-sm text-stone-700">{info.hours.busy}</p>
            </div>
            <RangeStatusPanel locale={locale} headingLevel={3} calendarHref="#schedule" />
          </div>
        </RangeSection>

        <RangeSection id="fees" title={t.fees.title} band>
          {/*
            幅 1024px 以上では、料金表の右に補足を置く（表の右に空きを残さない）。補足は表の題と上端をそろえる
            （下端にそろえると、表の下の注記の分だけ補足が表の途中に浮いて見えた。2026-12-07）
          */}
          <div className="grid gap-x-16 lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:items-start">
            <HourlyFeeTable locale={locale} footer={t.fees.footer} />
            <ul className={`${noteList} lg:mt-0`}>{t.fees.notes}</ul>
          </div>
        </RangeSection>

        <RangeSection id="before-visit" title={t.beforeVisitTitle}>
          <InfoList locale={locale} label={t.beforeVisitTitle} items={t.beforeVisit} />
        </RangeSection>

        <RangeSection id="flow" title={t.flow.title}>
          <StepList steps={t.flowSteps} />
          {t.flow.note}
        </RangeSection>

        {/* 設備・駐車場・沿革などの表。施設トップは短い紹介文だけにし、表はここに置く（薄い灰色の面。前後の節は白） */}
        <RangeSection id="facility" title={t.facilityTitle} band>
          <FacilityTables locale={locale} />
        </RangeSection>

        <RangeSection id="schedule" title={t.scheduleTitle}>
          <LazyRangeCalendar locale={locale} />
        </RangeSection>

        <RangeSection id="faq" title={t.faq.title} band>
          <div className="space-y-10">
            {t.faqGroups.map((group) => (
              <div key={group.title}>
                <h3 className={`${subHeading} border-b border-stone-300 pb-2`}>{group.title}</h3>
                <FaqList items={group.items} flush={false} />
              </div>
            ))}
          </div>
          {t.faq.note}
        </RangeSection>

        <PhotoCredits locale={locale} photos={[headPhotos.guide.photo]} />

        <RangeShare locale={locale} path={pages.guide.href} title={t.title} />
      </div>
    </>
  );
}
