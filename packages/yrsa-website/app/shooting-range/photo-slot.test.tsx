import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { rangePhotos } from '@/lib/shooting-range';

import { PhotoSlot } from './_components/photo-slot';

vi.mock('next/image', () => ({
  default: ({ alt, width, height, loading }: { alt: string; width: number; height: number; loading: string }) => (
    <span role="img" aria-label={alt} data-width={width} data-height={height} data-loading={loading} />
  ),
}));

describe('PhotoSlot', () => {
  it('shows a one-line placeholder and the directions in the caption while the photo is not taken yet', () => {
    const { container } = render(<PhotoSlot photo={rangePhotos.ticketMachine} />);
    expect(screen.getByText('写真を準備しています')).toBeVisible();
    expect(screen.queryByRole('img')).toBeNull();
    // 写真が無くても、説明だけで次に進む先が分かる
    expect(screen.getByRole('figure')).toHaveTextContent(rangePhotos.ticketMachine.caption);
    expect(container.querySelector('[data-photo-placeholder]')).not.toBeNull();
  });

  it('shows the photo in a 4:3 frame with its alt text and size once it is added, without the placeholder', () => {
    const photo = {
      ...rangePhotos.ticketMachine,
      src: '/images/shooting-range/ticket-machine.jpg',
      alt: 'アーチェリー場の手前の事務所。入口の右に券売機がある',
    };
    const { container } = render(<PhotoSlot photo={photo} />);
    const image = screen.getByRole('img', { name: photo.alt });
    // 読み込む前から高さを取れるよう、縦横比 4:3 の大きさを渡す。最初の画面の外なので遅延読み込み
    expect(image).toHaveAttribute('data-width', '800');
    expect(image).toHaveAttribute('data-height', '600');
    expect(image).toHaveAttribute('data-loading', 'lazy');
    expect(container.querySelector('picture')).toHaveClass('aspect-[4/3]');
    expect(container.querySelector('[data-photo-placeholder]')).toBeNull();
    expect(screen.getByRole('figure')).toHaveTextContent(photo.caption);
  });
});
