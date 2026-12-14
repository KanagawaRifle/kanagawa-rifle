import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import BigBore from './big-bore/results/page';
import Citizens from './citizens/results/page';
import Final from './gp-final/results/page';
import Hunting from './hunting/results/page';
import MonthlyYear, { generateStaticParams as monthlyParams } from './monthly/results/[year]/page';
import Monthly from './monthly/results/page';
import RankListYear, { generateStaticParams as rankListParams } from './rank-list/results/[year]/page';
import RankList from './rank-list/results/page';
import RifleYear, { generateStaticParams as rifleParams } from './rifle-shooting-class/results/[year]/page';
import Rifle from './rifle-shooting-class/results/page';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('not found');
  },
}));

describe('published competition results', () => {
  it.each([
    { Page: Citizens, title: '横須賀市民大会' },
    { Page: Final, title: '横須賀市民大会' },
    { Page: Hunting, title: '狩猟銃射撃大会結果' },
  ])('renders $title with populated result tables and navigation', ({ Page, title }) => {
    render(<Page />);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeVisible();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(2);
    expect(screen.getAllByRole('columnheader', { name: '順位' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
  });

  it('renders the big bore results from the CSV above the 2013 Nagatoro match', async () => {
    const { container } = render(await BigBore());
    expect(screen.getByRole('heading', { level: 1, name: '大口径大会結果' })).toBeVisible();
    const matches = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(matches).toEqual(['2026年12月12日 (土) 三県大口径古敷谷大会', '2013年10月26日 (土) 長瀞大会']);
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      '40PR',
      'CM',
      '300m P60（プローン60発）',
      '300m CM40（クラウンマッチ40発）',
    ]);
    expect(screen.getAllByRole('columnheader', { name: '順位' }).length).toBe(4);
    expect(screen.getAllByRole('columnheader', { name: '所属' }).length).toBe(4);
    expect(screen.getAllByRole('cell', { name: '東京都' }).length).toBe(1);
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0);
    // CSV の大会の表は、「シリーズ」と番号の両方の見出しをセルから指す（id は表どうしで重ならない）
    const ids = [...container.querySelectorAll('[id]')].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    const seriesTables = [...container.querySelectorAll('table')].filter((table) => table.querySelector('th[colspan]'));
    expect(seriesTables.length).toBe(2);
    for (const table of seriesTables) {
      for (const cell of table.querySelectorAll('tbody td')) {
        const headers = cell.getAttribute('headers')?.split(' ') ?? [];
        expect(headers.length).toBeGreaterThan(0);
        for (const id of headers) expect(table.querySelector(`th[id="${id}"]`)).not.toBeNull();
      }
    }
  });

  it.each([
    { label: 'monthly', Page: Monthly, Year: MonthlyYear, params: monthlyParams },
    { label: 'rifle class', Page: Rifle, Year: RifleYear, params: rifleParams },
    { label: 'rank list', Page: RankList, Year: RankListYear, params: rankListParams },
  ])('links the $label year index to populated result pages', async ({ Page, Year, params }) => {
    const available = await params();
    expect(available.length).toBeGreaterThan(0);
    const first = available[0]!;
    const { unmount } = render(await Page());
    expect(
      screen.getAllByRole('link').some((link) => link.getAttribute('href')?.endsWith(`/results/${first.year}`)),
    ).toBe(true);
    unmount();
    render(await Year({ params: Promise.resolve(first) }));
    expect(screen.getAllByRole('row').length).toBeGreaterThan(2);
    expect(screen.getAllByRole('columnheader', { name: '氏名' }).length).toBeGreaterThan(0);
    await expect(Year({ params: Promise.resolve({ year: 'invalid' }) })).rejects.toThrow('not found');
    await expect(Year({ params: Promise.resolve({ year: '1900' }) })).rejects.toThrow('not found');
  });

  it.each([
    { label: 'monthly', Year: MonthlyYear, params: monthlyParams },
    { label: 'rank list', Year: RankListYear, params: rankListParams },
  ])('ties every $label score to both levels of the series headers', async ({ Year, params }) => {
    const { container } = render(await Year({ params: Promise.resolve((await params())[0]!) }));
    const ids = [...container.querySelectorAll('[id]')].map((element) => element.id);
    // 同じページの表どうしで id が重ならない
    expect(new Set(ids).size).toBe(ids.length);
    for (const table of container.querySelectorAll('table')) {
      // 「シリーズ」の下の 1, 2, … の列のセルは、「シリーズ」と番号の両方の見出しを指す
      const series = table.querySelector('th[colspan]')!;
      expect(series).toHaveTextContent('シリーズ');
      for (const cell of table.querySelectorAll('tbody td')) {
        const headers = cell.getAttribute('headers')?.split(' ') ?? [];
        expect(headers.length).toBeGreaterThan(0);
        for (const id of headers) expect(table.querySelector(`th[id="${id}"]`)).not.toBeNull();
      }
      const scoreCell = table.querySelector(`tbody td[headers^="${series.id} "]`)!;
      const number = table.querySelector(`th[id="${scoreCell.getAttribute('headers')!.split(' ')[1]}"]`);
      expect(number).toHaveTextContent(/^\d+$/);
    }
  });
});
