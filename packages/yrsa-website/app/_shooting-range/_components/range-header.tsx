import Link from 'next/link';
import { ViewTransition } from 'react';

import { Breadcrumb } from '@/components';
import { siteConfig } from '@/lib/config';
import { type Locale, localeNames, locales } from '@/lib/i18n';
import { type NarrowImage, narrowImages, type ProvisionalPhoto, provisionalPhotos } from '@/lib/provisional-photos';
import { rangeInfo } from '@/lib/range-info';
import { cn } from '@/lib/utils';

import { PageToc } from './page-toc';
import { PhotoFill } from './range-photo';
import { RangeSectionBar } from './range-section-bar';
import { RangeLockup } from './range-site-header';
import { type RangeAnyPageKey, rangePageHeading, rangePageHref, rangePages } from '../_lib/pages';
import { displayFont, pageContainer, printOnWhite, prose } from '../_lib/styles';

/**
 * 射撃場ページのページ切り替え
 *
 * 白地に文字だけで並べ、表示中のページは太字と施設の色の下線で示す。どのページでも同じ位置に置き、
 * スクロールしても上端に残す。すぐ下に、いま読んでいる節の名前の細い帯（RangeSectionBar）を重ねる。
 */
const navText = {
  ja: { nav: '射撃場のページ', home: '協会トップ', range: '射撃場', breadcrumb: 'パンくずリスト', languages: '言語' },
  en: {
    nav: 'Range pages',
    home: siteConfig.shortName,
    range: 'Shooting range',
    breadcrumb: 'Breadcrumb',
    languages: 'Language',
  },
} satisfies Record<Locale, unknown>;

