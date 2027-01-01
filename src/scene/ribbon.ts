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
}

const FLAT = 6;
const BEND = 26;
const RINGS = FLAT * 4 + BEND * 3 + 1;

// Corners of the cross section, going round, with a small bevel.
const SIDES = 8;

export class Ribbon extends Mesh<BufferGeometry, MeshStandardMaterial> {
  private readonly pos: BufferAttribute;
  private readonly nor: BufferAttribute;
  private readonly col: BufferAttribute;
  private goal: Float32Array;

  /** `colours` are two for each of the four parts. */
  constructor(colours: string[]) {
    const verts = RINGS * SIDES * 2;
    const geometry = new BufferGeometry();
    const pos = new BufferAttribute(new Float32Array(verts * 3), 3).setUsage(DynamicDrawUsage);
    const nor = new BufferAttribute(new Float32Array(verts * 3), 3).setUsage(DynamicDrawUsage);
    geometry.setAttribute('position', pos);
    geometry.setAttribute('normal', nor);
    const goal = ringColours(colours);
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
    for (const r of [0, RINGS - 1]) {
      for (let s = 1; s < SIDES - 1; s++) {
        const base = r * SIDES * 2;
        if (r === 0) index.push(base, base + (s + 1) * 2, base + s * 2);
        else index.push(base, base + s * 2, base + (s + 1) * 2);
      }
    }
    geometry.setIndex(index);

    super(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0 }));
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
    this.goal = ringColours(colours);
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

    this.ring(ring++, p, s, y, z, angle);
    for (let part = 0; part < 4; part++) {
      const step = p.parts[part] / FLAT;
      for (let i = 0; i < FLAT; i++) {
        y += Math.cos(angle) * step;
        z -= Math.sin(angle) * step;
        s += step;
        this.ring(ring++, p, s, y, z, angle);
      }
      if (part === 3) break;
      const turn = p.bends[part] / BEND;
      const arc = Math.abs(turn) * p.radii[part];
      for (let i = 0; i < BEND; i++) {
        y += Math.cos(angle + turn / 2) * arc;
        z -= Math.sin(angle + turn / 2) * arc;
        angle += turn;
        // Bends do not lean, so their edge stays level as in the logo.
        this.ring(ring++, p, s, y, z, angle);
      }
    }
    this.pos.needsUpdate = true;
    this.nor.needsUpdate = true;
  }

  private ring(r: number, p: RibbonShape, s: number, y: number, z: number, angle: number): void {
    const cx = p.x + s * p.lean;
    const hw = p.width / 2;
    const ht = p.thickness / 2;
    const bevel = ht * 0.55;
    // Outward direction of the front face.
    const ny = Math.sin(angle);
    const nz = Math.cos(angle);
    const across = [-hw, -hw + bevel, hw - bevel, hw, hw, hw - bevel, -hw + bevel, -hw];
    const out = [ht - bevel, ht, ht, ht - bevel, bevel - ht, -ht, -ht, bevel - ht];

    for (let i = 0; i < SIDES; i++) {
      const j = (i + 1) % SIDES;
      const ax = across[i]!;
      const ao = out[i]!;
      const bx = across[j]!;
      const bo = out[j]!;
      // Every side has its own two corners, so the edges stay crisp.
      const len = Math.hypot(bx - ax, bo - ao) || 1;
      const nx = -(bo - ao) / len;
      const no = (bx - ax) / len;
      const v = (r * SIDES + i) * 2;
      this.pos.setXYZ(v, cx + ax, y + ao * ny, z + ao * nz);
      this.pos.setXYZ(v + 1, cx + bx, y + bo * ny, z + bo * nz);
      this.nor.setXYZ(v, nx, no * ny, no * nz);
      this.nor.setXYZ(v + 1, nx, no * ny, no * nz);
    }
  }
}

function ringColours(colours: string[]): Float32Array {
  const out = new Float32Array(RINGS * SIDES * 2 * 3);
  const c = new Color();
  const from = new Color();
  const to = new Color();
  let ring = 0;
  const put = () => {
    for (let i = 0; i < SIDES * 2; i++) c.toArray(out, (ring * SIDES * 2 + i) * 3);
    ring++;
  };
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
  return out;
}
