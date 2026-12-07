import '@testing-library/jest-dom/vitest';
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ScrollRegion } from './scroll-region';

/** ResizeObserver を差し替え、作られた監視の呼び出し口を返す */
function stubResizeObserver() {
  const callbacks: ResizeObserverCallback[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
  return () => act(() => callbacks[0]!([], {} as ResizeObserver));
}

/** 枠と中身の大きさを決める（jsdom は配置を計算しない） */
function setSize(element: HTMLElement, size: { scrollWidth: number; clientWidth: number }) {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: size.scrollWidth });
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: size.clientWidth });
}

describe('ScrollRegion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('はみ出したときだけ、Tab で選べる名前付きの領域にする', () => {
    const measure = stubResizeObserver();
    const { container } = render(
      <ScrollRegion label="2025年4月6日 AR60" className="w95-field overflow-x-auto">
        <table>
          <tbody>
            <tr>
              <td>1</td>
            </tr>
          </tbody>
        </table>
      </ScrollRegion>,
    );
    const field = container.firstElementChild as HTMLElement;
    expect(field).toHaveClass('w95-field', 'overflow-x-auto');

    setSize(field, { scrollWidth: 300, clientWidth: 300 });
    measure();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(field).not.toHaveAttribute('tabindex');

    setSize(field, { scrollWidth: 600, clientWidth: 300 });
    measure();
    expect(screen.getByRole('region', { name: '2025年4月6日 AR60' })).toBe(field);
    expect(field).toHaveAttribute('tabindex', '0');

    // 画面を広げてはみ出さなくなったら元に戻す
    setSize(field, { scrollWidth: 300, clientWidth: 300 });
    measure();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('端数の丸めによる 1px のずれははみ出しとみなさない', () => {
    const measure = stubResizeObserver();
    const { container } = render(<ScrollRegion label="大会概要">表</ScrollRegion>);
    setSize(container.firstElementChild as HTMLElement, { scrollWidth: 301, clientWidth: 300 });
    measure();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('pre として描ける', () => {
    stubResizeObserver();
    const { container } = render(
      <ScrollRegion as="pre" label="Response Format">
        {'{ "data": [] }'}
      </ScrollRegion>,
    );
    expect(container.firstElementChild?.tagName).toBe('PRE');
  });
});
