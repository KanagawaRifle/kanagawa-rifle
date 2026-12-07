import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { siteConfig } from '@/lib/config';

import { RangeShare } from './_components/range-share';

const path = '/shooting-range/guide';
const title = '料金・営業時間・利用方法【くりはま花の国エアライフル射撃場】';
const pageUrl = `${siteConfig.baseUrl}${path}`;

function stubClipboard(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('RangeShare', () => {
  it('links to the share screens of X, Facebook and LINE with the URL of this page', () => {
    render(<RangeShare locale="ja" path={path} title={title} />);
    const section = screen.getByRole('region', { name: 'このページを共有する' });

    const x = new URL(
      within(section)
        .getByRole('link', { name: /^X で共有/ })
        .getAttribute('href') ?? '',
    );
    expect(x.origin + x.pathname).toBe('https://x.com/intent/tweet');
    expect(x.searchParams.get('url')).toBe(pageUrl);
    expect(x.searchParams.get('text')).toBe(title);

    const facebook = new URL(
      within(section)
        .getByRole('link', { name: /^Facebook で共有/ })
        .getAttribute('href') ?? '',
    );
    expect(facebook.origin + facebook.pathname).toBe('https://www.facebook.com/sharer/sharer.php');
    expect(facebook.searchParams.get('u')).toBe(pageUrl);

    const line = new URL(
      within(section)
        .getByRole('link', { name: /^LINE で送る/ })
        .getAttribute('href') ?? '',
    );
    expect(line.origin + line.pathname).toBe('https://social-plugins.line.me/lineit/share');
    expect(line.searchParams.get('url')).toBe(pageUrl);
  });

  it('opens each share screen in a new tab and says so to screen readers', () => {
    render(<RangeShare locale="ja" path={path} title={title} />);
    const links = within(screen.getByRole('region', { name: 'このページを共有する' })).getAllByRole('link');
    expect(links).toHaveLength(3);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      // 見えている名前（「X で共有」など）を読み上げの名前の先頭に含める（WCAG 2.5.3）
      expect(link).toHaveAccessibleName(
        `${link.textContent?.replace('（新しいタブで開きます）', '')}（新しいタブで開きます）`,
      );
    }
  });

  it('copies the URL of this page and announces it, then shows the button label again', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    stubClipboard(writeText);
    render(<RangeShare locale="ja" path={path} title={title} />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'URL をコピー' }));
    });

    expect(writeText).toHaveBeenCalledWith(pageUrl);
    expect(screen.getByRole('button', { name: 'コピーしました' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('このページの URL をコピーしました。');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByRole('button', { name: 'URL をコピー' })).toBeVisible();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('tells the visitor to use the address bar when the browser refuses to copy', async () => {
    stubClipboard(() => Promise.reject(new DOMException('denied', 'NotAllowedError')));
    render(<RangeShare locale="ja" path={path} title={title} />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'URL をコピー' }));
    });

    expect(screen.getByRole('button', { name: 'コピーできません' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('アドレスバーの URL をお使いください');
  });

  it('also falls back when the clipboard is not available (for example over plain HTTP)', async () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: undefined });
    render(<RangeShare locale="ja" path={path} title={title} />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'URL をコピー' }));
    });

    expect(screen.getByRole('button', { name: 'コピーできません' })).toBeVisible();
  });
});
