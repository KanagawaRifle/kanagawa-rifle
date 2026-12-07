import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { rangePhotos } from '@/lib/shooting-range';

import { hasPhoto, PhotoSlot } from './_components/photo-slot';

vi.mock('next/image', () => ({
  default: ({ alt, width, height, loading }: { alt: string; width: number; height: number; loading: string }) => (
    <span role="img" aria-label={alt} data-width={width} data-height={height} data-loading={loading} />
  ),
}));

describe('PhotoSlot', () => {
  it('shows nothing on the page while the photo is not taken yet: no empty frame and no placeholder text', () => {
    const { container } = render(<PhotoSlot photo={rangePhotos.ticketMachine} />);
    // 公開の画面に空の枠や「写真を準備しています」を並べない。道順は本文と案内図で分かる
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText('写真を準備しています')).toBeNull();
    expect(hasPhoto(rangePhotos.ticketMachine, rangePhotos.reception)).toBe(false);
    expect(hasPhoto(rangePhotos.ticketMachine, { ...rangePhotos.reception, src: '/images/x.jpg' })).toBe(true);
  });

  it('shows the photo in a 4:3 frame with its alt text, size and caption once it is added', () => {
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
    expect(screen.getByRole('figure')).toHaveTextContent(photo.caption);
    // 道順の地点の写真は、本文の道順・案内図と同じ印と名前で始める
    expect(screen.getByRole('figure').querySelector('figcaption')).toHaveTextContent(/^② 事務所の券売機/);
  });
});
