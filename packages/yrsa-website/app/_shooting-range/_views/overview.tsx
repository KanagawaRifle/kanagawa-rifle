import Image from 'next/image';
import Link from 'next/link';

import { ArrowRightIcon } from '@/components/icons';
import type { Locale } from '@/lib/i18n';
import { narrowImages, provisionalPhotos } from '@/lib/provisional-photos';
import { rangeInfo } from '@/lib/range-info';
import { loadNoticeSnapshot } from '@/lib/range-notice-snapshot';
import { facility, familyExample, hourlyFees, shootingRange } from '@/lib/shooting-range';

import { JsonLd } from '../_components/json-ld';
import { KeepParens } from '../_components/keep-parens';
import { LazyRangeCalendar } from '../_components/lazy-range-calendar';
import { MoreLink } from '../_components/more-link';
import { ParkSection, parkSectionPhotos } from '../_components/park-section';
import { RangeNav, RangeOverviewTitle, TitleBand } from '../_components/range-header';
import { RangeNotices } from '../_components/range-notices';
import { PhotoCredits, PhotoFigure, PhotoFill } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { RangeTodayStrip } from '../_components/range-today-strip';
import { createRangeMetadata, rangePageJsonLd } from '../_lib/metadata';
import { rangeEntries, rangePages } from '../_lib/pages';
import {
  displayFont,
  figures,
  growUnderline,
  infoBody,
  infoLabel,
  inlineLink,
  pageContainer,
  phoneLink,
  printOnWhite,
  prose,
  sectionAnchor,
  sectionBand,
  sectionHeading,
  sectionStack,
} from '../_lib/styles';

const adultFee = hourlyFees[0];
const childFee = hourlyFees[2];

/** 沿革の一文（lib/shooting-range.ts の rangeHistory と同じ内容を文にした。利用案内のページの表は rangeHistory を使う） */
const rangeOrigin = {
  ja: '1999年に旧海軍施設の跡地に設置され、2016年の改装で電子標的になりました。',
  en: 'It was built in 1999 on the site of a former navy facility and switched to electronic targets in a 2016 renovation.',
} satisfies Record<Locale, string>;

/**
 * 施設トップの文（言語ごと）
 *
 * intro は冒頭の紹介文。見出しが施設名なので名前は繰り返さず、公認・射座数など表にある事実も書かない。
 * 末尾の「ビームライフルで射撃を体験」は体験のページへのリンクにする（introLink・introAfter）。
 * 公園の花は公園の「お花情報」の花畑の案内による（lib/shooting-range.ts の parkFlowers）。
 *
 * facilityText は「射場について」の説明。文と文の間に空白が入らないよう、1つの文字列にする
 * （JSX で文を行ごとに書くと、改行が空白になり、「使います。 ビーム」のように句点の後ろに空白が入った）。
 *
 * experienceFees は体験の案内の料金。市外から訪れる人が払う料金を大きく出し、市内の料金を下に添える
 * （市内の料金だけでは、市外から来る人には実際の額の半額ほどに見える）。
 * experienceFacts は体験の案内の料金の下に並べる要点。詳しい内容は体験のページにある。
 */
