import Link from 'next/link';

import { FAQSchema, type FAQItem } from '@/components';
import type { Locale } from '@/lib/i18n';
import { provisionalPhotos } from '@/lib/provisional-photos';
import { rangeInfo } from '@/lib/range-info';
import {
  airGunPermit,
  beamRifleRental,
  beamRifleTotals,
  facility,
  familyExample,
  formatTime,
  openingHours,
  rangePhotos,
  shootingRange,
  shootingRangePlaceId,
} from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { FaqList } from '../_components/faq-list';
import { BeamRifleTotalTable } from '../_components/fee-tables';
import { InfoList, type InfoItem } from '../_components/info-list';
import { JsonLd } from '../_components/json-ld';
import { MoreLink } from '../_components/more-link';
import { hasPhoto, PhotoSlot } from '../_components/photo-slot';
import { RangeCalendar } from '../_components/range-calendar';
import { headPhotos, RangeHeader } from '../_components/range-header';
import { PhotoCredits, PhotoFigure } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { RangeStatusPanel } from '../_components/range-status';
import { StepList } from '../_components/step-list';
import { createRangeMetadata, rangePageJsonLd } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import {
  figures,
  inlineLink,
  noteList,
  pageContainer,
  prose,
  sectionAnchor,
  sectionStack,
  subHeading,
  tableHead,
} from '../_lib/styles';

/**
 * 体験1時間の料金（レンタル料込み）。市外から訪れる人が払う料金を先に出し、市内の料金を添える
 *
 * 市内の料金だけを「〜から」と書くと、市外から来る人には実際の額より安く見える。
 */
const { adult: adultTotal, child: childTotal } = familyExample;

/** 体験の受付の終わりの時刻（「15:00」） */
const beamCloses = formatTime(openingHours.beamRifle.closes);

type ProgramKey = (typeof rangeInfo)['ja']['youthPrograms'][number]['key'];

/**
 * ビームライフル体験のページの文（言語ごと）
 *
 * 日本語の文は、言語に分ける前のページと同じ（テストが文を確かめている）。英語の文は同じ意味に書き、料金・時刻・対象は
 * 同じ lib/shooting-range.ts から埋め込む（rangeInfo）。
 *
 * - keyFacts: 体験の要点。項目名と短い答えを先に見せる。料金はピンクの面の中でいちばん大きく出すので、ここには含めない
 *   （ExperienceOverview の先頭に置く）
 * - overviewFees: 料金の区分と金額。市外から訪れる人が払う額を大きく出す
 * - experienceText: 体験でできること（協会に確認、2026-12-05）。時間と指導は概要の表にあるので、ここには書かない
 * - faqItems: ビームライフル体験についての質問。射撃場全般の質問は利用案内のページにある
 * - intro: 冒頭の説明。対象・時間・料金は直後の表に任せ、ここではビームライフルが何かだけを述べる
 */
