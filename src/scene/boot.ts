import { stripColours } from '../looks';
import type { Area, Screens } from './poses';
import type { Light } from './studio';

/** Loads the 3D part after the page is readable, and only where it runs well. */
export function boot(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#stage');
  const arrived = () => document.documentElement.classList.add('arrived');
  if (!canvas || !hasGraphics()) return arrived();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const parts = [...document.querySelectorAll<HTMLElement>('[data-scene]')];

  // The link that brought the visitor here, until they scroll or choose something themselves.
  const arrival = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  let target = arrival?.type === 'navigate' ? location.hash.slice(1) : '';
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(type, () => (target = ''), { once: true, passive: true });

  const begin = async () => {
    const { Stage } = await import('./stage');
    const root = document.documentElement;
    const stage = new Stage({
      canvas,
      scenes: parts.map((p) => p.dataset.scene!),
      screens: Object.fromEntries(parts.flatMap((p) => (p.dataset.screens ? [[p.dataset.scene!, p.dataset.screens.split(',') as Screens]] : []))),
      calm: () => calm.matches,
      light: root.dataset.light as Light,
      colours: stripColours(),
      opening: !calm.matches && scrollY < innerHeight * 0.5,
      onReady: () => canvas.classList.add('on'),
    });
    if (import.meta.env.DEV) Object.assign(window, { stage });

    let stops: number[] = [];
    const measure = () => {
      const tall = matchMedia('(max-aspect-ratio: 85/100)').matches;
      stops = parts.map((part, i) => (i ? stop(part, tall) : 0));
      // Menu links go to the same places.
      parts.forEach((part, i) => {
        const over = part.parentElement!;
        const target = part.id ? part : over.id && over.firstElementChild === part ? over : null;
        if (target) target.style.scrollMarginTop = `${target.getBoundingClientRect().top + scrollY - stops[i]!}px`;
      });
      // All stickers are as large as the one on the first screen.
      stage.resize(parts.map((part, i) => freeArea(part, scrollY - stops[i]!, tall)), tall, document.querySelector<HTMLElement>('.me')?.offsetHeight);
      follow();
    };
    const follow = () => {
      if (stops.length < 2) return;
      const y = scrollY;
      let i = 0;
      while (i < stops.length - 2 && y > stops[i + 1]!) i++;
      const t = Math.min(1, Math.max(0, (y - stops[i]!) / (stops[i + 1]! - stops[i]!)));
      // Each picture holds still for a moment before it moves on.
      const held = Math.min(1, Math.max(0, (t - 0.12) / 0.76));
      stage.go(i + (calm.matches ? Math.round(held) : held));
    };

    await document.fonts.ready;
    measure();
    // Somebody comes back from a project page to its part here.
    if (target) document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
    arrived();
    addEventListener('scroll', follow, { passive: true });
    let wait = 0;
    let width = innerWidth;
    addEventListener('resize', () => {
      // A phone changes its height while scrolling; that alone needs no new layout.
      if (innerWidth === width && innerWidth < 800) return;
      width = innerWidth;
      clearTimeout(wait);
      wait = window.setTimeout(measure, 80);
    });
    addEventListener('look', () => stage.look(root.dataset.light as Light, stripColours()));
    for (const input of document.querySelectorAll<HTMLInputElement>('input[data-pick]')) {
      const { pick, laptop, phones } = input.dataset;
      const show = () => void stage.pick(pick!, laptop, phones!.split(' '));
      input.addEventListener('change', show);
      if (input.checked) show();
      stage.later.push([laptop, ...phones!.split(' ')].filter((n) => n !== undefined));
    }
    if (matchMedia('(hover: hover)').matches) {
      addEventListener('pointermove', (e) => {
        // Nothing to draw while a part to try covers the pictures.
        if (!calm.matches && !(e.target as Element).closest?.('.over')) stage.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      }, { passive: true });
    }
    await stage.start();
  };

  requestAnimationFrame(() => setTimeout(() => void begin(), 0));
}

/** The scroll position at which a visitor reads this part. */
function stop(part: HTMLElement, tall: boolean): number {
  const box = part.getBoundingClientRect();
  const most = document.documentElement.scrollHeight - innerHeight;
  const text = part.querySelector('.text')!.getBoundingClientRect().top;
  const header = document.querySelector('.top')!.getBoundingClientRect().bottom;
  // On an upright screen the text starts just below the middle, under its picture.
  // Elsewhere the part is centred, but a long text never starts under the header.
  const at = tall ? text - innerHeight * 0.525 : Math.min(box.top + box.height / 2 - innerHeight / 2, text - header);
  return Math.min(most, at + scrollY);
}

/** The space beside the text (or above it on a phone). `move` is how far the part still moves until it is read. */
function freeArea(part: HTMLElement, move: number, tall: boolean): Area {
  const text = part.querySelector('.text, .intro')!.getBoundingClientRect();
  // The name on the main page stands above the picture, not beside it.
  const title = part.querySelector('h1:not(.text h1)')?.getBoundingClientRect();
  const header = document.querySelector('.top')!.getBoundingClientRect();
  const w = innerWidth;
  const h = innerHeight;
  const rim = Math.min(w, h) * 0.025;
  const top = title ? title.bottom + move : header.bottom;
  if (tall) return { left: rim, top, width: w - rim * 2, height: Math.max(h * 0.2, text.top + move - h * 0.055 - top) };
  let right = text.right;
  for (const link of part.querySelectorAll('.actions a')) right = Math.max(right, link.getBoundingClientRect().right);
  const left = right + rim * 1.5;
  return { left, top, width: Math.max(w * 0.3, w - rim - left), height: h - rim - top, middle: (text.top + text.bottom) / 2 + move };
}

function hasGraphics(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}
