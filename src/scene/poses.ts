import type { RibbonShape } from './ribbon';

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
/** A free area on the page, in pixels from the top left of the window. */
export interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}
export interface Pose {
  /** Where the camera is, seen from the point it looks at. Only the direction counts. */
  from: V3;
  look: V3;
  /** Width and height of what must stay visible around that point. */
  box: [number, number];
  ribbon: RibbonShape;
  bar: number;
  laptop: LaptopPose;
  phones: [DevicePose, DevicePose, DevicePose];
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

/** The same strip as a photo backdrop: along the floor, then up the wall. */
export const BACKDROP: RibbonShape = {
  parts: [6, 3.2, 3.4, 3.4],
  bends: [-HALF / 2, 0, 0],
  radii: [1.5, 0.5, 0.5],
  width: 5.9,
  thickness: 0.075,
  lean: 0,
  start: HALF / 2,
  x: 0,
  y: 0.04,
  z: 3.5,
};

const away: DevicePose = { at: [7.5, 1, 2], turn: [0, -1.4, 0], scale: 1.1 };
const awayLeft: DevicePose = { at: [-8, 1, 2], turn: [0, 1.4, 0], scale: 1.1 };

/** Screens shown while a pose is on: laptop first, then the three phones. */
export const SCREENS: [string, string, string, string][] = [
  ['gymverse-home', 'nearchat-chat', 'plania-home', 'clocked-today-dark'],
  ['chat-chat', 'chat-phone-chats', 'plania-home', 'clocked-today-dark'],
  ['chat-play', 'chat-phone-chat', 'plania-home', 'clocked-today-dark'],
  ['chat-chat-dark', 'chat-phone-call', 'plania-home', 'clocked-today-dark'],
  ['gymverse-home', 'nearchat-chat', 'plania-home', 'clocked-today-dark'],
];

const heroDevices = {
  laptop: { at: [-1.6, 0.02, 2.9], turn: [0, 0.3, 0], scale: 0.94, lid: 1.88 } as LaptopPose,
  phones: [
    { at: [2.72, 0.972, 3.2], turn: [-0.08, -0.14, 0], scale: 1.15 },
    { at: [3.66, 0.972, 2.4], turn: [-0.08, -0.32, 0], scale: 1.15 },
    { at: [4.5, 0.972, 1.6], turn: [-0.08, -0.48, 0], scale: 1.15 },
  ] as Pose['phones'],
};

export function poses(tall: boolean): Pose[] {
  return [
    {
      from: [-0.2, 1, 18],
      look: [0.72, 1.92, 0],
      box: [9.5, 5.3],
      ribbon: LOGO,
      bar: 1,
      ...heroDevices,
    },
    {
      from: [3.2, 1.6, 10.6],
      look: [0.05, 1.05, 0.6],
      box: [4.5, 3.2],
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [-0.15, 0.09, 0.5], turn: [0, 0.12, 0], scale: 1.06, lid: 1.9 },
      phones: [{ at: [1.75, 0.94, 1.65], turn: [-0.1, -0.06, 0], scale: 1.02 }, away, away],
    },
    {
      from: [-1.5, 1.25, 9.6],
      look: [tall ? 0.1 : -0.3, 1.1, 0.6],
      box: [tall ? 4.1 : 4.9, 3.2],
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [0.05, 0.09, 0.4], turn: [0, -0.08, 0], scale: 1.12, lid: 1.94 },
      phones: [tall ? awayLeft : { at: [-2.0, 0.965, 1.75], turn: [-0.08, 0.3, 0], scale: 1.05 }, away, away],
    },
    {
      from: [0.9, 0.7, 9.2],
      look: [-0.42, 1.2, 0.6],
      box: [4.5, 3.2],
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [-0.75, 0.09, -0.35], turn: [0, 0.34, 0], scale: 1.06, lid: 1.9 },
      phones: [{ at: [1.0, 1.225, 2.1], turn: [-0.05, -0.3, 0], scale: 1.36 }, away, away],
    },
    {
      from: [1.3, 0.4, 19],
      look: [0.1, 2.1, 0],
      box: [8.4, 5],
      ribbon: LOGO,
      bar: 1,
      laptop: { at: [-13, 0.02, 3], turn: [0, 0.9, 0], scale: 0.98, lid: 0.05 },
      phones: [away, away, awayLeft],
    },
  ];
}
