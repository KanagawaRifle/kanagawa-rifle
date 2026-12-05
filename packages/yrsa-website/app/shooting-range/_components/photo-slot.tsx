import Image from 'next/image';

import type { RangePhoto } from '@/lib/shooting-range';
import { cn } from '@/lib/utils';

/**
 * 現地の写真の枠。写真がまだなければ「写真を準備しています」と書いた枠を出す
 *
 * 実在の入口や設備を生成画像で代用しない。写真は lib/shooting-range.ts の rangePhotos に src を書くと出る。
 * 最初の画面の外に置くので遅延読み込みにする。
 */
export function PhotoSlot({ photo, className }: { photo: RangePhoto; className?: string }) {
  return (
    <figure className={cn('max-w-sm', className)}>
      {photo.src ? (
        <picture className="block bg-stone-200">
          {photo.avif && <source type="image/avif" srcSet={photo.avif} />}
          {photo.webp && <source type="image/webp" srcSet={photo.webp} />}
          <Image
            src={photo.src}
            alt={photo.alt ?? photo.caption}
            width={photo.width ?? 640}
            height={photo.height ?? 480}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
          />
        </picture>
      ) : (
        <div
          data-photo-placeholder
          className="flex aspect-[16/9] w-full items-center justify-center border border-dashed border-stone-400 bg-stone-100 px-3 text-center text-sm text-stone-700"
        >
          写真を準備しています
        </div>
      )}
      <figcaption className="mt-1 text-xs leading-relaxed text-stone-700">{photo.caption}</figcaption>
    </figure>
  );
}
