import { expect, test } from '@playwright/test';
import { accents } from '../src/looks';
import { projects } from '../src/projects';

/** Measures every text of the page in the colours it has now, against what is really behind it. */
function unreadable(): string[] {
  type Colour = [number, number, number, number];
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
  const known = new Map<string, Colour>();
  const read = (css: string): Colour => {
    if (!known.has(css)) {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = css;
      pen.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
      known.set(css, [r!, g!, b!, a! / 255]);
    }
    return known.get(css)!;
  };
  const coloursIn = (gradient: string): string[] => gradient.match(/(?:rgba?|color|oklab)\([^)]*\)/g) ?? [];
  const over = (top: Colour, below: Colour): Colour => [0, 1, 2].map((i) => top[i]! * top[3] + below[i]! * (1 - top[3])).concat(1) as Colour;
  const light = (c: Colour) => {
    const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const contrast = (a: Colour, b: Colour) => {
    const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
    return (x! + 0.05) / (y! + 0.05);
  };
  const root = getComputedStyle(document.documentElement);
  const page = read(root.getPropertyValue('--bg'));
  // Anything of the 3D picture can be behind the bar at the top: the strip, a white screen or a black one.
  const behindBar = ['#fff', '#000', ...Array.from({ length: 8 }, (_, i) => root.getPropertyValue(`--s${i + 1}`))].map(read);

  const out = new Set<string>();
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (words.nextNode()) {
    const text = words.currentNode.textContent!.trim();
    const el = words.currentNode.parentElement!;
    if (!text || el.closest('script, style, svg, .hide, .skip, :disabled, option')) continue;
    const style = getComputedStyle(el);
    const filled = style.backgroundClip === 'text';
    const inks = (filled ? coloursIn(style.backgroundImage) : [style.color]).map(read);
    const layers: Colour[] = [];
    for (let e: Element | null = filled ? el.parentElement : el; e; e = e.parentElement) {
      const { backgroundColor, backgroundImage } = getComputedStyle(e);
      // Stripes count with their darkest colour; the words on them are dark.
      const stripes = coloursIn(backgroundImage).map(read).sort((a, b) => light(a) - light(b));
      layers.unshift(stripes[0] ?? read(backgroundColor));
      if (e.matches('[popover]:not(:popover-open)') && innerWidth < 720) break;
    }
    const bases = el.closest('.bar') && !el.closest('#colours') ? behindBar : [page];
    const size = parseFloat(style.fontSize);
    const need = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
    for (const base of bases) {
      const back = layers.reduce((below, top) => over(top, below), base);
      // Letters filled with several colours: each of them counts.
      const has = Math.min(...inks.map((ink) => contrast(over(ink, back), back)));
      if (has < need) out.add(`${text.slice(0, 40)}: ${has.toFixed(2)} instead of ${need}`);
    }
  }
  // Marks without words need a contrast of 3: the accent colour on the page.
  const mark = contrast(read(root.getPropertyValue('--accent')), page);
  if (mark < 3) out.add(`the accent colour on the page: ${mark.toFixed(2)}`);
  return [...out];
}

for (const path of ['/', '/nothing-here/', ...projects.map((p) => `/${p.id}/`)]) {
  test(`everything on ${path} can be read in every colour, by day and by night`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.evaluate(() => { for (const el of document.querySelectorAll('.picker [data-card]')) el.classList.add('on'); });
    const wrong: string[] = [];
    for (const light of ['day', 'night']) {
      for (const { id } of accents) {
        await page.evaluate(([l, a]) => {
          Object.assign(document.documentElement.dataset, { light: l, accent: a });
          // Colours change slowly for a visitor. Here only the end counts.
          // When one change ends, another can begin.
          const changes = () => document.getAnimations().filter((c) => c instanceof CSSTransition);
          for (let i = 0; i < 20 && changes().length; i++) for (const change of changes()) change.finish();
        }, [light, id] as const);
        wrong.push(...(await page.evaluate(unreadable)).map((w) => `${light}, ${id}: ${w}`));
      }
    }
    expect(wrong).toEqual([]);
  });
}
