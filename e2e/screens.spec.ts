import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { poses } from '../src/scene/poses';
import { hasBothLooks } from '../src/scene/screens';
import { projects } from '../src/projects';
import { stories } from '../src/stories';

/** The files of a screen: two, when the app has a light and a dark look. */
const looksOf = (name: string) => (hasBothLooks(name) ? [name, `${name}-dark`] : [name]);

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
      for (const el of document.querySelectorAll('h1 span, h2, h3, h4, dd, main p, main a, header a, header button, .picker label')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.left < 0 || r.right > innerWidth + 1)) out.push(`cut off: ${el.textContent}`);
      }
      const header = document.querySelector('header')!.getBoundingClientRect().bottom;
      const name = document.querySelector('h1')!.getBoundingClientRect();
      const intro = document.querySelector('.intro')!.getBoundingClientRect();
      if (name.top < header - 24) out.push('the name is under the header');
      if (intro.top < name.bottom) out.push('the introduction covers the name');
      // On a phone the name has two lines, and both stand in the middle.
      const [first, last] = [...document.querySelectorAll('h1 span')].map((e) => e.getBoundingClientRect());
      const middles = last!.top >= first!.bottom ? [first!, last!].map((r) => (r.left + r.right) / 2) : [(first!.left + last!.right) / 2];
      if (middles.some((x) => Math.abs(x - document.documentElement.clientWidth / 2) > innerWidth * 0.02)) out.push('the name is not in the middle');
      return out;
    });
    expect(wrong).toEqual([]);
  });
}

test('light and colour are chosen, remembered and the same on every page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-light', 'day');
  await page.getByRole('button', { name: 'Change to night' }).click();
  await page.getByRole('button', { name: 'Choose a colour' }).click();
  await page.getByRole('radio', { name: 'Ocean' }).check();
  for (const path of ['/', '/relay/', '/nothing-here/']) {
    await page.goto(path);
    await expect(root).toHaveAttribute('data-light', 'night');
    await expect(root).toHaveAttribute('data-accent', 'ocean');
    await expect(page.getByRole('button', { name: 'Change to day' })).toBeVisible();
    await page.getByRole('button', { name: 'Choose a colour' }).click();
    await expect(page.getByRole('radio', { name: 'Ocean' })).toBeChecked();
  }
});

test('a light that no longer exists falls back to day or night', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('light', 'evening'));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-light', 'night');
});

test('the colours have room on a small and a large screen', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/relay/');
    await page.getByRole('button', { name: 'Choose a colour' }).click();
    const wrong = await page.evaluate(() => {
      const names = [...document.querySelectorAll('#colours span')].map((e) => e.getBoundingClientRect());
      return names.filter((r, i) => r.left < 0 || r.right > innerWidth || (i && r.left < names[i - 1]!.right + 2)).length;
    });
    expect(wrong).toBe(0);
  }
});

const pages = ['/', ...projects.map((s) => `/${s.id}/`)];

