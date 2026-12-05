import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { calendarResponse, fixtureTitles } from './calendar-fixture.mjs';

/**
 * 射撃場のページ（日本語・英語の各6ページとお問い合わせ）の E2E。予定表は e2e/calendar-fixture.mjs の予定で答え、外部のサイトには接続しない
 *
 * - アクセシビリティ: axe-core（WCAG 2.0〜2.2 の A・AA）で幅 320・390・768・1280px、Lighthouse のモバイルの画面（412×823）の
 *   target-size、横のはみ出し、スキップリンク、ダイアログのキー操作
 * - 予定表を読めないとき（API の障害・接続の失敗・JavaScript が無効）でも、直近の臨時休場と確かめる先が分かる
 * - 内部リンクが切れていない、ページで JavaScript のエラーが出ない、動きを減らす設定で動かない、印刷で内容が残る
 */
const rangePages = [
  '/shooting-range',
  '/shooting-range/beam-rifle',
  '/shooting-range/guide',
  '/shooting-range/competitions',
  '/shooting-range/access',
  '/shooting-range/news',
] as const;

/** 英語の6ページ（app/(en)。html の lang は en） */
const englishRangePages = rangePages.map((path) => `/en${path}`);

/** お問い合わせ（日本語・英語。ページ切り替えには出さず、各ページの下の問い合わせ先から開く） */
const contactPages = ['/shooting-range/contact', '/en/shooting-range/contact'] as const;

const widths = [320, 390, 768, 1280] as const;

type CalendarMode = 'ok' | 'fail' | 'abort' | 'hang';

/** 予定表への要求に答え、ほかのサイト（地図の埋め込み・計測）への要求は止める */
async function stubNetwork(page: Page, mode: CalendarMode = 'ok') {
  await page.route(
    (url) => url.hostname !== 'localhost' && url.hostname !== '127.0.0.1',
    async (route) => {
      const url = route.request().url();
      if (!url.startsWith('https://www.googleapis.com/calendar/')) return route.abort();
      if (mode === 'abort') return route.abort('connectionfailed');
      // 応答しない（ブラウザ側は10秒で読み込みをあきらめる。schedule-client.ts の TIMEOUT_MS）
      if (mode === 'hang') return new Promise<void>(() => {});
      if (mode === 'fail') return route.fulfill({ status: 503, json: { error: { code: 503 } } });
      return route.fulfill({ json: calendarResponse(url) });
    },
  );
}

/**
 * 時間で進む動き（本日の利用案内の答えの入れ替え・写真が出てくる動きなど）を終わりの状態まで進める。
 * 答えの入れ替えは透明から濃くなるので、途中で axe が調べると color-contrast の違反になる（並んで動くテストの負荷で、
 * 予定表を読んだ後の描画が遅れたときに出た）。終わるのを待つと、順に出てくる写真・地点の動きで1ページ数秒かかる。
 * スクロールに連動する動き（電話・経路のボタン列）は終わりが無いので触らない
 */
async function settleMotion(page: Page) {
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      const { endTime } = animation.effect?.getComputedTiming() ?? {};
      if (animation.timeline === document.timeline && Number.isFinite(endTime)) animation.finish();
    }
  });
}

/** ページで出た JavaScript のエラーと console のエラーを集める */
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    // 止めたほかのサイトへの要求の失敗は数えない
    if (message.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED|net::/.test(message.text())) {
      errors.push(`console: ${message.text()}`);
    }
  });
  return errors;
}

