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

    const name = document.querySelector<HTMLElement>('.hero h1');
    let stays: Stay[] = [];
    let words: { top: number; bottom: number; edge: number }[] = [];
    let nameLeaves = 1;
    const measure = () => {
      const tall = matchMedia('(max-aspect-ratio: 85/100)').matches;
      stays = parts.map((part, i) => stay(part, i, tall, canvas.clientHeight));
      // Menu links go to the same places.
      parts.forEach((part, i) => {
        const over = part.parentElement!;
        const target = part.id ? part : over.id && over.firstElementChild === part ? over : null;
        if (target) target.style.scrollMarginTop = `${target.getBoundingClientRect().top + scrollY - stays[i]!.from}px`;
      });
      const header = document.querySelector('.bar')!.getBoundingClientRect().bottom;
      if (name) nameLeaves = Math.max(24, name.getBoundingClientRect().top + scrollY - header + name.offsetHeight * 0.3);
      // All stickers are as large as the one on the first screen.
      const areas = parts.map((part, i) => freeArea(part, scrollY - stays[i]!.from, tall, canvas.clientHeight));
      words = parts.map((part, i) => {
        const box = part.querySelector('.text, .intro')!.getBoundingClientRect();
        return { top: box.top + scrollY, bottom: box.bottom + scrollY, edge: areas[i]!.edge ?? 0 };
      });
      stage.resize(areas, tall, document.querySelector<HTMLElement>('.me')?.offsetHeight);
      follow();
    };
    const follow = () => {
      const y = scrollY;
      // The name is gone before it reaches the bar at the top.
      if (name) name.style.opacity = String(Math.min(1, Math.max(0, 1 - y / nameLeaves)));
      if (stays.length < 2) return;
      let i = 0;
      while (i < stays.length - 2 && y > stays[i + 1]!.from) i++;
      const [leave, arrive] = [stays[i]!.to, stays[i + 1]!.from];
      const t = Math.min(1, Math.max(0, (y - leave) / Math.max(1, arrive - leave)));
      // The picture starts to make room shortly before the next words come into view.
      const early = innerHeight * 0.15;
      const reach = words.map((w) => (w.bottom < y ? 0 : w.edge * Math.min(1, Math.max(0, (y + innerHeight + early - w.top) / early))));
      stage.go(i + (calm.matches ? Math.round(t) : t), Math.max(...reach));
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

/** The scroll positions between which the picture of a part stands still. */
interface Stay { from: number; to: number }

function stay(part: HTMLElement, i: number, tall: boolean, stageHeight: number): Stay {
  const h = innerHeight;
  const at = (el: Element) => el.getBoundingClientRect().top + scrollY;
  const box = part.getBoundingClientRect();
  const most = document.documentElement.scrollHeight - h;
  const words = part.querySelector('.text, .intro')!.getBoundingClientRect();
  const header = document.querySelector('.bar')!.getBoundingClientRect().bottom;
  // On an upright screen the text starts under the window of the picture.
  // Elsewhere the part is centred, but a long text never starts under the header.
  let from = scrollY + (tall ? words.top - stageHeight - h * 0.025 : Math.min(box.top + box.height / 2 - h / 2, words.top - header - 12));
  // The picture waits until most of the text has been read.
  let to = tall ? Math.max(from + h * 0.03, scrollY + words.bottom - stageHeight - h * 0.14) : from + h * 0.14;
  if (i === 0) [from, to] = [0, tall ? h * 0.06 : h * 0.12];
  // Under a part that covers everything, the next picture gets ready unseen.
  const next = part.nextElementSibling;
  const before = part.previousElementSibling;
  if (next?.classList.contains('over')) to = Math.max(to, at(next) + Math.min(0, next.clientHeight - h));
  if (before?.classList.contains('over')) from = Math.min(from, at(part) - Math.min(h, before.clientHeight));
  return { from: Math.min(most, from), to: Math.min(most, Math.max(from, to)) };
}

/** The space beside the text (or above it on a phone). `move` is how far the part still moves until it is read. */
function freeArea(part: HTMLElement, move: number, tall: boolean, stageHeight: number): Area {
  const text = part.querySelector('.text, .intro')!.getBoundingClientRect();
  // The name on the main page stands above the picture, not beside it.
  const title = part.querySelector('h1:not(.text h1)')?.getBoundingClientRect();
  const header = document.querySelector('.bar')!.getBoundingClientRect();
  const w = innerWidth;
  const h = innerHeight;
  const rim = Math.min(w, h) * 0.025;
  const top = title ? title.bottom + move : header.bottom;
  if (tall) return { left: rim, top, width: w - rim * 2, height: stageHeight - h * (title ? 0.03 : 0.06) - top };
  let right = text.right;
  for (const link of part.querySelectorAll('.actions a')) right = Math.max(right, link.getBoundingClientRect().right);
  const left = right + rim * 1.5;
  return { left, top, width: Math.max(w * 0.3, w - rim - left), height: h - rim - top, middle: (text.top + text.bottom) / 2 + move, edge: right };
}

function hasGraphics(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}