function beamRifleText(locale: Locale) {
  const info = rangeInfo[locale];
  const yen = info.formatYen;
  const eligibility = info.hours.beamEligibility;
  const hours = info.hours.beamRifle;
  if (locale === 'ja') {
    const nonResidentFees = `大人${yen(adultTotal.nonResident)}・小中学生${yen(childTotal.nonResident)}`;
    const residentFees = `大人${yen(adultTotal.resident)}・小中学生${yen(childTotal.resident)}`;
    return {
      yen,
      title: `ビームライフル射撃体験【神奈川県横須賀市】予約不要・${eligibility}`,
      description: `神奈川県横須賀市の${info.name}では、銃の所持許可がなくてもビームライフルで射撃体験ができます。予約不要、${eligibility}、受付${hours}。1時間、係員が説明・指導し、座って台に載せて撃てます。料金は1時間・レンタル料込みで${nonResidentFees}（横須賀市内の方は${residentFees}）。`,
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
      keyFacts: [
        {
          label: '対象',
          answer: eligibility,
          children: '銃の所持許可は要りません。小学生だけでも利用でき、保護者の付き添いやご家族の見学もできます。',
        },
        {
          label: '受付時間',
          answer: hours,
          children: `${info.hours.closedDay}休場（${info.hours.closedDayNote}）。`,
        },
        { label: '体験時間', answer: '1時間', children: '係員が説明・指導します。' },
        {
          label: '予約',
          answer: '不要',
          children: (
            <>
              大会などで休止する日があります。
              <a href="#dates" className={inlineLink}>
                体験できる日
              </a>
              をご確認ください。
            </>
          ),
        },
        { label: '車椅子', answer: '射座まで入って射撃できます' },
      ] satisfies InfoItem[],
      overviewFees: [
        { label: '大人', amount: adultTotal.nonResident },
        { label: '小中学生', amount: childTotal.nonResident },
      ],
      experienceText: `${info.beamRifleExperience.seated}。${info.beamRifleExperience.score}。${info.beamRifleExperience.record}。標的は${facility.targets[1]}です。`,
      steps: [
        {
          title: '利用券の購入',
          body: `${info.ticketFlow.buy}。${info.ticketFlow.notAtReception}。ビームライフル体験の受付は${beamCloses}までです。`,
        },
        { title: '受付', body: `${info.ticketFlow.reception}。` },
        { title: '説明', body: '係員がビームライフルの使い方を説明します。' },
        { title: '射撃（1時間）', body: '係員の指導を受けながら射撃します。' },
        { title: 'お帰りの際', body: `${info.ticketFlow.leave}。` },
      ],
      preparation: [
        { label: '持ち物', answer: 'お支払い用の現金' },
        { label: '服装・靴', answer: '指定はありません', children: '外履きのままお入りいただけます。' },
        { label: '飲食', answer: '場内で飲食できます' },
        { label: '冷暖房', answer: 'あり' },
      ] satisfies InfoItem[],
      faqItems: [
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
          answer: `はい。${info.visitInfo.beginner}。${info.beamRifleExperience.seated}。`,
        },
        {
          question: '何歳から体験できますか？小学生だけでも行けますか？',
          answer: `${eligibility}の方が体験できます。${info.visitInfo.children}。`,
        },
        {
          question: '体験の受付時間と所要時間を教えてください。',
          answer: `受付は${hours}で、体験は1時間です。${info.hours.closedDay}（${info.hours.closedDayNote}）と${info.hours.yearEndClosure}は休場です。`,
        },
        {
          question: '体験にはいくらかかりますか？',
          answer: `施設利用料（1時間）とレンタル料の合計で、${beamRifleTotals
            .map((total) => `${total.category}は市内${yen(total.resident)}・市外${yen(total.nonResident)}`)
            .join('、')}です。`,
        },
        {
          question: 'ビームライフル体験に予約は必要ですか？',
          answer: `${info.visitInfo.reservation}。大会などで体験を休止する日があるので、来場前に「体験できる日」をご確認ください。`,
        },
        {
          question: '得点は分かりますか？記録は持ち帰れますか？',
          answer: `はい。${info.beamRifleExperience.score}。${info.beamRifleExperience.record}。`,
        },
        {
          question: '何を持っていけばよいですか？',
          answer: `お支払い用の現金をお持ちください（券売機は現金のみです）。${info.visitInfo.dress}。`,
        },
      ] satisfies FAQItem[],
      service: {
        name: 'ビームライフル射撃体験',
        serviceType: '射撃体験',
        description: `銃の所持許可がなくても、ビームライフル（光線銃）で射撃を体験できます。${info.visitInfo.beginner}。`,
        areaServed: '神奈川県',
        audienceType: `${eligibility}の初心者`,
        offer: (index: number, resident: boolean) =>
          `${beamRifleTotals[index]!.category}（${resident ? '市内' : '市外'}・1時間・レンタル料込み）`,
      },
      intro: `ビームライフルは、弾の代わりに光線で標的をねらうライフルです。${info.name}では、銃の所持許可をお持ちでない方も、ビームライフルを借りて射撃を体験できます。`,
      toc: [
        { id: 'dates', label: '体験できる日' },
        { id: 'what', label: '体験の内容' },
        { id: 'steps', label: '当日の流れ' },
        { id: 'fees', label: '料金' },
        { id: 'preparation', label: '服装・持ち物' },
        { id: 'programs', label: '体験・教室・キッズ大会' },
        { id: 'faq', label: 'よくある質問' },
        { id: 'related', label: '関連情報' },
      ],
      sections: {
        overview: '体験の概要',
        dates: '体験できる日',
        what: '体験の内容',
        steps: '当日の流れ',
        fees: '料金',
        preparation: '服装・持ち物',
        programs: '体験・教室・キッズ大会の違い',
        faq: 'よくある質問',
        related: '関連情報',
      },
      datesNote: '大会などで体験を休止する日・時間があります。',
      stepsNote: (link: (label: string) => React.ReactNode) => (
        <>
          駐車場や公園の入口から射撃場までの道順は
          {link('アクセス・駐車場')}
          をご覧ください。
        </>
      ),
      feeNotes: [
        <>
          施設利用料（1時間）とレンタル料（{yen(beamRifleRental.general)}、小中高生は
          {yen(beamRifleRental.student)}）の合計です。
        </>,
        <>お支払いは券売機で、現金のみです。</>,
        <>市内料金は、横須賀市内に在住・在勤・在学の方の料金です。</>,
        <>{info.disabilityDiscount}。対象となる料金は射撃場にお問い合わせください。</>,
      ],
      feeTableLink: '施設利用料金の表（利用案内・料金）',
      preparationLabel: '服装・持ち物・場内の設備',
      programsNote: (
        <>
          対象の学年が違います。小学4年生のお子さまは、ビームライフル体験（{eligibility}
          ）はできませんが、ライフル射撃教室には申し込めます。
        </>
      ),
      faqNote: (link: (label: string) => React.ReactNode) => (
        <>
          開場時間・休場日・駐車場などについては、
          {link('利用案内・料金のよくある質問')}
          をご覧ください。
        </>
      ),
      related: [
        {
          title: 'ライフル射撃教室・キッズ大会',
          body: '協会が開く教室（小学4年生〜中学3年生）と、中学2年生までが出場できるキッズ大会です。',
          href: '/competitions/rifle-shooting-class',
          linkLabel: 'ライフル射撃教室・キッズ大会を見る',
        },
        {
          title: '月例会',
          body: 'この射撃場で毎月開く射撃大会です。',
          href: '/competitions/monthly',
          linkLabel: '月例会を見る',
        },
        {
          title: 'エアライフル・エアピストル',
          body: `${info.airGunPermit.requirement}。${info.airGunPermit.procedure}。`,
          href: airGunPermit.policeGuide.url,
          external: true,
          linkLabel: info.airGunPermit.policeGuideLabel,
        },
      ],
      overviewLabel: 'ビームライフル体験の概要',
      fee: '料金',
      labelSeparator: '：',
      feeSeparator: '・',
      overviewFeeNote: (
        <>
          1時間・レンタル料込み（施設利用料とレンタル料の合計）。横須賀市内に在住・在勤・在学の方は、
          <span className="whitespace-nowrap">大人 {yen(adultTotal.resident)}</span>・
          <span className="whitespace-nowrap">小中学生 {yen(childTotal.resident)}</span>です。
        </>
      ),
      family: {
        caption: '例：大人1人と小学生1人が、それぞれ1時間体験する場合',
        category: '区分',
        total: '2人の合計',
        resident: '2人とも市内料金',
        nonResident: '2人とも市外料金',
        breakdown: (adult: string, child: string) => `大人 ${adult}＋小学生 ${child}`,
        note: '市内料金・市外料金は、1人ずつ在住・在勤・在学で決まります。',
      },
      programs: {
        links: {
          experience: { href: '#dates', label: '体験できる日' },
          class: { href: '/competitions/rifle-shooting-class', label: '教室の案内' },
          kids: { href: '/competitions/rifle-shooting-class', label: 'キッズ大会の要項' },
        } satisfies Record<ProgramKey, { href: string; label: string }>,
        program: '制度',
        target: '対象',
        application: '申込方法',
        schedule: '開催日',
        caption: 'ビームライフル体験・ライフル射撃教室・キッズ大会の対象・申込方法・開催日',
        contacts: (telephone: React.ReactNode, email: React.ReactNode) => (
          <>
            教室・キッズ大会の申込先：射撃場（電話・FAX {telephone}
            、メール {email}）
          </>
        ),
      },
    };
  }
  const nonResidentFees = `adults ${yen(adultTotal.nonResident)}, elementary and junior high students ${yen(childTotal.nonResident)}`;
  const residentFees = `adults ${yen(adultTotal.resident)}, elementary and junior high students ${yen(childTotal.resident)}`;
  return {
    yen,
    title: 'Beam Rifle Shooting Experience in Yokosuka, Kanagawa: No Reservation Needed',
    description: `At the ${info.name} in Yokosuka, Kanagawa, you can try beam rifle shooting without a gun license. No reservation needed; open to ${eligibility}; check-in ${hours}. Staff explain and coach you for 1 hour, and you can shoot seated with the rifle on a stand. One hour including rental costs ${nonResidentFees} (for people in Yokosuka: ${residentFees}).`,
    keywords: [
      'beam rifle',
      'shooting experience Japan',
      'shooting experience Kanagawa',
      'shooting for kids',
      'things to do in Yokosuka',
      'Kurihama Flower Park',
    ],
    ogImage: { title: 'Beam Rifle Experience', subtitle: `No reservation, ${eligibility}` },
    keyFacts: [
      {
        label: 'Who',
        answer: eligibility,
        children:
          'No gun license needed. Elementary school children may come on their own, and parents may come with them or family may watch.',
      },
      {
        label: 'Check-in',
        answer: hours,
        children: `Closed on ${info.hours.closedDay} (${info.hours.closedDayNote}).`,
      },
      { label: 'Session', answer: '1 hour', children: 'Staff explain and coach you.' },
      {
        label: 'Reservation',
        answer: 'Not needed',
        children: (
          <>
            The experience is paused on some days for competitions and other events. Check the{' '}
            <a href="#dates" className={inlineLink}>
              available days
            </a>
            .
          </>
        ),
      },
      { label: 'Wheelchairs', answer: 'You can go to the firing point and shoot' },
    ] satisfies InfoItem[],
    overviewFees: [
      { label: 'Adults', amount: adultTotal.nonResident },
      { label: 'Children', amount: childTotal.nonResident },
    ],
    experienceText: `${info.beamRifleExperience.seated}. ${info.beamRifleExperience.score}. ${info.beamRifleExperience.record}. The targets are Koto Denshi beam targets.`,
    steps: [
      {
        title: 'Buy a ticket',
        body: `${info.ticketFlow.buy}. ${info.ticketFlow.notAtReception}. Beam rifle check-in closes at ${beamCloses}.`,
      },
      { title: 'Check in', body: `${info.ticketFlow.reception}.` },
      { title: 'Instructions', body: 'Staff show you how to use the beam rifle.' },
      { title: 'Shooting (1 hour)', body: 'You shoot with guidance from the staff.' },
      { title: 'When you leave', body: `${info.ticketFlow.leave}.` },
    ],
    preparation: [
      { label: 'What to bring', answer: 'Cash to pay' },
      { label: 'Clothes & shoes', answer: 'No dress code', children: 'You can keep your outdoor shoes on.' },
      { label: 'Food & drink', answer: 'You may eat and drink inside' },
      { label: 'Heating & cooling', answer: 'Yes' },
    ] satisfies InfoItem[],
    faqItems: [
      {
        question: 'Can I try shooting without owning a gun?',
        answer: `Yes. We lend you a beam rifle (a rifle that shoots a beam of light), so you can try shooting without a gun license. It is open to ${eligibility}.`,
      },
      {
        question: 'What is a beam rifle?',
        answer:
          'A rifle that aims at the target with a beam of light instead of a pellet. Beam rifles are also used in competitions. They are different from airsoft guns (toy guns) that fire BB pellets.',
      },
      {
        question: 'I have never shot before. Is that OK?',
        answer: `Yes. ${info.visitInfo.beginner}. ${info.beamRifleExperience.seated}.`,
      },
      {
        question: 'From what age can children take part? Can elementary school children come on their own?',
        answer: `It is open to ${eligibility}. ${info.visitInfo.children}.`,
      },
      {
        question: 'What are the check-in hours, and how long does it take?',
        answer: `Check-in is ${hours}, and a session lasts 1 hour. The range is closed on ${info.hours.closedDay} (${info.hours.closedDayNote}) and during the ${info.hours.yearEndClosure}.`,
      },
      {
        question: 'How much does it cost?',
        answer: `The facility fee (1 hour) plus the rental fee comes to: ${beamRifleTotals
          .map(
            (total, index) =>
              `${info.feeCategories[index]} ${yen(total.resident)} (Yokosuka rate) or ${yen(total.nonResident)} (standard rate)`,
          )
          .join('; ')}.`,
      },
      {
        question: 'Do I need a reservation for the beam rifle experience?',
        answer: `${info.visitInfo.reservation}. The experience is paused on some days for competitions and other events, so please check "Available days" before you come.`,
      },
      {
        question: 'Will I know my score? Can I take a record home?',
        answer: `Yes. ${info.beamRifleExperience.score}. ${info.beamRifleExperience.record}.`,
      },
      {
        question: 'What should I bring?',
        answer: `Please bring cash to pay (the ticket machine takes cash only). ${info.visitInfo.dress}.`,
      },
    ] satisfies FAQItem[],
    service: {
      name: 'Beam Rifle Shooting Experience',
      serviceType: 'Shooting experience',
      description: `Try shooting with a beam rifle (a rifle that shoots a beam of light), without a gun license. ${info.visitInfo.beginner}.`,
      areaServed: 'Kanagawa',
      audienceType: `Beginners, ${eligibility}`,
      offer: (index: number, resident: boolean) =>
        `${info.feeCategories[index]} (${resident ? 'Yokosuka rate' : 'standard rate'}, 1 hour, rental included)`,
    },
    intro: `A beam rifle aims at the target with a beam of light instead of a pellet. At the ${info.name}, you can borrow a beam rifle and try shooting even if you do not have a gun license.`,
    toc: [
      { id: 'dates', label: 'Available days' },
      { id: 'what', label: 'What you do' },
      { id: 'steps', label: 'On the day' },
      { id: 'fees', label: 'Fees' },
      { id: 'preparation', label: 'What to bring' },
      { id: 'programs', label: 'Experience, class & kids competition' },
      { id: 'faq', label: 'FAQ' },
      { id: 'related', label: 'Related' },
    ],
    sections: {
      overview: 'Overview',
      dates: 'Available days',
      what: 'What you do',
      steps: 'On the day',
      fees: 'Fees',
      preparation: 'Clothing & what to bring',
      programs: 'Experience, class or kids competition?',
      faq: 'FAQ',
      related: 'Related information',
    },
    datesNote: 'The experience is paused on some days or at some times for competitions and other events.',
    stepsNote: (link: (label: string) => React.ReactNode) => (
      <>For directions from the parking lots and the park entrances to the range, see {link('Access & Parking')}.</>
    ),
    feeNotes: [
      <>
        The total is the facility fee (1 hour) plus the rental fee ({yen(beamRifleRental.general)}, or{' '}
        {yen(beamRifleRental.student)} for elementary, junior high and high school students).
      </>,
      <>{info.visitInfo.payment}.</>,
      <>
        The Yokosuka rate applies to people who live, work or study in Yokosuka City. Everyone else pays the standard
        rate.
      </>,
      <>{info.disabilityDiscount}. Please ask the range which fees this applies to.</>,
    ],
    feeTableLink: 'Facility fee table (Guide & Fees)',
    preparationLabel: 'Clothing, what to bring and facilities',
    programsNote: (
      <>
        The programs are for different grades. A child in 4th grade cannot do the beam rifle experience ({eligibility}),
        but can apply for the rifle shooting class.
      </>
    ),
    faqNote: (link: (label: string) => React.ReactNode) => (
      <>For opening hours, closed days, parking and more, see the {link('Guide & Fees FAQ')}.</>
    ),
    related: [
      {
        title: 'Rifle Shooting Class & Kids Competition',
        body: 'A class run by the association (elementary 4th grade to junior high 3rd year) and a kids competition open to students up to junior high 2nd year.',
        href: '/competitions/rifle-shooting-class',
        linkLabel: 'Class & kids competition (Japanese)',
      },
      {
        title: 'Monthly Match',
        body: 'A shooting match held at this range every month.',
        href: '/competitions/monthly',
        linkLabel: 'Monthly match (Japanese)',
      },
      {
        title: 'Air Rifles & Air Pistols',
        body: `${info.airGunPermit.requirement}. ${info.airGunPermit.procedure}.`,
        href: airGunPermit.policeGuide.url,
        external: true,
        linkLabel: info.airGunPermit.policeGuideLabel,
      },
    ],
    overviewLabel: 'Beam rifle experience at a glance',
    fee: 'Fee',
    labelSeparator: ': ',
    feeSeparator: ', ',
    overviewFeeNote: (
      <>
        1 hour, rental included (facility fee + rental fee). Children: elementary and junior high students. For people
        who live, work or study in Yokosuka:{' '}
        <span className="whitespace-nowrap">adults {yen(adultTotal.resident)}</span>,{' '}
        <span className="whitespace-nowrap">children {yen(childTotal.resident)}</span>.
      </>
    ),
    family: {
      caption: 'Example: one adult and one elementary school child, 1 hour each',
      category: 'Category',
      total: 'Total for 2',
      resident: 'Both pay the Yokosuka rate',
      nonResident: 'Both pay the standard rate',
      breakdown: (adult: string, child: string) => `Adult ${adult} + child ${child}`,
      note: 'The rate is decided for each person, by whether they live, work or study in Yokosuka.',
    },
    programs: {
      links: {
        experience: { href: '#dates', label: 'Available days' },
        class: { href: '/competitions/rifle-shooting-class', label: 'About the class (Japanese)' },
        kids: { href: '/competitions/rifle-shooting-class', label: 'Kids competition rules (Japanese)' },
      } satisfies Record<ProgramKey, { href: string; label: string }>,
      program: 'Program',
      target: 'Who',
      application: 'How to apply',
      schedule: 'Dates',
      caption:
        'Who can join, how to apply and dates for the beam rifle experience, the rifle shooting class and the kids competition',
      contacts: (telephone: React.ReactNode, email: React.ReactNode) => (
        <>
          Applications for the class and the kids competition: the range (phone and fax {telephone}, email {email})
        </>
      ),
    },
  };
}