function overviewText(locale: Locale) {
  const info = rangeInfo[locale];
  const yen = info.formatYen;
  if (locale === 'ja') {
    const closedWeekday = info.hours.closedDay.replace('毎週', '');
    return {
      title: '射撃場【神奈川県横須賀市】くりはま花の国エアライフル射撃場',
      description: `神奈川県横須賀市の市営エアライフル射撃場。日本ライフル射撃協会公認、${facility.distance}・${facility.lanes}。銃の所持許可がなくても${info.hours.beamEligibility}ならビームライフルで射撃体験ができます。予約不要、${info.hours.open}、${closedWeekday}休場。${info.accessSummary.transit}、${info.accessSummary.busStopWalk}。`,
      keywords: [
        '射撃場',
        '神奈川県 射撃場',
        '横須賀市 射撃場',
        'エアライフル射撃場',
        'くりはま花の国',
        'ライフル射撃',
        'ビームライフル体験',
        '射撃体験',
      ],
      // 共有画像はページの頭と同じく、公園の名前の下に施設名を大きく、その下に所在地を書く（lib/server/opengraph.tsx の射撃場のテーマ）
      ogImage: { title: 'エアライフル射撃場', subtitle: '神奈川県横須賀市・公園「くりはま花の国」の中' },
      location: `${info.regionLocality}・公園「${info.park}」の中`,
      entries: '目的から探す',
      intro: `春のポピー・秋のコスモスで知られる横須賀市の公園「${info.park}」の中にある市営の射撃場で、${info.alternateName}とも呼ばれています。エアライフル・エアピストルの練習や競技会に使われているほか、銃の所持許可をお持ちでない方も、`,
      introLink: 'ビームライフルで射撃を体験',
      introAfter: 'できます。',
      quickInfo: '開場時間・料金',
      quickInfoMore: '利用案内・料金の詳細',
      hours: '開場時間',
      lastEntry: `最終受付 ${info.hours.lastEntry}`,
      beamReception: 'ビームライフル体験の受付',
      closedDays: '休場日',
      seeDays: '予定を見る',
      feeLabel: '施設利用料（1時間）',
      adultFee: (
        <>
          大人 {yen(adultFee.nonResident)}
          <span className="text-base whitespace-nowrap sm:text-lg">（市内 {yen(adultFee.resident)}）</span>
        </>
      ),
      feeTable: '料金表',
      feeNote: (
        <>
          小中学生は{yen(childFee.nonResident)}（市内は{yen(childFee.resident)}
          ）。ビームライフルはレンタル料が別にかかります。現金のみ
        </>
      ),
      access: 'アクセス',
      directions: '行き方',
      accessNote: `${info.accessSummary.busStopWalk}。射撃場専用の無料駐車場あり`,
      phone: '電話',
      phoneNote: '射撃場直通',
      news: 'お知らせ',
      experience: 'ビームライフル射撃体験',
      experienceText: `係員が使い方を説明します。${info.beamRifleExperience.seated}。${info.beamRifleExperience.score}。`,
      fee: '料金',
      separator: '・',
      experienceFees: [
        { label: '大人', amount: familyExample.adult.nonResident },
        { label: '小中学生', amount: familyExample.child.nonResident },
      ],
      perHour: '1時間・レンタル料込み',
      residentFees: (
        <>
          横須賀市内に在住・在勤・在学の方は、
          <span className="whitespace-nowrap">大人 {yen(familyExample.adult.resident)}</span>・
          <span className="whitespace-nowrap">小中学生 {yen(familyExample.child.resident)}</span>
        </>
      ),
      experienceFacts: [
        { label: '対象', value: info.hours.beamEligibility, note: '銃の所持許可は要りません' },
        { label: '受付', value: info.hours.beamRifle, note: '予約不要・体験は1時間' },
      ],
      experienceMore: '体験の流れと料金',
      experienceDates: '体験できる日を見る',
      calendar: '利用カレンダー',
      facility: '射場について',
      facilityLead: `${facility.lanes}・射撃距離${facility.distance}の、日本ライフル射撃協会の公認射撃場です。`,
      facilityText: `的は電子標的（Meyton）で、ビームライフル体験には興東電子のビーム標的を使います。ビームピストル用の射座も${facility.beamPistol.lanes}つあります（銃の貸し出しはありません）。冷暖房があります。${info.visitInfo.wheelchair}。${rangeOrigin.ja}`,
      facilityMore: '設備・駐車場の詳細',
      events: '大会・教室',
      eventItems: [
        { href: '/competitions/monthly', name: '月例会', note: '毎月開催の射撃大会' },
        {
          href: '/competitions/rifle-shooting-class',
          name: 'ライフル射撃教室',
          note: '小学4年生〜中学3年生・毎週火曜日・木曜日',
        },
        { href: '/competitions/rank-list', name: '冬季ランクリスト', note: '全国ランキング大会' },
      ],
      eventsMore: '次回の日程・申込締切・資料',
      allCompetitions: 'すべての競技会',
    };
  }
  return {
    title: 'Air Rifle Range in Yokosuka, Kanagawa | Kurihama Flower Park Air Rifle Range',
    description: `A public air rifle range run by Yokosuka City in Kanagawa, certified by the Japan Rifle Shooting Association, with ${info.facility.lanes} at ${info.facility.distance}. Without a gun license, anyone from 5th grade up can try beam rifle shooting. No reservation needed. Open ${info.hours.open}, closed on Mondays. ${info.accessSummary.transit}, ${info.accessSummary.busStopWalk}.`,
    keywords: [
      'air rifle range',
      'shooting range Kanagawa',
      'shooting range Yokosuka',
      'shooting range near Tokyo',
      'beam rifle experience',
      'Kurihama Flower Park',
      'things to do in Yokosuka',
    ],
    ogImage: { title: 'Air Rifle Range', subtitle: 'In Kurihama Flower Park, Yokosuka, Kanagawa' },
    location: `In ${info.park}, ${info.regionLocality}`,
    entries: 'Find by purpose',
    intro: `This city-run shooting range sits inside ${info.park} (Kurihama Hana-no-Kuni), a Yokosuka park known for its spring poppies and autumn cosmos. It is used for air rifle and air pistol practice and competitions, and even without a gun license, you can `,
    introLink: 'try beam rifle shooting',
    introAfter: '.',
    quickInfo: 'Hours & Fees',
    quickInfoMore: 'Full guide & fees',
    hours: 'Opening hours',
    lastEntry: `Last entry ${info.hours.lastEntry}`,
    beamReception: 'Beam rifle check-in',
    closedDays: 'Closed',
    seeDays: 'See the calendar',
    feeLabel: 'Facility fee (1 hour)',
    adultFee: (
      <>
        Adults {yen(adultFee.nonResident)}
        <span className="text-base whitespace-nowrap sm:text-lg"> (Yokosuka {yen(adultFee.resident)})</span>
      </>
    ),
    feeTable: 'Fee table',
    feeNote: (
      <>
        Elementary & junior high students {yen(childFee.nonResident)} (Yokosuka: {yen(childFee.resident).toLowerCase()}
        ). Beam rifle rental is extra. Cash only
      </>
    ),
    access: 'Access',
    directions: 'Directions',
    accessNote: `${info.accessSummary.busStopWalk}. Free parking for the range`,
    phone: 'Phone',
    phoneNote: 'Direct line to the range (Japanese)',
    news: 'Notices',
    experience: 'Beam Rifle Experience',
    experienceText: `Staff show you how to shoot. ${info.beamRifleExperience.seated}. ${info.beamRifleExperience.score}.`,
    fee: 'Fee',
    separator: ', ',
    experienceFees: [
      { label: 'Adults', amount: familyExample.adult.nonResident },
      { label: 'Children', amount: familyExample.child.nonResident },
    ],
    perHour: '1 hour, rental included. Children: elementary & junior high students',
    residentFees: (
      <>
        For people who live, work or study in Yokosuka:{' '}
        <span className="whitespace-nowrap">adults {yen(familyExample.adult.resident)}</span>,{' '}
        <span className="whitespace-nowrap">children {yen(familyExample.child.resident)}</span>
      </>
    ),
    experienceFacts: [
      { label: 'Who', value: info.hours.beamEligibility, note: 'No gun license needed' },
      { label: 'Check-in', value: info.hours.beamRifle, note: 'No reservation, 1-hour session' },
    ],
    experienceMore: 'How it works & fees',
    experienceDates: 'See available days',
    calendar: 'Range calendar',
    facility: 'About the range',
    facilityLead: `A range certified by the Japan Rifle Shooting Association, with ${info.facility.lanes} at a distance of ${info.facility.distance}.`,
    facilityText: `It uses Meyton electronic targets, and Koto Denshi beam targets for the beam rifle experience. There is also ${facility.beamPistol.lanes} firing point for beam pistols (no pistol rental). The range is heated and air-conditioned. ${info.visitInfo.wheelchair}. ${rangeOrigin.en}`,
    facilityMore: 'Equipment & parking details',
    events: 'Competitions & Classes',
    eventItems: [
      {
        href: '/competitions/monthly',
        name: 'Monthly Match',
        note: 'A shooting match held every month (Japanese page)',
      },
      {
        href: '/competitions/rifle-shooting-class',
        name: 'Rifle Shooting Class',
        note: 'For ages about 9–15, Tuesdays and Thursdays (Japanese page)',
      },
      { href: '/competitions/rank-list', name: 'Winter Rank List', note: 'A national ranking match (Japanese page)' },
    ],
    eventsMore: 'Next dates, deadlines & documents',
    allCompetitions: 'All competitions (Japanese)',
  };
}

