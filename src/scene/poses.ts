import type { RibbonShape } from './ribbon';

export type Screens = [string, string, string, string];
type V3 = [number, number, number];

export interface DevicePose {
  at: V3;
  turn: V3;
  scale: number;
}
export interface LaptopPose extends DevicePose {
  /** Angle between keyboard and screen. 0 is closed. */
  lid: number;
}
/** The free area of a canvas, in pixels from its top left. */
export interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}
export interface Pose {
  /** Screens on the laptop and the three phones. An empty name is a device that is not in the picture. */
  screens: Screens;
  /** Where the camera is, seen from the point it looks at. Only the direction counts. */
  from: V3;
  look: V3;
  /** Width and height of what must stay visible around that point. */
  box: [number, number];
  ribbon: RibbonShape;
  /** The shape the strip has before the picture is in view. */
  before?: RibbonShape;
  bar: number;
  laptop: LaptopPose;
  phones: [DevicePose, DevicePose, DevicePose];
  /** The owner of the page as a sticker. Each sticker is in one picture only.
   * All are as high as the one on the first screen, times `size`.
   * Without a `turn` it faces the camera, so its lower edge is level on the page.
   * A `level` sticker stands in the middle of its picture, and `wide` is its width for a height of 1, so it stays inside.
   * `max` is how high it may be in the scene, where it has to fit on something. */
  sticker?: { name: string; at: V3; turn?: number; size?: number; wide?: number; level?: boolean; max?: number };
}

const HEIGHT = 4.16;
const LEAN = 1.6 / HEIGHT;
const HALF = Math.PI;

export const LOGO: RibbonShape = {
  parts: [HEIGHT, HEIGHT, HEIGHT, HEIGHT],
  bends: [HALF, HALF, HALF],
  radii: [0.13, 0.13, 0.13],
  width: 1.24,
  thickness: 0.075,
  lean: LEAN,
  start: 0,
  x: -3.2,
  y: 0.13,
  z: 0.13,
};

/** The strip before it is folded: an open spiral. */
export const LOOSE: RibbonShape = {
  ...LOGO,
  bends: [HALF * 0.52, HALF * 0.5, HALF * 0.56],
  radii: [1.5, 1.3, 1.1],
  x: -3.6,
  y: 0.6,
  z: 1,
};

/** The same strip as a photo backdrop: along the floor, then up the wall. It is so wide that it fills the whole picture. */
export const BACKDROP: RibbonShape = {
  parts: [12, 3.2, 3.4, 9],
  bends: [-HALF / 2, 0, 0],
  radii: [1.5, 0.5, 0.5],
  width: 44,
  thickness: 0.075,
  lean: 0,
  start: HALF / 2,
  x: 0,
  y: 0.04,
  z: 9.5,
};

const away: DevicePose = { at: [7.5, 1, 2], turn: [0, -1.4, 0], scale: 1.1 };
const awayLeft: DevicePose = { at: [-8, 1, 2], turn: [0, 1.4, 0], scale: 1.1 };

/** The same backdrop for the phone apps. The strip lies further back, so other colours are in view. */
const STUDIO: RibbonShape = { ...BACKDROP, parts: [7.6, 2, 2.8, 14], bends: [0, 0, -HALF / 2], radii: [0.5, 0.5, 1.5] };

/** And once more, with the wall in the middle colours. */
const ROOM: RibbonShape = { ...BACKDROP, parts: [10, 2.4, 3.6, 12], bends: [0, -HALF / 2, 0], radii: [0.5, 1.5, 0.5] };

/** Two steps going up. */
const STEPS: RibbonShape = {
  parts: [2.3, 1.45, 2.1, 2.5],
  bends: [-HALF / 2, HALF / 2, -HALF / 2],
  radii: [0.2, 0.2, 0.2],
  width: 5,
  thickness: 0.09,
  lean: 0,
  start: HALF / 2,
  x: 0,
  y: 0.05,
  z: 2.4,
};

