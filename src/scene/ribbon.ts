import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Mesh, MeshStandardMaterial } from 'three';

/**
 * The MA logo as one real strip. It has four straight parts and three bends.
 * With every bend at 180 degrees it is the logo; with other values the same
 * strip opens up and becomes the backdrop the devices stand on.
 */
export interface RibbonShape {
  /** Length of the four straight parts. */
  parts: [number, number, number, number];
  /** Angle of the three bends, in radians. */
  bends: [number, number, number];
  /** Radius of the three bends. */
  radii: [number, number, number];
  width: number;
  thickness: number;
  /** How far the strip moves sideways for each unit of length. */
  lean: number;
  /** Direction at the start: 0 is straight up, negative leans back. */
  start: number;
  x: number;
  y: number;
  z: number;
  /** Radius of the four corners of the strip. Without it they are square. */
  round?: number;
}

/** A strip that is not coloured part by part: these of the eight colours, evenly along it. It also shines a little. */
export interface Blend {
  order: number[];
  along: RibbonShape;
}

const FLAT = 16;
const BEND = 26;
const RINGS = FLAT * 4 + BEND * 3 + 1;

// Corners of the cross section, going round, with a small bevel.
const SIDES = 8;
/** The end of the strip: its upper bevel, the edge itself and the lower bevel. */
const END = [0, 1, 2, 3, 0, 3, 4, 7, 7, 4, 5, 6];
const BODY = RINGS * SIDES * 2;
const VERTS = BODY + END.length * 2;

export class Ribbon extends Mesh<BufferGeometry, MeshStandardMaterial> {
  private readonly pos: BufferAttribute;
  private readonly nor: BufferAttribute;
  private readonly col: BufferAttribute;
  private goal: Float32Array;

  /** `colours` are two for each of the four parts. */
  constructor(colours: string[], private readonly blend?: Blend) {
    const geometry = new BufferGeometry();
    const pos = new BufferAttribute(new Float32Array(VERTS * 3), 3).setUsage(DynamicDrawUsage);
    const nor = new BufferAttribute(new Float32Array(VERTS * 3), 3).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', pos);
    geometry.setAttribute('normal', nor);
    const goal = ringColours(colours, blend);
    const col = new BufferAttribute(goal.slice(), 3).setUsage(DynamicDrawUsage);
    geometry.setAttribute('color', col);

    const index: number[] = [];
    for (let r = 0; r < RINGS - 1; r++) {
      for (let s = 0; s < SIDES; s++) {
        const a = (r * SIDES + s) * 2;
        const b = a + 1;
        const c = a + SIDES * 2;
        const d = c + 1;
        index.push(a, b, c, b, d, c);
      }
    }
    // Close both ends.
    for (let q = 0; q < END.length * 2; q += 4) {
      const a = BODY + q;
      if (q < END.length) index.push(a, a + 2, a + 1, a, a + 3, a + 2);
      else index.push(a, a + 1, a + 2, a, a + 2, a + 3);
    }
    geometry.setIndex(index);

    super(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0 }));
    if (blend) {
      // Its own light keeps the colours clear where the strip throws a shadow on itself.
      this.material.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * 0.2;');
      };
      this.material.customProgramCacheKey = () => 'shine';
    }
    this.pos = pos;
    this.nor = nor;
    this.col = col;
    this.goal = goal;
    this.castShadow = true;
    this.receiveShadow = true;
    this.frustumCulled = false;
  }

  /** New colours. `fade` then brings them in. */
  paint(colours: string[]): void {
    this.goal = ringColours(colours, this.blend);
  }

  /** Moves part of the way to the chosen colours. 1 is all of it. */
  fade(amount: number): void {
    const now = this.col.array;
    for (let i = 0; i < now.length; i++) now[i]! += (this.goal[i]! - now[i]!) * amount;
    this.col.needsUpdate = true;
  }

  shape(p: RibbonShape): void {
    let y = p.y;
    let z = p.z;
    let s = 0;
    let angle = p.start;
    let ring = 0;
    const all = length(p);

    this.ring(ring++, p, s, y, z, angle, all);
    for (let part = 0; part < 4; part++) {
      for (let i = 0; i < FLAT; i++) {
        const step = p.parts[part] * (reach(p, part, i + 1) - reach(p, part, i));
        y += Math.cos(angle) * step;
        z -= Math.sin(angle) * step;
        s += step;
        this.ring(ring++, p, s, y, z, angle, all);
      }
      if (part === 3) break;
      const turn = p.bends[part] / BEND;
      const arc = Math.abs(turn) * p.radii[part];
      for (let i = 0; i < BEND; i++) {
        y += Math.cos(angle + turn / 2) * arc;
        z -= Math.sin(angle + turn / 2) * arc;
        angle += turn;
        // Bends do not lean, so their edge stays level as in the logo.
        this.ring(ring++, p, s, y, z, angle, all);
      }
    }
    this.ends(!!p.round, angle, p.start);
    this.pos.needsUpdate = true;
    this.nor.needsUpdate = true;
  }

  /** Both ends take the corners of the first and the last ring. Round ones have a bevel here too. */
  private ends(round: boolean, last: number, first: number): void {
    for (let i = 0; i < END.length * 2; i++) {
      const start = i < END.length;
      const corner = END[i % END.length]!;
      const from = ((start ? 0 : RINGS - 1) * SIDES + corner) * 2;
      this.pos.copyAt(BODY + i, this.pos, from);
      this.nor.copyAt(BODY + i, this.nor, from);
      if (!round) continue;
      const angle = start ? first : last;
      const out = start ? -1 : 1;
      const up = [0.7, 0, -0.7][Math.floor((i % END.length) / 4)]!;
      const on = Math.sqrt(1 - up * up) * out;
      this.nor.setXYZ(BODY + i, 0, on * Math.cos(angle) + up * Math.sin(angle), -on * Math.sin(angle) + up * Math.cos(angle));
    }
  }

  private ring(r: number, p: RibbonShape, s: number, y: number, z: number, angle: number, all: number): void {
    const cx = p.x + s * p.lean;
    const [inset, slope] = corner(p.round ?? 0, s, all);
    const hw = p.width / 2 - inset;
    const ht = p.thickness / 2;
    const bevel = ht * 0.55;
    // Outward direction of the front face.
    const ny = Math.sin(angle);
    const nz = Math.cos(angle);
    // The bevel goes inwards from the edge, which at a round corner is partly along the strip.
    const inner = hw - bevel * Math.cos(slope);
    const along = bevel * Math.sin(slope);
    const dy = along * Math.cos(angle);
    const dz = -along * Math.sin(angle);
    const across = [-hw, -inner, inner, hw, hw, inner, -inner, -hw];
    const out = [ht - bevel, ht, ht, ht - bevel, bevel - ht, -ht, -ht, bevel - ht];

    for (let i = 0; i < SIDES; i++) {
      const j = (i + 1) % SIDES;
      const ax = across[i]!;
      const ao = out[i]!;
      const bx = across[j]!;
      const bo = out[j]!;
      const am = i % 4 === 1 || i % 4 === 2 ? 1 : 0;
      const bm = j % 4 === 1 || j % 4 === 2 ? 1 : 0;
      // Every side has its own two corners, so the edges stay crisp.
      const wide = am === bm ? bx - ax : (i < 4 ? bevel : -bevel);
      const len = Math.hypot(wide, bo - ao) || 1;
      const side = -(bo - ao) / len;
      // At a round corner the edge turns towards the end of the strip.
      const nx = side * Math.cos(slope);
      const end = -Math.abs(side) * Math.sin(slope);
      const ey = end * Math.cos(angle);
      const ez = -end * Math.sin(angle);
      const no = wide / len;
      const v = (r * SIDES + i) * 2;
      this.pos.setXYZ(v, cx + ax, y + ao * ny + am * dy, z + ao * nz + am * dz);
      this.pos.setXYZ(v + 1, cx + bx, y + bo * ny + bm * dy, z + bo * nz + bm * dz);
      this.nor.setXYZ(v, nx, no * ny + ey, no * nz + ez);
      this.nor.setXYZ(v + 1, nx, no * ny + ey, no * nz + ez);
    }
  }
}