export function overviewMetadata(locale: Locale) {
  const t = overviewText(locale);
  return createRangeMetadata({
    locale,
    page: 'overview',
    title: t.title,
    description: t.description,
    keywords: t.keywords,
    ogImage: t.ogImage,
  });
}

const narrowMedia = '(max-width: 639px)';

/** 体験の帯・射場について・大会・教室の写真（仮置き。lib/provisional-photos.ts） */
const experiencePhoto = provisionalPhotos.rangeLanes;
const facilityPhoto = provisionalPhotos.scoreMonitor;
const eventsPhoto = provisionalPhotos.competitionHall;

/** 最初の写真の帯の花畑（仮置き。lib/provisional-photos.ts） */
const heroFlowers = [provisionalPhotos.poppyField] as const;

/**
 * 最初の画面の写真の帯。射場の写真と、公園の花畑の写真を、画面の幅いっぱいに2枚並べる（射場｜公園の丘）
 *
 * 無人の屋内の射場の写真だけでは、「花の国」の施設なのに寂しく、公共施設の案内のように見えた（2026-12-06）。
 * 幅 768px 以上は射場とポピーを 56:44、狭い画面は 3:2 で並べる。以前は幅 768px 以上でネモフィラを加えた3枚（52:30:18）にしていたが、
 * 右端の細い1枚が切り抜きの寄せ集めのように見えた（2026-12-07）。ネモフィラは公園の節に大きく載せている。
 * 帯の左 56% に射場を置くと、1〜8番の的はどの幅でも切れずに入る。高さは先に決めておき、写真が届いても下の内容が動かない。
 * 帯の高さは、本日の利用案内（開場日の2つの答えと理由）まで幅 360px・高さ 640px と幅 1280px・高さ 800px の最初の画面に入るように
 * 決める（狭い画面は 12:5、幅 768px 以上は画面の幅の 26.5%。2026-12-07 に本日の利用案内の文字を大きくしたときに低くした）。
 * どれも最初の画面に入るので遅延読み込みにせず、最も大きな射場の写真（LCP になりうる）を先に読み込む。
 * 内容は施設名と紹介文が伝えるので、写真は説明の代わりにしない（代替テキストは写っているものを書く）。
 * ページを開いたときに、写真がわずかに寄った所から引く（data-range-hero。PhotoFill の最初の画面の写真と同じ）。
 */
