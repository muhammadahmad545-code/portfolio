import { expect, test, type Page } from '@playwright/test';

/** Scrolls through the page and lists every place where words and the 3D picture would share a place. */
async function clashes(page: Page): Promise<string[]> {
  await expect(page.locator('#stage')).toHaveClass(/on/, { timeout: 45_000 });
  return page.evaluate(async () => {
    const out = new Set<string>();
    const canvas = document.querySelector<HTMLElement>('#stage')!;
    const tall = matchMedia('(max-aspect-ratio: 85/100)').matches;
    const cover = Number(getComputedStyle(document.querySelector('main')!, '::before').zIndex);
    const layer = (e: Element) => Number(getComputedStyle(e).zIndex) || 0;
    const end = document.documentElement.scrollHeight - innerHeight;
    for (let y = 0; y <= end; y += innerHeight * 0.3) {
      scrollTo({ top: y, behavior: 'instant' });
      // Only what has been drawn counts: the page hears about the scroll with the next frame.
      await new Promise((done) => requestAnimationFrame(() => done(null)));
      const edge = parseFloat(document.documentElement.style.getPropertyValue('--edge'));
      for (const part of document.querySelectorAll('.step, .intro')) {
        const name = part.textContent!.trim().slice(0, 30);
        if (tall) {
          // The words slide under a cover, and the picture is above that.
          if (layer(part) >= cover || cover >= layer(canvas)) out.add(`${name}: lies over the picture`);
          continue;
        }
        for (const words of part.querySelectorAll('h1, h2, h3, h4, p:not(.actions), li, dd, a')) {
          const box = words.getBoundingClientRect();
          if (box.bottom > 0 && box.top < innerHeight && box.width > 1 && box.right > edge + 2) out.add(`${name}: ${Math.round(box.right - edge)} pixels in the picture`);
        }
      }
    }
    return [...out];
  });
}

for (const [width, height] of [[390, 844], [844, 390], [1280, 720]] as const) {
  for (const path of ['/', '/gymverse/']) {
    test(`words never lie on the picture while scrolling ${path} on ${width} x ${height}`, async ({ page }) => {
      // A whole page is many slow pictures for a computer without a graphics card.
      test.setTimeout(240_000);
      await page.setViewportSize({ width, height });
      await page.goto(path);
      expect(await clashes(page)).toEqual([]);
    });
  }
}

test('on a phone the picture hides what is behind it, and each part stops below it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#experience');
  const stage = page.locator('#stage');
  await expect(stage).toHaveClass(/on/, { timeout: 45_000 });
  const window = (await stage.boundingBox())!;
  expect(window.height).toBeLessThan(844 * 0.6);
  await expect.poll(async () => (await page.getByRole('heading', { name: 'Experience', exact: true }).boundingBox())!.y).toBeGreaterThan(window.height);
});

test('titles are not covered by the bar at the top', async ({ page }) => {
  for (const [width, height] of [[390, 844], [1280, 720]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/plania/');
    const covered = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('main > .over')].filter((part) => {
      scrollTo({ top: part.getBoundingClientRect().top + scrollY, behavior: 'instant' });
      const bar = document.querySelector('.bar')!.getBoundingClientRect().bottom;
      const cover = parseFloat(getComputedStyle(part, '::before').height);
      return part.querySelector('h2')!.getBoundingClientRect().top < Math.max(bar, cover) - 2;
    }).map((part) => part.textContent!.trim().slice(0, 30)));
    expect(covered).toEqual([]);
  }
});
