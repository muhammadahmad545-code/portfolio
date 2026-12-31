import { expect, test, type Page } from '@playwright/test';
import { addMonths, feeDates, Mesh, platesPerSide } from '../src/demos/rules';
import { stories } from '../src/stories';

const day = (s: string) => new Date(`${s}T00:00:00Z`);
const short = (d: Date) => d.toISOString().slice(0, 10);

test('plates: the fewest for each side', () => {
  expect(platesPerSide(100, 20)).toEqual([25, 15]);
  expect(platesPerSide(62.5, 20)).toEqual([20, 1.25]);
  expect(platesPerSide(20, 20)).toEqual([]);
  for (let kg = 20; kg <= 260; kg += 2.5) expect(platesPerSide(kg, 20).reduce((a, b) => a + b * 2, 20)).toBe(kg);
});

test('fee dates: calendar months, and a break moves them', () => {
  expect(feeDates(day('2027-01-31'), 0, 4).map(short)).toEqual(['2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']);
  expect(feeDates(day('2028-01-31'), 0, 1).map(short)).toEqual(['2028-02-29']);
  expect(feeDates(day('2027-01-31'), 10, 2).map(short)).toEqual(['2027-03-10', '2027-04-10']);
  expect(short(addMonths(day('2027-11-30'), 3))).toBe('2028-02-29');
});

test('phones: a message is passed on, kept for later, and stops after six steps', () => {
  const run = (mesh: Mesh, links: [string, string][]) => {
    for (let hops = mesh.next(links); hops.length; hops = mesh.next(links)) hops.forEach((h) => mesh.arrive(h));
  };
  const mesh = new Mesh('A', 'D');
  run(mesh, [['A', 'B'], ['B', 'C']]);
  expect(mesh.delivered).toBe(false);
  expect([...mesh.copies.keys()]).toEqual(['A', 'B', 'C']);
  run(mesh, [['C', 'D']]);
  expect(mesh.delivered).toBe(true);
  expect(mesh.steps).toBe(3);

  const chain = (n: number) => Array.from({ length: n }, (_, i) => [`${i}`, `${i + 1}`] as [string, string]);
  const six = new Mesh('0', '6');
  run(six, chain(6));
  expect(six.delivered).toBe(true);
  const seven = new Mesh('0', '7');
  run(seven, chain(7));
  expect(seven.delivered).toBe(false);
});

for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1280, 640], [1920, 1080]] as const) {
  test(`project pages fit on ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const { id } of stories) {
      await page.goto(`/${id}/`);
      await page.evaluate(() => document.fonts.ready);
      const wrong = await page.evaluate(() => {
        const out: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) out.push('the page is wider than the screen');
        const top = [...document.querySelectorAll('header .brand, header .back, header .lights')].map((e) => e.getBoundingClientRect());
        if (top.some((r, i) => i && r.left < top[i - 1]!.right)) out.push('the header is too tight');
        for (const el of document.querySelectorAll('h1, h2, h3, main p, main li, main a, main button, main input:not([type=radio]), header a, .lights, main label:not(.hide)')) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.left < 0 || r.right > innerWidth + 1)) out.push(`cut off: ${el.textContent}`);
        }
        return out;
      });
      expect(wrong, id).toEqual([]);
    }
  });
}

test('every project page leads back and to the next one', async ({ request }) => {
  const main = await (await request.get('/')).text();
  for (const [i, { id }] of stories.entries()) {
    const html = await (await request.get(`/${id}/`)).text();
    const back = /href="\/#([\w-]+)"[^>]*>All work/.exec(html)?.[1];
    expect(main).toContain(`id="${back}"`);
    expect(main).toContain(`href="/${id}/"`);
    expect(html).toContain(`href="/${stories[(i + 1) % stories.length]!.id}/"`);
  }
});

/** The parts to try must also work on devices without 3D. */
const without3D = (page: Page) => page.addInitScript(() => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    return type === 'webgl2' ? null : (real as (...a: unknown[]) => unknown).call(this, type, ...rest);
  } as typeof real;
});

test('chat: a lost answer does not make a second message', async ({ page }) => {
  await without3D(page);
  await page.goto('/realtime-chat/');
  await page.getByRole('button', { name: 'Show me' }).click();
  await expect(page.locator('.messages .tell')).toContainText('only once', { timeout: 40_000 });
  await expect(page.locator('.hers li')).toHaveText(['Match starts at six', 'Bring two balls', 'And water']);
});

test('phones: Bilal carries the message to Sana', async ({ page }) => {
  await without3D(page);
  await page.goto('/nearchat/');
  await page.getByRole('button', { name: 'Send a message' }).click();
  await expect(page.locator('.mesh .tell')).toContainText('4 phones keep', { timeout: 40_000 });
  await page.getByRole('button', { name: 'Let Bilal walk' }).click();
  await expect(page.locator('.mesh .tell')).toContainText('No internet was used', { timeout: 40_000 });
});

test('files: the transfer goes on after a break', async ({ page }) => {
  await without3D(page);
  await page.goto('/relay/');
  await page.getByRole('button', { name: 'Send a video' }).click();
  await expect(page.locator('.pieces li.in').nth(3)).toBeAttached();
  await page.getByRole('button', { name: 'Cut the connection' }).click();
  const had = await page.locator('.pieces li.in').count();
  await page.waitForTimeout(700);
  await expect(page.locator('.pieces li.in')).toHaveCount(had);
  await page.getByRole('button', { name: 'Connect again' }).click();
  await expect(page.locator('.got')).toHaveText('20 MB received', { timeout: 40_000 });
});

test('fees and plates answer to the visitor', async ({ page }) => {
  await without3D(page);
  await page.goto('/gymdesk/');
  await expect(page.locator('#right li').first()).toHaveText('28Feb');
  await page.getByRole('slider').fill('10');
  await expect(page.locator('#right li').first()).toHaveText('10Mar');
  await page.getByRole('radio', { name: 'اردو' }).check();
  await expect(page.locator('#letter')).toHaveAttribute('dir', 'rtl');
  await page.goto('/gymverse/');
  await page.getByRole('slider').fill('60');
  await expect(page.locator('.plates .tell')).toHaveText('On each side: 20 kg.');
});

test('a link to a project opens at its part, and does not pull a visitor back', async ({ page }) => {
  await page.goto('/#relay');
  await expect(page.locator('#stage.on')).toBeAttached();
  await expect(page.locator('#relay h2, #relay h3').first()).toBeInViewport();

  // The 3D part arrives late; by then the visitor has gone elsewhere.
  let go = () => {};
  const held = new Promise<void>((done) => (go = done));
  await page.route(/stage[^/]*\.js/, async (route) => (await held, route.continue()));
  await page.goto('about:blank');
  await page.goto('/#relay');
  // Let the browser finish its own glide to the link first.
  await expect(page.locator('#relay h2, #relay h3').first()).toBeInViewport();
  let before = -1;
  await expect.poll(async () => { const y = await page.evaluate(() => scrollY); const same = y === before; before = y; return same; }, { intervals: [300] }).toBe(true);
  await page.mouse.wheel(0, -30_000);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  go();
  await expect(page.locator('#stage.on')).toBeAttached();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