test.describe('accessibility', () => {
  for (const path of [...rangePages, ...englishRangePages, ...contactPages]) {
    test(`has no axe violations at every width: ${path}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'chromium', 'axe runs once, on desktop Chromium, at each width');
      // 4つの幅で開き直すので、ほかのテストと並んで動くと 30 秒に近づく
      test.slow();
      await stubNetwork(page);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        // 予定表を読んで本日の利用案内などが替わった後の画面を調べる
        await page.waitForLoadState('networkidle');
        await settleMotion(page);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map(
            (violation) => `${width}px ${violation.id}: ${violation.nodes.map((node) => node.target).join(' ')}`,
          ),
        ).toEqual([]);
        // 幅 320px（400% に拡大した 1280px の画面と同じ）でも横にスクロールさせない
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${width}px horizontal overflow`).toBeLessThanOrEqual(0);
      }
    });
  }

  test('keep links clear of the call and directions bar hidden at the top of the page', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'checked once');
    // 14ページを開き直すので、ほかのテストと並んで動くと 30 秒に近づく
    test.slow();
    await stubNetwork(page);
    // Lighthouse のモバイルの画面。ページの先頭では「電話・経路」のボタン列を画面の下に隠し、見えないものとして扱わせる。
    // 隠したボタン列が本文の下端のリンクと重なり、target-size が「リンクが覆われている」と数えた（英語の施設トップ）
    await page.setViewportSize({ width: 412, height: 823 });
    const bar = page.locator('[data-range-action-bar]');
    for (const path of [...rangePages, ...englishRangePages, ...contactPages]) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await settleMotion(page);
      await expect(bar, path).toBeHidden();
      const results = await new AxeBuilder({ page }).withRules(['target-size']).analyze();
      expect(
        results.violations.map((violation) => `${path} ${violation.id}: ${violation.nodes.map((node) => node.target)}`),
      ).toEqual([]);
    }
    await page.mouse.wheel(0, 400);
    await expect(bar).toBeVisible();
  });

  for (const path of contactPages) {
    test(`has no axe violations while the contact form shows its errors: ${path}`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'chromium', 'checked once');
      // reCAPTCHA の Google のスクリプトへの要求も止める（空のまま送るので、送信もトークンの発行もしない）
      await stubNetwork(page);
      for (const width of [320, 1280] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await page.locator('form button[type="submit"]').click();
        // 誤りの一覧に移り、各欄に誤りの文を添える
        await expect(page.locator('form [aria-invalid="true"]')).toHaveCount(4);
        await settleMotion(page);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          results.violations.map(
            (violation) => `${width}px ${violation.id}: ${violation.nodes.map((node) => node.target).join(' ')}`,
          ),
        ).toEqual([]);
      }
    });
  }

  test('keep their colors and contrast with the dark color scheme and forced colors', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'checked once');
    // 6ページを2つの配色で開くので、ほかのテストと並んで動くと 30 秒を超える
    test.slow();
    await stubNetwork(page);
    await page.setViewportSize({ width: 390, height: 900 });
    for (const colorScheme of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme, forcedColors: 'none' });
      for (const path of rangePages) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await settleMotion(page);
        const results = await new AxeBuilder({ page }).withTags(['wcag2aa']).withRules(['color-contrast']).analyze();
        expect(
          results.violations.map(
            (violation) =>
              `${colorScheme} ${path} ${violation.id}: ${violation.nodes.map((node) => node.target).join(' ')}`,
          ),
        ).toEqual([]);
      }
    }
    // Windows のハイコントラスト（強制色）でも、本日の利用案内の答えは文字で読める（色だけで伝えない）
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/shooting-range');
    await expect(page.getByRole('region', { name: '本日の利用案内' })).toContainText('一般練習');
  });

  test('the skip link moves past the page switcher and breadcrumb to the heading', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('Mobile'), 'keyboard only');
    await stubNetwork(page);
    await page.goto('/shooting-range/access');
    await page.keyboard.press(testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab');
    const skip = page.getByRole('link', { name: '本文へ移動' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toBeFocused();
    // 次の Tab キーでは、ページ切り替え・パンくずではなく本文のリンクへ進む
    await page.keyboard.press(testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab');
    const focused = page.locator(':focus');
    await expect(focused).not.toHaveCount(0);
    expect(
      await focused.evaluate((element) =>
        Boolean(element.closest('nav[aria-label="射撃場のページ"], nav[aria-label="パンくずリスト"]')),
      ),
    ).toBe(false);
    expect(
      await focused.evaluate((element) => {
        const h1 = document.querySelector('h1')!;
        return Boolean(h1.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
      }),
    ).toBe(true);
  });

  test('the day dialog closes with Escape and gives focus back', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('Mobile'), 'keyboard only');
    await stubNetwork(page);
    await page.goto('/shooting-range/beam-rifle');
    const week = page.getByRole('list', { name: '今日から1週間の利用案内' });
    const day = week.getByRole('button').nth(2);
    await day.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(day).toBeFocused();
  });
});

test.describe('when the calendar cannot be read', () => {
  test('without JavaScript, the upcoming closures are in the page with the time the calendar was read', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await stubNetwork(page);
    for (const path of ['/shooting-range/news', '/shooting-range']) {
      await page.goto(path);
      const notices = page.getByRole('region', { name: path.endsWith('news') ? '現在のお知らせ' : 'お知らせ' });
      await expect(notices.getByRole('heading', { name: fixtureTitles.closure })).toBeVisible();
      await expect(notices.getByRole('heading', { name: fixtureTitles.competition })).toBeVisible();
      await expect(notices.getByText(/\d+月\d+日 \d+:\d{2}時点の予定表による一覧です。/)).toBeVisible();
      // Playwright の JavaScript 無効はスクリプトの実行を止めるだけで、noscript の中身は画面に出ない（実際に JavaScript を
      // 切ったブラウザでは出る）ので、noscript の中身を確かめる
      expect(await notices.locator('noscript').first().textContent()).toContain(
        'JavaScript が無効のため、最新の予定表に更新できません。',
      );
    }
    // 本日の利用案内は、確かめる先（お知らせ・電話）を示す
    const today = page.getByRole('region', { name: '本日の利用案内' });
    const fallback = today.locator('noscript').first();
    expect(await fallback.textContent()).toContain('JavaScript が無効のため、本日の利用案内を表示できません。');
    expect(await fallback.innerHTML()).toContain('href="/shooting-range/news"');
    await context.close();
  });

  for (const mode of ['fail', 'abort'] as const) {
    test(`keeps the server list and says it may be out of date (${mode})`, async ({ page }) => {
      await stubNetwork(page, mode);
      await page.goto('/shooting-range/news');
      const notices = page.getByRole('region', { name: '現在のお知らせ' });
      await expect(notices.getByRole('status')).toContainText('最新の予定表を読み込めませんでした。下の一覧は');
      await expect(notices.getByRole('heading', { name: fixtureTitles.closure })).toBeVisible();
      // 未確認の日を「利用できる」とは書かない
      await page.goto('/shooting-range');
      const today = page.getByRole('region', { name: '本日の利用案内' });
      await expect(today).toContainText('予定表を読み込めませんでした。');
      await expect(today.getByRole('link', { name: 'お知らせ' })).toBeVisible();
      await expect(today).not.toContainText('利用できます');
    });
  }
});

