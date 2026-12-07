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
    render(<NearViewFrame src="https://www.google.com/maps/embed?pb=x" title="射撃場の地図" />);
    const frame = screen.getByTitle('射撃場の地図');
    // 開いたときは読み込まない（内容の短いページで、地図の 600KiB ほどを最初に読まない）
    expect(frame).not.toHaveAttribute('src');
    expect(observe).toHaveBeenCalledWith(frame);
    act(() => notify([{ isIntersecting: false }]));
    expect(frame).not.toHaveAttribute('src');
    act(() => notify([{ isIntersecting: true }]));
    expect(frame).toHaveAttribute('src', 'https://www.google.com/maps/embed?pb=x');
    expect(disconnect).toHaveBeenCalled();
  });

  it('loads at once where IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<NearViewFrame src="https://example.test/map" title="地図" />);
    expect(screen.getByTitle('地図')).toHaveAttribute('src', 'https://example.test/map');
  });
});
