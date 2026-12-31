import type { Area } from './poses';
import type { Light } from './studio';

/** Loads the 3D part after the page is readable, and only where it runs well. */
export function boot(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#stage');
  if (!canvas || !hasGraphics()) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const parts = [...document.querySelectorAll<HTMLElement>('[data-scene]')];

  const begin = async () => {
    const { Stage } = await import('./stage');
    const root = document.documentElement;
    const stage = new Stage({
      canvas,
      light: root.dataset.light as Light,
      opening: !calm.matches && scrollY < innerHeight * 0.5,
      onReady: () => canvas.classList.add('on'),
    });
    Object.assign(window, { stage });

    let centres: number[] = [];
    const measure = () => {
      centres = parts.map((p) => {
        const r = p.getBoundingClientRect();
        return r.top + scrollY + r.height / 2;
      });
      const tall = matchMedia('(max-aspect-ratio: 85/100)').matches;
      stage.resize(parts.map((part, i) => freeArea(part, i, tall)), tall);
      follow();
    };
    const follow = () => {
      const y = scrollY + innerHeight / 2;
      let i = 0;
      while (i < centres.length - 2 && y > centres[i + 1]!) i++;
      const t = Math.min(1, Math.max(0, (y - centres[i]!) / (centres[i + 1]! - centres[i]!)));
      // Each picture holds still for a moment before it moves on.
      const held = Math.min(1, Math.max(0, (t - 0.12) / 0.76));
      stage.go(i + (calm.matches ? Math.round(held) : held));
    };

    await document.fonts.ready;
    measure();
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
    addEventListener('light', (e) => stage.light((e as CustomEvent<Light>).detail));
    if (matchMedia('(hover: hover)').matches) {
      addEventListener('pointermove', (e) => {
        if (!calm.matches) stage.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      }, { passive: true });
    }
    await stage.start();
  };

  requestAnimationFrame(() => setTimeout(() => void begin(), 0));
}

/** The space beside the text (or above it on a phone) while this part is in the middle of the window. */
function freeArea(part: HTMLElement, index: number, tall: boolean): Area {
  const box = part.getBoundingClientRect();
  // How far the part moves until it is where the visitor reads it.
  const move = index === 0 ? scrollY : innerHeight / 2 - (box.top + box.height / 2);
  const text = part.querySelector('.text, .intro')!.getBoundingClientRect();
  const title = part.querySelector('h1')?.getBoundingClientRect();
  const header = document.querySelector('.top')!.getBoundingClientRect();
  const w = innerWidth;
  const h = innerHeight;
  const rim = Math.min(w, h) * 0.025;
  const top = title ? title.bottom + move : header.bottom;
  if (tall) return { left: rim, top, width: w - rim * 2, height: Math.max(h * 0.2, text.top + move - rim * 2 - top) };
  let right = text.right;
  for (const link of part.querySelectorAll('.actions a')) right = Math.max(right, link.getBoundingClientRect().right);
  const left = right + rim * 1.5;
  return { left, top, width: Math.max(w * 0.3, w - rim - left), height: h - rim - top };
}

function hasGraphics(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}