/** Folded to and fro, standing like a paper screen. */
const ZIGZAG: RibbonShape = {
  parts: [3, 3, 3, 3],
  bends: [HALF * 0.78, -HALF * 0.78, HALF * 0.78],
  radii: [0.16, 0.16, 0.16],
  width: 2.5,
  thickness: 0.09,
  lean: 0,
  start: HALF * 0.11,
  x: 0,
  y: 0.05,
  z: 2.4,
};

const gone: LaptopPose = { at: [-13, 0.02, 3], turn: [0, 0.9, 0], scale: 0.98, lid: 0.05 };
/** Height of a standing phone of this size, so that it touches the floor. */
const stand = (scale: number) => 0.09 + 0.845 * scale;
const phone = (x: number, z: number, turn: number, scale: number): DevicePose => ({ at: [x, stand(scale), z], turn: [-0.06, turn, 0], scale });

const lying = (x: number, z: number, spin: number): DevicePose => ({ at: [x, 0.16, z], turn: [-HALF / 2, 0, spin], scale: 1.38 });

/** The same strip with its bends only partly folded. */
const mostly = (shape: RibbonShape, part: number): RibbonShape => ({ ...shape, bends: shape.bends.map((b) => b * part) as RibbonShape['bends'] });

const HERO: Screens = ['gymverse-home', 'nearchat-chat', 'plania-home', 'clocked-today-dark'];

