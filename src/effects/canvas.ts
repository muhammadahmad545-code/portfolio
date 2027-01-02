/** What the effects share: a canvas as large as its place, and frames only while it can be seen. */
export type Colour = [number, number, number];
export interface Frame { g: CanvasRenderingContext2D; w: number; h: number; time: number; passed: number; still: boolean; resized: boolean }

/** Draws again and again while the canvas is on the screen. For visitors who want no movement it draws only when something changed. */
export function play(canvas: HTMLCanvasElement, draw: (frame: Frame) => void): void {
  const g = canvas.getContext('2d');
  if (!g) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let seen = false;
  let waiting = 0;
  let last = 0;
  let size = '';
  const step = (now: number) => {
    waiting = 0;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const sharp = Math.min(devicePixelRatio, 2);
    const resized = size !== `${w} ${h} ${sharp}`;
    if (resized) {
      size = `${w} ${h} ${sharp}`;
      canvas.width = Math.round(w * sharp);
      canvas.height = Math.round(h * sharp);
    }
    g.setTransform(sharp, 0, 0, sharp, 0, 0);
    g.clearRect(0, 0, w, h);
    draw({ g, w, h, time: now / 1000, passed: Math.min(0.05, (now - last) / 1000), still: calm.matches, resized });
    last = now;
    if (!calm.matches) ask();
  };
  const ask = () => { if (seen && !waiting) waiting = requestAnimationFrame(step); };
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; ask(); }).observe(canvas);
  for (const event of ['look', 'resize']) addEventListener(event, ask);
  calm.addEventListener('change', ask);
}

export const isNight = () => document.documentElement.dataset.light === 'night';
export const toColour = (hex: string): Colour => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Colour;
export const mix = (a: Colour, b: Colour, part: number) => a.map((v, i) => v + (b[i] - v) * part) as Colour;
export const css = ([r, g, b]: Colour, alpha = 1) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${alpha})`;

/** A gradient from pairs of a place and a colour. */
export function fade<T extends CanvasGradient>(gradient: T, ...stops: [number, string][]): T {
  for (const [place, colour] of stops) gradient.addColorStop(place, colour);
  return gradient;
}
