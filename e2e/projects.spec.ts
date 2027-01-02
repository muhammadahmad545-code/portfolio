import { expect, test, type Page } from '@playwright/test';
import { addMonths, feeDates, findCakes, limitState, Mesh, nextRound, platesPerSide, prayerMinutes, sessions, silentFor, sunHeight, total, visits } from '../src/demos/rules';
import { analyze } from '../src/demos/scanly';
import { place, projects } from '../src/projects';
import { stories } from '../src/stories';

const day = (s: string) => new Date(`${s}T00:00:00Z`);
const JUNE = [199, 725, 1021, 1151, 1250];
const DECEMBER = [335, 726, 932, 1029, 1116];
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

test('prayer times: the same as in the app, and silent around them', () => {
  // From Autopilot itself, for Lahore.
  expect(prayerMinutes(day('2026-06-21'))).toEqual(JUNE);
  expect(prayerMinutes(day('2026-12-31'))).toEqual(DECEMBER);
  const maghrib = JUNE[3]!;
  expect([maghrib - 6, maghrib - 5, maghrib + 24, maghrib + 25].map((m) => silentFor(JUNE, m, 30))).toEqual([-1, 3, 3, -1]);
  expect(sunHeight(day('2026-06-21'), maghrib)).toBeCloseTo(-0.833, 0);
});

test('screen time: another app or a dark screen ends the one before', () => {
  const events = [{ at: 0, app: 'Clips' }, { at: 6, app: 'Chatter' }, { at: 9, app: '' }, { at: 11, app: 'Clips' }];
  expect(sessions(events, 15)).toEqual([{ app: 'Clips', from: 0, to: 6 }, { app: 'Chatter', from: 6, to: 9 }, { app: 'Clips', from: 11, to: 15 }]);
  expect([14, 15, 19, 20].map((n) => limitState(n, 20))).toEqual(['fine', 'soon', 'soon', 'reached']);
});

test('repeating tasks: rounds that are over are skipped', () => {
  const next = (due: string, repeat: Parameters<typeof nextRound>[1], done: string) => {
    const r = nextRound(day(due), repeat, day(done));
    return [short(r.next), r.skipped.length];
  };
  expect(next('2027-01-31', 'monthly', '2027-01-31')).toEqual(['2027-02-28', 0]);
  expect(next('2027-01-31', 'monthly', '2027-03-03')).toEqual(['2027-03-31', 1]);
  expect(next('2027-01-15', 'weekdays', '2027-01-15')).toEqual(['2027-01-18', 0]);
  expect(next('2027-01-11', 'daily', '2027-01-18')).toEqual(['2027-01-18', 6]);
  expect(next('2027-01-13', 'weekly', '2027-02-05')).toEqual(['2027-02-10', 3]);
});

test('papers: the total, the dates and the warranty', () => {
  const r = analyze('CITY SHOP\nDate of purchase 31/08/2026\nSubtotal 900\nGrand total Rs 1,000\nCash, thank you\nWarranty 6 months');
  expect([r.type, r.title, r.amount?.value]).toEqual(['receipt', 'City Shop', 1000]);
  expect(r.dates.map((d) => `${d.kind} ${d.iso}`)).toEqual(['issued 2026-08-31', 'warranty 2027-02-28']);
  expect(analyze('Date of birth 14/08/1998').dates).toEqual([]);
});

for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1280, 640], [1920, 1080]] as const) {
  test(`project pages fit on ${width} x ${height}`, async ({ page }) => {
    // Only the layout counts here, and drawing 3D on every page is slow on GitHub.
    await without3D(page);
    await page.setViewportSize({ width, height });
    for (const { id } of projects) {
      await page.goto(`/${id}/`);
      await page.evaluate(() => document.fonts.ready);
      const wrong = await page.evaluate(() => {
        const out: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) out.push('the page is wider than the screen');
        const top = [...document.querySelectorAll('header .brand, header .back, header .tools')].map((e) => e.getBoundingClientRect());
        if (top.some((r, i) => i && r.left < top[i - 1]!.right)) out.push('the header is too tight');
        for (const el of document.querySelectorAll('h1, h2, h3, main p, main li, main a, main button, main input:not([type=radio]), header a, .look, main label:not(.hide)')) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.left < 0 || r.right > innerWidth + 1)) out.push(`cut off: ${el.textContent}`);
        }
        return out;
      });
      expect(wrong, id).toEqual([]);
    }
  });
}

