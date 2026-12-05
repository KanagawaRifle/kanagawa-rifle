import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { isRangePath, SiteChrome } from '@/components/site-chrome';
import { siteConfig } from '@/lib/config';
import { shootingRange } from '@/lib/shooting-range';

import { RangeSiteFooter } from './_components/range-site-footer';
import { RangeSiteHeader } from './_components/range-site-header';
import { rangePages } from './_lib/pages';

const pathname = vi.hoisted(() => ({ current: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }));

describe('SiteChrome', () => {
  it('uses the range header and footer on the range pages only', () => {
    expect(isRangePath('/shooting-range')).toBe(true);
    expect(isRangePath('/shooting-range/access')).toBe(true);
    expect(isRangePath('/shooting-range-old')).toBe(false);
    expect(isRangePath('/competitions/rank-list')).toBe(false);
    expect(isRangePath(null)).toBe(false);

    pathname.current = '/shooting-range/guide';
    const { rerender } = render(<SiteChrome site={<p>協会のヘッダー</p>} range={<p>射撃場のヘッダー</p>} />);
    expect(screen.getByText('射撃場のヘッダー')).toBeVisible();
    expect(screen.queryByText('協会のヘッダー')).toBeNull();

    pathname.current = '/competitions/rank-list';
    rerender(<SiteChrome site={<p>協会のヘッダー</p>} range={<p>射撃場のヘッダー</p>} />);
    expect(screen.getByText('協会のヘッダー')).toBeVisible();
    expect(screen.queryByText('射撃場のヘッダー')).toBeNull();
  });
});

describe('RangeSiteHeader', () => {
  it('names the association with a link to its top page, and the range', () => {
    render(<RangeSiteHeader />);
    const banner = screen.getByRole('banner');
    expect(within(banner).getByRole('link', { name: siteConfig.name })).toHaveAttribute('href', '/');
    expect(within(banner).getByRole('link', { name: shootingRange.name })).toHaveAttribute('href', '/shooting-range');
    expect(within(banner).getByRole('link', { name: shootingRange.telephone })).toHaveAttribute(
      'href',
      `tel:${shootingRange.telephone}`,
    );
    // 見出しは各ページの h1 だけにする
    expect(within(banner).queryByRole('heading')).toBeNull();
  });
});

describe('RangeSiteFooter', () => {
  it('links to every range page and the association pages, with the association office', () => {
    render(<RangeSiteFooter />);
    const footer = screen.getByRole('contentinfo');
    const rangeNav = within(footer).getByRole('navigation', { name: '射撃場のご案内' });
    expect(
      within(rangeNav)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(Object.values(rangePages).map((page) => page.href));
    const associationNav = within(footer).getByRole('navigation', { name: '協会のページ' });
    expect(within(associationNav).getByRole('link', { name: '協会トップ' })).toHaveAttribute('href', '/');
    expect(within(associationNav).getByRole('link', { name: '競技会' })).toHaveAttribute('href', '/competitions');
    // 「リンク」だけでは行き先が分からない（Lighthouse の link-text）
    expect(within(associationNav).getByRole('link', { name: 'リンク集' })).toHaveAttribute('href', '/links');
    expect(within(associationNav).queryByRole('link', { name: 'リンク' })).toBeNull();
    expect(footer).toHaveTextContent(siteConfig.address);
    expect(within(footer).getByRole('link', { name: siteConfig.telephone })).toHaveAttribute(
      'href',
      `tel:${siteConfig.telephone}`,
    );
  });
});
