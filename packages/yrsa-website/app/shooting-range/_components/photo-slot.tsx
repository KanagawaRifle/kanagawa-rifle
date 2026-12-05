import Image from 'next/image';

import type { RangePhoto } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

/** 写真の縦横比。現地の写真はすべて 4:3 で撮る（README の「現地の写真」） */
const PHOTO_WIDTH = 800;
const PHOTO_HEIGHT = 600;

/**
 * 現地の写真と、その説明（何を確かめて、どこへ進むか）
 *
 * 写真がまだなければ、大きな空の枠は置かず「写真を準備しています」の一行と説明だけを出す。説明だけで道順が分かるようにしてある。
 * 実在の入口や設備を生成画像で代用しない。写真は lib/shooting-range.ts の rangePhotos に src を書くと出る。
 * 写真は 4:3 の枠で高さを先に取り（読み込んだときに下の内容を押し下げない）、最初の画面の外に置くので遅延読み込みにする。
 */
export function PhotoSlot({ photo, className }: { photo: RangePhoto; className?: string }) {
  return (
    <figure className={cn('max-w-sm', className)}>
      {photo.src ? (
        <picture className="block aspect-[4/3] bg-stone-200">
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
      ) : (
        <p
          data-photo-placeholder
          className="inline-block border border-dashed border-stone-400 bg-stone-50 px-2 py-0.5 text-xs text-stone-600"
        >
          写真を準備しています
        </p>
      )}
      <figcaption className="mt-1 text-xs leading-relaxed text-stone-700">{photo.caption}</figcaption>
    </figure>
  );
}