type BeamRifleText = ReturnType<typeof beamRifleText>;

export function beamRifleMetadata(locale: Locale) {
  const t = beamRifleText(locale);
  return createRangeMetadata({
    locale,
    page: 'beamRifle',
    title: t.title,
    description: t.description,
    keywords: t.keywords,
    ogImage: t.ogImage,
  });
}

/** 構造化データ。WebPage・体験（Service）・射撃場の順に並べる */
function beamRifleJsonLd(locale: Locale, t: BeamRifleText) {
  const base = rangePageJsonLd({ locale, page: 'beamRifle', name: t.title, description: t.description });
  const [webPage, place] = base['@graph'];
  const service = {
    '@type': 'Service',
    name: t.service.name,
    serviceType: t.service.serviceType,
    description: t.service.description,
    provider: { '@id': shootingRangePlaceId },
    areaServed: { '@type': 'State', name: t.service.areaServed },
    audience: { '@type': 'PeopleAudience', audienceType: t.service.audienceType },
    hoursAvailable: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: openingHours.openDays,
      opens: openingHours.beamRifle.opens,
      closes: openingHours.beamRifle.closes,
    },
    offers: beamRifleTotals.flatMap((total, index) =>
      (
        [
          [true, total.resident],
          [false, total.nonResident],
        ] as const
      ).map(([resident, price]) => ({
        '@type': 'Offer',
        name: t.service.offer(index, resident),
        price: String(price),
        priceCurrency: 'JPY',
      })),
    ),
  };
  return { ...base, '@graph': [webPage, service, place] };
}

