import { fade, isNight, play } from './canvas';

interface Point { x: number; y: number; oldX: number; oldY: number }
type G = CanvasRenderingContext2D;

const POINTS = 15;
/** The cord moves in steps of this length, so it swings equally fast on every screen. */
const STEP = 1 / 60;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * A bulb on a cord, on a thin stand that comes from the right edge of the first screen.
 * By night it shines. Whoever pulls it or taps it changes between day and night; `change` does that.
 * The button in the bar does the same, so the handle is only for the mouse and the finger.
 */
export function hangBulb(canvas: HTMLCanvasElement, handle: HTMLElement, name: HTMLElement, change: () => void): void {
  const [first, second] = name.children as unknown as HTMLElement[];
  let points: Point[] = [];
  /** Where the stand ends, whether the name has two lines, how long the cord is, and the size of the bulb. */
  let x = 0;
  let y = 0;
  let two = false;
  let long = 0;
  let size = 1;
  /** Little room beside it: then it swings only a little, and stays on the screen. */
  let tight = false;
  let light = isNight() ? 1 : 0;
  let flicker = 1;
  let calming = 0;
  let due = 0;
  let held: { fromX: number; fromY: number; gripX: number; gripY: number; x: number; y: number } | null = null;
  let pulled = false;

  /** Under the end of the name, or on a phone next to its second line. Never on a letter. */
  const place = (w: number, h: number) => {
    two = second.offsetTop > first.offsetTop + 5;
    x = two ? (name.offsetLeft + second.offsetLeft + second.offsetWidth + w) / 2 + 2 : name.offsetLeft + name.offsetWidth * 0.94;
    y = two ? name.offsetTop + second.offsetTop + second.offsetHeight * 0.3 : name.offsetTop + name.offsetHeight * 0.9 + Math.max(12, w * 0.011);
    long = two ? Math.max(20, w * 0.07) : clamp(h * 0.07, 34, 84);
    size = two ? clamp(w / 650, 0.55, 0.9) : clamp(w / 1300, 0.72, 1);
    tight = two || w - x < 110;
    points = Array.from({ length: POINTS }, (_, i) => {
      const px = x - i * (tight ? 0.5 : 0.9);
      const py = y + 5 + (i * long) / (POINTS - 1);
      return { x: px, y: py, oldX: px, oldY: py };
    });
    handle.style.width = `${80 * size}px`;
    handle.style.height = `${130 * size}px`;
  };

  /** The cord: every point falls and keeps its speed, then all parts get their length back. */
  const swing = (time: number) => {
    const part = long / (POINTS - 1);
    const top = y + 5;
    const end = points[POINTS - 1];
    for (const p of points) {
      const vx = (p.x - p.oldX) * (tight && !held ? 0.955 : 0.99);
      const vy = (p.y - p.oldY) * (p.y < p.oldY ? 0.99 - calming * 0.5 : 0.99);
      p.oldX = p.x;
      p.oldY = p.y;
      p.x += vx + Math.sin(time * 0.8) * 0.008;
      p.y += vy + 0.42;
    }
    if (held) {
      const dx = held.x - x;
      const dy = held.y - top;
      const far = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, (long * 1.5) / far);
      end.x = x + dx * k;
      end.y = top + dy * k;
      if (far * k > long * 1.2) pulled = true;
    }
    for (let round = 0; round < 24; round++) {
      points[0].x = x;
      points[0].y = top;
      for (let i = 0; i < POINTS - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const l = Math.hypot(dx, dy) || 1;
        // While it is pulled the cord may stretch.
        if (held && l < part * 1.5 && round > 12) continue;
        const d = (l - part) / l / 2;
        const aFixed = i === 0;
        const bFixed = !!held && b === end;
        if (!aFixed) { a.x += dx * d * (bFixed ? 2 : 1); a.y += dy * d * (bFixed ? 2 : 1); }
        if (!bFixed) { b.x -= dx * d * (aFixed ? 2 : 1); b.y -= dy * d * (aFixed ? 2 : 1); }
      }
    }
    if (tight && !held) {
      for (const p of points) {
        const near = clamp(p.x, x - 5, x + 5);
        if (near !== p.x) p.x = p.oldX = near;
      }
    }
    calming = Math.max(0, calming - STEP * 1.2);
  };

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !points.length) return;
    const box = canvas.getBoundingClientRect();
    const end = points[POINTS - 1];
    handle.setPointerCapture(e.pointerId);
    pulled = false;
    held = { fromX: e.clientX, fromY: e.clientY, gripX: e.clientX - box.left - end.x, gripY: e.clientY - box.top - end.y, x: end.x, y: end.y };
  });
  handle.addEventListener('pointermove', (e) => {
    if (!held) return;
    const box = canvas.getBoundingClientRect();
    held.x = e.clientX - box.left - held.gripX;
    held.y = e.clientY - box.top - held.gripY;
  });
  const release = (e: PointerEvent) => {
    if (!held) return;
    const tapped = Math.hypot(e.clientX - held.fromX, e.clientY - held.fromY) < 6;
    held = null;
    calming = 1;
    for (const p of points) { p.oldX = p.x - (p.x - p.oldX) * 0.2; p.oldY = p.y; }
    if (e.type !== 'pointerup' || !(pulled || tapped)) return;
    if (tapped) points[POINTS - 1].oldY -= 9;
    flicker = 0;
    change();
  };
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  const hint = () => { handle.title = `Pull me: change to ${isNight() ? 'day' : 'night'}`; };
  addEventListener('look', hint);
  hint();

  play(canvas, ({ g, w, h, time, passed, still, resized }) => {
    if (resized) place(w, h);
    const night = isNight();
    if (still) {
      points.forEach((p, i) => { p.x = p.oldX = x; p.y = p.oldY = y + 5 + (i * long) / (POINTS - 1); });
      light = night ? 1 : 0;
      flicker = 1;
    } else {
      for (due = Math.min(due + passed, STEP * 4); due >= STEP; due -= STEP) swing(time);
      light += ((night ? 1 : 0) - light) * Math.min(1, passed * 9);
      flicker = Math.min(1, flicker + passed * 1.6);
    }
    const power = light * (flicker < 0.5 && night ? 0.45 + 0.55 * Math.abs(Math.sin(flicker * 26)) : 1) * (still ? 1 : 1 + Math.sin(time * 2.1) * 0.015);
    const end = points[POINTS - 1];
    const before = points[POINTS - 3];
    const turn = Math.atan2(end.y - before.y, end.x - before.x) - Math.PI / 2;
    handle.style.transform = `translate(${end.x - 40 * size}px, ${end.y - 12 * size}px)`;
    handle.hidden = false;

    shine(g, end.x - Math.sin(turn) * 62 * size, end.y + Math.cos(turn) * 62 * size, Math.max(w * 0.36, 300), power);
    drawCord(g, points, night);
    drawStand(g, x, y, w, two, night, power);
    g.save();
    g.translate(end.x, end.y);
    g.rotate(turn);
    g.scale(size, size);
    drawBulb(g, power, g.getTransform().a);
    g.restore();
  });
}