function HeroPhotos({ locale }: { locale: Locale }) {
  const { heroImage } = shootingRange;
  const [poppy] = heroFlowers;
  return (
    <div className="grid aspect-[12/5] grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-1 bg-white sm:aspect-[3/1] md:aspect-auto md:h-[clamp(18rem,26.5vw,30rem)] md:grid-cols-[minmax(0,56fr)_minmax(0,44fr)]">
      <picture className="block min-h-0 overflow-hidden bg-stone-200" data-range-hero="">
        <source
          media={narrowMedia}
          type="image/avif"
          srcSet={`${heroImage.narrow.avif} ${heroImage.narrow.width}w`}
          sizes="80vw"
        />
        <source
          media={narrowMedia}
          type="image/webp"
          srcSet={`${heroImage.narrow.webp} ${heroImage.narrow.width}w`}
          sizes="80vw"
        />
        <source type="image/avif" srcSet={`${heroImage.avif} 640w, ${heroImage.avif2x} 1280w`} sizes="100vw" />
        <source type="image/webp" srcSet={`${heroImage.webp} 640w, ${heroImage.webp2x} 1280w`} sizes="100vw" />
        <Image
          src={heroImage.jpg}
          alt={rangeInfo[locale].heroAlt}
          width={heroImage.width}
          height={heroImage.height}
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-cover object-[50%_72%]"
        />
      </picture>
      <PhotoFill
        photo={poppy}
        sizes="(min-width: 768px) 44vw, 40vw"
        eager
        lowPriority
        narrow={narrowImages.poppyField}
        className="object-[50%_60%]"
      />
    </div>
  );
}

