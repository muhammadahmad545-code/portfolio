import { expect, test } from '@playwright/test';
import { projects } from '../src/projects';

const sizes = [[320, 568], [390, 844], [768, 1024], [844, 390], [1024, 768], [1280, 720], [1440, 790], [1920, 1080]] as const;

for (const path of ['/', '/nothing-here/', ...projects.map((p) => `/${p.id}/`)]) {
  test(`words and pictures of ${path} each have their own place`, async ({ page }) => {
    // Only the layout counts here.
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(50);
      const wrong = await page.evaluate(() => {
        const out: string[] = [];
        const words = [...document.querySelectorAll('main :is(h1, h2, h3, h4, p, li, dd, a, label)')].map((e) => {
          // The letters themselves, because a long word can be wider than its box.
          const range = document.createRange();
          range.selectNodeContents(e);
          return { name: e.textContent!.trim().slice(0, 25), box: range.getBoundingClientRect() };
        });
        for (const shot of document.querySelectorAll('.shot')) {
          const a = shot.getBoundingClientRect();
          for (const { name, box: b } of words) {
            if (b.width && b.right > a.left + 1 && b.left < a.right - 1 && b.bottom > a.top + 1 && b.top < a.bottom - 1) out.push(name);
          }
        }
        // A title stays inside its own column.
        for (const e of document.querySelectorAll('.text :is(h1, h2, h3)')) {
          const range = document.createRange();
          range.selectNodeContents(e);
          if (range.getBoundingClientRect().right > e.closest('.text')!.getBoundingClientRect().right + 1) out.push(`too wide: ${e.textContent}`);
        }
        return out;
      });
      expect(wrong, `${width} x ${height}`).toEqual([]);
    }
  });
}

test('words and pictures scroll together, and only the bar stays', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/relay/']) {
    await page.goto(path);
    const moved = await page.evaluate(() => {
      const all = [...document.querySelectorAll('.text, .shot, .hero h1, .intro, .stage')];
      const tops = all.map((e) => e.getBoundingClientRect().top);
      scrollTo({ top: 700, behavior: 'instant' });
      return [...new Set(all.map((e, i) => Math.round(tops[i]! - e.getBoundingClientRect().top)))];
    });
    expect(moved).toEqual([700]);
    const stays = await page.evaluate(() => [...document.querySelectorAll('main, main *')].filter((e) => ['fixed', 'sticky'].includes(getComputedStyle(e).position)).length);
    expect(stays).toBe(0);
  }
});

test('nothing in a picture without a background is cut off', async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[390, 844], [844, 390], [1280, 720], [1366, 620]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const scene of ['hero', 'experience', 'skills', 'contact']) {
      const canvas = page.locator(`canvas[data-scene="${scene}"]`);
      await canvas.evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(canvas).toHaveClass(/on/, { timeout: 45_000 });
      const cut = await canvas.evaluate((c: HTMLCanvasElement) => {
        // A solid pixel on the border belongs to something that goes on outside. Shadows are not solid.
        const paper = c.getContext('2d')!;
        const sides = { left: [0, 0, 1, c.height], right: [c.width - 1, 0, 1, c.height], top: [0, 0, c.width, 1], bottom: [0, c.height - 1, c.width, 1] } as const;
        return Object.entries(sides).filter(([, [x, y, w, h]]) => paper.getImageData(x, y, w, h).data.some((v, i) => i % 4 === 3 && v > 200)).map(([side]) => side);
      });
      expect(cut, `${scene} on ${width} x ${height}`).toEqual([]);
    }
  }
});

test('a menu link shows the title and its picture below the bar', async ({ page }) => {
  const under = (id: string) => page.locator(`#${id}`).evaluate((part) => {
    const bar = document.querySelector('.bar')!.getBoundingClientRect().bottom;
    return [part.querySelector('h2, h3')!, part.querySelector('.shot')!].filter((e) => e.getBoundingClientRect().top < bar).length;
  });
  for (const [width, height] of [[390, 844], [1280, 720]] as const) {
    await page.setViewportSize({ width, height });
    for (const id of ['websites', 'apps', 'experience', 'contact', 'gymverse']) {
      // Each time a new page, as for a visitor who got the link from someone.
      await page.goto('about:blank');
      await page.goto(`/#${id}`);
      await expect(page.locator(`#${id}`).locator('h2, h3').first(), `${id} on ${width} x ${height}`).toBeInViewport({ ratio: 1 });
      await expect.poll(() => under(id), { message: `${id} on ${width} x ${height}` }).toBe(0);
    }
  }
});

test('a second click counts while the page is still gliding', async ({ page }) => {
  await page.goto('/');
  for (const [first, second] of [['Experience', 'Contact'], ['Contact', 'Apps'], ['Websites', 'Experience']] as const) {
    await page.locator('header').getByRole('link', { name: first, exact: true }).click();
    await page.waitForTimeout(150);
    await page.locator('header').getByRole('link', { name: second, exact: true }).click();
    await expect(page.locator(`#${second.toLowerCase()} h2`)).toBeInViewport({ ratio: 1 });
    await page.waitForTimeout(1200);
    await expect(page.locator(`#${second.toLowerCase()} h2`)).toBeInViewport({ ratio: 1 });
  }
  // The same link again, after scrolling away.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('header').getByRole('link', { name: 'Experience', exact: true }).click();
  await expect(page.locator('#experience h2')).toBeInViewport({ ratio: 1 });
});

test('words that are scrolled into view come in and stay', async ({ page }) => {
  // Only the words count here.
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  for (const path of ['/', '/doctorbook/']) {
    await page.goto(path);
    expect(await page.locator('.later').count()).toBeGreaterThan(5);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 400) {
      // Two drawn frames, so the browser has noticed what is in view now.
      await page.evaluate((top) => new Promise((done) => {
        scrollTo({ top, behavior: 'instant' });
        requestAnimationFrame(() => requestAnimationFrame(done));
      }), y);
    }
    await expect(page.locator('.later, .now')).toHaveCount(0);
  }
  // Nothing waits for visitors who asked for less movement.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.later')).toHaveCount(0);
});
