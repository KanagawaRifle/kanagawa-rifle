import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RangeMotion } from './_components/range-motion';

vi.mock('next/navigation', () => ({ usePathname: () => '/shooting-range' }));

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

const observer = vi.hoisted(() => ({
  callback: undefined as Callback | undefined,
  observed: [] as Element[],
  unobserved: [] as Element[],
}));

/** 画面の高さ 800px のとき、上端 top・高さ height の位置にある部品を置く */
function placeMotion(kind: string, top: number, height = 200): HTMLElement {
  const element = document.createElement('div');
  element.setAttribute('data-range-motion', kind);
  element.getBoundingClientRect = () => ({ top, bottom: top + height, left: 0, height }) as DOMRect;
  document.body.append(element);
  return element;
}

function enter(element: Element, top: number, left = 0): Partial<IntersectionObserverEntry> {
  return { target: element, isIntersecting: true, boundingClientRect: { top, left } as DOMRectReadOnly };
}

describe('RangeMotion', () => {
  const originalIntersectionObserver = global.IntersectionObserver;

  beforeEach(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
    observer.callback = undefined;
    observer.observed = [];
    observer.unobserved = [];
    global.IntersectionObserver = vi.fn().mockImplementation(function (callback: Callback) {
      observer.callback = callback;
      return {
        observe: (element: Element) => observer.observed.push(element),
        unobserve: (element: Element) => observer.unobserved.push(element),
        disconnect: vi.fn(),
      };
    }) as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    global.IntersectionObserver = originalIntersectionObserver;
    document.body.replaceChildren();
    vi.mocked(window.matchMedia).mockClear();
  });

  it('leaves parts already on screen alone and waits for the others', () => {
    const visible = placeMotion('photo', 600);
    const below = placeMotion('photo', 1200);
    const hidden = placeMotion('bars', 0, 0);
    render(<RangeMotion />);

    expect(visible).toHaveAttribute('data-range-motion-state', 'shown');
    expect(below).toHaveAttribute('data-range-motion-state', 'waiting');
    expect(hidden).toHaveAttribute('data-range-motion-state', 'waiting');
    expect(observer.observed).toEqual([below, hidden]);
  });

  it('starts the parts that enter together from the top, then from the left', () => {
    const lower = placeMotion('photo', 1400);
    const right = placeMotion('photo', 1200);
    const left = placeMotion('photo', 1200);
    const outside = placeMotion('photo', 2000);
    render(<RangeMotion />);

    observer.callback?.([
      enter(lower, 700),
      enter(right, 500, 400),
      enter(left, 500, 0),
      { target: outside, isIntersecting: false, boundingClientRect: { top: 1300, left: 0 } as DOMRectReadOnly },
    ]);

    expect(left).toHaveAttribute('data-range-motion-state', 'in');
    expect(left.style.getPropertyValue('--range-motion-order')).toBe('0');
    expect(right.style.getPropertyValue('--range-motion-order')).toBe('1');
    expect(lower.style.getPropertyValue('--range-motion-order')).toBe('2');
    expect(outside).toHaveAttribute('data-range-motion-state', 'waiting');
    expect(observer.unobserved).toEqual([left, right, lower]);
  });

  it('counts the steps of a route within their own list, apart from the photos entering with them', () => {
    const photo = placeMotion('photo', 1200);
    const route = document.createElement('ol');
    document.body.append(route);
    const stops = [1300, 1400, 1500].map((top) => {
      const stop = placeMotion('line', top);
      route.append(stop);
      return stop;
    });
    render(<RangeMotion />);

    observer.callback?.([enter(photo, 100), ...stops.map((stop, index) => enter(stop, 200 + index * 100))]);

    expect(photo.style.getPropertyValue('--range-motion-order')).toBe('0');
    expect(stops.map((stop) => stop.style.getPropertyValue('--range-motion-order'))).toEqual(['0', '1', '2']);
  });

  it('does nothing when the visitor asks for less motion', () => {
    vi.mocked(window.matchMedia).mockImplementationOnce(
      (query: string) => ({ matches: query.includes('reduce'), media: query }) as MediaQueryList,
    );
    const below = placeMotion('photo', 1200);
    render(<RangeMotion />);

    expect(below).not.toHaveAttribute('data-range-motion-state');
    expect(observer.observed).toEqual([]);
  });
});