/** All pictures of the page, by the name in `data-scene`. */
export function poses(tall: boolean): Record<string, Pose> {
  return {
    hero: {
      screens: HERO,
      // On an upright screen the logo stands in the exact middle, with as much room left of the laptop as right of the phones.
      from: [tall ? 0 : -0.2, 1, 18],
      look: [tall ? 0 : 0.72, tall ? 1.92 : 1.78, 0],
      box: [tall ? 9 : 9.5, tall ? 5.3 : 5.7],
      ribbon: LOGO,
      before: LOOSE,
      bar: 1,
      laptop: { at: [tall ? -2.23 : -1.6, 0.02, 2.9], turn: [0, 0.3, 0], scale: tall ? 0.86 : 0.94, lid: 1.88 },
      phones: tall
        ? [phone(2.28, 3.2, -0.14, 1.05), phone(2.98, 2.4, -0.32, 1.05), phone(3.63, 1.6, -0.48, 1.05)]
        : [
            { at: [2.72, 0.972, 3.2], turn: [-0.08, -0.14, 0], scale: 1.15 },
            { at: [3.66, 0.972, 2.4], turn: [-0.08, -0.32, 0], scale: 1.15 },
            { at: [4.5, 0.972, 1.6], turn: [-0.08, -0.48, 0], scale: 1.15 },
          ],
    },
    about: {
      screens: ['', '', '', ''],
      from: [-2.2, 1, 9.6],
      look: [0, 1.35, 0.6],
      box: [tall ? 3.3 : 4.4, 3.4],
      ribbon: STUDIO,
      bar: 0,
      laptop: gone,
      phones: [awayLeft, away, away],
      sticker: { name: 'desk', at: [0, 0.09, 0.9], turn: -0.12, size: 2.05, wide: 1.12, level: true },
    },
    chat: {
      screens: ['chat-chat', 'chat-phone-chats', 'plania-home', 'clocked-today-dark'],
      from: [3.2, 1.6, 10.6],
      look: [0.05, 1.05, 0.6],
      box: [4.5, 3.2],
      ribbon: ROOM,
      bar: 0,
      laptop: { at: [-0.15, 0.09, 0.5], turn: [0, 0.12, 0], scale: 1.06, lid: 1.9 },
      phones: [{ at: [1.75, 0.94, 1.65], turn: [-0.1, -0.06, 0], scale: 1.02 }, away, away],
    },
    'chat-play': {
      screens: ['chat-play', 'chat-phone-chat', 'plania-home', 'clocked-today-dark'],
      from: [-1.5, 1.25, 9.6],
      look: [tall ? 0.1 : -0.3, 1.1, 0.6],
      box: [tall ? 4.1 : 4.9, 3.2],
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [0.05, 0.09, 0.4], turn: [0, -0.08, 0], scale: 1.12, lid: 1.94 },
      phones: [tall ? awayLeft : { at: [-2.0, 0.965, 1.75], turn: [-0.08, 0.3, 0], scale: 1.05 }, away, away],
    },
    'chat-calls': {
      screens: ['chat-chat-dark', 'chat-phone-call', 'plania-home', 'clocked-today-dark'],
      from: [0.9, 0.7, 9.2],
      look: [-0.42, 1.2, 0.6],
      box: [4.5, 3.2],
      ribbon: ROOM,
      bar: 0,
      laptop: { at: [-0.75, 0.09, -0.35], turn: [0, 0.34, 0], scale: 1.06, lid: 1.9 },
      phones: [{ at: [1.0, 1.225, 2.1], turn: [-0.05, -0.3, 0], scale: 1.36 }, away, away],
    },
    gym: {
      screens: ['gymverse-home', 'gymverse-phone-home', 'plania-home', 'clocked-today-dark'],
      from: [2.4, 1.3, 10.2],
      look: [0.1, 1.05, 0.6],
      box: [4.6, 3.1],
      ribbon: STUDIO,
      bar: 0,
      laptop: { at: [-0.1, 0.09, 0.4], turn: [0, 0.1, 0], scale: 1.1, lid: 1.92 },
      phones: [{ at: [1.85, 0.95, 1.6], turn: [-0.08, -0.1, 0], scale: 1.02 }, away, away],
    },
    'gym-train': {
      screens: ['gymverse-plate-calculator', 'gymverse-phone-dashboard', 'plania-home', 'clocked-today-dark'],
      from: [-0.9, 0.9, 9],
      look: [0.4, 1.12, 0.6],
      box: [4.6, 3.1],
      ribbon: STUDIO,
      bar: 0,
      laptop: { at: [0.72, 0.09, -0.3], turn: [0, -0.3, 0], scale: 1.08, lid: 1.9 },
      phones: [{ at: [-1.0, 1.2, 2.0], turn: [-0.05, 0.26, 0], scale: 1.32 }, away, away],
    },
    'gym-run': {
      screens: ['gymverse-admin', 'gymverse-phone-dashboard', 'plania-home', 'clocked-today-dark'],
      from: [1.6, 2.3, 9.6],
      look: [0, 1.0, 0.6],
      box: tall ? [4.4, 3.7] : [4.3, 3],
      ribbon: ROOM,
      bar: 0,
      laptop: { at: [0, 0.09, 0.5], turn: [0, 0.06, 0], scale: 1.16, lid: 1.95 },
      phones: [awayLeft, away, away],
    },
    websites: {
      screens: ['doctorbook-home', 'doctorbook-phone', 'plania-home', 'clocked-today-dark'],
      from: [1.9, 1.4, 10.2],
      look: [0.1, 1.05, 0.6],
      box: [4.6, 3.1],
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [-0.1, 0.09, 0.4], turn: [0, 0.08, 0], scale: 1.1, lid: 1.92 },
      phones: [phone(1.8, 1.7, -0.12, 1.04), away, away],
    },
    apps: {
      screens: ['relay-laptop', 'gymdesk-home', 'autopilot-rules-dark', 'plania-home'],
      from: [-2.6, 1.2, 10],
      look: [0.05, 1.1, 0.6],
      box: [tall ? 3.9 : 4.1, tall ? 2.9 : 3.2],
      ribbon: STUDIO,
      bar: 0,
      laptop: gone,
      phones: [phone(-1.35, 1.9, 0.12, 1.22), phone(0.05, 1.0, 0.12, 1.22), phone(1.45, 0.1, 0.12, 1.22)],
    },
    nearchat: {
      screens: ['relay-laptop', 'nearchat-chats', 'nearchat-group', 'nearchat-sos'],
      from: [0.7, 0.9, 9.6],
      look: [0, 1.15, 0.6],
      box: [tall ? 3.9 : 4.1, 2.7],
      ribbon: BACKDROP,
      bar: 0,
      laptop: gone,
      phones: [phone(-1.4, 0.7, 0.34, 1.16), phone(0, 1.6, 0.04, 1.3), phone(1.26, 0.7, -0.28, 1.16)],
    },
    relay: {
      screens: ['relay-laptop', 'relay-receiving', 'nearchat-group', 'nearchat-sos'],
      from: [-1.9, 1.3, 10],
      look: [-0.1, 1.05, 0.6],
      box: [4.6, 3.1],
      ribbon: ROOM,
      bar: 0,
      laptop: { at: [0.35, 0.09, 0.2], turn: [0, -0.16, 0], scale: 1.08, lid: 1.92 },
      phones: [phone(-1.45, 1.8, 0.16, 1.14), away, away],
    },
    gymdesk: {
      screens: ['relay-laptop', 'gymdesk-member', 'gymdesk-reminders', 'gymdesk-analytics-dark'],
      from: [2.6, 1.1, 9.8],
      look: [0, 1.12, 0.6],
      box: [tall ? 3.9 : 4.1, 2.7],
      ribbon: STUDIO,
      bar: 0,
      laptop: gone,
      phones: [phone(-1.45, 0.1, -0.1, 1.22), phone(-0.05, 1.0, -0.1, 1.22), phone(1.35, 1.9, -0.1, 1.22)],
    },
    more: {
      screens: ['relay-laptop', 'plania-home', 'plania-calendar', 'plania-tasks-dark'],
      from: [-0.5, 0.9, 9.6],
      look: [0, 1.15, 0.6],
      box: [tall ? 3.9 : 4.1, 2.7],
      ribbon: BACKDROP,
      bar: 0,
      laptop: gone,
      phones: [phone(0, 1.6, 0, 1.3), phone(-1.32, 0.7, 0.3, 1.16), phone(1.42, 0.7, -0.3, 1.16)],
    },
    /** One large phone. */
    solo: {
      screens: ['', 'nearchat-sos', '', ''],
      from: [-2.6, 0.9, 9.4],
      look: [0, 1.42, 0.6],
      box: [tall ? 3.2 : 3.9, 3.5],
      ribbon: ROOM,
      bar: 0,
      laptop: gone,
      phones: [phone(0, 1.2, 0.16, 1.62), away, away],
    },
    /** Three phones that lie on the strip, seen from above. */
    flat: {
      screens: ['', 'relay-home-dark', 'relay-receive', 'relay-history'],
      from: [1.2, 9, 6.4],
      look: [0.05, 0.1, 0.9],
      box: tall ? [5.2, 4.1] : [5, 3.5],
      ribbon: STUDIO,
      bar: 0,
      laptop: gone,
      phones: [lying(-1.5, 1.2, 0.14), lying(0.05, 0.75, 0.02), lying(1.58, 1.15, -0.12)],
    },
    experience: {
      screens: HERO,
      from: [-7.5, 4.6, 12],
      look: [0, tall ? 1.8 : 2, 0],
      box: [7.4, tall ? 7.1 : 6.8],
      ribbon: STEPS,
      before: mostly(STEPS, 0.75),
      bar: 0,
      laptop: gone,
      phones: [awayLeft, away, away],
      sticker: { name: 'code', at: [-0.3, 1.71, -0.95], turn: 0, size: 1.35, max: 2.75 },
    },
    skills: {
      screens: HERO,
      from: [12, 3.4, 9],
      look: [0.35, 1.4, -0.45],
      box: [6.6, 4.6],
      ribbon: ZIGZAG,
      before: mostly(ZIGZAG, 0.85),
      bar: 0,
      laptop: gone,
      phones: [awayLeft, away, away],
      sticker: { name: 'think', at: [2.2, 0.02, 0.6], size: 1.25, max: 2.5 },
    },
    contact: {
      screens: HERO,
      from: [1.3, 0.4, 19],
      look: [0.1, 2.1, 0],
      box: [8.4, 5],
      ribbon: LOGO,
      before: mostly(LOGO, 0.9),
      bar: 1,
      laptop: gone,
      phones: [away, away, awayLeft],
      sticker: { name: 'shades', at: [0.1, 0.02, 1.7], size: 1.25, max: 2.95 },
    },
  };
}
