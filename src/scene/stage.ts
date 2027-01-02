import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, Vector3, type Texture } from 'three';
import { Laptop, loadScreen, Phone, Sticker } from './devices';
import { poses, type Area, type DevicePose, type Pose, type Screens } from './poses';
import { Ribbon, type RibbonShape } from './ribbon';
import { filesOf, isOtherLook } from './screens';
import { Studio, type Light } from './studio';

const mix = MathUtils.lerp;
const ease = (t: number) => t * t * (3 - 2 * t);
const outCubic = (t: number) => 1 - (1 - t) ** 3;
/** Goes a little too far and comes back. */
const settle = (t: number) => 1 + 2.3 * (t - 1) ** 3 + 1.3 * (t - 1) ** 2;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const part = (t: number, from: number, to: number) => MathUtils.clamp((t - from) / (to - from), 0, 1);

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
    round: b.round,
  };
}

/** Camera place and picture offset that put a pose exactly into the free area of its canvas. */
interface View {
  eye: Vector3;
  shift: [number, number];
}

function fit(pose: Pose, area: Area, w: number, h: number, fov: number): View {
  const scale = Math.max(12, Math.min(area.width / pose.box[0], area.height / pose.box[1]));
  const distance = h / (2 * Math.tan(MathUtils.degToRad(fov / 2)) * scale);
  return {
    eye: new Vector3(...pose.from).setLength(distance),
    shift: [(area.left + area.width / 2) / w - 0.5, 0.5 - (area.top + area.height / 2) / h],
  };
}

/** How large a sticker must be in this view to be `px` pixels high on the page,
 * and how many pixels its middle is then above the middle of the view. */
function stickerSize(pose: Pose, view: View, px: number, h: number, fov: number): { size: number; middle: number } {
  const eye = view.eye.clone().add(new Vector3(...pose.look));
  const ahead = new Vector3(...pose.look).sub(eye).normalize();
  const up = new Vector3().crossVectors(new Vector3().crossVectors(ahead, new Vector3(0, 1, 0)).normalize(), ahead);
  const unit = h / (2 * Math.tan(MathUtils.degToRad(fov / 2)));
  const y = (lift: number) => {
    const p = new Vector3(...pose.sticker!.at).setY(pose.sticker!.at[1] + lift).sub(eye);
    return (p.dot(up) / p.dot(ahead)) * unit;
  };
  let size = 1;
  for (let i = 0; i < 5; i++) size *= px / (y(size) - y(0));
  return { size, middle: (y(size) + y(0)) / 2 };
}

/** One picture of the page. It has its own canvas, which scrolls with the words that belong to it. */
interface Picture {
  canvas: HTMLCanvasElement;
  name: string;
  /** What it should show. The files are the pictures for that, in the light of the page. */
  wanted: Screens;
  files: Screens;
  /** The files it shows now, and those it showed before the devices turned. */
  screens: Screens;
  before: Screens;
  /** Other screens the visitor can choose here. */
  choices: Screens[];
  pose: Pose;
  ribbon: Ribbon;
  /** The shape the strip has now, so it is only built again when it changes. */
  shape?: string;
  view?: View;
  sticker: number;
  w: number;
  h: number;
  /** Where the picture is in the window: 1 just below it, 0 in the middle, -1 just above it. `at` follows `goal`. */
  at: number;
  goal: number;
  /** In or near the window. */
  near: boolean;
  seen: boolean;
  drawn: boolean;
  /** The laptop closes once, the phones turn round once, to show another screen: 0 is the start, 1 the end. */
  turns: number[];
}

export interface StageOptions {
  /** The canvases in the order of the page, each with the name of its picture and, if not the usual ones, its screens. */
  pictures: { canvas: HTMLCanvasElement; name: string; screens?: Screens }[];
  light: Light;
  /** The eight colours of the strip. */
  colours: string[];
  /** Play the opening, where the strip folds into the logo. */
  opening: boolean;
  /** No movement, for visitors who asked for less of it. */
  calm: () => boolean;
}

