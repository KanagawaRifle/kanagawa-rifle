import Link from 'next/link';

import { ExternalLinkIcon, NavigationIcon, PhoneIcon } from '@/components/icons';
import type { Locale } from '@/lib/i18n';
import { provisionalPhotos } from '@/lib/provisional-photos';
import { rangeInfo, rangePlaceSchema } from '@/lib/range-info';
import {
  accessSummary,
  facility,
  parkLinks,
  parkingTotalSpaces,
  type RangePhoto,
  rangePhotos,
  shootingRange,
  shootingRangeDirectionsUrl,
  shootingRangeMapEmbedUrl,
  shootingRangeMapUrl,
  shootingRangeWebPageSchema,
} from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { AccessMap } from '../_components/access-map';
import { FactRow, FactTable } from '../_components/fact-table';
import { JsonLd } from '../_components/json-ld';
import { MarkJapanese } from '../_components/mark-japanese';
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

interface Step {
  title: string;
  description?: React.ReactNode;
  /** 次の地点までの所要時間 */
  duration?: string;
  /** その地点の写真（まだなければ「写真を準備しています」の枠） */
  photo?: RangePhoto;
}

/** 新しいタブで開くことを読み上げる言葉（言語ごと） */
const newTabText = {
  ja: { tab: '（新しいタブで開きます）', park: '（くりはま花の国のホームページ・新しいタブで開きます）' },
  en: { tab: ' (opens in a new tab)', park: ' (Kurihama Flower Park website, opens in a new tab)' },
} satisfies Record<Locale, unknown>;

/**
 * 公園の案内へのリンク（料金・運用は書き写さず、最新の案内へつなぐ）
 *
 * 公園のホームページは日本語だけなので、日本語以外のページでは hrefLang="ja" を付ける（リンクの文字にも「日本語」と書く）。
 */
function ParkLink({ locale, href, children }: { locale: Locale; href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      hrefLang={locale === 'ja' ? undefined : 'ja'}
      className={inlineLink}
    >
      {children}
      <span className="sr-only">{newTabText[locale].park}</span>
    </a>
  );
}

/** 文の頭の1字を大文字・小文字にする（英語の文に、文の頭から書いた案内の文をつなぐとき） */
const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/**
 * アクセス・駐車場のページの文と道順（言語ごと）
 *
 * fromParkingSteps は、駐車場から受付までを来場者が移動する順に並べる（案内図 access-map.tsx と同じ印を付ける）。
 * 写真がなくても、この説明と案内図だけで道順が分かるようにする（写真は rangePhotos に src を書くと各地点の横に出る）。
 * 券売機（アーチェリー場の手前の事務所）と受付（その先の射撃場）は別の場所なので、順番を取り違えないよう印で示す。
 * 地点の印と名前は lib/range-info.ts の arrivalStops（言語ごと）で、案内図の文字と同じにする。
 */