/** The straight parts together, which is what `s` counts. Round corners fit on the first and the last of them. */
function length(p: RibbonShape): number {
  return p.parts.reduce((sum, v) => sum + v, 0);
}

/** How far along a straight part its rings are. Towards a round end they stand closer together. */
function reach(p: RibbonShape, part: number, i: number): number {
  const t = i / FLAT;
  if (!p.round || part % 3) return t;
  return part ? Math.sin((t * Math.PI) / 2) : 1 - Math.cos((t * Math.PI) / 2);
}

/** How much narrower the strip is near its ends, and how far its edge has turned there. */
function corner(r: number, s: number, all: number): [number, number] {
  const first = s < all / 2;
  const d = Math.max(0, first ? s : all - s);
  if (d >= r) return [0, 0];
  const turn = Math.asin((r - d) / r);
  return [r - r * Math.cos(turn), first ? turn : -turn];
}

function ringColours(colours: string[], blend?: Blend): Float32Array {
  const out = new Float32Array(VERTS * 3);
  const c = new Color();
  const from = new Color();
  const to = new Color();
  let ring = 0;
  const put = () => {
    for (let i = 0; i < SIDES * 2; i++) c.toArray(out, (ring * SIDES * 2 + i) * 3);
    ring++;
  };
  if (blend) {
    const { order, along } = blend;
    const way = [0];
    for (let part = 0; part < 4; part++) {
      const at = way.at(-1)!;
      for (let i = 1; i <= FLAT; i++) way.push(at + along.parts[part]! * reach(along, part, i));
      if (part < 3) for (let i = 1; i <= BEND; i++) way.push(at + along.parts[part]! + (Math.abs(along.bends[part]!) * along.radii[part]! * i) / BEND);
    }
    for (const s of way) {
      const t = (s / way.at(-1)!) * (order.length - 1);
      const k = Math.min(order.length - 2, Math.floor(t));
      c.lerpColors(from.set(colours[order[k]!]!), to.set(colours[order[k + 1]!]!), t - k);
      put();
    }
    return withEnds(out);
  }
  put();
  for (let part = 0; part < 4; part++) {
    from.set(colours[part * 2]!);
    to.set(colours[part * 2 + 1]!);
    if (part === 0) {
      ring = 0;
      c.copy(from);
      put();
    }
    for (let i = 1; i <= FLAT; i++) {
      c.lerpColors(from, to, i / FLAT);
      put();
    }
    if (part === 3) break;
    from.set(colours[part * 2 + 1]!);
    to.set(colours[part * 2 + 2]!);
    for (let i = 1; i <= BEND; i++) {
      const t = Math.min(1, Math.max(0, (i / BEND - 0.25) * 2));
      c.lerpColors(from, to, t);
      put();
    }
  }
  return withEnds(out);
}

/** The ends have the colour of the strip next to them. */
function withEnds(out: Float32Array): Float32Array {
  for (let i = 0; i < END.length * 2; i++) out.copyWithin((BODY + i) * 3, i < END.length ? 0 : (BODY - 1) * 3, (i < END.length ? 1 : BODY) * 3);
  return out;
}
