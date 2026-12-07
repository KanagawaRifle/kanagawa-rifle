import Link from 'next/link';

import { loadNoticeSnapshot } from '@/lib/range-notice-snapshot';
import {
  openingHours,
  parkLinks,
  parkSiteLabel,
  shootingRange,
  shootingRangePlaceSchema,
  shootingRangeWebPageSchema,
} from '@/lib/shooting-range';

import { JsonLd } from '../_components/json-ld';
import { headPhotos, RangeHeader } from '../_components/range-header';
import { RangeNotices } from '../_components/range-notices';
import { PhotoCredits } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { createRangeMetadata } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, noteList, pageContainer, sectionStack } from '../_lib/styles';

/** お知らせの一覧をサーバーで作り直す間隔（秒）。施設トップと同じ（lib/range-notice-snapshot.ts） */
export const revalidate = 600;

const title = 'お知らせ（臨時休場・大会による利用の制限）【くりはま花の国エアライフル射撃場】';
const description = `${shootingRange.name}（神奈川県横須賀市）のお知らせ。臨時休場・臨時開場、大会の日の一般練習・ビームライフル体験への影響、射撃場からのお知らせを、今日から2か月先まで掲載します。`;

export const metadata = createRangeMetadata({
  path: rangePages.news.href,
  title,
  description,
  ogImage: { title: 'お知らせ', subtitle: '臨時休場・大会による利用の制限' },
});

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    shootingRangeWebPageSchema({ path: rangePages.news.href, name: title, description }),
    shootingRangePlaceSchema(),
  ],
};

export default async function ShootingRangeNewsPage() {
  const noticeSnapshot = await loadNoticeSnapshot();
  return (
    <>
      <JsonLd data={jsonLd} />
      {/*
        導入の文。お知らせは予定表を読んでから描くので、最初から出ているこの文を最も大きな文字の塊にしておく
        （無いと、予定表の後に現れるお知らせの文が LCP になり、読み込みを待つことになる）
      */}
      <RangeHeader
        current="news"
        lead={
          <>
            ここに載っていない日は、通常どおり開場しています（{openingHours.closedDay}は休場。
            {openingHours.closedDayNote}）。
          </>
        }
      />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="notices" title="現在のお知らせ">
          <RangeNotices reserveClass="min-h-[36rem]" snapshot={noticeSnapshot} />
          <ul className={noteList}>
            <li>
              日ごとの一般練習・ビーム体験の可否は、
              <Link href={`${rangePages.overview.href}#days`} className={inlineLink}>
                利用カレンダー
              </Link>
              でご確認ください。
            </li>
            <li>
              荒天などの臨時休場は、
              <a href={parkLinks.news} target="_blank" rel="noopener noreferrer" className={inlineLink}>
                {parkSiteLabel}のお知らせ
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
              でもお知らせします。
            </li>
          </ul>
        </RangeSection>

        <PhotoCredits photos={[headPhotos.news.photo]} />

        <RangeShare path={rangePages.news.href} title={title} />
      </div>
    </>
  );
}
