import Image from 'next/image';

import { arrivalStops, type RangePhoto } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

/** 写真の縦横比。現地の写真はすべて 4:3 で撮る（README の「現地の写真」） */
const PHOTO_WIDTH = 800;
const PHOTO_HEIGHT = 600;

/**
 * 現地の写真と、その説明（何を確かめて、どこへ進むか）
 *
 * 写真がまだなければ何も出さない（空の枠・「写真を準備しています」・撮影の指示は公開の画面に並べない）。
 * 道順は、写真がなくても本文と案内図だけで分かるようにしてある。
 * 実在の入口や設備を生成画像で代用しない。写真は lib/shooting-range.ts の rangePhotos に src を書くと出る。
 * 写真は 4:3 の枠で高さを先に取り（読み込んだときに下の内容を押し下げない）、最初の画面の外に置くので遅延読み込みにする。
 */
export function PhotoSlot({ photo, className }: { photo: RangePhoto; className?: string }) {
  if (!photo.src) return null;
  return (
    <figure className={cn('max-w-sm', className)}>
      {/* 画面に入ったときに現れる（range-photo.tsx の PhotoFill と同じ動き） */}
      <picture className="block aspect-[4/3] overflow-hidden bg-stone-200" data-range-motion="photo">
        {photo.avif && <source type="image/avif" srcSet={photo.avif} />}
        {photo.webp && <source type="image/webp" srcSet={photo.webp} />}
        <Image
          src={photo.src}
          alt={photo.alt ?? photo.caption}
          width={photo.width ?? PHOTO_WIDTH}
          height={photo.height ?? PHOTO_HEIGHT}
          sizes="(min-width: 640px) 24rem, calc(100vw - 4rem)"
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </picture>
      <figcaption className="mt-1 text-xs leading-relaxed text-stone-700">
        {/* 道順の地点の写真は、本文の道順・案内図と同じ印と名前を先に書く */}
        {photo.stop && (
          <span className="mr-1 font-bold text-stone-900">
            {arrivalStops[photo.stop].mark} {arrivalStops[photo.stop].name}
          </span>
        )}
        {photo.caption}
      </figcaption>
    </figure>
  );
}

/** 写真が1枚でもあるか（写真の列を置くかどうかを決める） */
export function hasPhoto(...photos: RangePhoto[]): boolean {
  return photos.some((photo) => Boolean(photo.src));
}