/** current がページ切り替えに出さないページ（rangeSubPages）なら、どの項目にも印を付けない */
export function RangeNav({ locale, current }: { locale: Locale; current: RangeAnyPageKey }) {
  return (
    // 上のサイトのヘッダーと一続きに見せる（間に線を引かない）。幅 360px でも6つが1行に収まるよう、字間は空けない。
    // 幅 1024px 以上では左端に施設名を置き、施設名とページ切り替えで1本の細い帯にする（サイトのヘッダーは出さない）
    // 印刷では出さない（紙の上ではページを切り替えられず、各ページの上端に重なる）
    <div className="sticky top-0 z-30 border-b border-stone-200 bg-white tracking-normal print:hidden">
      <div className={cn(pageContainer, 'flex items-center max-sm:px-0')}>
        <RangeLockup locale={locale} className="mr-6 hidden lg:flex xl:mr-8" />
        {/* 表示中のページの印は、ページを開いたときに中央から伸びる（data-range-nav。app/globals.css） */}
        <nav aria-label={navText[locale].nav} className="min-w-0 grow lg:ml-auto lg:grow-0" data-range-nav="">
          <ul className="flex sm:-ml-3 md:-ml-4 lg:-mr-3 lg:ml-0 xl:-mr-4" role="list">
            {Object.entries(rangePages[locale]).map(([key, page]) => {
              const isActive = key === current;
              return (
                // 狭い画面では6つで行を埋め、幅 360px の端末でも横にはみ出さないようにする
                <li key={key} className="shrink-0 grow sm:grow-0">
                  <Link
                    href={page.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      // 幅 768px 以上は、施設のサイトの主な案内として文字を一段大きくし、行の高さも取る。
                      // 幅 1024〜1279px は左端の施設名と並ぶので、文字と左右の余白を詰める（詰めないと幅 1024px で 70px ほど
                      // 横にはみ出し、ページ全体が横にスクロールした。2026-12-07）。幅 360px 未満（320px の端末）も左右の余白を詰める
                      'focus-visible:ring-range-600 relative flex min-h-12 items-center justify-center px-1.5 text-sm whitespace-nowrap focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset max-[359px]:px-1 sm:px-3 md:min-h-14 md:px-4 md:text-[0.9375rem] lg:px-3 lg:text-sm xl:px-4 xl:text-[0.9375rem]',
                      // 表示中のページは、文字を太くして下に線を引く（色だけに頼らない）
                      isActive
                        ? 'font-bold text-stone-900'
                        : 'font-medium text-stone-700 underline decoration-transparent underline-offset-4 hover:text-stone-900 hover:decoration-current',
                    )}
                  >
                    {/* 狭い画面では短い名前を見せ、読み上げはどの幅でも正式な名前にする */}
                    <span aria-hidden="true" className="md:hidden">
                      {page.shortLabel}
                    </span>
                    <span className="max-md:sr-only">{page.label}</span>
                    {/*
                      表示中のページの下線。射撃場の中でページを移ると、前のページの位置から新しいページの位置へ滑る
                      （React の ViewTransition。同じ名前の線を前後のページで対にする）。射撃場の外へ出入りするときは動かさない
                    */}
                    {isActive && (
                      <ViewTransition name="range-nav-current" share="auto" default="none">
                        <span
                          aria-hidden="true"
                          data-range-nav-current=""
                          className="bg-park-600 absolute inset-x-1.5 -bottom-px h-[3px] max-[359px]:inset-x-1 sm:inset-x-3 md:inset-x-4 lg:inset-x-3 xl:inset-x-4"
                        />
                      </ViewTransition>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <RangeSectionBar />
    </div>
  );
}

/**
 * パンくず。射撃場の外へ戻る先を「協会トップ」と書き、射撃場のページ切り替えと区別する
 *
 * 見出しのピンクの帯の上に白い文字で置く（tone="inverse"）。英語のページでは、協会トップ（日本語だけ）を協会の略称で書く。
 */
function RangeBreadcrumb({
  locale,
  current,
  className,
}: {
  locale: Locale;
  current: RangeAnyPageKey;
  className?: string;
}) {
  const isOverview = current === 'overview';
  const t = navText[locale];
  const pages = rangePages[locale];
  return (
    <Breadcrumb
      homeLabel={t.home}
      homeLang={locale === 'ja' ? undefined : 'ja'}
      label={t.breadcrumb}
      items={isOverview ? [] : [{ name: t.range, href: pages.overview.href }]}
      current={isOverview ? t.range : rangePageHeading(locale, current)}
      tone="inverse"
      // 射撃場の外（協会トップ）へは、押したときに読み込む（開くたびに先読みしない）
      prefetch={false}
      className={cn('text-xs sm:text-sm', className)}
    />
  );
}

/**
 * ほかの言語の同じページへのリンク（見出しの帯の右上。パンくずと同じ行）
 *
 * 切り替え先の言語の名前を、その言語で書く（「English」「日本語」）。言語ごとにルートのレイアウトが違うので、
 * 押したときにページ全体を読み込み直す。開くたびに先読みはしない。
 */
function LanguageSwitch({ locale, current }: { locale: Locale; current: RangeAnyPageKey }) {
  return (
    <ul aria-label={navText[locale].languages} className="flex shrink-0 gap-x-4 text-xs sm:text-sm" role="list">
      {locales
        .filter((other) => other !== locale)
        .map((other) => (
          <li key={other}>
            <Link
              href={rangePageHref(other, current)}
              hrefLang={other}
              lang={other}
              prefetch={false}
              className="inline-flex min-h-6 items-center font-bold text-white underline decoration-white/50 underline-offset-[0.2em] hover:decoration-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              {localeNames[other]}
            </Link>
          </li>
        ))}
    </ul>
  );
}

/**
 * ページの見出しの帯。写真の帯のすぐ下に、画面の幅いっぱいの公園のピンクの面を敷き、ページの名前を特大の文字で組む
 *
 * スポーツ施設・スタジアムのサイトのように、写真と特大の名前で始める（白地に小さな見出しを置く組み方は、自治体のサイトのように見えた）。
 * 横書きにして、英語の案内を作るときも同じ帯で組めるようにする。パンくずは帯の上に白い文字で置き、
 * 帯の下の端に所在地（施設トップ）と写真の出典を小さく添える。
 */
export function TitleBand({
  locale,
  current,
  children,
  note,
  credit,
}: {
  locale: Locale;
  current: RangeAnyPageKey;
  /** 見出し（h1） */
  children: React.ReactNode;
  /** 帯の下の端の左に添える一行（施設トップの所在地など） */
  note?: React.ReactNode;
  /** 帯の下の端の右に添える写真の出典 */
  credit?: React.ReactNode;
}) {
  return (
    <div className={cn('bg-park-700 text-white antialiased', printOnWhite)}>
      {/*
        上下の余白は、パンくずが帯の上端に貼り付いて見えないよう上にも取り、見出しの下は上より広くする
        （上 12px・下 20px では、帯の中で見出しが上に詰まって見えた。2026-12-07）
      */}
      <div className={cn(pageContainer, 'pt-4 pb-6 sm:pt-5 sm:pb-8 md:pt-6 md:pb-10')}>
        <div className="mb-3 flex items-start justify-between gap-x-4 sm:mb-4">
          <RangeBreadcrumb locale={locale} current={current} />
          <LanguageSwitch locale={locale} current={current} />
        </div>
        {children}
        {(note || credit) && (
          <div className="text-park-100 mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-xs sm:mt-4">
            {note && <p className="text-sm text-white">{note}</p>}
            {credit && <p className="ml-auto">{credit}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/** ページの見出し（h1）の文字。見出しの書体（Zen Kaku Gothic New Bold）で組む */
const titleText = `${displayFont} [word-break:auto-phrase]`;

/**
 * スキップリンク（components/skip-link.tsx）の移り先。ページ切り替えとパンくずの後のページの見出しにする
 *
 * tabIndex={-1} で、移ったときに見出しにフォーカスが移り（読み上げは見出しから始まる）、次の Tab キーで本文の最初のリンクへ進む。
 * 見出しは操作する部品ではないので、フォーカスの枠は出さない。
 */
const skipTarget = { id: 'range-content', tabIndex: -1 } as const;
const skipTargetClass = 'outline-none';

/**
 * ページを開いたときに、ピンクの帯の中から立ち上がる文字（data-range-rise。動きは app/globals.css）
 *
 * 外側の枠の下端で切り取り、内側の文字を下から持ち上げる。文字の並びと読み上げは変わらない。
 * delay は立ち上がりを遅らせる秒数（施設トップの2行の名前を、上の行から順に出す）。
 */
function RiseText({ children, className, delay }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <span
      data-range-rise=""
      className={className}
      style={delay === undefined ? undefined : ({ '--range-rise-delay': `${delay}s` } as React.CSSProperties)}
    >
      <span>{children}</span>
    </span>
  );
}

/**
 * 施設トップの見出し（h1）。「くりはま花の国」を小さく、「エアライフル射撃場」を特大（幅 870px 以上で 88px）にする
 *
 * 施設名（16字）を2行に組み、「エアライフル射撃場」の9字は幅 360px でも1行に収める（文字の大きさを画面の幅で決める）。
 * 読み上げでは2つの文字を続けて「くりはま花の国エアライフル射撃場」と読む。
 */
export function RangeOverviewTitle({ locale }: { locale: Locale }) {
  const heading = rangePages[locale].overview.heading;
  const { park } = rangeInfo[locale];
  const rest = heading.startsWith(park) ? heading.slice(park.length) : null;
  return (
    <h1 {...skipTarget} className={cn(titleText, skipTargetClass, 'leading-[1.05]')}>
      {rest === null ? (
        <RiseText className="block text-[clamp(1.75rem,6vw,5rem)]">{heading}</RiseText>
      ) : (
        <>
          <RiseText className="text-park-100 block text-[1.0625rem] leading-snug sm:text-xl md:text-2xl lg:text-[1.75rem]">
            {park}
          </RiseText>
          {/* 英語の名前の2つの語の間の空白（読み上げで「Kurihama Flower Park Air Rifle Range」と続けて読む。画面では行が分かれる） */}
          {locale === 'ja' ? null : ' '}
          {/*
            見出しの書体の仮名を詰めた（palt）ので、9字は約 8.5 字分の幅になる。幅 360〜390px の端末でも本文の幅の 9 割ほどまで大きくし
            （32px では幅の 4 分の 3 ほどで、特大の名前に見えなかった。2026-12-07）、幅 320px でも1行に収める
          */}
          <RiseText
            className={cn(
              'mt-1 block',
              // 英語の「Air Rifle Range」は15字で、日本語の9字より幅を取るので、文字を小さめにして幅 320px でも1行に収める
              locale === 'ja'
                ? 'text-[clamp(2rem,10.2vw,5.5rem)] whitespace-nowrap'
                : 'text-[clamp(1.875rem,9.2vw,5.5rem)] whitespace-nowrap',
            )}
            delay={0.22}
          >
            {rest.trim()}
          </RiseText>
        </>
      )}
    </h1>
  );
}

interface RangeHeaderProps {
  locale: Locale;
  /** 表示中のページ（施設トップ以外。ページ切り替えに出さないページも含む） */
  current: Exclude<RangeAnyPageKey, 'overview'>;
  /**
   * 見出しのすぐ下に置く導入の文（体験・大会・お知らせのページ）
   *
   * サーバーで描く大きな文字の塊として、予定表を読んでから現れる一覧より先に表示される（LCP が予定表の読み込みを待たない）。
   */
  lead?: React.ReactNode;
  /** ページ内の各節へのリンク。見出しの欄の終わりに置く */
  toc?: readonly { id: string; label: string }[];
}

/**
 * 各ページの最初の写真（仮置き。lib/provisional-photos.ts）。ページごとに内容の分かる写真を選ぶ
 *
 * position は写真の帯に合わせて切り抜く位置。narrow は幅 768px 未満の帯（3:1）に合わせて切り抜いた小さな画像。
 */
export const headPhotos: Record<
  Exclude<RangeAnyPageKey, 'overview'>,
  { photo: ProvisionalPhoto; position: string; narrow: NarrowImage }
> = {
  beamRifle: { photo: provisionalPhotos.rangeLanes, position: 'object-[50%_60%]', narrow: narrowImages.rangeLanes },
  guide: { photo: provisionalPhotos.rangeFront, position: 'object-[50%_70%]', narrow: narrowImages.rangeFront },
  competitions: {
    photo: provisionalPhotos.competitionHall,
    position: 'object-[50%_45%]',
    narrow: narrowImages.competitionHall,
  },
  access: { photo: provisionalPhotos.keikyuTrain, position: 'object-[50%_55%]', narrow: narrowImages.keikyuTrain },
  news: { photo: provisionalPhotos.poppyField2, position: 'object-[50%_60%]', narrow: narrowImages.poppyField2 },
  // 問い合わせ先の射撃場そのものの写真（利用案内のページと同じ射場の正面）
  contact: { photo: provisionalPhotos.rangeFront, position: 'object-[50%_70%]', narrow: narrowImages.rangeFront },
};

/**
 * 射撃場の各ページ（施設トップ以外）のページ切り替え・写真の帯・見出しの帯
 *
 * 写真は画面の幅いっぱいに置き（幅 768px 以上は高さを幅に合わせて決め、狭い画面は 3:1）、その下のピンクの帯にページの名前を
 * 特大の文字で組む。写真は内容を見出しの文字が伝えるので、飾りとして読み上げない（alt=""）。出典はページの終わりにまとめる。
 * 導入の文とページ内のリンクは帯の下の白地に続ける。下にキャッチコピーは置かない。
 */
export function RangeHeader({ locale, current, lead, toc }: RangeHeaderProps) {
  const head = headPhotos[current];
  return (
    <>
      <RangeNav locale={locale} current={current} />
      <header>
        <div className="aspect-[3/1] md:aspect-auto md:h-[clamp(13rem,22vw,20rem)]">
          <PhotoFill photo={head.photo} alt="" sizes="100vw" priority narrow={head.narrow} className={head.position} />
        </div>
        {/* この射撃場・公園の写真でないときだけ、帯の端に「イメージ」と書く（出典はページの終わりの PhotoCredits） */}
        <TitleBand
          locale={locale}
          current={current}
          credit={head.photo.caption?.startsWith('イメージ') ? head.photo.caption : undefined}
        >
          {/* 幅 768〜1023px でも施設トップの施設名との差が開きすぎないよう、画面の幅に合わせて大きくする（幅 900px 以上で 72px） */}
          <h1
            {...skipTarget}
            className={cn(titleText, skipTargetClass, 'text-[clamp(2rem,8vw,4.5rem)] leading-[1.15]')}
          >
            <RiseText>{rangePageHeading(locale, current)}</RiseText>
          </h1>
        </TitleBand>
        {(lead || toc) && (
          <div className={cn(pageContainer, 'pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pb-14')}>
            {/* 導入の文は文節で折り返さない（長い文の行末がそろわなくなる） */}
            {lead && (
              <p
                className={cn(
                  prose,
                  'max-w-[46rem] text-[1.0625rem] leading-[1.95] [word-break:normal] text-stone-700 sm:text-lg sm:leading-[1.95]',
                )}
              >
                {lead}
              </p>
            )}
            {toc && (
              <div className={cn(lead && 'mt-5')}>
                <PageToc locale={locale} items={toc} />
              </div>
            )}
          </div>
        )}
        {!lead && !toc && <div className="pb-10 sm:pb-12" />}
      </header>
    </>
  );
}
