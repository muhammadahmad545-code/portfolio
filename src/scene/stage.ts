import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, Vector3 } from 'three';
import { Laptop, loadScreen, Phone, Sticker } from './devices';
import { LOOSE, poses, type Area, type DevicePose, type Pose, type Screens } from './poses';
import { Ribbon, type RibbonShape } from './ribbon';
import { Studio, type Light } from './studio';

const mix = MathUtils.lerp;
const ease = (t: number) => t * t * (3 - 2 * t);
const outCubic = (t: number) => 1 - (1 - t) ** 3;

function mixShape(a: RibbonShape, b: RibbonShape, t: number): RibbonShape {
  const three = (x: [number, number, number], y: [number, number, number]) => x.map((v, i) => mix(v, y[i]!, t)) as [number, number, number];
  return {
    parts: a.parts.map((v, i) => mix(v, b.parts[i]!, t)) as RibbonShape['parts'],
    bends: three(a.bends, b.bends),
    radii: three(a.radii, b.radii),
    width: mix(a.width, b.width, t),
    thickness: mix(a.thickness, b.thickness, t),
    lean: mix(a.lean, b.lean, t),
    start: mix(a.start, b.start, t),
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    z: mix(a.z, b.z, t),
  };
}

/** Camera place and picture offset that put a pose exactly into a free area of the page. */
interface View {
  eye: Vector3;
  shift: [number, number];
}

function fit(pose: Pose, area: Area, w: number, h: number, fov: number): View {
  const scale = Math.max(12, Math.min(area.width / pose.box[0], area.height / pose.box[1]));
  const distance = h / (2 * Math.tan(MathUtils.degToRad(fov / 2)) * scale);
  return {
    eye: new Vector3(...pose.from).setLength(distance).add(new Vector3(...pose.look)),
    shift: [(area.left + area.width / 2) / w - 0.5, 0.5 - (area.top + area.height / 2) / h],
  };
}

/** How large a sticker must be in this view to be `px` pixels high on the page,
 * and how many pixels its middle is then above the middle of the view. */
function stickerSize(pose: Pose, view: View, px: number, h: number, fov: number): { size: number; middle: number } {
  const ahead = new Vector3(...pose.look).sub(view.eye).normalize();
  const up = new Vector3().crossVectors(new Vector3().crossVectors(ahead, new Vector3(0, 1, 0)).normalize(), ahead);
  const unit = h / (2 * Math.tan(MathUtils.degToRad(fov / 2)));
  const y = (lift: number) => {
    const p = new Vector3(...pose.sticker!.at).setY(pose.sticker!.at[1] + lift).sub(view.eye);
    return (p.dot(up) / p.dot(ahead)) * unit;
  };
  let size = 1;
  for (let i = 0; i < 5; i++) size *= px / (y(size) - y(0));
  return { size, middle: (y(size) + y(0)) / 2 };
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** Names of the pictures in the order of the page. */
  scenes: string[];
  /** Other screens for a picture than the usual ones, by name. */
  screens: Record<string, Screens>;
  light: Light;
  /** The eight colours of the strip. */
  colours: string[];
  /** Play the opening, where the strip folds into the logo. */
  opening: boolean;
  /** Change without turning, for visitors who asked for less motion. */
  calm: () => boolean;
  onReady?: () => void;
}

