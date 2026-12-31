import { expect, test } from '@playwright/test';

const sizes = [
  [320, 568], [360, 740], [390, 844], [430, 932], [844, 390], [768, 1024], [1024, 768],
  [1180, 820], [1280, 640], [1366, 768], [1440, 900], [1920, 1080], [2560, 1080], [2560, 1440],
] as const;

for (const [width, height] of sizes) {
  test(`text fits on ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const wrong = await page.evaluate(() => {
      const out: string[] = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push('the page is wider than the screen');
      for (const el of document.querySelectorAll('h1 span, h2, h3, main p, main a, header a, .lights')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.left < 0 || r.right > innerWidth + 1)) out.push(`cut off: ${el.textContent}`);
      }
      const header = document.querySelector('header')!.getBoundingClientRect().bottom;
      const name = document.querySelector('h1')!.getBoundingClientRect();
      const intro = document.querySelector('.intro')!.getBoundingClientRect();
      if (name.top < header - 24) out.push('the name is under the header');
      if (intro.top < name.bottom) out.push('the introduction covers the name');
      return out;
    });
    expect(wrong).toEqual([]);
  });
}

test('the 3D picture appears and nothing fails', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.setViewportSize({ width: 800, height: 600 });
  await page.goto('/');
  await expect(page.locator('#stage')).toHaveClass(/on/, { timeout: 45_000 });
  expect(errors).toEqual([]);
});

test('the chosen light is remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Evening' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-light', 'evening');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-light', 'evening');
  await expect(page.getByRole('radio', { name: 'Evening' })).toBeChecked();
});
