import '@testing-library/jest-dom/vitest';
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { NearViewFrame } from './_components/near-view-frame';

afterEach(() => vi.unstubAllGlobals());

describe('NearViewFrame', () => {
  it('loads the map only when it comes within 200px of the screen', () => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => {};
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn(function IntersectionObserver(this: unknown, callback: typeof notify, options: { rootMargin: string }) {
        notify = callback;
        expect(options.rootMargin).toBe('200px 0px');
        return { observe, disconnect };
      }),
    );
    const { container } = render(
      <NearViewFrame src="https://www.google.com/maps/embed?pb=x" title="射撃場の地図" className="aspect-[2/1]" />,
    );
    const box = container.firstElementChild;
    // 開いたときは読み込まない（内容の短いページで、地図の 600KiB ほどを最初に読まない）。
    // 中身の無い iframe（about:blank）も置かず、同じ大きさの枠だけを置く
    expect(box).toHaveClass('aspect-[2/1]');
    expect(screen.queryByTitle('射撃場の地図')).toBeNull();
    expect(observe).toHaveBeenCalledWith(box);
    act(() => notify([{ isIntersecting: false }]));
    expect(screen.queryByTitle('射撃場の地図')).toBeNull();
    act(() => notify([{ isIntersecting: true }]));
    expect(screen.getByTitle('射撃場の地図')).toHaveAttribute('src', 'https://www.google.com/maps/embed?pb=x');
    expect(disconnect).toHaveBeenCalled();
  });

  it('loads at once where IntersectionObserver is missing', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<NearViewFrame src="https://example.test/map" title="地図" />);
    expect(await screen.findByTitle('地図')).toHaveAttribute('src', 'https://example.test/map');
  });
});