/** Everything that is drawn. It only draws while something moves. */
export class Stage {
  private readonly studio: Studio;
  private readonly ribbon: Ribbon;
  private readonly bar: Mesh;
  private readonly laptop = new Laptop();
  private readonly phones = [new Phone('#2c2b31'), new Phone('#8d86a0'), new Phone('#c9a58a')];
  private readonly stickers = new Map<string, Sticker>();
  private readonly set = new Group();
  private list: Pose[] = [];
  private views: View[] = [];
  private sizes: number[] = [];
  private edges: number[] = [];
  private edge = 0;
  private words = 0;
  /** Height of the whole view in pixels. On an upright screen the canvas shows the upper half of it. */
  private full = 1;
  private at = 0;
  private goal = 0;
  private open = 1;
  private pointer = { x: 0, y: 0, gx: 0, gy: 0 };
  private lightName: Light;
  private lightLeft = 0;
  private frame = 0;
  private last = 0;
  private shown: string[] = [];
  /** Screens the visitor picked, by scene. */
  private readonly picked = new Map<string, Screens>();
  /** The laptop closes once, the phones turn round once, to show another screen: 0 is the start, 1 the end. */
  private readonly turns = [1, 1, 1, 1];
  /** The opening is over, so there is time to load more. */
  private ready = false;
  private readonly loaded = new Set<number>();
  private readonly eye = new Vector3();
  /** More screens to get ready once nothing else happens. */
  readonly later: string[][] = [];
  /** The usual time between two frames in milliseconds, and how much less finely is drawn because of it. */
  private slow = 16;
  private coarser = 0;