test('visits: the hours of a doctor are cut into times that fit', () => {
  expect(visits(540, 660, 30)).toEqual([[540, 570], [570, 600], [600, 630], [630, 660]]);
  expect(visits(540, 640, 45)).toEqual([[540, 585], [585, 630], [630, 640]]);
});

test('bakery: search, kinds and the total', () => {
  const all = [
    { id: '1', name: 'Chocolate Cake', kind: 'Cake', price: 15, available: false },
    { id: '2', name: 'Chocolate Chip', kind: 'Cookie', price: 4.5, available: true },
  ];
  expect(findCakes(all, 'CHOC', 'all')).toHaveLength(2);
  expect(findCakes(all, '', 'Cake').map((c) => c.id)).toEqual(['1']);
  expect(findCakes(all, '', 'available').map((c) => c.id)).toEqual(['2']);
  expect(total(all)).toBe('19.50');
});

test('the main page and the project pages have the same order', async ({ request }) => {
  const main = await (await request.get('/')).text();
  const order = [...main.matchAll(/href="\/([\w-]+)\/"[^>]*>How it works/g)].map((m) => m[1]);
  expect(order).toEqual(projects.map((p) => p.id));
  expect(Object.keys(stories).sort()).toEqual([...order].sort());
  for (const [i, p] of projects.entries()) {
    const html = await (await request.get(`/${p.id}/`)).text();
    expect(html).toContain(`href="/#${place(p)}"`);
    expect(main).toContain(`id="${place(p)}"`);
    expect(html).toContain(`Next: ${projects[(i + 1) % projects.length]!.name}`);
  }
});

test('search engines and shared links know every page', async ({ request }) => {
  const list = await (await request.get('/sitemap.xml')).text();
  const pages = [...list.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1]!);
  expect(pages.map((p) => new URL(p).pathname)).toEqual(['/', ...projects.map((p) => `/${p.id}/`)]);
  for (const page of pages) {
    const html = await (await request.get(new URL(page).pathname)).text();
    expect(html).toContain(`<link rel="canonical" href="${page}">`);
    const picture = html.match(/property="og:image" content="([^"]+)"/)![1]!;
    expect((await request.get(new URL(picture).pathname)).headers()['content-type']).toBe('image/jpeg');
  }
  expect(await (await request.get('/robots.txt')).text()).toContain(new URL('/sitemap.xml', pages[0]).href);
  expect(await (await request.get('/404.html')).text()).toContain('content="noindex"');
});

test('links that leave the portfolio open in a new tab', async ({ request }) => {
  let outside = 0;
  for (const path of ['/', ...projects.map((p) => `/${p.id}/`)]) {
    const html = await (await request.get(path)).text();
    for (const [link, to] of html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)) {
      const leaves = to!.startsWith('http');
      expect(link.includes('target="_blank"'), `${path}: ${link}`).toBe(leaves);
      if (leaves) outside++;
    }
  }
  expect(outside).toBeGreaterThan(projects.length);
});

