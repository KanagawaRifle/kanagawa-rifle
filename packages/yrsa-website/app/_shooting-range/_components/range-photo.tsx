import Image from 'next/image';

import type { Locale } from '@/lib/i18n';
import type { NarrowImage, ProvisionalPhoto } from '@/lib/provisional-photos';
import { cn } from '@/lib/utils';

/** 狭い画面の切り抜き（narrow）を使う幅。ページの写真の帯が横長の帯（3:1）になる幅 768px 未満 */
const narrowMedia = '(max-width: 767px)';

/**
 * 枠いっぱいに敷く写真（ページの最初の写真の帯など）。枠の大きさは置く側で決め、写真は枠に合わせて切り抜く
 *
 * 最初の画面に入る写真は eager にし、いちばん大きな1枚だけ priority（fetchPriority="high"）にする。
 * 幅 800px に縮めた WebP がある写真は、sizes に合わせてブラウザが大きさを選ぶ。
 * narrow を渡すと、幅 768px 未満ではその切り抜きを読む（最初の画面の写真を小さくし、モバイルの LCP を速くする）。
 * 最初の画面の写真（eager・priority）は、ページを開いたときにわずかに寄った所から引き（data-range-hero）、
 * ほかの写真は、画面に入ったときに現れる（data-range-motion="photo"。動きは app/globals.css の「射撃場のページの動き」）。
 * 写真を少し拡大して動かすので、枠の外へはみ出した部分は切り取る。
 */
export function PhotoFill({
  photo,
  alt,
  sizes,
  eager = false,
  priority = false,
  lowPriority = false,
  narrow,
  className,
}: {
  photo: ProvisionalPhoto;
  /** 飾りとして読み上げないときは空文字にする */
  alt?: string;
  sizes: string;
  eager?: boolean;
  priority?: boolean;
  /**
   * 最初の画面に入るが LCP ではない写真。読み込みの優先度を下げ、LCP の写真と回線を取り合わないようにする
   * （施設トップの花畑。射場の写真と同時に読むと、モバイルの LCP が 0.5 秒ほど遅れた）
   */
  lowPriority?: boolean;
  /** 幅 768px 未満で読む切り抜き（lib/provisional-photos.ts の narrowImages） */
  narrow?: NarrowImage;
  className?: string;
}) {
  const firstScreen = eager || priority;
  return (
    <picture
      className="block h-full min-h-0 w-full overflow-hidden bg-stone-200"
      data-range-hero={firstScreen ? '' : undefined}
      data-range-motion={firstScreen ? undefined : 'photo'}
    >
      {narrow && <source media={narrowMedia} type="image/avif" srcSet={narrow.avif} sizes={narrow.sizes} />}
      {narrow && <source media={narrowMedia} type="image/webp" srcSet={narrow.webp} sizes={narrow.sizes} />}
      <source
        type="image/webp"
        srcSet={photo.webpSmall ? `${photo.webpSmall} 800w, ${photo.webp} ${photo.width}w` : photo.webp}
        sizes={sizes}
      />
      <Image
        src={photo.src}
        alt={alt ?? photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        loading={eager || priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : lowPriority ? 'low' : undefined}
        className={cn('h-full w-full object-cover', className)}
      />
    </picture>
  );
}

/**
 * ページで使った写真の出典の一覧。ページの終わり（共有の上）に小さくまとめて置く
 *
 * 写真ごとに見出しの帯や説明の下へ出典を書くと、画面が雑然として見えた（2026-12-07）。
 * 同じ出典の写真は1行にまとめ、写真の短い名前を並べる。協会の写真（sourceUrl が「/」）は載せない。
 * この射撃場・公園の写真でないもの（説明が「イメージ：」で始まるもの）は、写真のそばにも「イメージ」と書く。
 * すぐ下の共有のリンクとは間を詰めて（節の間隔 112px の代わりに 40px）ページの終わりの1つのまとまりにする
 * （小さな文字の行が広い余白に1行ずつ浮かぶと、作りかけのように見えた）。節の間隔は前の要素の下の余白なので、ここで上書きする。
 */
const creditText = {
  ja: { heading: '写真の出典', separator: '：', newTab: '（新しいタブで開きます）' },
  en: { heading: 'Photo credits', separator: ': ', newTab: ' (opens in a new tab)' },
} satisfies Record<Locale, unknown>;

export function PhotoCredits({
  locale,
  photos,
  className,
}: {
  locale: Locale;
  photos: readonly ProvisionalPhoto[];
  className?: string;
}) {
  const t = creditText[locale];
  const groups = new Map<string, ProvisionalPhoto[]>();
  for (const photo of photos) {
    // 協会の写真と、出典の無い写真（プレースホルダー）は載せない
    if (!photo.credit || !photo.sourceUrl || photo.sourceUrl === '/') continue;
    groups.set(photo.credit, [...(groups.get(photo.credit) ?? []), photo]);
  }
  if (groups.size === 0) return null;
  return (
    <div className={cn('mb-8 text-xs leading-relaxed text-stone-600 sm:mb-10', className)}>
      <p className="font-bold text-stone-700">{t.heading}</p>
      <ul className="mt-1 space-y-0.5" role="list">
        {[...groups].map(([credit, list]) => (
          <li key={credit}>
            {[...new Set(list.map((photo) => photo.name))].join('・')}
            {t.separator}
            <a
              href={list[0]?.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-visible:ring-range-600 underline decoration-stone-300 underline-offset-[0.2em] hover:decoration-stone-700 focus-visible:ring-2 focus-visible:outline-none"
            >
              {credit.replace(/^写真：/, '')}
              <span className="sr-only">{t.newTab}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 説明を添えた写真。縦横比の枠で高さを先に取る（読み込んだときに下の内容を押し下げない）
 *
 * 最初の画面の外に置くので遅延読み込みにする。出典はページの終わりの PhotoCredits にまとめる。
 */
export function PhotoFigure({
  photo,
  sizes,
  aspect = 'aspect-[4/3]',
  position,
  className,
}: {
  photo: ProvisionalPhoto;
  sizes: string;
  /** 枠の縦横比（Tailwind の aspect-*） */
  aspect?: string;
  /** 切り抜く位置（Tailwind の object-*） */
  position?: string;
  className?: string;
}) {
  return (
    <figure className={cn('min-w-0', className)}>
      <div className={aspect}>
        <PhotoFill photo={photo} sizes={sizes} className={position} />
      </div>
      {/* 説明の無い写真（プレースホルダー）は説明の欄を出さない */}
      {photo.caption && (
        <figcaption className="mt-2 text-sm leading-relaxed [word-break:auto-phrase] text-stone-700">
          {photo.caption}
        </figcaption>
      )}
    </figure>
  );
}
