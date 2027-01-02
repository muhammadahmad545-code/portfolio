import { expect, test, type Page } from '@playwright/test';

const light = (page: Page) => page.evaluate(() => document.documentElement.dataset.light);
const picture = (page: Page, what: string) => page.evaluate((w) => document.querySelector<HTMLCanvasElement>(w)!.toDataURL(), what);

/** Presses the bulb, moves it by so much, and lets go. */
async function pull(page: Page, x: number, y: number) {
  const box = (await page.locator('.handle').boundingBox())!;
  const from = { x: box.x + box.width / 2, y: box.y + box.height * 0.6 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  if (x || y) {
    await page.mouse.move(from.x + x, from.y + y, { steps: 5 });
    await page.waitForTimeout(400);
  }
  await page.mouse.up();
}

test('the bulb changes day and night when it is pulled or tapped', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const handle = page.locator('.handle');
  await expect(handle).toBeVisible();
  await expect(handle).toHaveAttribute('title', 'Pull me: change to night');
  await pull(page, 0, 120);
  await expect.poll(() => light(page)).toBe('night');
  await expect(handle).toHaveAttribute('title', 'Pull me: change to day');
  // The button in the bar knows about it.
  await expect(page.locator('[data-light-button]')).toHaveAttribute('title', 'Change to day');
  await page.waitForTimeout(1500);
  await pull(page, 0, 0);
  await expect.poll(() => light(page)).toBe('day');
  await page.waitForTimeout(1500);
  // Only pushed a little to the side: nothing changes.
  await pull(page, -12, 0);
  await page.waitForTimeout(300);
  expect(await light(page)).toBe('day');
});

for (const [width, height] of [[360, 640], [390, 844], [768, 1024], [844, 390], [1024, 700], [1440, 790], [1920, 1070]]) {
  test(`the bulb and the coals have their own place on ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.handle')).toBeVisible();
    const handle = (await page.locator('.handle').boundingBox())!;
    expect(handle.x + handle.width * 0.9, 'the bulb is on the screen').toBeLessThanOrEqual(width);
    const touched = await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('.bulb')!;
      const box = canvas.getBoundingClientRect();
      const k = canvas.width / box.width;
      const solid = (x: number, y: number, w: number, h: number) => {
        const { data } = canvas.getContext('2d')!.getImageData(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.round(h * k));
        return data.filter((v, i) => i % 4 === 3 && v > 20).length;
      };
      // From the top of the letters to the line they stand on. None of them reaches below it.
      const names = [...document.querySelectorAll('h1 span')].map((e) => {
        const r = e.getBoundingClientRect();
        const em = parseFloat(getComputedStyle(e).fontSize);
        const middle = (r.top + r.bottom) / 2;
        return { left: r.left, width: r.width, top: middle - em * 0.43, height: em * 0.78 };
      });
      return { name: names.map((r) => solid(r.left - box.left, r.top - box.top, r.width, r.height)), all: solid(0, 0, box.width, box.height) };
    });
    expect(touched.all, 'the bulb is drawn').toBeGreaterThan(500);
    expect(touched.name, 'no letter of the name is covered').toEqual([0, 0]);

    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    const end = await page.evaluate(() => {
      const coals = document.querySelector('.coals')!.getBoundingClientRect();
      return { top: coals.top, bottom: coals.bottom, words: document.querySelector('#contact .text')!.getBoundingClientRect().bottom, wider: document.documentElement.scrollWidth - innerWidth };
    });
    expect(end.top, 'the coals are below the words').toBeGreaterThan(end.words);
    expect(Math.abs(end.bottom - height), 'the page ends with the coals').toBeLessThan(1.5);
    expect(end.wider).toBeLessThanOrEqual(0);
  });
}

test('the bulb and the coals rest out of sight, and for visitors who want no movement', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('.handle')).toBeVisible();
  const first = await picture(page, '.bulb');
  await expect.poll(() => picture(page, '.bulb')).not.toBe(first);
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(800);
  const resting = await picture(page, '.bulb');
  const burning = await picture(page, '.coals');
  await expect.poll(() => picture(page, '.coals')).not.toBe(burning);
  expect(await picture(page, '.bulb')).toBe(resting);

  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.reload();
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('.handle')).toBeVisible();
  await page.waitForTimeout(500);
  const still = await picture(page, '.bulb');
  await page.waitForTimeout(700);
  expect(await picture(page, '.bulb')).toBe(still);
  // It can still be switched on.
  await pull(page, 0, 0);
  await expect.poll(() => light(page)).toBe('night');
  await expect.poll(() => picture(page, '.bulb')).not.toBe(still);
});