test('every project page has the same parts', async ({ request }) => {
  for (const { id } of projects) {
    const html = await (await request.get(`/${id}/`)).text();
    const parts = [...html.matchAll(/<h2[^>]*>([^<:]+)/g)].map((m) => m[1]);
    expect(parts, id).toEqual(['The problem', 'Who it is for', 'What it does', 'Look inside', 'Try it', 'The hard part', 'How it is built', 'Good to know', 'Next']);
    expect(html, id).toContain('class="board');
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

test('silent for the prayer, and a deleted message', async ({ page }) => {
  await without3D(page);
  await page.goto('/autopilot/');
  await page.getByRole('slider', { name: 'Day of the year' }).fill('171');
  await page.getByRole('slider', { name: 'Time of day' }).fill(String(JUNE[3]));
  await expect(page.locator('.day .tell')).toContainText('Silent for Maghrib');

  await page.goto('/notivault/');
  await page.getByRole('button', { name: /^Delete/ }).click();
  await expect(page.locator('.shown')).toHaveText('This message was deleted');
  await expect(page.locator('.kept .deleted')).toContainText('Can we meet at 5');
  await page.getByRole('button', { name: 'Mute the chat' }).click();
  await page.getByRole('textbox', { name: 'Write as Sara' }).fill('<b>Not saved</b>');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.locator('.shown')).toContainText('<b>Not saved</b>');
  await expect(page.locator('.kept li')).toHaveCount(1);

  // A muted chat sends no notification, so the app cannot see that a message was deleted.
  await page.reload();
  await page.getByRole('button', { name: 'Mute the chat' }).click();
  await page.getByRole('button', { name: /^Delete/ }).click();
  await expect(page.locator('.shown')).toHaveText('This message was deleted');
  await expect(page.locator('.kept .deleted')).toHaveCount(0);
  await expect(page.locator('.kept')).toContainText('Can we meet at 5');
});

test('a paper, an hour on the phone and a late task', async ({ page }) => {
  await without3D(page);
  await page.goto('/scanly/');
  const paper = page.getByRole('textbox', { name: 'The text on the paper' });
  await paper.fill((await paper.inputValue()).replace('Warranty 2 years', 'Warranty 1 year'));
  await expect(page.locator('.found')).toContainText('12 December 2027');
  await page.locator('.scan label', { hasText: 'Electricity bill' }).click();
  await expect(page.locator('.scan .tell')).toContainText('can remind you before');
  await paper.fill('Electricity bill\nDue date 21 Dec 2020\nAmount payable Rs 6,480');
  await expect(page.locator('.scan .tell')).toContainText('is over, so there is no reminder');

  await page.goto('/clocked/');
  await page.getByRole('slider').fill('10');
  await page.getByRole('button', { name: 'Clips' }).click();
  await expect(page.locator('.hour .tell')).toContainText('5 minutes left');
  await page.getByRole('button', { name: 'Lock the phone' }).click();
  await expect(page.locator('.raw li')).toHaveCount(2);

  await page.goto('/plania/');
  await expect(page.locator('.rounds .tell')).toContainText('Wednesday 31 March');
  await page.locator('.days [aria-pressed=true]').press('ArrowUp');
  await expect(page.locator('.days [aria-pressed=true]')).toBeFocused();
  await expect(page.locator('.rounds .tell')).toContainText('30 days late');
});

test('a taken time, a new lesson and a full cart', async ({ page }) => {
  await without3D(page);
  await page.goto('/doctorbook/');
  await page.getByRole('button', { name: 'Sara, 9:30 to 10:00, Free' }).click();
  await expect(page.getByRole('button', { name: 'Ali, 9:30 to 10:00, Free' })).toBeEnabled();
  await page.getByRole('button', { name: 'Accept Sara at 9:30' }).click();
  await expect(page.getByRole('button', { name: 'Ali, 9:30 to 10:00, Taken' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Sara, 9:30 to 10:00, Yours' })).toBeVisible();

  await page.goto('/dotnet/');
  await page.getByRole('textbox', { name: 'Title' }).fill('<i>Loops</i>');
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.locator('.news:visible')).toHaveCount(2);
  await page.locator('.news').first().click();
  await page.locator('.lesson nav').first().getByRole('button', { name: '<i>Loops</i>' }).click();
  await expect(page.locator('.lesson article h4').first()).toHaveText('<i>Loops</i>');
  await expect(page.locator('.news:visible')).toHaveCount(1);

  await page.goto('/bakery/');
  await page.getByRole('searchbox').fill('choc');
  await expect(page.locator('.list li')).toHaveCount(2);
  await page.getByRole('button', { name: 'Add to cart, Chocolate Cake' }).click();
  await page.getByRole('button', { name: 'Add to cart, Chocolate Cake' }).click();
  await page.getByRole('searchbox').fill('lemon');
  await expect(page.getByRole('button', { name: 'Out of stock, Lemon Cake' })).toBeDisabled();
  await expect(page.locator('.cart output')).toHaveText('1');
  await expect(page.locator('.sum')).toContainText('$15.00');
});

test('going back shows the project that was open', async ({ page }) => {
  await without3D(page);
  await page.goto('/scanly/');
  await page.getByRole('link', { name: 'All work' }).first().click();
  await expect(page.getByRole('radio', { name: 'Scanly' })).toBeChecked();
  await expect(page.getByRole('link', { name: 'How it works, Scanly' })).toBeVisible();
});

test('a link to a project opens at its part, and does not pull a visitor back', async ({ page }) => {
  // The 3D part arrives while the browser may still be on its way down the page.
  await page.route(/stage[^/]*\.js/, async (route) => { await new Promise((go) => setTimeout(go, 250)); await route.continue(); });
  await page.goto('/#relay');
  await expect(page.locator('canvas.on').first()).toBeAttached();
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
  await expect(page.locator('canvas.on').first()).toBeAttached();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