test('when the calendar API does not answer, gives up after 10 seconds and keeps the server list', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checked once');
  test.setTimeout(60_000);
  await stubNetwork(page, 'hang');
  await page.goto('/shooting-range/news');
  const notices = page.getByRole('region', { name: '現在のお知らせ' });
  // 応答を待つ間は、サーバーで作った一覧と「いつの予定表か」を出しておく
  await expect(notices.getByRole('heading', { name: fixtureTitles.closure })).toBeVisible();
  await expect(notices.getByText(/時点の予定表による一覧です。/)).toBeVisible();
  await expect(notices.getByRole('status')).toContainText('最新の予定表を読み込めませんでした。', { timeout: 20_000 });
});

test.describe('pages', () => {
  test('have no JavaScript errors and no broken internal links', async ({ page, request }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'links are checked once');
    // 日本語と英語の12ページを開くので、ほかのテストと並んで動くと 30 秒を超える
    test.slow();
    const errors = collectErrors(page);
    await stubNetwork(page);
    const links = new Set<string>();
    for (const path of [...rangePages, ...englishRangePages]) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      for (const href of await page
        .locator('a[href^="/"]')
        .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')!))) {
        links.add(href);
      }
      // 同じページの中の移動先（#…）がある
      for (const id of await page
        .locator('a[href^="#"]')
        .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')!.slice(1)))) {
        if (id) expect(await page.locator(`[id="${id}"]`).count(), `${path}#${id}`).toBeGreaterThan(0);
      }
    }
    expect(errors).toEqual([]);
    for (const href of links) {
      const [pathname] = href.split('#');
      const response = await request.get(pathname!);
      expect(response.status(), href).toBeLessThan(400);
    }
  });

  test('stop moving with reduced motion and keep the content when printed', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'checked once');
    await stubNetwork(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/shooting-range/access');
    await page.waitForLoadState('networkidle');
    await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(500);
    const running = await page.evaluate(
      () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
    );
    expect(running).toBe(0);

    await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
    for (const path of ['/shooting-range', '/shooting-range/guide']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // 印刷では、画面の下に固定した操作の帯・ページ切り替えの帯を紙に重ねない
      for (const selector of ['[data-range-nav]', '[data-range-action-bar]']) {
        const element = page.locator(selector).first();
        if ((await element.count()) > 0) await expect(element).toBeHidden();
      }
    }
  });
});

test.describe('English pages', () => {
  test('declare English, switch to the same Japanese page and back, and send /en to the range', async ({ page }) => {
    await stubNetwork(page);
    for (const path of englishRangePages) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      const japanese = path.replace(/^\/en/, '');
      await expect(page.locator('link[rel="alternate"][hreflang="ja"]')).toHaveAttribute(
        'href',
        new RegExp(`${japanese}$`),
      );
      await expect(page.getByRole('link', { name: '日本語' })).toHaveAttribute('href', japanese);
    }
    await page.goto('/en/shooting-range/guide');
    await page.getByRole('link', { name: '日本語' }).click();
    await expect(page).toHaveURL(/\/shooting-range\/guide$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en\/shooting-range\/guide$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guide & Fees');

    await page.goto('/en');
    await expect(page).toHaveURL(/\/en\/shooting-range$/);
  });

  test("show today's status in English after the calendar loads", async ({ page }) => {
    await stubNetwork(page);
    await page.goto('/en/shooting-range');
    const today = page.getByRole('region', { name: "Today's status" });
    await expect(today).toContainText(/Practice|Beam rifle/);
    await expect(today).not.toContainText('読み込み中');
  });

  test('answer an unknown address with the 404 page', async ({ page }) => {
    const response = await page.goto('/en/shooting-range/no-such-page');
    expect(response?.status()).toBe(404);
  });
});