export function BeamRifleView({ locale }: { locale: Locale }) {
  const t = beamRifleText(locale);
  const pages = rangePages[locale];
  return (
    <>
      <JsonLd data={beamRifleJsonLd(locale, t)} />
      <FAQSchema items={t.faqItems} />
      <RangeHeader locale={locale} current="beamRifle" lead={t.intro} toc={t.toc} />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="overview" title={t.sections.overview} band>
          <ExperienceOverview t={t} />
        </RangeSection>

        <RangeSection id="dates" title={t.sections.dates}>
          <p className="mb-4 text-sm leading-relaxed text-stone-700">{t.datesNote}</p>
          <div className="space-y-10">
            {/* 本日の欄は本文の幅いっぱいに置き、欄の中で本日の2項目と1週間の帯を左右に並べる（range-status.tsx） */}
            <RangeStatusPanel
              locale={locale}
              headingLevel={3}
              calendarHref="#dates-calendar"
              services={['beam', 'general']}
              focus="beam"
            />
            <div id="dates-calendar" className={sectionAnchor}>
              <RangeCalendar locale={locale} focus="beam" />
            </div>
          </div>
        </RangeSection>

        {/*
          写真があれば、幅 1024px 以上では文を左に大きく組み、写真（と説明）を右に並べる。
          写真がまだないあいだは空の列を置かず、文だけを読みやすい行の長さで組む
        */}
        <RangeSection id="what" title={t.sections.what}>
          {hasPhoto(rangePhotos.beamExperience, rangePhotos.beamScreen) ? (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
              <p className={`${prose} text-lg leading-[2] text-stone-800 sm:text-xl sm:leading-[2]`}>
                {t.experienceText}
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:pt-2">
                <PhotoSlot photo={rangePhotos.beamExperience} />
                <PhotoSlot photo={rangePhotos.beamScreen} />
              </div>
            </div>
          ) : (
            // 体験の写真を撮るまでは、レーザー式の銃と得点の画面の写真を仮置きする（lib/provisional-photos.ts）。写真を文より広く取る
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
              <p className={`${prose} text-lg leading-[2] text-stone-800 sm:text-xl sm:leading-[2]`}>
                {t.experienceText}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:pt-2">
                <PhotoFigure photo={provisionalPhotos.laserRifle} sizes="(min-width: 1024px) 20rem, 50vw" />
                <PhotoFigure photo={provisionalPhotos.scoreMonitor} sizes="(min-width: 1024px) 20rem, 50vw" />
              </div>
            </div>
          )}
        </RangeSection>

        <RangeSection id="steps" title={t.sections.steps} band>
          <StepList steps={t.steps} />
          <p className="mt-4 text-sm text-stone-700">
            {t.stepsNote((label) => (
              <Link href={`${pages.access.href}#in-park`} className={inlineLink}>
                {label}
              </Link>
            ))}
          </p>
        </RangeSection>

        <RangeSection id="fees" title={t.sections.fees}>
          {/* 幅 1024px 以上では、1人ずつの表と親子の例を左右に並べる */}
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <BeamRifleTotalTable locale={locale} />
            <FamilyExample locale={locale} t={t} />
          </div>
          <ul className={noteList}>
            {t.feeNotes.map((note, index) => (
              // 決まった順の注記なので、位置を key にしてよい
              <li key={index}>{note}</li>
            ))}
          </ul>
          <MoreLink href={`${pages.guide.href}#fees`} className="mt-3 text-[0.9375rem]">
            {t.feeTableLink}
          </MoreLink>
        </RangeSection>

        <RangeSection id="preparation" title={t.sections.preparation}>
          <InfoList locale={locale} label={t.preparationLabel} items={t.preparation} />
        </RangeSection>

        <RangeSection id="programs" title={t.sections.programs}>
          {/* 2行の短い文なので、文節で折り返して2行の長さをそろえる（「できません」と「が、」の間で分かれない） */}
          <p className="mb-5 max-w-[42rem] text-sm leading-relaxed text-balance [word-break:auto-phrase] text-stone-800">
            {t.programsNote}
          </p>
          <ProgramTable locale={locale} t={t} />
        </RangeSection>

        <RangeSection id="faq" title={t.sections.faq} band>
          <FaqList items={t.faqItems} />
          <p className="mt-4 text-sm text-stone-700">
            {t.faqNote((label) => (
              <Link href={`${pages.guide.href}#faq`} className={inlineLink}>
                {label}
              </Link>
            ))}
          </p>
        </RangeSection>

        <RangeSection id="related" title={t.sections.related}>
          <ul className="divide-y divide-stone-200 border-y border-stone-200 border-t-stone-300" role="list">
            {t.related.map((item) => (
              <RelatedItem key={item.href} locale={locale} {...item} />
            ))}
          </ul>
        </RangeSection>

        <PhotoCredits
          locale={locale}
          photos={[headPhotos.beamRifle.photo, provisionalPhotos.laserRifle, provisionalPhotos.scoreMonitor]}
        />

        <RangeShare locale={locale} path={pages.beamRifle.href} title={t.title} />
      </div>
    </>
  );
}

