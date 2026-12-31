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
export interface Pose {
  eye: V3;
  look: V3;
  /** Moves the picture on the page, as a part of its width and height. */
  shift: [number, number];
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
  parts: [6.4, 3.2, 3.4, 3.4],
  bends: [-HALF / 2, 0, 0],
  radii: [1.5, 0.5, 0.5],
  width: 5.9,
  thickness: 0.075,
  lean: 0,
  start: HALF / 2,
  x: 0,
  y: 0.04,
  z: 3.9,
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

// On a phone the devices stand closer together.
const heroTall = {
  laptop: { at: [-1.5, 0.02, 3.4], turn: [0, 0.3, 0], scale: 1.02, lid: 1.88 } as LaptopPose,
  phones: [
    { at: [1.35, 1.06, 4.2], turn: [-0.08, -0.14, 0], scale: 1.24 },
    { at: [2.55, 1.06, 3.3], turn: [-0.08, -0.34, 0], scale: 1.24 },
    { at: [3.6, 1.06, 2.4], turn: [-0.08, -0.5, 0], scale: 1.24 },
  ] as Pose['phones'],
};

export function poses(aspect: number): Pose[] {
  const tall = aspect < 0.85;
  // Between a square and a wide window the camera steps back so nothing is cut off.
  const back = Math.max(1, 1.5 / aspect);
  const far = (v: V3, look: V3): V3 => {
    const k = tall ? 1 : back;
    return [look[0] + (v[0] - look[0]) * k, look[1] + (v[1] - look[1]) * k, look[2] + (v[2] - look[2]) * k];
  };
  const side: [number, number] = tall ? [0, 0.17] : [0.19, 0];
  const heroLook: V3 = tall ? [0.15, 1.9, 0] : [0.55, 2.2, 0];

  const hero: Pose = {
    eye: tall ? [1.2, 4.6, 38] : far([0.4, 2.9, 18.3], heroLook),
    look: heroLook,
    shift: tall ? [0, 0.03] : [0.125, 0.02],
    ribbon: LOGO,
    bar: 1,
    ...(tall ? heroTall : heroDevices),
  };

  const look1: V3 = [0, 1.15, 0.6];
  return [
    hero,
    {
      eye: tall ? [4.6, 4.4, 20.5] : far([3.2, 2.7, 11.2], look1),
      look: look1,
      shift: side,
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [-0.15, 0.09, 0.5], turn: [0, 0.12, 0], scale: 1.06, lid: 1.9 },
      phones: [{ at: [1.75, 0.94, 1.65], turn: [-0.1, -0.06, 0], scale: 1.02 }, away, away],
    },
    {
      eye: tall ? [-1.8, 3.4, 19.5] : far([-1.5, 2.3, 10.2], look1),
      look: look1,
      shift: side,
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [0.05, 0.09, 0.4], turn: [0, -0.08, 0], scale: 1.12, lid: 1.94 },
      phones: [tall ? awayLeft : { at: [-2.0, 0.965, 1.75], turn: [-0.08, 0.3, 0], scale: 1.05 }, away, away],
    },
    {
      eye: tall ? [1, 2.6, 20] : far([0.9, 1.7, 9.8], look1),
      look: look1,
      shift: side,
      ribbon: BACKDROP,
      bar: 0,
      laptop: { at: [-0.75, 0.09, -0.35], turn: [0, 0.34, 0], scale: 1.06, lid: 1.9 },
      phones: [{ at: [1.0, 1.225, 2.1], turn: [-0.05, -0.3, 0], scale: 1.36 }, away, away],
    },
    {
      eye: tall ? [-1.6, 3.4, 37] : far([1.8, 2.6, 19], heroLook),
      look: tall ? [0, 2.1, 0] : heroLook,
      shift: tall ? [0, 0.18] : [0.16, 0],
      ribbon: LOGO,
      bar: 1,
      laptop: { at: [-13, 0.02, 3], turn: [0, 0.9, 0], scale: 0.98, lid: 0.05 },
      phones: [away, away, awayLeft],
    },
  ];
}