/** The warm light around the bulb. */
function shine(g: G, x: number, y: number, r: number, power: number): void {
  if (power < 0.01) return;
  g.fillStyle = fade(g.createRadialGradient(x, y, 0, x, y, r), [0, `rgb(255 206 128 / ${0.42 * power})`], [0.12, `rgb(255 178 92 / ${0.2 * power})`], [0.4, `rgb(255 140 70 / ${0.07 * power})`], [1, 'rgb(255 120 60 / 0)']);
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function drawCord(g: G, points: Point[], night: boolean): void {
  const end = points[points.length - 1];
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) g.quadraticCurveTo(points[i].x, points[i].y, (points[i].x + points[i + 1].x) / 2, (points[i].y + points[i + 1].y) / 2);
  g.lineTo(end.x, end.y);
  g.lineWidth = 3.4;
  g.strokeStyle = night ? '#3a3540' : '#2b2632';
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = night ? '#6d6675' : '#625b6c';
  g.stroke();
}

/** A thin metal arm from the right edge, the plate that holds it, and a brass ball at its end. */
function drawStand(g: G, x: number, y: number, w: number, slim: boolean, night: boolean, power: number): void {
  const thick = slim ? 2.6 : 3.6;
  const bar = (left: number, top: number, width: number, height: number, round: number) => { g.beginPath(); g.roundRect(left, top, width, height, round); g.fill(); };
  const metal = (height: number) => fade(g.createLinearGradient(0, y - height / 2, 0, y + height / 2), [0, night ? '#a9a2b2' : '#77707f'], [0.4, night ? '#67606f' : '#3a3442'], [1, night ? '#35303c' : '#17131c']);
  if (!night) {
    g.fillStyle = 'rgb(24 19 31 / 0.1)';
    bar(x, y + thick + 2, w - x + 9, 2, 1);
  }
  g.fillStyle = metal(thick);
  bar(x - 9, y - thick / 2, w - x + 20, thick, thick / 2);
  if (power > 0.01) {
    g.fillStyle = fade(g.createLinearGradient(x - 9, 0, x + 130, 0), [0, `rgb(255 190 110 / ${0.75 * power})`], [1, 'rgb(255 190 110 / 0)']);
    bar(x - 9, y - thick / 2, 140, thick, thick / 2);
  }
  const plate = slim ? 20 : 30;
  g.fillStyle = metal(plate);
  bar(w - (slim ? 4 : 6), y - plate / 2, 20, plate, 3);
  const r = slim ? 3.2 : 4.4;
  g.fillStyle = fade(g.createRadialGradient(x - 1, y - 1.5, 0, x, y, r), [0, '#ffe6a8'], [0.5, '#c8963e'], [1, '#6d4d1b']);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** The bulb hangs from 0, 0. `power` is how bright it is, `sharp` how many pixels one unit has. */
function drawBulb(g: G, power: number, sharp: number): void {
  const lit = Math.min(1, power);
  // The holder, and the screw below it.
  g.fillStyle = fade(g.createLinearGradient(-13, 0, 13, 0), [0, '#15121a'], [0.3, '#6a6374'], [0.5, '#38323f'], [1, '#0e0c12']);
  g.fill(new Path2D('M-4-5H4Q13-2 13 7V20H-13V7Q-13-2-4-5Z'));
  g.fillStyle = fade(g.createLinearGradient(-11, 0, 11, 0), [0, '#7d5a24'], [0.28, '#ffe6a8'], [0.55, '#c8963e'], [1, '#5f4317']);
  for (const y of [20, 24, 28]) { g.beginPath(); g.roundRect(-11.5, y, 23, 3.6, 1.8); g.fill(); }
  // The glass.
  const glass = new Path2D('M-10 32C-11 46-32 50-32 76C-32 95-17 109 0 109C17 109 32 95 32 76C32 50 11 46 10 32Z');
  g.fillStyle = fade(
    g.createRadialGradient(0, 74, 2, 0, 76, 40),
    [0, `rgb(255 ${238 + 10 * lit} ${222 - 20 * lit} / ${0.08 + 0.92 * lit})`],
    [0.45, `rgb(255 214 140 / ${0.06 + 0.66 * lit})`],
    [0.82, `rgb(${200 + 55 * lit} ${190 - 20 * lit} ${205 - 130 * lit} / ${0.16 + 0.3 * lit})`],
    [1, `rgb(${130 + 125 * lit} ${122 + 70 * lit} ${142 - 30 * lit} / ${0.5 + 0.1 * lit})`],
  );
  g.fill(glass);
  g.lineWidth = 1.1;
  g.strokeStyle = lit > 0.5 ? 'rgb(255 226 170 / 0.75)' : 'rgb(70 62 82 / 0.55)';
  g.stroke(glass);
  // The wire that shines.
  g.lineWidth = 1.2;
  g.strokeStyle = lit > 0.3 ? '#a8742c' : '#57505f';
  g.stroke(new Path2D('M-4 32L-9 66M4 32L9 66'));
  g.beginPath();
  g.moveTo(-9, 66);
  for (let i = 0; i <= 24; i++) g.lineTo(-9 + (18 * i) / 24, 66 - Math.sin((i / 24) * Math.PI) * 6 + Math.sin(i * 1.57) * 4);
  g.shadowColor = '#ffb13d';
  g.shadowBlur = lit > 0.05 ? 18 * lit * sharp : 0;
  g.lineWidth = 1.2 + 1.4 * lit;
  g.strokeStyle = lit > 0.3 ? '#fffbe8' : '#8a5f2a';
  g.stroke();
  g.shadowBlur = 0;
  // Light on the glass.
  g.fillStyle = `rgb(255 255 255 / ${0.75 - 0.25 * lit})`;
  g.fill(new Path2D('M-24 74C-25 62-18 56-13 51C-16 59-20 64-20 75Z'));
  g.globalAlpha = 0.45;
  g.beginPath();
  g.ellipse(15, 96, 7, 2.2, -0.7, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
}