for (const path of pages) {
  // The security policy of the pages stops everything it does not know, and the browser then reports it.
  test(`nothing fails on ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.setViewportSize({ width: 480, height: 360 });
    await page.goto(path);
    await expect(page.locator('canvas.on').first()).toBeAttached({ timeout: 45_000 });
    expect(errors).toEqual([]);
  });

  test(`every picture of ${path} has a 3D scene and its screens`, async ({ page, request }) => {
    await page.goto(path);
    const used = await page.locator('[data-scene]').evaluateAll((all) => all.map((e) => ({ ...(e as HTMLElement).dataset })));
    const all = poses(false);
    expect(used.filter((d) => !all[d.scene!])).toEqual([]);
    expect(new Set(used.map((d) => d.scene)).size).toBe(used.length);
    const picks = await page.locator('input[data-pick]').evaluateAll((all) => all.flatMap((e) => [(e as HTMLElement).dataset.laptop, ...(e as HTMLElement).dataset.phones!.split(' ')]));
    const names = new Set([...used.flatMap((d) => d.screens?.split(',') ?? all[d.scene!]!.screens), ...picks].filter(Boolean));
    const files = new Set([...names].flatMap((name) => looksOf(name)));
    for (const name of files) expect((await request.get(`/screens/${name}.webp`)).status(), name).toBe(200);
  });
}

test('choosing an app shows its own text', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Scanly' }).check();
  await expect(page.getByRole('link', { name: 'Get the app, Scanly' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Get the app, Plania' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'See the code, doctorBook' })).toBeVisible();
});

test('on a phone the last app you tap is shown, whichever loads first', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  let tries = 0;
  await page.route('**/screens/*', async (route) => {
    const url = route.request().url();
    // The first app is slow, and a picture of the second one fails once.
    if (url.includes('clocked')) await new Promise((done) => setTimeout(done, 3000));
    if (url.includes('scanly-document') && !tries++) await route.abort().catch(() => {});
    else await route.continue().catch(() => {});
  });
  await page.goto('/');
  const picture = page.locator('#more-apps canvas');
  await picture.scrollIntoViewIfNeeded();
  await expect(picture).toHaveAttribute('data-shown', /plania-home/, { timeout: 45_000 });
  await page.getByRole('radio', { name: 'Clocked' }).check();
  await page.getByRole('radio', { name: 'Scanly' }).check();
  await expect(picture).toHaveAttribute('data-shown', /scanly-library,scanly-document/, { timeout: 15_000 });
  await page.waitForTimeout(3500);
  await expect(picture).toHaveAttribute('data-shown', /scanly-library,scanly-document/);
});

test('screens are light by day and dark by night, where the app can do both', async ({ page }) => {
  await page.setViewportSize({ width: 480, height: 700 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  const picture = page.locator('canvas[data-scene="hero"]');
  const shown = (names: string) => expect(picture).toHaveAttribute('data-shown', names, { timeout: 45_000 });
  await shown('gymverse-home,nearchat-chat,plania-home,clocked-today');
  await page.getByRole('button', { name: 'Change to night' }).click();
  await shown('gymverse-home,nearchat-chat-dark,plania-home-dark,clocked-today-dark');
  await page.getByRole('button', { name: 'Change to day' }).click();
  await shown('gymverse-home,nearchat-chat,plania-home,clocked-today');
});

test('the menu works on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Experience' });
  await expect(link).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await link.click();
  await expect(link).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
});

test('a wrong address leads back to the main page', async ({ page }) => {
  const answer = await page.goto('/nothing-here/');
  expect(answer!.status()).toBe(404);
  await page.getByRole('link', { name: 'To the main page', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Websites', exact: true })).toBeAttached();
});

test('every picture in the folder is used', () => {
  const used = JSON.stringify([projects, stories, poses(false)]);
  const files = readdirSync('public/screens').map((f) => f.replace('.webp', ''));
  const base = (f: string) => (hasBothLooks(f) ? f.replace(/-dark$/, '') : f);
  expect(files.filter((f) => !used.includes(`"${base(f)}"`))).toEqual([]);
});

test('on a phone the logo stands in the middle', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[360, 740], [430, 932]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('canvas.on').first()).toBeAttached({ timeout: 45_000 });
    // The bulb hangs beside the logo and has colours too.
    await page.locator('.bulb').evaluate((bulb: HTMLElement) => { bulb.style.visibility = 'hidden'; });
    const top = await page.locator('h1').evaluate((h1) => Math.round(h1.getBoundingClientRect().bottom));
    // Only the strip: between the name and the devices that stand before it.
    const shot = await page.screenshot({ clip: { x: 0, y: top, width, height: Math.round(height * 0.08) } });
    const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let [left, right] = [info.width, 0];
    for (let i = 0; i < data.length; i += info.channels) {
      const colour = [data[i]!, data[i + 1]!, data[i + 2]!];
      if (Math.max(...colour) - Math.min(...colour) < 60) continue;
      const x = (i / info.channels) % info.width;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
    expect(right - left).toBeGreaterThan(width * 0.3);
    expect(Math.abs((left + right) / 2 - info.width / 2)).toBeLessThan(width * 0.02);
  }
});
