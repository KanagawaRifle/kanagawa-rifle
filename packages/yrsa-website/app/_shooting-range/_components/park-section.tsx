import type { Locale } from '@/lib/i18n';
import { type ProvisionalPhoto, provisionalPhotos } from '@/lib/provisional-photos';
import { rangeInfo } from '@/lib/range-info';
import { parkFlowers, parkLinks, seasons } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

import { MoreLink } from './more-link';
import { ParkSeasonNow } from './park-season-now';
import { PhotoFill } from './range-photo';
import { RangeSection } from './range-section';
import { displayFont, noteList, subHeading } from '../_lib/styles';

/**
 * 公園の節の文（言語ごと）。公園のホームページは日本語だけなので、英語のリンクには「（日本語）」と書く
 *
 * links は公園の案内へのリンク。公園のホームページを新しいタブで開く。
 */
const text = {
  ja: {
    title: '射撃場のある公園',
    links: [
      { href: parkLinks.flowers, label: '公園のお花情報' },
      { href: parkLinks.blog, label: '公園だより（最新の開花）' },
      { href: parkLinks.news, label: '公園のお知らせ（開園の状況）' },
    ],
    newTab: '（くりはま花の国のホームページ・新しいタブで開きます）',
    flowersHeading: '花畑の季節の花',
    now: 'いま',
    inSeason: 'が見ごろ。',
    fieldPhotosCaption: '春のポピー（ポピー・コスモス園）・春のネモフィラ（天空の花畑）・秋のコスモス・ハーブ園',
    notes: [
      'ポピー・コスモス園には、春はポピー、秋はコスモスが約100万本咲きます。',
      '見ごろは年によって変わります。',
      '公園と射撃場は入口が別で、公園の中から射撃場へは入れません。',
    ],
  },
  en: {
    title: 'The park around the range',
    links: [
      { href: parkLinks.flowers, label: 'Flower information (Japanese)' },
      { href: parkLinks.blog, label: 'Park blog: latest blooms (Japanese)' },
      { href: parkLinks.news, label: 'Park news: opening status (Japanese)' },
    ],
    newTab: ' (Kurihama Flower Park website, opens in a new tab)',
    flowersHeading: 'Seasonal flowers in the flower fields',
    now: 'Now',
    inSeason: ', in season: ',
    fieldPhotosCaption:
      'Spring poppies (Poppy & Cosmos Garden), spring nemophila (Sky Flower Field), autumn cosmos and the herb garden',
    notes: [
      'In the Poppy & Cosmos Garden, about one million poppies bloom in spring and cosmos in autumn.',
      'The best time to see the flowers changes from year to year.',
      'The park and the range have separate entrances. You cannot enter the range from inside the park.',
    ],
  },
} satisfies Record<Locale, unknown>;

/** 花畑の写真（仮置き）。大きい1枚と小さい3枚を、最初の写真の帯と同じく細い白い線で区切って敷き詰める */
const fieldPhotos = {
  large: provisionalPhotos.poppyField2,
  wide: provisionalPhotos.nemophilaField,
  small: [provisionalPhotos.cosmosField2, provisionalPhotos.herbGarden],
} as const;

/** 公園の節で使う写真（ページの終わりの写真の出典に載せる） */
/** 花畑の写真の下の説明（text の fieldPhotosCaption）は、写真に説明（caption）が入ったら出す */
const fieldPhotoList: readonly ProvisionalPhoto[] = [fieldPhotos.large, fieldPhotos.wide, ...fieldPhotos.small];
const fieldPhotosHaveCaptions = fieldPhotoList.every((photo) => photo.caption);

export const parkSectionPhotos = [
  fieldPhotos.large,
  fieldPhotos.wide,
  ...fieldPhotos.small,
  provisionalPhotos.flowerPoppy,
  provisionalPhotos.flowerNemophila,
  provisionalPhotos.flowerSunflower,
  provisionalPhotos.flowerCosmos,
  provisionalPhotos.flowerNanohana,
];

/** 季節の花の行に添える花の写真（仮置き） */
const flowerPhotos: Record<(typeof parkFlowers)[number]['name'], ProvisionalPhoto> = {
  ポピー: provisionalPhotos.flowerPoppy,
  ネモフィラ: provisionalPhotos.flowerNemophila,
  ヒマワリ: provisionalPhotos.flowerSunflower,
  コスモス: provisionalPhotos.flowerCosmos,
  ナノハナ: provisionalPhotos.flowerNanohana,
};

/**
 * 季節の花の表の列。花の写真・花の名前・春夏秋冬の4列
 *
 * 狭い画面では写真と名前を上の行に置き、季節の4列をその下に行の幅いっぱいに並べる（季節の帯は sm:contents で行の列に入る）。
 */
const flowerGrid = 'grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[5rem_10rem_repeat(4,minmax(0,1fr))]';

/**
 * 施設トップの「射撃場のある公園」。公園「くりはま花の国」の花畑の写真と、花畑の季節の花
 *
 * 射撃場は公園の中にあるが、ページが射撃場の規則と表だけでは、公園の名前が名前にしか出てこない（2026-12-06、ユーザーが
 * 「花の国なのに寂しい」と指摘）。花畑の写真を大きさを変えて敷き詰め（同じ大きさの枠を並べるカードの組み方にしない）、
 * 季節の花は花畑の案内板の花ごよみのように、季節の列に花の色の帯を引き、行ごとに花の写真を添える。
 * 見ごろ・開園の状況は変わるので書き写さず、公園のホームページへつなぐ。写真は仮置き（lib/provisional-photos.ts）。
 */
