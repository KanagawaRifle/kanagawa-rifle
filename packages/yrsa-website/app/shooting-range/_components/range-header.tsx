import Image from 'next/image';
import Link from 'next/link';

import { Breadcrumb } from '@/components';
import { shootingRange } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { PageToc } from './page-toc';
import { rangePages, type RangePageKey } from '../_lib/pages';
import { pageContainer, prose } from '../_lib/styles';

/**
 * 射撃場ページのページ切り替え
 *
 * 白地に文字だけで並べ、表示中のページは太字と施設の色の下線で示す。どのページでも同じ位置に置き、
 * スクロールしても上端に残す。
 */
export function RangeNav({ current }: { current: RangePageKey }) {
  return (
    // 上のサイトのヘッダーと一続きに見せる（間に線を引かない）。幅 360px でも6つが1行に収まるよう、字間は空けない
    <nav aria-label="射撃場のページ" className="sticky top-0 z-30 border-b border-stone-200 bg-white tracking-normal">
      <div className={cn(pageContainer, 'max-sm:px-0')}>
        <ul className="flex sm:-ml-3 md:-ml-4" role="list">
          {Object.entries(rangePages).map(([key, page]) => {
            const isActive = key === current;
            return (
              // 狭い画面では6つで行を埋め、幅 360px の端末でも横にはみ出さないようにする
              <li key={key} className="shrink-0 grow sm:grow-0">
                <Link
                  href={page.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    // 幅 768px 以上は、施設のサイトの主な案内として文字を一段大きくし、行の高さも取る
                    'focus-visible:ring-range-600 relative flex min-h-12 items-center justify-center px-1.5 text-sm whitespace-nowrap focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset sm:px-3 md:min-h-14 md:px-4 md:text-[0.9375rem]',
                    // 表示中のページは、文字を太くして下に線を引く（色だけに頼らない）
                    isActive
                      ? 'after:bg-range-800 font-bold text-stone-900 after:absolute after:inset-x-1.5 after:-bottom-px after:h-[3px] sm:after:inset-x-3 md:after:inset-x-4'
                      : 'font-medium text-stone-700 hover:text-stone-900 hover:underline hover:underline-offset-4',
                  )}
                >
                  {/* 狭い画面では短い名前を見せ、読み上げはどの幅でも正式な名前にする */}
                  <span aria-hidden="true" className="md:hidden">
                    {page.shortLabel}
                  </span>
                  <span className="max-md:sr-only">{page.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

/**
 * パンくず。射撃場の外へ戻る先を「協会トップ」と書き、射撃場のページ切り替えと区別する（上のサイトのヘッダーの協会名と同じ行き先）
 */
function RangeBreadcrumb({ current, className }: { current: RangePageKey; className?: string }) {
  const isOverview = current === 'overview';
  return (
    <Breadcrumb
      homeLabel="協会トップ"
      items={isOverview ? [] : [{ name: '射撃場', href: rangePages.overview.href }]}
      current={isOverview ? '射撃場' : rangePages[current].heading}
      tone="quiet"
      className={cn('text-xs sm:text-sm', className)}
    />
  );
}

/** ページの見出し（h1）の文字。字間を空けて組み、太さは本文の太字と同じにする */
const titleText = "[font-feature-settings:'palt'] font-bold tracking-[0.06em] [word-break:auto-phrase]";

/**
 * 施設トップの見出し（パンくず・施設名・所在地）
 *
 * 幅 768px 未満では写真の下に置く。768px 以上ではページ側で写真の上に重ね（page.tsx）、施設名を看板のように大きく、
 * 「くりはま花の国」「エアライフル射撃場」の2行に組む。写真の上でも読めるよう、パンくずと所在地の文字は白地のときより濃くする。
 */
export function RangeOverviewTitle({ subtitle, className }: { subtitle: string; className?: string }) {
  const heading = rangePages.overview.heading;
  const rest = heading.startsWith(shootingRange.park) ? heading.slice(shootingRange.park.length) : null;
  return (
    <header className={cn('text-stone-900', className)}>
      <RangeBreadcrumb
        current="overview"
        className="mb-2 sm:mb-4 md:mb-3 md:[&_[aria-current]]:text-stone-800 md:[&_a]:text-stone-900 md:[&_svg]:text-stone-600"
      />
      {/*
        施設名（16字）は、幅 360px でも1行に収める（2行だと「本日の利用案内」が最初の画面から出る）。
        幅 768px 以上では施設の看板のように、公園の名前を小さく1行目に置き、「エアライフル射撃場」を2行目に大きく組む
      */}
      <h1
        className={cn(
          titleText,
          'text-xl leading-tight max-sm:tracking-normal sm:text-3xl md:text-[2.75rem] md:leading-[1.2] lg:text-[3.25rem] xl:text-[3.75rem]',
        )}
      >
        {rest === null ? (
          heading
        ) : (
          <>
            <span className="inline-block md:mb-1 md:block md:text-[1.375rem] md:leading-snug md:tracking-[0.12em] lg:text-[1.5rem] xl:text-[1.75rem]">
              {shootingRange.park}
            </span>
            {rest}
          </>
        )}
      </h1>
      {/* 狭い画面では見出しの下の一行を省き、「本日の利用案内」を最初の画面に入れる */}
      <p className="text-sm tracking-[0.04em] text-stone-600 max-sm:sr-only sm:mt-2 md:mt-3 md:text-[0.9375rem] md:text-stone-800">
        {subtitle}
      </p>
    </header>
  );
}

interface RangeHeaderProps {
  /** 表示中のページ（施設トップ以外） */
  current: Exclude<RangePageKey, 'overview'>;
  /**
   * 見出しのすぐ下に置く導入の文（体験・大会・お知らせのページ）
   *
   * サーバーで描く大きな文字の塊として、予定表を読んでから現れる一覧より先に表示される（LCP が予定表の読み込みを待たない）。
   */
  lead?: React.ReactNode;
  /** ページ内の各節へのリンク。見出しの欄の終わりに置く */
  toc?: readonly { id: string; label: string }[];
}

/** 1×1 の透明な GIF。幅 768px 未満では写真を出さないので、画像を取りに行かずにこれを使う */
const blankImage = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const wideMedia = '(min-width: 768px)';

/**
 * 各ページの見出しの後ろに敷く射場の写真（幅 768px 以上）。施設トップと同じ写真で、どのページも同じ施設の案内だと分かるようにする
 *
 * 見出しの文字は写真の明るい天井に載せ、的の番号札は見出しの下に見えるように切り出す（object-position）。
 * 内容は見出しの文字が伝えるので、写真は飾りとして読み上げない（alt=""）。
 * 幅 768px 未満では見出しを白地に置いて本文を先に見せ、写真は取りに行かない（source の media に合わないと blankImage になる）。
 * 768px 以上では最初の画面で最も大きな要素（LCP）になるので、遅延読み込みにしない。
 */
function HeadPhoto() {
  const { heroImage } = shootingRange;
  return (
    <picture className="absolute inset-0 hidden bg-stone-200 md:block">
      <source
        media={wideMedia}
        type="image/avif"
        srcSet={`${heroImage.avif} 640w, ${heroImage.avif2x} 1280w`}
        sizes="100vw"
      />
      <source
        media={wideMedia}
        type="image/webp"
        srcSet={`${heroImage.webp} 640w, ${heroImage.webp2x} 1280w`}
        sizes="100vw"
      />
      <Image
        src={blankImage}
        alt=""
        width={heroImage.width}
        height={heroImage.height}
        loading="eager"
        fetchPriority="high"
        className="h-full w-full object-cover object-[50%_68%]"
      />
    </picture>
  );
}

/**
 * 射撃場の各ページ（施設トップ以外）のページ切り替え・パンくず・見出し
 *
 * 幅 768px 以上では、施設トップと同じく射場の写真の上に見出しを大きな墨色の文字で置く（写真の帯の高さは 15rem）。
 * 狭い画面では白地に置く。下にキャッチコピーは置かない。導入の文とページ内のリンクは写真の下に続ける。
 * 見出しの欄は高さを抑え、幅 1280px・高さ 800px の画面でも最初の節（体験の概要など）の頭が見えるようにする。
 */
export function RangeHeader({ current, lead, toc }: RangeHeaderProps) {
  return (
    <>
      <RangeNav current={current} />
      <header className="text-stone-900">
        <div className="relative md:h-60">
          <HeadPhoto />
          <div className={cn(pageContainer, 'relative pt-5 sm:pt-7 md:pt-9')}>
            <RangeBreadcrumb
              current={current}
              className="mb-4 sm:mb-5 md:mb-3 md:[&_[aria-current]]:text-stone-800 md:[&_a]:text-stone-900 md:[&_svg]:text-stone-600"
            />
            <h1 className={cn(titleText, 'text-[1.875rem] leading-[1.3] sm:text-[2.5rem] lg:text-[2.75rem]')}>
              {rangePages[current].heading}
            </h1>
          </div>
        </div>
        {/*
          導入の文もページ内のリンクもないページ（アクセス・駐車場）は、空の欄の余白だけが写真の下に残らないよう、
          写真の帯から最初の節の見出しまでを、ほかのページの写真から導入の文までと同じくらいの間隔にする
        */}
        <div
          className={cn(
            pageContainer,
            lead || toc ? 'pb-10 sm:pb-12 md:pt-8 lg:pb-14' : 'pb-10 sm:pb-12 md:pt-12 md:pb-0',
          )}
        >
          {/* 導入の文は文節で折り返さない（長い文の行末がそろわなくなる） */}
          {lead && (
            <p
              className={cn(
                prose,
                'mt-4 max-w-[46rem] text-[1.0625rem] leading-[1.95] [word-break:normal] text-stone-700 sm:mt-5 sm:text-lg sm:leading-[1.95] md:mt-0',
              )}
            >
              {lead}
            </p>
          )}
          {toc && (
            <div className={cn('mt-4 sm:mt-5', !lead && 'md:mt-0')}>
              <PageToc items={toc} />
            </div>
          )}
        </div>
      </header>
    </>
  );
}