function accessText(locale: Locale) {
  const info = rangeInfo[locale];
  const { parking, office, reception, overflow, turn } = info.arrivalStops;
  const park = (href: string, label: string) => (
    <ParkLink locale={locale} href={href}>
      {label}
    </ParkLink>
  );
  if (locale === 'ja') {
    return {
      title: 'アクセス・駐車場【くりはま花の国エアライフル射撃場】',
      description: `${info.name}（${info.address}）への行き方。${info.accessSummary.transit}、${info.accessSummary.busStopWalk}。お車は横浜横須賀道路 佐原ICから。射撃場専用駐車場（${info.parkingSummary}）あり。満車のときは${info.facility.overflow}から徒歩${info.overflowWalk.minutes}。利用券は受付の手前の事務所の券売機で。`,
      ogImage: { title: 'アクセス', subtitle: '交通案内・駐車場' },
      carRoute: [
        { title: '佐原IC（横浜横須賀道路）', description: '県道27号を久里浜方面へ', duration: '約1分' },
        { title: '佐原交差点を右折', description: '久里浜港方面へ直進', duration: '約10〜15分' },
        { title: '「くりはま花の国」の看板を右折', description: '海側に近い方の交差点', photo: rangePhotos.carSign },
        { title: info.name, description: '右折してすぐ右側' },
      ] satisfies Step[],
      fromParkingSteps: [
        {
          title: `${parking.mark} ${parking.name}`,
          description: `${info.parkingSummary}です。台数が少ないので、満車のことがあります。満車のときは下の「満車のとき（第2駐車場から歩く）」へ。`,
          photo: rangePhotos.parking,
        },
        {
          title: `${office.mark} 事務所の券売機で利用券を買う`,
          description: `駐車場から施設へ入ると、アーチェリー場の手前に事務所があります。その券売機で利用券を買います（現金のみ）。${info.ticketFlow.notAtReception}。`,
          photo: rangePhotos.ticketMachine,
        },
        {
          title: 'アーチェリー場を抜ける',
          description: '射撃場（公園の園内マップでは「エアーライフル場」）は、アーチェリー場を抜けた先にあります。',
          photo: rangePhotos.archeryPath,
        },
        {
          title: `${reception.mark} ${reception.name}`,
          description: `受付で利用券をお渡しください。ビームライフル体験の受付は${info.hours.beamRifle}です。`,
          photo: rangePhotos.reception,
        },
      ] satisfies Step[],
      fromOverflowSteps: [
        {
          title: `${overflow.mark} ${info.facility.overflowName}（${facility.parking.overflowFee}）`,
          description: (
            <>
              公園の{facility.parking.overflowFee}駐車場です。料金と入庫できる時間は
              {park(parkLinks.access, '公園の交通アクセス')}
              、臨時の運用は
              {park(parkLinks.news, '公園のお知らせ')}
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
      ] satisfies Step[],
      transitRoute: [
        { title: '京急久里浜駅', description: '京浜急行電鉄久里浜線', duration: '徒歩1分' },
        {
          title: '京急久里浜駅バス停（2番乗り場）',
          description: '久7系統 東京湾フェリー行き',
          duration: 'バス約5分',
        },
        { title: 'JVCケンウッド前バス停', description: '下車', duration: '徒歩6分' },
        { title: info.name },
      ] satisfies Step[],
      location: '所在地',
      address: `〒${shootingRange.address.postalCode} ${info.address}`,
      inPark: `公園「${info.park}」の中にあります。`,
      directions: 'Google マップで経路を調べる',
      largerMap: '大きな地図で見る',
      call: `電話する（${shootingRange.telephone}）`,
      newTab: newTabText.ja.tab,
      mapTitle: `${info.name}の地図`,
      arrival: '駐車場から受付まで',
      // 最初に、利用券を買う場所と渡す場所を示す（券売機と受付は別の場所で、受付では買えない）
      ticketLead: (
        <>
          利用券は{office.mark}事務所の券売機で先に買い、{reception.mark}射撃場の受付で渡します。
          {info.ticketFlow.notAtReception}。
        </>
      ),
      fromParking: '専用駐車場から',
      fromParkingLabel: '専用駐車場から受付までの順路',
      fromOverflow: '満車のとき（第2駐車場から歩く）',
      overflowWalk: `${info.overflowWalk.route}。${info.overflowWalk.distance}・徒歩${info.overflowWalk.minutes}（${info.overflowWalk.source}）。`,
      fromOverflowLabel: '第2駐車場から専用駐車場までの道順',
      // 2つの文を1行に続けて書く（行を分けると、句点の後ろに空白が入る）
      fromInsidePark: `公園の中から来る場合は、${info.accessSummary.inPark}（${info.accessSummary.inParkNote}）。利用券の購入から受付までの手順は、`,
      flowLink: 'ご利用の流れ',
      flowAfter: 'をご覧ください。',
      byCar: 'お車でお越しの場合',
      carLabel: '佐原ICからの道順',
      parkingCaption: '駐車場',
      // 項目名の列（狭い画面で7字ほど）に収まらないので、「射撃場」の後ろで折り返せるようにする（「駐」「車場」と分かれない）
      parkingLabel: (
        <>
          {info.facility.parkingName.slice(0, 3)}
          <wbr />
          {info.facility.parkingName.slice(3)}
        </>
      ),
      whenFull: '満車のとき',
      whenFullText: `${info.facility.overflow}（公園の${facility.parking.overflowFee}駐車場）をご利用ください。`,
      parkingLinks: (
        <>
          料金・運用：{park(parkLinks.access, '公園の交通アクセス')}・{park(parkLinks.news, 'お知らせ')}
        </>
      ),
      byTrain: '電車・バスでお越しの場合',
      trainLabel: '京急久里浜駅からの道順',
      busTimes: (link: (label: string) => React.ReactNode) => (
        <>
          バスの時刻は
          {link('京浜急行バスの時刻・運賃検索')}
          で、出発地を「京急久里浜駅」、到着地を「JVCケンウッド前」としてお調べください。
        </>
      ),
      barrierFree: 'バリアフリー',
      barrierFreeCaption: '確認できた経路・設備',
      rows: {
        parking: '駐車場',
        overflowParking: (
          <>
            {info.barrierFree.overflowParking}（{park(parkLinks.parkingNotice, '公園のお知らせ')}）。
          </>
        ),
        fromOverflow: '第2駐車場から',
        overflowRoute: `${info.barrierFree.overflowRoute}。公園の中の連絡通路は通りません。`,
        fromInsidePark: '公園の中から',
        parkPath: (
          <>
            {info.barrierFree.parkPath}（台風被害による一部開園中の
            {park(parkLinks.partialOpeningNotice, '公園のお知らせ')}
            、2026年10月19日）。
          </>
        ),
        route: '段差・坂',
        ticketMachine: '券売機',
        passages: '通路・出入口',
        lanes: '射座',
        toilet: 'トイレ',
        discount: '料金の減免',
        discountText: `${info.disabilityDiscount}。対象となる料金（施設利用料・レンタル料）は射撃場にお問い合わせください。`,
        carer: '介助の方',
      },
      sentenceEnd: '。',
      questionsBefore: 'ほかにご不明な点は、来場前に射撃場（',
      questionsAfter: '）へお問い合わせください。',
      parkingFacilityName: facility.parking.name,
    };
  }
  return {
    title: 'Access & Parking | Kurihama Flower Park Air Rifle Range',
    description: `How to get to the ${info.name} (${info.address}). ${info.accessSummary.transit}, ${lowerFirst(info.accessSummary.busStopWalk)}. By car, from Sawara IC on the Yokohama-Yokosuka Road. The range has its own parking lot (${info.parkingSummary}). If it is full, walk ${info.overflowWalk.minutes} from ${info.facility.overflow}. Buy your ticket at the ticket machine in the office before the reception.`,
    ogImage: { title: 'Access', subtitle: 'Getting here and parking' },
    carRoute: [
      {
        title: 'Sawara IC (Yokohama-Yokosuka Road)',
        description: 'Take Prefectural Route 27 toward Kurihama',
        duration: 'about 1 min',
      },
      {
        title: 'Turn right at the Sawara intersection',
        description: 'Go straight toward Kurihama Port',
        duration: 'about 10–15 min',
      },
      {
        title: 'Turn right at the "くりはま花の国" (Kurihama Flower Park) sign',
        description: 'The intersection closer to the sea',
        photo: rangePhotos.carSign,
      },
      { title: info.name, description: 'Right after the turn, on your right' },
    ] satisfies Step[],
    fromParkingSteps: [
      {
        title: `${parking.mark} ${parking.name}`,
        description: `${upperFirst(info.parkingSummary)}. Spaces are limited, so the lot may be full. If it is, see "If the lot is full (walk from Parking Lot 2)" below.`,
        photo: rangePhotos.parking,
      },
      {
        title: `${office.mark} Buy a ticket from the ticket machine in the office`,
        description: `When you enter the facility from the parking lot, the office is just before the archery range. Buy a ticket from its ticket machine (cash only). ${info.ticketFlow.notAtReception}.`,
        photo: rangePhotos.ticketMachine,
      },
      {
        title: 'Go through the archery range',
        description:
          'The shooting range (labeled "エアーライフル場", air rifle range, on the park map) is beyond the archery range.',
        photo: rangePhotos.archeryPath,
      },
      {
        title: `${reception.mark} ${reception.name}`,
        description: `Hand your ticket to the reception. Beam rifle check-in is ${info.hours.beamRifle}.`,
        photo: rangePhotos.reception,
      },
    ] satisfies Step[],
    fromOverflowSteps: [
      {
        title: `${overflow.mark} ${info.facility.overflowName} (paid)`,
        description: (
          <>
            The park&apos;s paid parking lot. For fees and entry hours, see the{' '}
            {park(parkLinks.access, "park's access page (Japanese)")}; for temporary arrangements, see the{' '}
            {park(parkLinks.news, 'park news (Japanese)')}. When you leave the lot, do not go through the park: walk
            north along the road outside the park, keeping the park on your left.
          </>
        ),
        duration: 'about 350 m north',
      },
      {
        title: `${turn.mark} ${turn.name}: turn left`,
        description: 'Turn left onto the road toward the park.',
        duration: 'about 120 m',
        photo: rangePhotos.overflowJunction,
      },
      {
        title: `${parking.mark} ${parking.name}`,
        description: `The range parking lot is at the end of that road. From here, follow ${office.mark} and ${reception.mark} above.`,
      },
    ] satisfies Step[],
    transitRoute: [
      { title: 'Keikyu Kurihama Station (京急久里浜駅)', description: 'Keikyu Kurihama Line', duration: '1 min walk' },
      {
        title: 'Keikyu Kurihama Station bus stop (platform 2)',
        description: 'Route 久7 (Ku 7) bound for 東京湾フェリー (Tokyo Bay Ferry)',
        duration: 'about 5 min by bus',
      },
      { title: 'JVC Kenwood-mae bus stop (JVCケンウッド前)', description: 'Get off here', duration: '6 min walk' },
      { title: info.name },
    ] satisfies Step[],
    location: 'Address',
    address: info.address,
    inPark: `The range is inside ${info.park}.`,
    directions: 'Get directions in Google Maps',
    largerMap: 'View a larger map',
    call: `Call (${shootingRange.telephone})`,
    newTab: newTabText.en.tab,
    mapTitle: `Map of the ${info.name}`,
    arrival: 'From the parking lot to the reception',
    ticketLead: (
      <>
        First buy a ticket from the {office.mark} ticket machine in the office, then hand it in at the {reception.mark}{' '}
        range reception. {info.ticketFlow.notAtReception}.
      </>
    ),
    fromParking: 'From the range parking lot',
    fromParkingLabel: 'Route from the range parking lot to the reception',
    fromOverflow: 'If the lot is full (walk from Parking Lot 2)',
    overflowWalk: `${info.overflowWalk.route}. ${upperFirst(info.overflowWalk.distance)}, ${info.overflowWalk.minutes} on foot (${lowerFirst(info.overflowWalk.source)}).`,
    fromOverflowLabel: 'Route from Parking Lot 2 to the range parking lot',
    fromInsidePark: `If you are coming from inside the park, ${lowerFirst(info.accessSummary.inPark)} (${lowerFirst(info.accessSummary.inParkNote)}). For the steps from buying a ticket to the reception, see `,
    flowLink: 'How it works (Guide & Fees)',
    flowAfter: '.',
    byCar: 'By car',
    carLabel: 'Route from Sawara IC',
    parkingCaption: 'Parking',
    parkingLabel: <>{info.facility.parkingName}</>,
    whenFull: 'If it is full',
    whenFullText: `Please use ${info.facility.overflow} (the park's paid parking).`,
    parkingLinks: (
      <>
        Fees and operation: {park(parkLinks.access, 'park access page (Japanese)')},{' '}
        {park(parkLinks.news, 'park news (Japanese)')}
      </>
    ),
    byTrain: 'By train and bus',
    trainLabel: 'Route from Keikyu Kurihama Station',
    busTimes: (link: (label: string) => React.ReactNode) => (
      <>
        Check bus times with the {link('Keikyu Bus timetable and fare search (Japanese)')}: enter{' '}
        <span lang="ja">京急久里浜駅</span> (Keikyu Kurihama Station) as the departure and{' '}
        <span lang="ja">JVCケンウッド前</span> (JVC Kenwood-mae) as the arrival.
      </>
    ),
    barrierFree: 'Accessibility',
    barrierFreeCaption: 'Confirmed routes and facilities',
    rows: {
      parking: 'Parking',
      overflowParking: (
        <>
          {info.barrierFree.overflowParking} ({park(parkLinks.parkingNotice, 'park notice (Japanese)')}).
        </>
      ),
      fromOverflow: 'From Parking Lot 2',
      overflowRoute: `${info.barrierFree.overflowRoute}. The route does not use the connecting path inside the park.`,
      fromInsidePark: 'From inside the park',
      parkPath: (
        <>
          {info.barrierFree.parkPath} (
          {park(parkLinks.partialOpeningNotice, 'park notice on the partial opening after typhoon damage (Japanese)')},
          October 19, 2026).
        </>
      ),
      route: 'Steps and slopes',
      ticketMachine: 'Ticket machine',
      passages: 'Passages and doorways',
      lanes: 'Firing points',
      toilet: 'Toilet',
      discount: 'Fee reduction',
      discountText: `${info.disabilityDiscount}. Please ask the range which fees (facility fee, rental) are reduced.`,
      carer: 'Caregivers',
    },
    sentenceEnd: '.',
    questionsBefore: 'If you have any other questions, please call the range (',
    questionsAfter: ') before your visit.',
    parkingFacilityName: info.facility.parkingName,
  };
}

export function accessMetadata(locale: Locale) {
  const t = accessText(locale);
  return createRangeMetadata({
    locale,
    page: 'access',
    title: t.title,
    description: t.description,
    ogImage: t.ogImage,
  });
}

export function AccessView({ locale }: { locale: Locale }) {
  const t = accessText(locale);
  const info = rangeInfo[locale];
  const pages = rangePages[locale];
  // 日本語だけの行き先（京急バスの検索など）には、日本語以外のページで hrefLang="ja" を付ける
  const jaOnly = locale === 'ja' ? undefined : 'ja';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      shootingRangeWebPageSchema({
        path: pages.access.href,
        name: t.title,
        description: t.description,
        inLanguage: locale,
      }),
      {
        ...rangePlaceSchema(locale),
        parkingFacility: {
          '@type': 'ParkingFacility',
          name: t.parkingFacilityName,
          isAccessibleForFree: true,
          totalSpaces: parkingTotalSpaces,
        },
      },
    ],
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <RangeHeader locale={locale} current="access" />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="location" title={t.location}>
          <address className="text-lg font-bold text-stone-900 not-italic">{t.address}</address>
          <p className="mt-1 text-sm text-stone-700">{t.inPark}</p>
          {/* 経路検索は地図より先に出し、狭い画面でもスクロールせずに押せるようにする */}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <a
              href={shootingRangeDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryAction} flex-1`}
            >
              <NavigationIcon className="h-4 w-4" />
              {t.directions}
              <span className="sr-only">{t.newTab}</span>
            </a>
            <a
              href={shootingRangeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${secondaryAction} flex-1`}
            >
              <ExternalLinkIcon className="h-4 w-4" />
              {t.largerMap}
              <span className="sr-only">{t.newTab}</span>
            </a>
            <a href={`tel:${shootingRange.telephone}`} className={`${secondaryAction} flex-1`}>
              <PhoneIcon className="h-4 w-4" />
              <span>{t.call}</span>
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
            title={t.mapTitle}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </RangeSection>

        <RangeSection id="in-park" title={t.arrival}>
          {/* 最初に、利用券を買う場所と渡す場所を示す（券売機と受付は別の場所で、受付では買えない） */}
          <p className="max-w-[42rem] text-base leading-relaxed font-bold [word-break:auto-phrase] text-stone-900 sm:text-lg">
            {t.ticketLead}
          </p>
          {/* 印と地点の名前の間は折り返さない（行末に「→ ③」だけが残り、次の行から名前が始まった） */}
          <p className="mt-2 mb-8 max-w-[42rem] text-sm leading-relaxed [word-break:auto-phrase] text-stone-700">
            {info.arrivalOrder.map((stop) => stop.replace(' ', '\u00a0')).join(' → ')}
          </p>
          {/*
            幅 1024px 以上では、道順を左に、案内図を右に並べて見比べられるようにする（図は画面より高いので、上端に留めない）。
            狭い画面では、専用駐車場からの道順 → 第2駐車場からの道順 → 案内図の順に縦に並べる
          */}
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_25.625rem] lg:items-start lg:gap-x-14">
            <div className="space-y-12">
              <section aria-labelledby="from-parking-heading">
                <h3 id="from-parking-heading" className={`${subHeading} mb-4`}>
                  {t.fromParking}
                </h3>
                <RouteSteps locale={locale} label={t.fromParkingLabel} steps={t.fromParkingSteps} photoBeside />
              </section>
              <section aria-labelledby="from-overflow-heading">
                <h3 id="from-overflow-heading" className={`${subHeading} mb-1`}>
                  {t.fromOverflow}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-stone-700">{t.overflowWalk}</p>
                <RouteSteps locale={locale} label={t.fromOverflowLabel} steps={t.fromOverflowSteps} photoBeside />
              </section>
            </div>
            <AccessMap locale={locale} className="mt-12 lg:mt-1" />
          </div>
          {/* 上の要約の文と同じ幅で折り返す（本文の幅いっぱいの1行は長すぎて読みにくく、最後の「い。」だけが次の行に残った） */}
          <p className="mt-8 max-w-[42rem] text-sm leading-relaxed text-stone-700">
            {/* 2つの文を1行に続けて書く（行を分けると、句点の後ろに空白が入る） */}
            {t.fromInsidePark}
            <Link href={`${pages.guide.href}#flow`} className={inlineLink}>
              {t.flowLink}
            </Link>
            {t.flowAfter}
          </p>
        </RangeSection>

        {/* 車と電車・バスの道順は、薄い灰色の面に左右に並べる（幅 1024px 以上）。来る手段の違う2つを見比べられる */}
        <div className={`${sectionBand} grid gap-y-16 lg:grid-cols-2 lg:gap-x-16`}>
          <RangeSection id="by-car" title={t.byCar}>
            <RouteSteps locale={locale} label={t.carLabel} steps={t.carRoute} />
            <div className="mt-8 border-t border-stone-300 pt-1">
              <FactTable caption={t.parkingCaption}>
                <FactRow label={t.parkingLabel}>{info.parkingSummary}</FactRow>
                <FactRow label={t.whenFull}>
                  {t.whenFullText}
                  <span className="mt-1 block text-stone-700">{t.parkingLinks}</span>
                </FactRow>
              </FactTable>
            </div>
          </RangeSection>

          <RangeSection id="by-train" title={t.byTrain}>
            {/* 降りる駅と、バスに乗る駅前のバスターミナルの写真（仮置き。lib/provisional-photos.ts） */}
            <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4">
              <PhotoFigure photo={provisionalPhotos.stationSign} sizes="(min-width: 1024px) 16rem, 50vw" />
              <PhotoFigure photo={provisionalPhotos.busTerminal} sizes="(min-width: 1024px) 16rem, 50vw" />
            </div>
            <RouteSteps locale={locale} label={t.trainLabel} steps={t.transitRoute} />
            <p className="mt-4 text-sm text-stone-700">
              {t.busTimes((label) => (
                <a
                  href={accessSummary.busTimetableUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  hrefLang={jaOnly}
                  className={inlineLink}
                >
                  {label}
                  <span className="sr-only">{t.newTab}</span>
                </a>
              ))}
            </p>
          </RangeSection>
        </div>

        <RangeSection id="barrier-free" title={t.barrierFree}>
          <FactTable caption={t.barrierFreeCaption}>
            <FactRow label={t.rows.parking}>
              {info.barrierFree.parking}
              {t.sentenceEnd}
              <span className="mt-1 block text-stone-700">{t.rows.overflowParking}</span>
            </FactRow>
            <FactRow label={t.rows.fromOverflow}>{t.rows.overflowRoute}</FactRow>
            <FactRow label={t.rows.fromInsidePark}>{t.rows.parkPath}</FactRow>
            <FactRow label={t.rows.route}>
              {info.barrierFree.route}
              {t.sentenceEnd}
            </FactRow>
            <FactRow label={t.rows.ticketMachine}>
              {info.barrierFree.ticketMachine}
              {t.sentenceEnd}
            </FactRow>
            <FactRow label={t.rows.passages}>
              {info.barrierFree.passages}
              {t.sentenceEnd}
            </FactRow>
            <FactRow label={t.rows.lanes}>
              {info.barrierFree.lanes}
              {t.sentenceEnd}
            </FactRow>
            <FactRow label={t.rows.toilet}>
              {info.barrierFree.toilet}
              {t.sentenceEnd}
            </FactRow>
            <FactRow label={t.rows.discount}>{t.rows.discountText}</FactRow>
            <FactRow label={t.rows.carer}>
              {info.barrierFree.carer}
              {t.sentenceEnd}
            </FactRow>
          </FactTable>
          {hasPhoto(rangePhotos.accessibleParking, rangePhotos.rangeEntrance) && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <PhotoSlot photo={rangePhotos.accessibleParking} />
              <PhotoSlot photo={rangePhotos.rangeEntrance} />
            </div>
          )}
          <p className="mt-5 text-sm leading-relaxed text-stone-800">
            {t.questionsBefore}
            <a href={`tel:${shootingRange.telephone}`} className={`${inlineLink} whitespace-nowrap tabular-nums`}>
              {shootingRange.telephone}
            </a>
            {t.questionsAfter}
          </p>
        </RangeSection>

        <PhotoCredits
          locale={locale}
          photos={[headPhotos.access.photo, provisionalPhotos.stationSign, provisionalPhotos.busTerminal]}
        />

        <RangeShare locale={locale} path={pages.access.href} title={t.title} />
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
function RouteSteps({
  locale,
  label,
  steps,
  photoBeside = false,
}: {
  locale: Locale;
  label: string;
  steps: Step[];
  photoBeside?: boolean;
}) {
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
              <p className="leading-relaxed font-bold tracking-[0.04em] text-stone-900 lg:col-start-1">
                {/* 英語の道順に添えた日本語の表記（駅名標・看板）に lang="ja" を付ける（日本語の文はそのまま） */}
                <MarkJapanese locale={locale} text={step.title} />
              </p>
              {step.description && (
                <p className="mt-0.5 text-sm leading-relaxed text-stone-700 lg:col-start-1">
                  {typeof step.description === 'string' ? (
                    <MarkJapanese locale={locale} text={step.description} />
                  ) : (
                    step.description
                  )}
                </p>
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
