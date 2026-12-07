import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { calendarResponse } from './calendar-fixture.mjs';

/**
 * 射撃場以外のページ（協会のトップ・大会と成績・紹介・リンク）の E2E。射撃場の6ページは range.spec.ts で確かめる
 *
 * - アクセシビリティ: axe-core（WCAG 2.0〜2.2 の A・AA）で幅 320・390・768・1280px、横のはみ出し
 * - トップの予定表と /projects の年間予定（FullCalendar）は、操作の無い表として、見出し（月・年度）を名前にして読める
 */
const sitePages = [
  '/',
  '/about',
  '/competitions',
  '/competitions/monthly',
  '/competitions/monthly/results',
  '/competitions/rank-list',
  '/competitions/rank-list/results',
  '/competitions/rifle-shooting-class',
  '/competitions/rifle-shooting-class/results',
  '/competitions/big-bore',
  '/competitions/big-bore/results',
  '/competitions/hunting',
  '/competitions/hunting/results',
  '/competitions/citizens/results',
  '/competitions/gp-final',
  '/competitions/gp-final/results',
  '/competitions/young-star-final',
  '/projects',
  '/links',
] as const;

/** 年度ごとの成績のページ（2段の見出しの表）。どの年度があるかはデータしだいなので、一覧のページの最初の年度を開く */
const yearIndexes = [
  '/competitions/monthly/results',
  '/competitions/rank-list/results',
  '/competitions/rifle-shooting-class/results',
] as const;

const widths = [320, 390, 768, 1280] as const;

/** 予定表への要求に答え、ほかのサイトへの要求は止める */
async function stubNetwork(page: Page) {
  await page.route(
    (url) => url.hostname !== 'localhost' && url.hostname !== '127.0.0.1',
    (route) => {
      const url = route.request().url();
      if (!url.startsWith('https://www.googleapis.com/calendar/')) return route.abort();
      return route.fulfill({ json: calendarResponse(url) });
    },
  );
}

/** 画面に近づいてから読み込む部品（予定表）を出すため、最後までスクロールして戻る */
async function revealLazyParts(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
}

async function expectNoAxeViolations(page: Page, width: number) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    results.violations.map(
      (violation) => `${width}px ${violation.id}: ${violation.nodes.map((node) => node.target).join(' ')}`,
    ),
  ).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `${width}px horizontal overflow`).toBeLessThanOrEqual(0);
}

test.describe('accessibility', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'axe runs once, on desktop Chromium, at each width');
    // 1つのテストで4つの幅を開き、予定表が読み込まれるまで待つので、ほかのテストと並んで動くと 30 秒を超える
    test.slow();
    await stubNetwork(page);
  });

  for (const path of sitePages) {
    test(`has no axe violations at every width: ${path}`, async ({ page }) => {
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await revealLazyParts(page);
        await expectNoAxeViolations(page, width);
      }
    });
  }

  for (const index of yearIndexes) {
    test(`has no axe violations on a year of results: ${index}`, async ({ page }) => {
      await page.goto(index);
      const href = await page
        .locator('a[href]')
        .evaluateAll((links) =>
          links.map((link) => link.getAttribute('href')!).find((value) => /\/results\/\d{4}$/.test(value)),
        );
      expect(href, 'a link to a year of results').toBeTruthy();
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(href!);
        await expectNoAxeViolations(page, width);
      }
    });
  }

  test('read the calendars as plain tables named by their headings', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await revealLazyParts(page);
    // 月の表: 矢印キーで日付を移る操作は無いので grid ではなく table。前後の月の日付も年月日で読める
    const month = page.getByRole('table', { name: /^\d{4}年\d{1,2}月$/ });
    await expect(month).toBeVisible();
    await expect(month.getByRole('columnheader', { name: '日曜日' })).toBeVisible();
    await expect(month.getByRole('cell', { name: /^\d{4}年\d{1,2}月\d{1,2}日/ }).first()).toBeAttached();
    await expect(page.getByRole('grid')).toHaveCount(0);

    await page.goto('/projects');
    await revealLazyParts(page);
    await expect(page.getByRole('table', { name: /^\d{4}年度$/ })).toBeVisible();
  });
});