  constructor(private readonly options: StageOptions) {
    this.studio = new Studio(options.canvas);
    this.ribbon = new Ribbon(options.colours);
    this.lightName = options.light;
    this.studio.light(options.light);

    // The white bar of the letter A.
    const s = new Shape();
    s.moveTo(0.59, 0);
    s.lineTo(2.63, 0);
    s.lineTo(2.3, 0.86);
    s.lineTo(0.92, 0.86);
    s.closePath();
    this.bar = new Mesh(
      new ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }),
      new MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.22 }),
    );
    this.bar.position.set(0, 0.7, -0.02);
    this.bar.castShadow = this.bar.receiveShadow = true;

    // A fine shadow along its top and bottom edge, so it is clear on a white page too.
    const behind = shade([[-0.035, 0], [0, 0.55], [0.86, 0.55], [0.895, 0]]);
    behind.position.z = 0.036;
    this.bar.add(behind);

    this.set.add(this.ribbon, this.bar, this.laptop, ...this.phones);
    this.studio.scene.add(this.set);
    this.open = options.opening ? 0 : 1;
  }

  async start(): Promise<void> {
    await this.load(0);
    await this.studio.renderer.compileAsync(this.studio.scene, this.studio.camera);
    this.wake();
    this.options.onReady?.();
    setTimeout(() => this.rest(), this.open < 1 ? 2400 : 300);
  }

  private rest(): void {
    this.ready = true;
    this.near();
    // With room to spare, get the rest ready too, one scene at a time while nothing else happens.
    if (this.options.canvas.clientWidth < 800 || !('requestIdleCallback' in window)) return;
    let i = 0;
    const next = () => {
      const more = i < this.list.length ? this.load(i) : this.later[i - this.list.length] && this.fetch(this.later[i - this.list.length]!);
      i++;
      if (more) void more.then(() => requestIdleCallback(next, { timeout: 1500 }));
    };
    requestIdleCallback(next);
  }

  private screensOf(i: number): Screens {
    return this.picked.get(this.options.scenes[i]!) ?? this.list[i]!.screens;
  }

  private async load(i: number): Promise<void> {
    if (!this.list[i] || this.loaded.has(i)) return;
    this.loaded.add(i);
    const name = this.list[i]!.sticker?.name;
    await Promise.all([this.fetch(this.screensOf(i)), name && this.sticker(name)]);
  }

  private async sticker(name: string): Promise<void> {
    const tex = await loadScreen(`/me/${name}.webp`, this.studio.renderer.capabilities.getMaxAnisotropy());
    this.studio.renderer.initTexture(tex);
    const one = new Sticker();
    one.show(tex);
    this.set.add(one);
    this.stickers.set(name, one);
    this.wake();
  }

  private async fetch(names: string[]): Promise<void> {
    const a = this.studio.renderer.capabilities.getMaxAnisotropy();
    const all = await Promise.all(names.filter(Boolean).map((n) => loadScreen(`/screens/${n}.webp`, a)));
    // Send pictures to the graphics chip now, so scrolling does not wait for them.
    // One for each drawn frame, so none of them takes long.
    for (const t of all) {
      if (this.ready) await new Promise(requestAnimationFrame);
      this.studio.renderer.initTexture(t);
    }
  }

  /** Get the pictures around the current place ready. */
  private near(): void {
    if (!this.ready) return;
    const i = Math.round(this.goal);
    for (const n of [i, i + 1, i - 1, i + 2]) void this.load(n);
  }

  /** Show other screens in one scene. Devices without a new screen keep theirs. */
  async pick(scene: string, laptop: string | undefined, phones: string[]): Promise<void> {
    const i = this.options.scenes.indexOf(scene);
    const before = this.screensOf(i);
    const after = before.map((name, n) => (n ? phones[n - 1] : laptop) ?? name) as Screens;
    await this.fetch(after);
    this.picked.set(scene, after);
    if (Math.round(this.at) === i && !this.options.calm()) {
      after.forEach((name, n) => {
        if (name !== before[n]) this.turns[n] = Math.max(0, n - 1) * -0.16;
      });
    }
    this.wake();
  }

  /** `areas` holds the free space of the page for each pose, `sticker` the height of every sticker in pixels. */
  resize(areas: Area[], tall: boolean, sticker = 0): void {
    const w = this.options.canvas.clientWidth;
    const h = this.options.canvas.clientHeight;
    if (!w || !h) return;
    const { renderer, camera } = this.studio;
    renderer.setPixelRatio(this.detail());
    renderer.setSize(w, h, false);
    const full = tall ? h * 2 : h;
    this.full = full;
    camera.aspect = w / full;
    const all = poses(tall);
    this.list = this.options.scenes.map((name) => ({ ...all[name]!, screens: this.options.screens[name] ?? all[name]!.screens }));
    this.views = this.list.map((pose, i) => fit(pose, areas[i]!, w, full, camera.fov));
    this.sizes = this.list.map((pose, i) => {
      if (!pose.sticker) return 0;
      const view = this.views[i]!;
      const { size, middle } = stickerSize(pose, view, sticker * (pose.sticker.size ?? 1), full, camera.fov);
      const beside = areas[i]!.middle;
      if (pose.sticker.level && beside !== undefined) view.shift[1] = 0.5 - (beside + middle) / full;
      return size;
    });
    this.edges = areas.map((a) => a.edge ?? 0);
    this.keepClear(this.reach());
    this.wake();
  }

  /** Pixels drawn for each pixel of the page: as fine as the monitor, and a little finer on a simple one. */
  private detail(): number {
    return Math.max(1, MathUtils.clamp(devicePixelRatio, 1.5, 2) - this.coarser);
  }

  /** Draws less finely on a device that cannot keep up. */
  private watch(ms: number): void {
    // One long pause is only something loading. Many slow frames in a row are a slow device.
    this.slow = mix(this.slow, Math.min(50, ms), 0.04);
    if (this.slow < 26 || this.detail() === 1) return;
    this.coarser += 0.25;
    this.slow = 16;
    this.studio.renderer.setPixelRatio(this.detail());
  }

  /** Where the page is: 0 is the first pose, 1 the second, and so on. */
  /** `words` is how far the words that are on the screen now reach to the right. */
  go(position: number, words: number): void {
    if (position === this.goal && words === this.words) return;
    this.goal = position;
    this.words = words;
    // At once, because the next frame can take a while on a slow device.
    this.keepClear(Math.max(this.edge, this.reach()));
    this.near();
    this.wake();
  }

  point(x: number, y: number): void {
    this.pointer.gx = x;
    this.pointer.gy = y;
    this.wake();
  }

  /** Changes the light and the colours together, slowly. */
  look(light: Light, colours: string[]): void {
    this.lightName = light;
    this.ribbon.paint(colours);
    this.lightLeft = 1;
    this.wake();
  }

  /** How far the words reach to the right. While two parts are in view, the wider one counts,
   * both where the page is and where the picture still is after a quick scroll. */
  private reach(): number {
    return Math.max(this.words, ...[this.at, this.goal].flatMap((p) => [this.edges[Math.floor(p)] ?? 0, this.edges[Math.ceil(p)] ?? 0]));
  }

  private keepClear(edge: number): void {
    this.edge = edge;
    document.documentElement.style.setProperty('--edge', `${Math.round(edge)}px`);
  }

  private wake(): void {
    if (this.frame) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    if (this.last && this.ready) this.watch(now - this.last);
    this.last = now;

    const p = this.pointer;
    this.at = MathUtils.damp(this.at, this.goal, 7, dt);
    p.x = MathUtils.damp(p.x, p.gx, 4, dt);
    p.y = MathUtils.damp(p.y, p.gy, 4, dt);
    if (this.open < 1) this.open = Math.min(1, this.open + dt / 2.1);
    if (this.lightLeft > 0) {
      this.lightLeft -= dt * 0.9;
      // The last step arrives exactly.
      const part = this.lightLeft > 0 ? 1 - Math.exp(-dt * 6) : 1;
      this.studio.light(this.lightName, part);
      this.ribbon.fade(part);
    }

    this.turns.forEach((v, i) => (this.turns[i] = Math.min(1, v + dt / 0.95)));

    // The picture makes room at once, and comes back slowly.
    const reach = this.reach();
    this.keepClear(reach > this.edge ? reach : MathUtils.damp(this.edge, reach, 9, dt));

    const still =
      this.edge - reach < 0.5 &&
      Math.abs(this.at - this.goal) < 0.0004 && Math.abs(p.x - p.gx) < 0.001 && Math.abs(p.y - p.gy) < 0.001 && this.open >= 1 && this.lightLeft <= 0 && this.turns.every((v) => v >= 1);
    if (still) this.at = this.goal;
    this.draw();
    this.frame = still ? 0 : requestAnimationFrame(this.tick);
  };

  private draw(): void {
    const { camera } = this.studio;
    const last = this.list.length - 1;
    const from = Math.min(last, Math.max(0, Math.floor(this.at)));
    const to = Math.min(last, from + 1);
    const raw = MathUtils.clamp(this.at - from, 0, 1);
    const t = ease(raw);
    const a = this.list[from]!;
    const b = this.list[to]!;

    let shape = mixShape(a.ribbon, b.ribbon, t);
    const fold = ease(Math.min(1, this.open * 1.15));
    if (this.open < 1) shape = mixShape(LOOSE, shape, fold);
    this.ribbon.shape(shape);
    const bar = Math.max(0, mix(a.bar, b.bar, t) * 4 - 3) * Math.max(0, (this.open - 0.72) / 0.28);
    this.bar.visible = bar > 0.001;
    this.bar.scale.set(1, bar || 0.001, 1);

    // The screens change while the lid is nearly closed or the devices turn.
    const before = this.screensOf(from);
    const after = this.screensOf(to);
    this.screens(raw < 0.5 ? before : after);

    const arrive = (i: number) => outCubic(MathUtils.clamp((this.open - 0.3 - i * 0.09) / 0.42, 0, 1));
    const lp = this.laptop;
    place(lp, a.laptop, b.laptop, t, arrive(0));
    lp.visible = lp.position.x > -11;
    // Between two different websites the laptop closes and opens again.
    const swap = before[0] && after[0] && before[0].split('-')[0] !== after[0].split('-')[0] ? Math.sin(raw * Math.PI) ** 0.8 : 0;
    const shut = Math.max(swap, Math.sin(MathUtils.clamp(this.turns[0]!, 0, 1) * Math.PI) ** 0.8);
    lp.open(mix(a.laptop.lid, b.laptop.lid, t) * (1 - shut * 0.97) * mix(0.03, 1, ease(MathUtils.clamp((this.open - 0.55) / 0.45, 0, 1))));
    this.phones.forEach((phone, i) => {
      place(phone, a.phones[i]!, b.phones[i]!, t, arrive(i + 1));
      // A phone turns round once, and its screen changes while its back is in view.
      if (before[i + 1] && after[i + 1] && before[i + 1] !== after[i + 1]) phone.rotation.y += t * Math.PI * 2;
      phone.rotation.y += ease(Math.max(0, this.turns[i + 1]!)) * Math.PI * 2;
      phone.visible = Math.abs(phone.position.x) < 7.2;
    });

    const va = this.views[from]!;
    const vb = this.views[to]!;
    this.eye.lerpVectors(va.eye, vb.eye, t);
    const sway = this.pointer.x * 0.05 * this.eye.z;
    this.eye.x += sway;
    this.eye.y = Math.max(0.6, this.eye.y - this.pointer.y * 0.028 * this.eye.z);
    camera.position.copy(this.eye);
    camera.lookAt(mix(a.look[0], b.look[0], t), mix(a.look[1], b.look[1], t), mix(a.look[2], b.look[2], t));

    // One picture's sticker folds down, then the next one stands up.
    for (const [name, one] of this.stickers) {
      const mine = a.sticker?.name === name ? a : b.sticker?.name === name ? b : undefined;
      const s = mine?.sticker;
      if (!mine || !s || (mine !== a && raw === 0)) {
        one.visible = false;
        continue;
      }
      one.position.set(...s.at);
      const { eye } = mine === a ? va : vb;
      one.rotation.y = s.turn ?? Math.atan2(eye.x + sway - mine.look[0], eye.z - mine.look[2]);
      one.scale.setScalar(this.sizes[mine === a ? from : to]!);
      one.stand(ease(MathUtils.clamp(mine === a ? 1 - raw * 4 : raw * 3 - 2, 0, 1)));
    }

    const w = this.options.canvas.clientWidth;
    const h = this.options.canvas.clientHeight;
    const { full } = this;
    camera.setViewOffset(w, full, -mix(va.shift[0], vb.shift[0], t) * w, mix(va.shift[1], vb.shift[1], t) * full, w, h);
    this.studio.render();
  }

  private screens(names: Screens): void {
    const a = this.studio.renderer.capabilities.getMaxAnisotropy();
    const targets = [this.laptop, ...this.phones];
    names.forEach((name, n) => {
      if (!name || this.shown[n] === name || this.turns[n]! < 0.5) return;
      this.shown[n] = name;
      void loadScreen(`/screens/${name}.webp`, a).then((tex) => {
        if (this.shown[n] !== name) return;
        targets[n]!.display.show(tex);
        this.wake();
      });
    });
  }
}

/** A dark layer with the slanted sides of the A bar. Each row has a height and a strength. */
function shade(rows: [number, number][]): Mesh {
  const at: number[] = [];
  const colour: number[] = [];
  const index: number[] = [];
  rows.forEach(([y, strength], i) => {
    const slant = (0.33 / 0.86) * y;
    at.push(0.59 + slant, y, 0, 2.63 - slant, y, 0);
    colour.push(0.09, 0.05, 0.12, strength, 0.09, 0.05, 0.12, strength);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(at, 3));
  g.setAttribute('color', new Float32BufferAttribute(colour, 4));
  g.setIndex(index);
  return new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
}

function place(g: Group, a: DevicePose, b: DevicePose, t: number, arrive: number): void {
  g.position.set(mix(a.at[0], b.at[0], t), mix(a.at[1], b.at[1], t) + (1 - arrive) * 1.1, mix(a.at[2], b.at[2], t) + (1 - arrive) * 9);
  g.rotation.set(mix(a.turn[0], b.turn[0], t), mix(a.turn[1], b.turn[1], t) + (1 - arrive) * 1.2, mix(a.turn[2], b.turn[2], t));
  g.scale.setScalar(mix(a.scale, b.scale, t));
}