export async function OverviewView({ locale }: { locale: Locale }) {
  const t = overviewText(locale);
  const info = rangeInfo[locale];
  const pages = rangePages[locale];
  // 協会の競技会のページは日本語だけ。英語のページから案内するときは hrefLang を付ける
  const jaOnly = locale === 'ja' ? undefined : 'ja';
  const noticeSnapshot = await loadNoticeSnapshot(locale);
  return (
    <>
      <JsonLd data={rangePageJsonLd({ locale, page: 'overview', name: t.title, description: t.description })} />
      <RangeNav locale={locale} current="overview" />

      {/*
        最初の画面。写真の帯（射場と花畑）を画面の幅いっぱいに置き、その下の公園のピンクの帯に施設名を特大の文字で組み、
        本日の利用案内を一行の帯で続ける（スポーツ施設・スタジアムのサイトの組み方。横書きなので英語の案内も同じ帯で組める）。
        幅 360px・高さ 640px でも、本日の一般練習・ビーム体験が最初の画面に入る。
        写真は見出しの後ろに書き、見た目の順だけを先頭にする（読み上げでは施設名と本日の案内を先に読む）
      */}
      <div className="flex flex-col">
        <TitleBand locale={locale} current="overview" note={t.location}>
          <RangeOverviewTitle locale={locale} />
        </TitleBand>
        <RangeTodayStrip locale={locale} calendarHref="#days" />
        <div className="order-first">
          <HeroPhotos locale={locale} />
        </div>
      </div>

      {/*
        目的別の入口と紹介文。入口は見出しの書体で大きく並べ（自治体のサイトの定型の「目的から探す」の見出しは画面に出さない）、
        紹介文は大きな文字で添える。幅 1024px 以上は左に紹介文、右に入口。狭い画面では入口を先に置き、
        幅 640px 未満は1列にする（2列では「一般練習で／利用する」のように行き先の名前が途中で折り返した）
      */}
      <div
        className={`${pageContainer} grid gap-x-16 gap-y-8 pt-10 pb-4 sm:pt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-16`}
      >
        <nav aria-label={t.entries} className="lg:col-start-2 lg:row-start-1">
          <ul className="grid border-t border-stone-900 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1" role="list">
            {rangeEntries[locale].map((entry) => (
              <li key={entry.page} className="border-b border-stone-300">
                {/* 行き先の名前だけを書く（中身の列挙は各ページに任せる）。右端の矢印は公園のピンクにし、読み上げでは読まない */}
                <Link
                  href={pages[entry.page].href}
                  className="group focus-visible:ring-range-600 flex h-full min-h-16 items-center gap-2 py-2 pr-1 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset lg:min-h-[4.5rem]"
                >
                  <span
                    className={`${displayFont} text-[1.0625rem] leading-snug [word-break:auto-phrase] text-stone-900 sm:text-xl lg:text-2xl`}
                  >
                    <span className={growUnderline}>{entry.label}</span>
                  </span>
                  <ArrowRightIcon className="text-park-700 ml-auto h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none lg:h-6 lg:w-6" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p
          className={`${prose} text-[1.0625rem] leading-[2] text-stone-800 sm:text-lg sm:leading-[2] lg:col-start-1 lg:row-start-1 lg:text-xl lg:leading-[2]`}
        >
          {t.intro}
          <Link href={pages.beamRifle.href} className={inlineLink}>
            {t.introLink}
          </Link>
          {t.introAfter}
        </p>
      </div>

      <div className={`${pageContainer} ${sectionStack} pt-14 pb-20 sm:pt-20 sm:pb-24`}>
        {/*
          開場時間・料金（休場日・行き方・電話も）は、最初の画面のすぐ下に置く（観光施設の案内と同じく、探さずに読める）。
          見出しは自治体のサイトの定型の「基本情報」にせず、中身の名前にする。
          施設の入口の案内板のように、来る人がまず確かめる開場時間を上の段に大きく出し（最終受付・体験の受付はその右に添える）、
          休場日・料金・アクセス・電話を下の段に並べる（幅 1024px 以上は4列）。欄は上の細い罫線だけで区切り、箱や縦の線では囲まない
        */}
        <section
          id="quick-info"
          aria-labelledby="quick-info-heading"
          data-range-section=""
          className={`${sectionAnchor} ${sectionBand}`}
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 sm:mb-8">
            <h2 id="quick-info-heading" className={`${sectionHeading} text-stone-900`}>
              {t.quickInfo}
            </h2>
            <MoreLink href={pages.guide.href}>{t.quickInfoMore}</MoreLink>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-t border-stone-300 pt-4 pb-8 sm:col-span-2 md:grid md:grid-cols-[auto_minmax(0,1fr)] md:items-baseline-last md:gap-x-10 lg:col-span-4 lg:gap-x-14 lg:pb-10">
              <dt className={`${infoLabel} md:col-span-2`}>{t.hours}</dt>
              <dd className="mt-1">
                <span
                  className={`${figures} block text-[2.75rem] leading-none font-bold tracking-[0.02em] text-stone-900 sm:text-[3.5rem] lg:text-[4.25rem]`}
                >
                  {info.hours.open}
                </span>
              </dd>
              <dd className="mt-3 text-[0.9375rem] leading-relaxed text-stone-700 md:mt-0">
                {t.lastEntry}
                <br />
                {t.beamReception} <span className="whitespace-nowrap">{info.hours.beamRifle}</span>
              </dd>
            </div>
            <Fact label={t.closedDays} value={info.hours.closedDay} link={{ href: '#days', label: t.seeDays }}>
              {info.hours.closedDayNote}
              {t.separator}
              <KeepParens text={info.hours.yearEndClosure} />
            </Fact>
            {/* 市外の料金を先に出す（「大人 300円〜」だけでは、市外から来る人の料金の半額に見える） */}
            <Fact label={t.feeLabel} value={t.adultFee} link={{ href: `${pages.guide.href}#fees`, label: t.feeTable }}>
              {t.feeNote}
            </Fact>
            <Fact
              label={t.access}
              value={info.accessSummary.transit}
              link={{ href: pages.access.href, label: t.directions }}
            >
              {t.accessNote}
            </Fact>
            <Fact
              label={t.phone}
              value={
                <a href={`tel:${shootingRange.telephone}`} className={phoneLink}>
                  {shootingRange.telephone}
                </a>
              }
            >
              {t.phoneNote}
            </Fact>
          </dl>
        </section>

        <RangeSection id="news" title={t.news}>
          <RangeNotices locale={locale} limit={3} moreHref={pages.news.href} snapshot={noticeSnapshot} />
        </RangeSection>
      </div>

      {/*
        体験の案内は画面の幅いっぱいの公園のピンクの帯にして、お知らせのすぐ後に置く（観光で訪れる人の多くが目当てにする）。
        幅 1024px 以上は、左の 45% に射座の写真を帯の高さいっぱいに置き（画面の左端まで）、右に見出し・説明・料金・要点・行き先を縦に並べる。
        狭い画面では写真 → 見出し → 説明 → 料金 → 要点 → 行き先の順
      */}
      <section
        id="experience"
        aria-labelledby="experience-heading"
        data-range-section=""
        className={`${sectionAnchor} ${printOnWhite} bg-park-700 text-white antialiased lg:grid lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)]`}
      >
        <div className="aspect-[16/10] sm:aspect-[2/1] lg:aspect-auto">
          <PhotoFill photo={experiencePhoto} sizes="(min-width: 1024px) 45vw, 100vw" className="object-[50%_60%]" />
        </div>
        <div className="px-4 py-14 sm:px-6 sm:py-20 lg:py-24 lg:pr-[max(2rem,calc((100vw-72rem)/2+2rem))] lg:pl-16">
          <h2 id="experience-heading" className={`${sectionHeading}`}>
            {t.experience}
          </h2>
          <p className={`${prose} text-park-50 mt-5 max-w-xl leading-[1.95] sm:mt-6 sm:text-lg sm:leading-[1.95]`}>
            {t.experienceText}
          </p>
          {/* 料金の欄は2列ぶんの幅を取り、その下に対象・受付を2列で並べる（dl の中の div には dt と dd しか置けないので入れ子にしない） */}
          <dl className="mt-10 grid gap-x-8 sm:grid-cols-2">
            <div className="mb-6 border-t border-white/40 pt-4 sm:col-span-2">
              <dt className="text-park-100 text-sm">{t.fee}</dt>
              <dd className="mt-2">
                {/* 区分と金額を1行ずつ大きく組む。読み上げと文字の並びは「大人 1,470円・小中学生 930円」 */}
                {t.experienceFees.map((fee, index) => (
                  <span key={fee.label} className="flex items-baseline gap-4 tabular-nums">
                    {index > 0 && <span className="sr-only">{t.separator}</span>}
                    <span className="text-park-100 w-[5.5rem] shrink-0 text-base sm:text-lg">{fee.label} </span>
                    <span
                      className={`${figures} text-[2.75rem] leading-[1.15] font-bold tracking-[0.02em] sm:text-[3.75rem]`}
                    >
                      {info.formatYen(fee.amount)}
                    </span>
                  </span>
                ))}
                <span className="text-park-50 mt-3 block text-[0.9375rem]">{t.perHour}</span>
                <span className="text-park-100 mt-1 block text-sm leading-relaxed">{t.residentFees}</span>
              </dd>
            </div>
            {t.experienceFacts.map((fact) => (
              <div key={fact.label} className="border-t border-white/40 py-4">
                <dt className="text-park-100 text-sm">{fact.label}</dt>
                <dd className="mt-1">
                  <span className={`${figures} block text-xl font-bold tracking-[0.04em] sm:text-2xl`}>
                    {fact.value}
                  </span>
                  <span className="text-park-100 mt-1 block text-sm">{fact.note}</span>
                </dd>
              </div>
            ))}
          </dl>
          {/* 行き先は2つ: 体験の流れと料金（主）と、体験できる日（来る日を決める人のため、月の表へ直接） */}
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href={pages.beamRifle.href}
              className="text-park-800 hover:bg-park-50 focus-visible:ring-offset-park-700 inline-flex min-h-14 items-center bg-white px-8 font-bold tracking-[0.04em] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {t.experienceMore}
            </Link>
            <Link
              href={`${pages.beamRifle.href}#dates`}
              className="focus-visible:ring-offset-park-700 inline-flex min-h-10 items-center font-bold text-white underline decoration-white/60 underline-offset-[0.35em] transition-[text-decoration-color] duration-200 hover:decoration-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {t.experienceDates}
            </Link>
          </div>
        </div>
      </section>

      <div className={`${pageContainer} ${sectionStack} pt-16 pb-20 sm:pt-20 sm:pb-24`}>
        {/* 月の表の下の予定の一覧は、上の「お知らせ」と同じ予定が並ぶので、施設トップでは出さない */}
        <RangeSection id="days" title={t.calendar}>
          <LazyRangeCalendar locale={locale} showList={false} />
        </RangeSection>

        {/*
          射場の紹介は、項目名と答えの長い表（自治体の施設案内の組み方）にせず、大きな一文と短い文で書く。
          設備・駐車場・沿革などの表は利用案内のページ（「施設・設備」）にある。薄い灰色の面に置き、幅 1024px 以上は2列
        */}
        <RangeSection id="facility" title={t.facility} band>
          {/* 幅 1024px 以上は、左に電子標的の画面の写真、右に大きな一文と説明。狭い画面では一文 → 写真 → 説明 */}
          <div className="grid gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-16">
            <p
              className={`${displayFont} text-[1.5rem] leading-[1.55] [word-break:auto-phrase] text-stone-900 sm:text-[2rem] lg:col-start-2`}
            >
              {t.facilityLead}
            </p>
            <PhotoFigure
              photo={facilityPhoto}
              sizes="(min-width: 1024px) 34rem, 100vw"
              aspect="aspect-[4/3]"
              className="lg:col-start-1 lg:row-span-2 lg:row-start-1"
            />
            <div className="lg:col-start-2">
              <p className={`${prose} leading-[1.95] text-stone-700 sm:text-[1.0625rem]`}>{t.facilityText}</p>
              <MoreLink href={`${pages.guide.href}#facility`} className="mt-4">
                {t.facilityMore}
              </MoreLink>
            </div>
          </div>
        </RangeSection>

        {/*
          大会・教室は、競技の写真を横長に置き、その下に行き先ごとの欄を横に3つ並べる（幅 768px 以上）。縦の一覧が続く節と組み方を変える
        */}
        <RangeSection id="events" title={t.events}>
          <PhotoFigure
            photo={eventsPhoto}
            sizes="(min-width: 1152px) 68rem, 100vw"
            aspect="aspect-[2/1] md:aspect-[3/1]"
            position="object-[50%_40%]"
            className="mb-10"
          />
          <ul className="grid gap-x-10 md:grid-cols-3" role="list">
            {t.eventItems.map((event) => (
              <li key={event.href} className="border-t border-stone-900">
                {/* 名前は墨色にして、目的別の入口と同じく公園のピンクの矢印を添える（緑の大きな文字はリンクの色が浮いて見えた） */}
                <Link
                  href={event.href}
                  hrefLang={jaOnly}
                  className="group focus-visible:ring-range-600 block py-5 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset md:pb-8"
                >
                  <span className="flex items-center gap-2">
                    <span className={`${displayFont} text-xl leading-snug text-stone-900 sm:text-2xl`}>
                      <span className={growUnderline}>{event.name}</span>
                    </span>
                    <ArrowRightIcon className="text-park-700 ml-auto h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </span>
                  <span className="mt-2 block text-[0.9375rem] leading-relaxed text-stone-700">{event.note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col sm:flex-row sm:gap-x-10">
            <MoreLink href={pages.competitions.href}>{t.eventsMore}</MoreLink>
            <MoreLink href="/competitions" hrefLang={jaOnly}>
              {t.allCompetitions}
            </MoreLink>
          </div>
        </RangeSection>

        {/* 射撃場がある公園の写真と季節の花。施設の案内を読み終えた後に置く（公園と合わせて訪れる人のため） */}
        <ParkSection locale={locale} />

        <PhotoCredits
          locale={locale}
          photos={[...heroFlowers, experiencePhoto, facilityPhoto, eventsPhoto, ...parkSectionPhotos]}
        />
        <RangeShare locale={locale} path={pages.overview.href} title={t.title} />
      </div>
    </>
  );
}

/**
 * 基本情報の1つの欄。項目名・答え・補足・行き先の順に置く。dl の中の div には dt と dd しか置けない
 *
 * 欄の上に細い罫線を引いて区切る（縦の線や箱では囲まない）。薄い灰色の面に置くので、線は白地より一段濃い灰色（stone-300）にする。
 * 行き先のリンクは補足の文の後ろに続けず、欄の下端に「→」付きで置き、横に並んだ欄どうしで高さをそろえる
 * （小さな下線付きのリンクが補足の文の終わりに散らばると、行ごとに位置がばらばらで素人くさく見えた。2026-12-07）。
 */
function Fact({
  label,
  value,
  link,
  children,
}: {
  label: string;
  value: React.ReactNode;
  link?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col border-t border-stone-300 pt-4 pb-6">
      <dt className={infoLabel}>{label}</dt>
      <dd className={`${infoBody} mt-1 flex grow flex-col items-start`}>
        {/* 答えは短い句なので文節で折り返す（狭い欄でも「バス」などの語の途中で切らない）。この欄の答えは本文より二段大きくする */}
        <span
          className={`${figures} block text-xl leading-snug font-bold [word-break:auto-phrase] text-stone-900 sm:text-[1.375rem]`}
        >
          {value}
        </span>
        {/* 補足は2〜3行の短い文なので、文節で折り返す（「徒歩6」「分」のように数と単位の間で分かれない） */}
        <span className="mt-1.5 block text-sm leading-relaxed [word-break:auto-phrase] text-stone-700">{children}</span>
        {link && (
          <MoreLink href={link.href} className="mt-auto pt-2 text-sm">
            {link.label}
          </MoreLink>
        )}
      </dd>
    </div>
  );
}