/** Draws all pictures with one 3D scene, one after the other, and only those in view that change. */
export class Stage {
  /** Everything is drawn here first, then handed to the canvas of its picture. */
  private readonly sheet = sheet();
  private readonly studio: Studio;
  private readonly bar: Mesh;
  private readonly laptop = new Laptop();
  private readonly phones = [new Phone('#2c2b31'), new Phone('#8d86a0'), new Phone('#c9a58a')];
  private readonly stickers = new Map<string, Sticker>();
  private readonly pictures: Picture[];
  private readonly textures = new Map<string, Texture>();
  private readonly asked = new Map<string, Promise<void>>();
  private open: number;
  private pointer = { x: 0, y: 0, gx: 0, gy: 0 };
  private lightName: Light;
  private lightLeft = 0;
  private frame = 0;
  private last = 0;
  private ready = false;
  private readonly eye = new Vector3();
  /** The usual time between two frames in milliseconds, and how much less finely is drawn because of it. */
  private slow = 16;
  private coarser = 0;
  private hurried = false;

  constructor(private readonly options: StageOptions) {
    this.studio = new Studio(this.sheet);
    this.studio.renderer.setPixelRatio(1);
    this.studio.renderer.setScissorTest(true);
    this.lightName = options.light;
    this.studio.light(options.light);
    const all = poses(false);
    this.pictures = options.pictures.map(({ canvas, name, screens }) => {
      const pose = all[name]!;
      const wanted = screens ?? pose.screens;
      const files = filesOf(wanted, options.light);
      const ribbon = new Ribbon(options.colours, pose.blend);
      this.studio.scene.add(ribbon);
      return { canvas, name, wanted, files, screens: files, before: files, choices: [], pose, ribbon, sticker: 0, w: 0, h: 0, at: 1, goal: 1, near: false, seen: false, drawn: false, turns: [1, 1, 1, 1] };
    });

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

    this.studio.scene.add(this.bar, this.laptop, ...this.phones);
    this.open = options.opening ? 0 : 1;
  }

  /** Shows the pictures in view, then gets the others ready. */
  async start(): Promise<void> {
    const first = this.pictures.filter((p) => p.near);
    await Promise.allSettled(first.map((p) => this.load(p)));
    await this.studio.renderer.compileAsync(this.studio.scene, this.studio.camera);
    this.ready = true;
    // The visitor may have scrolled on while the first pictures were loading.
    this.follow();
    setTimeout(() => this.rest(), this.open < 1 ? 2400 : 300);
  }

  /** With room to spare, one picture at a time while nothing else happens. */
  private rest(): void {
    if (innerWidth < 800 || !('requestIdleCallback' in window)) return;
    const choices = this.pictures.flatMap((p) => p.choices);
    const jobs = [...this.pictures.map((p) => () => this.load(p)), ...choices.map((c) => () => this.fetch(filesOf(c, this.lightName)))];
    const next = () => void jobs.shift()?.().catch(() => {}).then(() => requestIdleCallback(next, { timeout: 1500 }));
    requestIdleCallback(next);
  }