/**
 * 体験の概要（公園のピンクの面）。料金を大きく出し、対象・受付時間などを2列に並べる（幅 1024px 以上は料金を左の列に置く）
 *
 * 料金は市外から訪れる人が払う額を先に大きく出し、市内の料金を下に添える。一覧は「項目名：答え」の順に読み上げられる。
 * 射場の写真は、幅 768px 以上ではページの見出しの後ろにあるので、狭い画面でだけ一覧の下に置く。
 */
function ExperienceOverview({ t }: { t: BeamRifleText }) {
  const { keyFacts } = t;
  return (
    <div className="grid gap-10">
      <ul
        aria-label={t.overviewLabel}
        className="grid border-t border-stone-300 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-12"
        role="list"
      >
        {/* 幅 1024px 以上では、料金を左の列に縦に大きく置き、残りの5項目を右の2列に並べる */}
        <li className="border-b border-stone-200 pt-4 pb-6 sm:col-span-2 lg:col-span-1 lg:row-span-3">
          <p className="text-sm text-stone-600">
            {t.fee}
            <span className="sr-only">{t.labelSeparator}</span>
          </p>
          <div className="mt-2">
            {/* 区分と金額を1行ずつ大きく組む。文字の並びと読み上げは「大人 1,470円・小中学生 930円」 */}
            {t.overviewFees.map((fee, index) => (
              <p key={fee.label} className="flex items-baseline gap-4 tabular-nums">
                {index > 0 && <span className="sr-only">{t.feeSeparator}</span>}
                <span className="w-[5.5rem] shrink-0 text-base text-stone-600 sm:text-lg">{fee.label} </span>
                <span
                  className={`${figures} text-[2.5rem] leading-[1.2] font-bold tracking-[0.02em] whitespace-nowrap sm:text-[3.25rem]`}
                >
                  {t.yen(fee.amount)}
                </span>
              </p>
            ))}
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone-700">{t.overviewFeeNote}</p>
          </div>
        </li>
        {keyFacts.map(({ label, answer, children }, index) => (
          // 項目が奇数のときは、最後の項目を2列ぶんに広げて、各列の下端の罫線の高さをそろえる
          <li
            key={label}
            className={cn(
              'border-b border-stone-200 py-4',
              index === keyFacts.length - 1 && keyFacts.length % 2 === 1 && 'sm:col-span-2',
            )}
          >
            <p className="text-sm text-stone-600">
              {label}
              <span className="sr-only">{t.labelSeparator}</span>
            </p>
            <div className="mt-1">
              <p className={`${figures} text-lg leading-snug font-bold sm:text-xl`}>{answer}</p>
              {children && <div className="mt-1 text-sm leading-relaxed text-stone-700">{children}</div>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 関連情報の1項目。見出し・説明・リンクの順に置く
 *
 * リンクはほかの節の終わりと同じ MoreLink にする（緑の小さな下線付きの文字が並ぶと、自治体のサイトのように見えた。2026-12-07）。
 */
function RelatedItem({
  locale,
  title,
  body,
  href,
  external = false,
  linkLabel,
}: {
  locale: Locale;
  title: string;
  body: string;
  href: string;
  external?: boolean;
  linkLabel: string;
}) {
  return (
    <li className="py-5">
      <h3 className={subHeading}>{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-stone-700">{body}</p>
      {/* 行き先（協会の競技会のページ・警察のサイト）は日本語だけなので、英語のページでは hrefLang を付ける */}
      <MoreLink
        href={href}
        external={external}
        locale={locale}
        hrefLang={locale === 'ja' ? undefined : 'ja'}
        className="mt-1 text-[0.9375rem]"
      >
        {linkLabel}
      </MoreLink>
    </li>
  );
}

/**
 * 親子で体験するときの合計額の例。料金表から計算するので、改定しても表と食い違わない
 *
 * 市内料金・市外料金は人ごとに決まるので、2人とも市内・2人とも市外の場合を示す。
 */
function FamilyExample({ locale, t }: { locale: Locale; t: BeamRifleText }) {
  const { adult, child, resident, nonResident } = familyExample;
  const yen = rangeInfo[locale].formatYen;
  const rows = [
    { area: t.family.resident, total: resident, adult: adult.resident, child: child.resident },
    { area: t.family.nonResident, total: nonResident, adult: adult.nonResident, child: child.nonResident },
  ];
  return (
    <div className="max-w-xl">
      <table className="w-full border-collapse text-sm tabular-nums">
        <caption className="pb-3 text-left font-bold text-balance [word-break:auto-phrase] text-stone-900">
          {t.family.caption}
        </caption>
        <thead>
          <tr className="border-b border-stone-400">
            <th scope="col" className={`${tableHead} pl-0 text-left`}>
              {t.family.category}
            </th>
            <th scope="col" className={`${tableHead} text-right`}>
              {t.family.total}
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
                  {yen(row.total)}
                </span>
                <span className="block text-xs text-stone-700">
                  {t.family.breakdown(yen(row.adult), yen(row.child))}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-relaxed text-stone-700">{t.family.note}</p>
    </div>
  );
}

/** 一般体験・定期教室・キッズ大会を、対象・申込方法・開催日で見比べる表 */
function ProgramTable({ locale, t }: { locale: Locale; t: BeamRifleText }) {
  const { links } = t.programs;
  const youthPrograms = rangeInfo[locale].youthPrograms;
  const link = (key: ProgramKey) =>
    links[key].href.startsWith('#') ? (
      <a href={links[key].href} className={inlineLink}>
        {links[key].label}
      </a>
    ) : (
      // 教室・キッズ大会の案内は協会のページ（日本語だけ）
      <Link href={links[key].href} hrefLang={locale === 'ja' ? undefined : 'ja'} className={inlineLink}>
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
            <dl
              className={cn(
                'mt-2 grid gap-x-2 gap-y-1.5 text-sm',
                // 英語の項目名（How to apply）は日本語より長いので、列を広く取る
                locale === 'ja' ? 'grid-cols-[4.5rem_1fr]' : 'grid-cols-[6.5rem_1fr]',
              )}
            >
              <dt className="text-stone-600">{t.programs.target}</dt>
              <dd className="font-bold text-stone-900">{program.target}</dd>
              <dt className="text-stone-600">{t.programs.application}</dt>
              <dd className="text-stone-800">
                {program.application}
                {program.note && <span className="mt-0.5 block text-xs text-stone-700">{program.note}</span>}
              </dd>
              <dt className="text-stone-600">{t.programs.schedule}</dt>
              <dd className="text-stone-800">
                {program.schedule}
                <span className="mt-0.5 block">{link(program.key)}</span>
              </dd>
            </dl>
          </li>
        ))}
      </ul>
      <table className="hidden w-full border-collapse text-sm [word-break:auto-phrase] sm:table">
        <caption className="sr-only">{t.programs.caption}</caption>
        <thead>
          <tr className="border-b border-stone-400 text-left">
            <th scope="col" className={`${tableHead} w-[10rem] pt-0 pl-0`}>
              {t.programs.program}
            </th>
            <th scope="col" className={`${tableHead} w-[8rem] pt-0`}>
              {t.programs.target}
            </th>
            <th scope="col" className={`${tableHead} pt-0`}>
              {t.programs.application}
            </th>
            <th scope="col" className={`${tableHead} pt-0`}>
              {t.programs.schedule}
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
                {program.note && <span className="mt-1 block text-xs text-stone-700">{program.note}</span>}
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
        {t.programs.contacts(
          <a href={`tel:${shootingRange.telephone}`} className={`${inlineLink} whitespace-nowrap tabular-nums`}>
            {shootingRange.telephone}
          </a>,
          <a href={`mailto:${shootingRange.email}`} className={`${inlineLink} break-all`}>
            {shootingRange.email}
          </a>,
        )}
      </p>
    </div>
  );
}
