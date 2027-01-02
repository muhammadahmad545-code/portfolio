import { stripColours } from '../looks';
import type { Area, Screens } from './poses';
import type { Light } from './studio';

/** Loads the 3D part after the page is readable, and only where it runs well. */
export function boot(): void {
  const root = document.documentElement;
  const canvases = [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-scene]')];
  requestAnimationFrame(() => root.classList.add('arrived'));
  if (!canvases.length || !hasGraphics()) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const begin = async () => {
    const { Stage } = await import('./stage');
    const stage = new Stage({
      pictures: canvases.map((canvas) => ({ canvas, name: canvas.dataset.scene!, screens: canvas.dataset.screens?.split(',') as Screens | undefined })),
      calm: () => calm.matches,
      light: root.dataset.light as Light,
      colours: stripColours(),
      opening: !calm.matches && scrollY < innerHeight * 0.5,
    });
    if (import.meta.env.DEV) Object.assign(window, { stage });

    const measure = () => {
      const tall = matchMedia('(max-aspect-ratio: 85/100)').matches;
      // All stickers are as large as the one on the first screen.
      stage.resize(canvases.map((c) => (c.dataset.scene === 'hero' ? besideName(c, tall) : inside(c))), tall, document.querySelector<HTMLElement>('.me')?.offsetHeight);
    };
    await document.fonts.ready;
    measure();
    addEventListener('scroll', () => stage.follow(), { passive: true });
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
    for (const scene of new Set(canvases.map((c) => c.dataset.scene!))) {
      document.querySelectorAll<HTMLInputElement>(`input[data-pick="${scene}"]`).forEach((input, i) => {
        stage.offer(scene, input.dataset.laptop, input.dataset.phones!.split(' '));
        const show = () => stage.pick(scene, i);
        input.addEventListener('change', show);
        if (input.checked) show();
      });
    }
    if (matchMedia('(hover: hover)').matches) {
      addEventListener('pointermove', (e) => {
        if (!calm.matches) stage.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      }, { passive: true });
    }
    await stage.start();
  };

  requestAnimationFrame(() => setTimeout(() => void begin(), 0));
}

/** The whole canvas, with some room around the picture. */
function inside(canvas: HTMLCanvasElement): Area {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  // A picture without a card needs a little more at its sides, where its shadow fades out.
  const side = canvas.dataset.room === 'wide' ? 0.07 : 0.05;
  const top = 0.05;
  return { left: w * side, top: h * top, width: w * (1 - 2 * side), height: h * (1 - 2 * top) };
}

/** The first screen: below the name, and on a wide screen to the right of the introduction. */
function besideName(canvas: HTMLCanvasElement, tall: boolean): Area {
  const box = canvas.getBoundingClientRect();
  const rim = Math.min(innerWidth, innerHeight) * 0.025;
  const top = document.querySelector('.hero h1')!.getBoundingClientRect().bottom - box.top;
  if (tall) return { left: rim, top, width: box.width - rim * 2, height: box.height - innerHeight * 0.03 - top };
  const words = [...document.querySelectorAll('.intro, .intro .actions a')].map((e) => e.getBoundingClientRect().right);
  const left = Math.max(...words) + rim * 1.5;
  return { left, top, width: Math.max(box.width * 0.3, box.width - rim - left), height: box.height - rim - top };
}

function hasGraphics(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}