export function ParkSection({ locale }: { locale: Locale }) {
  const t = text[locale];
  const info = rangeInfo[locale];
  return (
    <RangeSection id="park" title={t.title}>
      <figure>
        {/* 幅 1024px 以上は、左に大きいポピー、右上に横長のネモフィラ、右下に小さい2枚。狭い画面は2列 */}
        <div className="grid grid-cols-2 gap-1 lg:h-[34rem] lg:grid-cols-4 lg:grid-rows-2">
          <div className="col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto">
            <PhotoFill photo={fieldPhotos.large} sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <div className="col-span-2 aspect-[2/1] lg:aspect-auto">
            <PhotoFill photo={fieldPhotos.wide} sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          {fieldPhotos.small.map((photo) => (
            <div key={photo.src} className="aspect-[4/3] lg:aspect-auto">
              <PhotoFill photo={photo} sizes="(min-width: 1024px) 25vw, 50vw" />
            </div>
          ))}
        </div>
        {/* 写真の下の説明は、写真がプレースホルダーのあいだ（説明の無いあいだ）は出さない */}
        {fieldPhotosHaveCaptions && (
          <figcaption className="mt-2 text-xs leading-relaxed text-stone-600">{t.fieldPhotosCaption}</figcaption>
        )}
      </figure>

      <div className="mt-14 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div>
          {/* 今日の季節の列に「いま」の線を引く（data-season。park-season-now.tsx） */}
          <ParkSeasonNow />
          <h3 id="park-flowers-heading" className={cn(subHeading, 'sm:text-xl')}>
            {t.flowersHeading}
          </h3>
          {/*
            季節の見出しの行。花の行の帯がどの季節かを示す（読み上げでは各行の季節の文字を読むので、この行は読まない）。
            今日の季節の見出しは太字にして、上に「いま」と書く
          */}
          <div aria-hidden="true" className={cn(flowerGrid, 'mt-6 pb-2 text-center text-sm text-stone-600')}>
            <span className="max-sm:hidden" />
            <span className="max-sm:hidden" />
            <span className="col-span-2 grid grid-cols-4 gap-x-0.5 sm:contents">
              {seasons.map((season) => (
                <span key={season} data-season={season} className="relative">
                  {info.seasons[season]}
                  <span data-season-flag="">{t.now}</span>
                </span>
              ))}
            </span>
          </div>
          <ul aria-labelledby="park-flowers-heading" className="border-t border-stone-300" role="list">
            {parkFlowers.map((flower, flowerIndex) => {
              const names = info.parkFlowers[flowerIndex]!;
              return (
                // 行が画面に入ったら、見ごろの帯を左の季節から順に伸ばす（data-range-motion="bars"。app/globals.css）
                <li
                  key={flower.name}
                  className={cn(flowerGrid, 'items-center gap-y-3 border-b border-stone-200 py-3')}
                  data-range-motion="bars"
                >
                  <div className="aspect-[4/3]">
                    <PhotoFill photo={flowerPhotos[flower.name]} alt="" sizes="5rem" />
                  </div>
                  <p className="min-w-0">
                    <span className={`${displayFont} text-lg leading-snug text-stone-900`}>{names.name}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed [word-break:auto-phrase] text-stone-700">
                      {/* 英語は「Poppies, in season: Spring, Poppy & Cosmos Garden」の順に読む（画面は季節と場所だけ） */}
                      {locale !== 'ja' && <span className="sr-only">{t.inSeason}</span>}
                      <span className="font-bold text-stone-900">{names.season}</span>
                      {locale === 'ja' && <span className="sr-only">{t.inSeason}</span>}
                      {/* 季節と場所の間は余白で空ける（空白の文字にすると、読み上げの文が「見ごろ。 」と途切れる） */}
                      <span className="ml-1.5">
                        {locale === 'ja' ? '' : <span className="sr-only">, </span>}
                        {names.place}
                      </span>
                    </span>
                  </p>
                  {/* 見ごろの季節の列に花の色の帯を引く。見ごろでない列には細い線だけを引き、帯の位置を読み取りやすくする */}
                  <span aria-hidden="true" className="col-span-2 grid grid-cols-4 gap-x-0.5 sm:contents">
                    {seasons.map((season, index) => (
                      <span key={season} data-season={season} className="relative flex h-3 items-center">
                        {(flower.seasons as readonly string[]).includes(season) ? (
                          <span
                            data-range-bar=""
                            className="block h-3 w-full"
                            style={
                              {
                                backgroundColor: flower.color,
                                '--range-bar-delay': `${index * 0.12}s`,
                              } as React.CSSProperties
                            }
                          />
                        ) : (
                          <span className="block h-px w-full bg-stone-200" />
                        )}
                        <span data-season-line="" />
                      </span>
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 注記と公園の案内へのリンク */}
        <div className="lg:pt-12">
          <ul className={cn(noteList, 'mt-0')}>
            {t.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <ul className="mt-5 border-t border-stone-300 pt-2" role="list">
            {t.links.map((item) => (
              <li key={item.href}>
                <MoreLink
                  href={item.href}
                  external
                  hrefLang={locale === 'ja' ? undefined : 'ja'}
                  newTabLabel={t.newTab}
                  className="text-[0.9375rem]"
                >
                  {item.label}
                </MoreLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RangeSection>
  );
}
