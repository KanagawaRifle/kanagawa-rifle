import Link from 'next/link';

import type { Locale } from '@/lib/i18n';
import { rangeInfo } from '@/lib/range-info';
import { loadNoticeSnapshot } from '@/lib/range-notice-snapshot';
import { parkLinks } from '@/lib/shooting-range';

import { JsonLd } from '../_components/json-ld';
import { headPhotos, RangeHeader } from '../_components/range-header';
import { RangeNotices } from '../_components/range-notices';
import { PhotoCredits } from '../_components/range-photo';
import { RangeSection } from '../_components/range-section';
import { RangeShare } from '../_components/range-share';
import { createRangeMetadata, rangePageJsonLd } from '../_lib/metadata';
import { rangePages } from '../_lib/pages';
import { inlineLink, noteList, pageContainer, sectionStack } from '../_lib/styles';

/** お知らせのページの文（言語ごと）。お知らせの件名・説明は予定表のまま（日本語） */
const text = {
  ja: {
    title: 'お知らせ（臨時休場・大会による利用の制限）【くりはま花の国エアライフル射撃場】',
    description: `${rangeInfo.ja.name}（神奈川県横須賀市）のお知らせ。臨時休場・臨時開場、大会の日の一般練習・ビームライフル体験への影響、射撃場からのお知らせを、今日から2か月先まで掲載します。`,
    ogImage: { title: 'お知らせ', subtitle: '臨時休場・大会による利用の制限' },
    lead: (
      <>
        ここに載っていない日は、通常どおり開場しています（{rangeInfo.ja.hours.closedDay}は休場。
        {rangeInfo.ja.hours.closedDayNote}）。
      </>
    ),
    current: '現在のお知らせ',
    calendar: (link: (label: string) => React.ReactNode) => (
      <>
        日ごとの一般練習・ビーム体験の可否は、{link('利用カレンダー')}
        でご確認ください。
      </>
    ),
    parkNews: (link: (label: string) => React.ReactNode) => (
      <>荒天などの臨時休場は、{link(`${rangeInfo.ja.parkSiteLabel}のお知らせ`)}でもお知らせします。</>
    ),
    newTab: '（新しいタブで開きます）',
  },
  en: {
    title: 'Notices: temporary closures and restrictions | Kurihama Flower Park Air Rifle Range',
    description: `Notices from the ${rangeInfo.en.name} in Yokosuka, Kanagawa: temporary closures and openings, how competitions affect practice and the beam rifle experience, and other news, for the next two months.`,
    ogImage: { title: 'Notices', subtitle: 'Temporary closures and restrictions' },
    lead: (
      <>
        On days not listed here, the range is open as usual (closed on {rangeInfo.en.hours.closedDay.toLowerCase()},{' '}
        {rangeInfo.en.hours.closedDayNote}). Notice titles and details are written in Japanese.
      </>
    ),
    current: 'Current notices',
    calendar: (link: (label: string) => React.ReactNode) => (
      <>To see whether practice and the beam rifle are available on a given day, check the {link('range calendar')}.</>
    ),
    parkNews: (link: (label: string) => React.ReactNode) => (
      <>
        Temporary closures due to bad weather are also announced in the {link('Kurihama Flower Park news (Japanese)')}.
      </>
    ),
    newTab: ' (opens in a new tab)',
  },
} satisfies Record<Locale, unknown>;

export function newsMetadata(locale: Locale) {
  const t = text[locale];
  return createRangeMetadata({
    locale,
    page: 'news',
    title: t.title,
    description: t.description,
    ogImage: t.ogImage,
  });
}

export async function NewsView({ locale }: { locale: Locale }) {
  const t = text[locale];
  const pages = rangePages[locale];
  const noticeSnapshot = await loadNoticeSnapshot(locale);
  return (
    <>
      <JsonLd data={rangePageJsonLd({ locale, page: 'news', name: t.title, description: t.description })} />
      {/*
        導入の文。お知らせは予定表を読んでから描くので、最初から出ているこの文を最も大きな文字の塊にしておく
        （無いと、予定表の後に現れるお知らせの文が LCP になり、読み込みを待つことになる）
      */}
      <RangeHeader locale={locale} current="news" lead={t.lead} />

      <div className={`${pageContainer} ${sectionStack} pb-20 sm:pb-28`}>
        <RangeSection id="notices" title={t.current}>
          <RangeNotices locale={locale} reserveClass="min-h-[36rem]" snapshot={noticeSnapshot} />
          <ul className={noteList}>
            <li>
              {t.calendar((label) => (
                <Link href={`${pages.overview.href}#days`} className={inlineLink}>
                  {label}
                </Link>
              ))}
            </li>
            <li>
              {t.parkNews((label) => (
                <a
                  href={parkLinks.news}
                  target="_blank"
                  rel="noopener noreferrer"
                  hrefLang={locale === 'ja' ? undefined : 'ja'}
                  className={inlineLink}
                >
                  {label}
                  <span className="sr-only">{t.newTab}</span>
                </a>
              ))}
            </li>
          </ul>
        </RangeSection>

        <PhotoCredits locale={locale} photos={[headPhotos.news.photo]} />

        <RangeShare locale={locale} path={pages.news.href} title={t.title} />
      </div>
    </>
  );
}