  /** On a phone, the choices of a picture come as soon as it is near, so a tap shows them at once.
   * They only wait in the browser: a phone has little memory for drawings. */
  private async expect(p: Picture): Promise<void> {
    if (innerWidth >= 800 || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    for (const name of new Set(p.choices.flatMap((c) => filesOf(c, this.lightName)))) {
      if (!p.near) return;
      if (name && !this.textures.has(name)) await fetch(address(name)).then((r) => r.blob()).catch(() => {});
    }
  }

  private async load(p: Picture): Promise<void> {
    await Promise.all([p.files === p.screens ? this.fetch(p.files) : this.change(p), p.pose.sticker && this.fetchSticker(p.pose.sticker.name)]);
    if (this.ready) this.wake();
  }

  private loaded(p: Picture): boolean {
    return [...p.screens, ...p.before].every((n) => !n || this.textures.has(n)) && (!p.pose.sticker || this.stickers.has(p.pose.sticker.name));
  }

  /** Gets something one time. With a bad connection it tries again, and after that the next one who needs it does. */
  private once(name: string, get: () => Promise<void>): Promise<void> {
    const job = this.asked.get(name) ?? get().catch(() => pause(1000).then(get)).catch(() => pause(3000).then(get));
    this.asked.set(name, job);
    job.catch(() => this.asked.delete(name));
    return job;
  }

  private fetchSticker(name: string): Promise<void> {
    return this.once(`me/${name}`, async () => {
      const tex = await this.texture(`/me/${name}.webp`);
      const one = new Sticker();
      one.show(tex);
      this.studio.scene.add(one);
      this.stickers.set(name, one);
    });
  }

  private async fetch(names: string[]): Promise<void> {
    await Promise.all(names.filter(Boolean).map((name) => this.once(name, async () => void this.textures.set(name, await this.texture(address(name))))));
  }

  private async texture(url: string): Promise<Texture> {
    const { renderer } = this.studio;
    const tex = await loadScreen(url, renderer.capabilities.getMaxAnisotropy());
    // Send it to the graphics chip now, so scrolling does not wait for it. One for each drawn frame.
    if (this.ready) await new Promise(requestAnimationFrame);
    renderer.initTexture(tex);
    return tex;
  }

  /** Screens the visitor can choose in one picture. A device without a new screen keeps its own. */
  offer(name: string, laptop: string | undefined, phones: string[]): void {
    const p = this.pictures.find((one) => one.name === name);
    p?.choices.push(p.wanted.map((old, n) => (n ? phones[n - 1] : laptop) ?? old) as Screens);
  }

  /** Show one of these choices. */
  pick(name: string, choice: number): void {
    const p = this.pictures.find((one) => one.name === name);
    if (!p?.choices[choice]) return;
    p.wanted = p.choices[choice];
    void this.change(p, true).catch(() => {});
  }

  /** Brings a picture to what it should show. The newest wish counts, also when an older one arrives after it. */
  private async change(p: Picture, turn = false): Promise<void> {
    const files = filesOf(p.wanted, this.lightName);
    if (files.join() !== p.files.join()) p.files = files;
    const mine = p.files;
    // Far away it costs nothing: it is loaded when the picture comes near.
    if (p.near) await this.fetch(mine);
    if (p.files !== mine || p.screens === mine) return;
    const turns = turn && p.drawn && !this.options.calm();
    p.before = turns ? p.screens : mine;
    p.screens = mine;
    p.turns = mine.map((file, n) => (file === p.before[n] ? 1 : Math.max(0, n - 1) * -0.16));
    p.drawn = false;
    this.wake();
  }

  /** Gives back the memory of screens in the look that the page no longer has. */
  private tidy(): void {
    const used = new Set(this.pictures.flatMap((p) => [...p.files, ...p.screens, ...p.before]));
    for (const [name, tex] of this.textures) {
      if (used.has(name) || !isOtherLook(name, this.lightName)) continue;
      tex.dispose();
      (tex.image as ImageBitmap).close();
      this.textures.delete(name);
      this.asked.delete(name);
    }
  }

  /** Measures the page again. `areas` holds the free space of each canvas, `sticker` the height of every sticker in pixels. */
  resize(areas: Area[], tall: boolean, sticker = 0): void {
    const all = poses(tall);
    const { fov } = this.studio.camera;
    this.pictures.forEach((p, i) => {
      p.w = p.canvas.clientWidth;
      p.h = p.canvas.clientHeight;
      p.pose = all[p.name]!;
      if (!p.w || !p.h) return;
      p.view = fit(p.pose, areas[i]!, p.w, p.h, fov);
      p.drawn = false;
      const s = p.pose.sticker;
      p.sticker = 0;
      if (!s || !sticker) return;
      const most = Math.min(areas[i]!.height * 0.96, areas[i]!.width / (s.wide ?? 0.1));
      const { size, middle } = stickerSize(p.pose, p.view, Math.min(sticker * (s.size ?? 1), most), p.h, fov);
      p.sticker = Math.min(size, s.max ?? size);
      // In the middle of its picture, from top to bottom.
      if (s.level) p.view.shift[1] = -middle / p.h;
    });
    this.follow();
    this.room();
  }

  /** The page has moved. */
  follow(): void {
    const h = innerHeight;
    let changed = false;
    for (const p of this.pictures) {
      const box = p.canvas.getBoundingClientRect();
      const was = p.near;
      p.near = box.bottom > -h * 0.4 && box.top < h * 1.4;
      p.seen = box.bottom > -40 && box.top < h + 40;
      p.goal = this.options.calm() ? 0 : MathUtils.clamp((box.top + box.height / 2 - h / 2) / ((h + box.height) / 2), -1, 1);
      if (!was && p.near) {
        p.at = p.goal;
        void this.expect(p);
      }
      changed ||= was !== p.near;
      if (was && !p.near) {
        // Far away pictures give their memory back.
        p.canvas.width = p.canvas.height = 0;
        p.drawn = false;
      }
      if (this.ready && box.bottom > -h && box.top < h * 2.5) void this.load(p).catch(() => {});
    }
    if (changed) this.room();
    this.wake();
  }

  /** The 3D drawing is only as large as the pictures in or near the window need. */
  private room(): void {
    const near = this.pictures.filter((p) => p.near);
    const r = this.detail();
    const most = (of: (p: Picture) => number) => Math.ceil(Math.max(1, ...near.map(of)) * r);
    this.studio.renderer.setSize(most((p) => p.w), most((p) => p.h), false);
  }

  point(x: number, y: number): void {
    this.pointer.gx = x;
    this.pointer.gy = y;
    this.wake();
  }

  /** Changes the light and the colours together, slowly. The devices show the look that goes with it. */
  look(light: Light, colours: string[]): void {
    this.lightName = light;
    for (const p of this.pictures) p.ribbon.paint(colours);
    this.lightLeft = 1;
    this.wake();
    void Promise.allSettled(this.pictures.map((p) => this.change(p))).then(() => {
      if (this.lightName !== light) return;
      this.tidy();
      this.rest();
      for (const p of this.pictures) if (p.near) void this.expect(p);
    });
  }

  /** Pixels drawn for each pixel of the page: as fine as the monitor, and a little finer on a simple one.
   * Large pictures are drawn a little lighter while they move, and sharp again once they stand still. */
  private detail(): number {
    return Math.max(1, MathUtils.clamp(devicePixelRatio, 1.5, this.hurried ? 1.5 : 2) - this.coarser);
  }

  /** Draws less finely on a device that cannot keep up. */
  private watch(ms: number): void {
    // One long pause is only something loading. Many slow frames in a row are a slow device.
    this.slow = mix(this.slow, Math.min(50, ms), 0.04);
    if (this.slow < 26 || this.detail() === 1) return;
    this.coarser += 0.25;
    this.slow = 16;
    this.room();
  }

  private wake(): void {
    if (this.frame || !this.ready) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    if (this.last) this.watch(now - this.last);
    this.last = now;

    const q = this.pointer;
    q.x = MathUtils.damp(q.x, q.gx, 4, dt);
    q.y = MathUtils.damp(q.y, q.gy, 4, dt);
    const swaying = Math.abs(q.x - q.gx) > 0.002 || Math.abs(q.y - q.gy) > 0.002;
    const opening = this.open < 1;
    if (opening) this.open = Math.min(1, this.open + dt / 2.1);
    const lighting = this.lightLeft > 0;
    if (lighting) {
      this.lightLeft -= dt * 0.9;
      // The last step arrives exactly.
      const amount = this.lightLeft > 0 ? 1 - Math.exp(-dt * 6) : 1;
      this.studio.light(this.lightName, amount);
      for (const p of this.pictures) p.ribbon.fade(amount);
    }

    const scrolling = this.pictures.some((p) => p.seen && Math.abs(p.at - p.goal) > 0.0005);
    if (innerWidth >= 800 && scrolling !== this.hurried) {
      this.hurried = scrolling;
      this.room();
      // Everything in view once more, now sharp.
      if (!scrolling) for (const p of this.pictures) p.drawn = false;
    }

    let busy = swaying || opening || lighting || scrolling;
    for (const p of this.pictures) {
      if (lighting) p.drawn = false;
      if (!p.near || !p.view || !this.loaded(p)) continue;
      const moving = Math.abs(p.at - p.goal) > 0.0005;
      const turning = p.turns.some((v) => v < 1);
      p.at = moving ? MathUtils.damp(p.at, p.goal, 9, dt) : p.goal;
      p.turns = p.turns.map((v) => Math.min(1, v + dt / 0.95));
      // Outside the window only the first drawing counts, so the picture is there when it comes in.
      if (p.drawn && !p.seen) continue;
      if (p.drawn && !moving && !turning && !swaying && !(opening && p.name === 'hero')) continue;
      this.draw(p);
      busy ||= moving || turning;
    }
    this.frame = busy ? requestAnimationFrame(this.tick) : 0;
  };

  private draw(p: Picture): void {
    const { pose } = p;
    const view = p.view!;
    const hero = p.name === 'hero';
    // How far the picture has come in. It is complete well before it reaches the middle of the window.
    const come = hero ? this.open : part(p.at, 0.95, 0.2);

    for (const other of this.pictures) other.ribbon.visible = other === p;
    const fold = ease(part(come, 0, hero ? 0.87 : 1));
    const shape = pose.before && fold < 1 ? mixShape(pose.before, pose.ribbon, fold) : pose.ribbon;
    const key = JSON.stringify(shape);
    if (p.shape !== key) p.ribbon.shape(shape);
    p.shape = key;
    const bar = pose.bar * part(come, 0.72, 1);
    this.bar.visible = bar > 0.001;
    this.bar.scale.set(1, bar || 0.001, 1);

    const shown = p.screens.map((name, n) => (p.turns[n]! < 0.5 ? p.before[n]! : name));
    const arrive = (i: number) => (hero ? outCubic(part(come, 0.3 + i * 0.09, 0.72 + i * 0.09)) : settle(part(come, i * 0.12, 0.64 + i * 0.12)));
    const lp = this.laptop;
    lp.visible = !!shown[0] && Math.abs(pose.laptop.at[0]) < 7;
    if (lp.visible) {
      lp.display.show(this.textures.get(shown[0]!)!);
      place(lp, pose.laptop, arrive(0), hero);
      const shut = Math.sin(MathUtils.clamp(p.turns[0]!, 0, 1) * Math.PI) ** 0.8;
      lp.open(pose.laptop.lid * (1 - shut * 0.97) * mix(hero ? 0.03 : 0.12, 1, ease(hero ? part(come, 0.55, 1) : part(come, 0.1, 0.95))));
    }
    this.phones.forEach((phone, i) => {
      const to = pose.phones[i]!;
      phone.visible = !!shown[i + 1] && Math.abs(to.at[0]) < 7;
      if (!phone.visible) return;
      phone.display.show(this.textures.get(shown[i + 1]!)!);
      place(phone, to, arrive(i + 1), hero);
      // A phone turns round once, and its screen changes while its back is in view.
      phone.rotation.y += ease(Math.max(0, p.turns[i + 1]!)) * Math.PI * 2;
    });

    // The view swings a little around the scene while the page moves, and follows the mouse.
    this.eye.copy(view.eye);
    const far = this.eye.length();
    this.eye.applyAxisAngle(UP, p.at * (hero ? 0.07 : 0.24));
    this.eye.x += this.pointer.x * 0.07 * far;
    this.eye.y += (p.at * 0.05 - this.pointer.y * 0.028) * far;
    const [x, y, z] = pose.look;
    const { camera, renderer } = this.studio;
    camera.position.set(this.eye.x + x, Math.max(0.6, this.eye.y + y), this.eye.z + z);
    camera.lookAt(x, y, z);

    for (const [name, one] of this.stickers) {
      const s = pose.sticker;
      one.visible = s?.name === name && p.sticker > 0;
      if (!s || !one.visible) continue;
      one.position.set(...s.at);
      one.rotation.y = s.turn ?? Math.atan2(this.eye.x, this.eye.z);
      one.scale.setScalar(p.sticker);
      one.stand(settle(part(come, 0, 0.7)));
    }

    const r = this.detail();
    const w = Math.round(p.w * r);
    const h = Math.round(p.h * r);
    camera.aspect = p.w / p.h;
    camera.setViewOffset(p.w, p.h, -view.shift[0] * p.w, view.shift[1] * p.h, p.w, p.h);
    renderer.setViewport(0, 0, w, h);
    renderer.setScissor(0, 0, w, h);
    this.studio.render();

    if (p.canvas.width !== w || p.canvas.height !== h) {
      p.canvas.width = w;
      p.canvas.height = h;
    }
    const paper = p.canvas.getContext('2d')!;
    paper.globalCompositeOperation = 'copy';
    // Handing over is much faster than copying, where the browser can do it.
    const done = 'transferToImageBitmap' in this.sheet ? this.sheet.transferToImageBitmap() : this.sheet;
    paper.drawImage(done, 0, done.height - h, w, h, 0, 0, w, h);
    if (done instanceof ImageBitmap) done.close();
    p.drawn = true;
    p.canvas.dataset.shown = shown.join();
    p.canvas.classList.add('on');
  }
}

function sheet(): OffscreenCanvas | HTMLCanvasElement {
  const able = 'OffscreenCanvas' in window && new OffscreenCanvas(1, 1).getContext('webgl2');
  return able ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
}

const address = (screen: string) => `/screens/${screen}.webp`;

const UP = new Vector3(0, 1, 0);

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

/** Puts a device in its place. Before it has arrived it is higher, further back and turned away. */
function place(g: Group, to: DevicePose, arrive: number, fly: boolean): void {
  const left = 1 - arrive;
  const [x, y, z] = to.at;
  if (fly) g.position.set(x, y + left * 1.1, z + left * 9);
  else g.position.set(x, y + Math.max(0, left) * 0.9, z - Math.max(0, left) * 1.2);
  g.rotation.set(to.turn[0], to.turn[1] + left * (fly ? 1.2 : Math.sign(x || 1) * 1.35), to.turn[2]);
  g.scale.setScalar(to.scale);
}
