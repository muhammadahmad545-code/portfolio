import { stripColours } from '../looks';
import { css, fade, isNight, mix, play, toColour, type Colour } from './canvas';

interface Spark { x: number; y: number; rise: number; life: number; ageing: number; size: number; own: number; colour: Colour }

const between = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A fixed, random-looking value between 0 and 1 for every point of a grid, and soft steps between them. */
const dot = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function noise(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = smooth(0, 1, x - i);
  const top = dot(i, j) + (dot(i + 1, j) - dot(i, j)) * u;
  const low = dot(i, j + 1) + (dot(i + 1, j + 1) - dot(i, j + 1)) * u;
  return top + (low - top) * smooth(0, 1, y - j);
}
const rough = (x: number, y: number) => noise(x, y) * 0.52 + noise(x * 2.03 + 1.7, y * 2.03 + 9.2) * 0.27 + noise(x * 4.1 + 5.1, y * 4.1 + 3.3) * 0.14;

const ROWS = 48;
/** One column of the glow for this many pixels of the page. */
const COLUMN = 5;

/** The glow of hot coals along the lower edge, in the colours of the strip, with small sparks that rise from it. */
export function lightCoals(canvas: HTMLCanvasElement): void {
  const small = document.createElement('canvas');
  const s = small.getContext('2d');
  if (!s) return;
  let strip: Colour[] = [];
  const read = () => { strip = stripColours().map(toColour); };
  read();
  addEventListener('look', read);
  let sparks: Spark[] = [];
  let due = 0;

  /** From the edge of the glow to its hottest place. */
  const heat = (k: number): Colour => {
    const warm = mix(mix(strip[6], strip[4], smooth(0.02, 0.28, k)), strip[2], smooth(0.2, 0.5, k));
    return mix(mix(warm, strip[0], smooth(0.42, 0.78, k)), strip[1], smooth(0.74, 1.15, k));
  };

  play(canvas, ({ g, w, h, time, passed, still }) => {
    const now = still ? 0 : time;
    const night = isNight();
    const columns = Math.max(2, Math.ceil(w / COLUMN));
    if (small.width !== columns) { small.width = columns; small.height = ROWS; }
    const glow = s.createImageData(columns, ROWS);
    // All heats that can occur, so each of them is mixed only once for a frame.
    const table = Array.from({ length: 161 }, (_, i) => heat(i / 100));
    for (let x = 0; x < columns; x++) {
      const hot = rough(((x * COLUMN) / h) * 1.6, now * 0.22);
      for (let row = 0; row < ROWS; row++) {
        const up = 1 - (row + 0.5) / ROWS;
        const k = Math.exp(-up * (5.5 - 2.3 * hot)) * (0.55 + 0.95 * hot);
        const at = (row * columns + x) * 4;
        const colour = table[Math.min(160, Math.round(k * 105))];
        glow.data[at] = colour[0];
        glow.data[at + 1] = colour[1];
        glow.data[at + 2] = colour[2];
        // It ends softly before the upper edge of the canvas.
        glow.data[at + 3] = 255 * smooth(0, 0.9, k) * (night ? 0.92 : 0.8) * smooth(1, 0.75, up);
      }
    }
    s.putImageData(glow, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(small, 0, 0, w, h);
    if (still) return;

    due += passed * 30 * Math.max(0.35, w / 1440);
    for (; due > 1; due--) {
      sparks.push({ x: between(0, w), y: h * between(0.75, 1), rise: h * between(0.18, 0.42), life: 1, ageing: between(0.35, 0.6), size: between(0.7, 1.9), own: between(0, 9), colour: strip[[0, 2, 0, 1, 4][Math.floor(Math.random() * 5)]] });
    }
    g.globalCompositeOperation = night ? 'lighter' : 'source-over';
    for (const spark of sparks) {
      spark.life -= passed * spark.ageing;
      spark.y -= passed * spark.rise;
      spark.x += Math.sin(time * 1.8 + spark.own) * 14 * passed;
      // It goes out before it reaches the words or the picture above.
      const bright = Math.sin(Math.max(0, spark.life) * Math.PI) * Math.min(1, Math.max(0, spark.y / (h * 0.3)));
      const r = spark.size * 4;
      g.fillStyle = fade(g.createRadialGradient(spark.x, spark.y, 0, spark.x, spark.y, r), [0, css(night ? mix(spark.colour, [255, 255, 255], 0.5) : spark.colour, bright)], [0.25, css(spark.colour, bright * 0.8)], [0.4, css(spark.colour, bright * 0.2)], [1, css(spark.colour, 0)]);
      g.fillRect(spark.x - r, spark.y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';
    sparks = sparks.filter((spark) => spark.life > 0 && spark.y > 0);
  });
}
