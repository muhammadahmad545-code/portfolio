import {
  ImageBitmapLoader,
  BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LinearFilter, LinearMipmapLinearFilter,
  MathUtils, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshStandardMaterial, Path, PlaneGeometry, RGBADepthPacking, Shape, ShapeGeometry, SRGBColorSpace, Texture,
} from 'three';

/** Takes pictures a little sharper than the graphics chip would, because small text gets soft when it is made smaller. */
function crisp(material: MeshBasicMaterial, use = 'diffuseColor *= picture;'): MeshBasicMaterial {
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP\nvec4 picture = texture2D( map, vMapUv, -0.8 );\n${use}\n#endif`);
  };
  // Materials with other changes need their own program.
  material.customProgramCacheKey = () => use;
  return material;
}

/** A thick printed sticker of the owner of the page. It stands on its lower edge, and its height is 1. */
export class Sticker extends Group {
  private readonly front = crisp(new MeshBasicMaterial({ transparent: true, alphaTest: 0.02, toneMapped: false }));
  /** The board behind the picture. It is grey, so its edge can be seen on a white page. */
  private readonly side = crisp(new MeshBasicMaterial({ transparent: true, alphaTest: 0.5, toneMapped: false, color: '#c9c5d2' }), 'diffuseColor.a *= picture.a;');

  show(tex: Texture): void {
    if (this.children.length) return;
    const img = tex.image as { width: number; height: number };
    const shape = new PlaneGeometry(img.width / img.height, 1).translate(0, 0.5, 0);
    this.front.map = this.side.map = tex;
    // The board is made of thin layers.
    for (let i = 5; i >= 0; i--) {
      const layer = new Mesh(shape, i ? this.side : this.front);
      layer.position.z = -i * 0.006;
      layer.renderOrder = 6 - i;
      this.add(layer);
      if (i) continue;
      // The shadow has the shape of the sticker, not of the picture.
      layer.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: tex, alphaTest: 0.5, side: DoubleSide });
      layer.castShadow = true;
    }
  }

  /** 0 lies flat on the floor and cannot be seen, 1 stands. */
  stand(up: number): void {
    const seen = Math.max(0, up * 1.5 - 0.5);
    this.visible = seen > 0.01;
    // It folds along its own lower edge, whichever way it faces.
    this.rotation.order = 'YXZ';
    this.rotation.x = (up - 1) * 1.35;
    this.front.opacity = this.side.opacity = seen;
  }
}

/** One rounded rectangle, centred on 0,0. */
function rounded<T extends Path>(path: T, w: number, h: number, r: number): T {
  const x = w / 2;
  const y = h / 2;
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y);
  path.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x, y - r);
  path.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  path.lineTo(-x + r, y);
  path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(-x, -y + r);
  path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

function slab(w: number, h: number, depth: number, r: number, bevel: number): ExtrudeGeometry {
  const g = new ExtrudeGeometry(rounded(new Shape(), w - bevel * 2, h - bevel * 2, r - bevel), {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 14,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}

/** A flat rounded panel whose picture covers it from edge to edge. */
function panel(w: number, h: number, r: number): ShapeGeometry {
  const g = new ShapeGeometry(rounded(new Shape(), w, h, r), 14);
  const p = g.attributes.position!;
  const uv = g.attributes.uv!;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

const loader = new ImageBitmapLoader();
// Pictures are unpacked outside the main thread, so scrolling stays smooth.
loader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
const cache = new Map<string, Promise<Texture>>();

/** The picture is fitted by width. What does not fit in height is cut at the bottom. */
export function loadScreen(url: string, maxAnisotropy: number): Promise<Texture> {
  let t = cache.get(url);
  if (!t) {
    t = loader.loadAsync(url).then((image) => {
      const tex = new Texture(image);
      tex.flipY = false;
      tex.needsUpdate = true;
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.minFilter = LinearMipmapLinearFilter;
      tex.magFilter = LinearFilter;
      return tex;
    });
    cache.set(url, t);
  }
  return t;
}

/** A lit display. It shows a real screenshot in exactly its own colours. */
class Display extends Mesh<ShapeGeometry, MeshBasicMaterial> {
  constructor(private readonly w: number, private readonly h: number, r: number) {
    super(panel(w, h, r), crisp(new MeshBasicMaterial({ color: '#000', toneMapped: false })));
  }

  show(tex: Texture): void {
    const img = tex.image as { width: number; height: number };
    const visible = Math.min(1, this.h / this.w / (img.height / img.width));
    tex.repeat.set(1, visible);
    tex.offset.set(0, 1 - visible);
    const first = !this.material.map;
    this.material.map = tex;
    this.material.color.set('#fff');
    if (first) this.material.needsUpdate = true;
  }
}

let blot: CanvasTexture | undefined;

/** The dark soft edge where something heavy touches the ground. */
function contact(w: number, d: number): Mesh {
  if (!blot) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const px = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const edge = (v: number) => MathUtils.smoothstep(1 - Math.abs(v / 63.5 - 1), 0, 0.3);
        px.data[(y * 128 + x) * 4 + 3] = 255 * edge(x) * edge(y);
      }
    }
    g.putImageData(px, 0, 0);
    blot = new CanvasTexture(c);
  }
  const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: blot, transparent: true, opacity: 0.42, depthWrite: false, color: '#1a0c10' }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

const PHONE = { w: 0.78, h: 1.68, d: 0.075, r: 0.12 };

export class Phone extends Group {
  readonly display: Display;
  readonly size = PHONE;

  constructor(metal = '#3a3942') {
    super();
    const { w, h, d, r } = PHONE;
    const frame = new MeshStandardMaterial({ color: metal, metalness: 0.92, roughness: 0.3 });
    const glass = new MeshStandardMaterial({ color: '#050507', metalness: 0, roughness: 0.12 });
    const back = new MeshStandardMaterial({ color: metal, metalness: 0.2, roughness: 0.55 });

    const body = new Mesh(slab(w, h, d, r, 0.018), frame);
    body.castShadow = true;
    const front = new Mesh(panel(w - 0.022, h - 0.022, r - 0.011), glass);
    front.position.z = d / 2 + 0.002;
    const rear = new Mesh(panel(w - 0.03, h - 0.03, r - 0.015), back);
    rear.rotation.y = Math.PI;
    rear.position.z = -d / 2 - 0.0006;

    const m = 0.026;
    this.display = new Display(w - 0.022 - m * 2, h - 0.022 - m * 2, r - 0.011 - m);
    this.display.position.z = d / 2 + 0.006;

    const eye = new Mesh(new CircleGeometry(0.0085, 20), new MeshStandardMaterial({ color: '#1c2233', roughness: 0.1 }));
    eye.position.set(0, h / 2 - 0.0235, d / 2 + 0.007);

    const under = contact(w * 1.12, 0.42);
    under.position.y = -h / 2 + 0.004;
    this.add(body, front, rear, this.display, eye, under);

    for (const [y, len] of [[0.34, 0.24], [0.08, 0.13]] as const) {
      const key = new Mesh(new BoxGeometry(0.012, len, 0.022), frame);
      key.position.set(w / 2 + 0.003, y, 0);
      this.add(key);
    }

    const bump = new Mesh(slab(0.3, 0.3, 0.03, 0.08, 0.008), frame);
    bump.position.set(0.19, h / 2 - 0.23, -d / 2 - 0.012);
    this.add(bump);
    for (const [x, y] of [[0.13, 0.05], [0.25, 0.05], [0.19, -0.055]] as const) {
      const lens = new Mesh(new CylinderGeometry(0.045, 0.045, 0.014, 28), glass);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(x, h / 2 - 0.23 + y, -d / 2 - 0.032);
      this.add(lens);
    }
  }
}

const LAPTOP = { w: 3.2, depth: 2.14, base: 0.085, lid: 0.045, r: 0.13 };

export class Laptop extends Group {
  readonly display: Display;
  readonly lid = new Group();
  readonly size = LAPTOP;

  constructor(metal = '#b9bbc4') {
    super();
    const { w, depth, base, lid, r } = LAPTOP;
    const shell = new MeshStandardMaterial({ color: metal, metalness: 0.88, roughness: 0.36 });
    const dark = new MeshStandardMaterial({ color: '#16161a', metalness: 0.1, roughness: 0.6 });
    const glass = new MeshStandardMaterial({ color: '#050507', roughness: 0.14 });

    const body = new Mesh(slab(w, depth, base, r, 0.022), shell);
    body.rotation.x = -Math.PI / 2;
    body.position.y = base / 2;
    body.castShadow = body.receiveShadow = true;
    const under = contact(w * 1.16, depth * 1.22);
    under.position.y = 0.004;
    this.add(body, this.keys(dark, shell), under);

    const lh = depth - 0.02;
    const cover = new Mesh(slab(w, lh, lid, r, 0.014), shell);
    cover.position.set(0, lh / 2, 0);
    cover.castShadow = true;
    const front = new Mesh(panel(w - 0.03, lh - 0.03, r - 0.015), glass);
    front.position.set(0, lh / 2, lid / 2 + 0.002);
    const sw = w - 0.03 - 0.1;
    const sh = sw * 0.625;
    this.display = new Display(sw, sh, 0.045);
    this.display.position.set(0, lh / 2 + 0.0, lid / 2 + 0.006);
    const eye = new Mesh(new CircleGeometry(0.01, 16), dark);
    eye.position.set(0, lh - 0.034, lid / 2 + 0.007);
    this.lid.add(cover, front, this.display, eye);
    this.lid.position.set(0, base + lid / 2 + 0.002, -depth / 2 + 0.03);
    this.add(this.lid);
    const hinge = new Mesh(new CylinderGeometry(0.03, 0.03, w * 0.8, 20), dark);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, base + 0.012, -depth / 2 + 0.03);
    this.add(hinge);
    this.open(1.9);
  }

  /** Angle between keyboard and screen, in radians. 0 is closed. */
  open(angle: number): void {
    this.lid.rotation.x = Math.PI / 2 - angle;
  }

  private keys(dark: MeshStandardMaterial, shell: MeshStandardMaterial): Group {
    const g = new Group();
    const { w, depth, base } = LAPTOP;
    const well = new Mesh(panel(w * 0.86, depth * 0.44, 0.05), dark);
    well.rotation.x = -Math.PI / 2;
    well.position.set(0, base + 0.0008, -depth * 0.17);
    g.add(well);
    // One merged shape for all keys keeps this to a single draw.
    const shapes: Shape[] = [];
    const rows = 5;
    const cols = 14;
    const kw = (w * 0.84) / cols;
    const kh = (depth * 0.42) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r === 0 && c > 3 && c < 10) continue;
        shapes.push(key(-w * 0.42 + kw * (c + 0.5), -depth * 0.21 + kh * (r + 0.5), kw * 0.86, kh * 0.84));
      }
    }
    shapes.push(key(0, -depth * 0.21 + kh * 0.5, kw * 5.86, kh * 0.84));
    const caps = new Mesh(
      new ExtrudeGeometry(shapes, { depth: 0.012, bevelEnabled: false, curveSegments: 3 }),
      new MeshStandardMaterial({ color: '#26262c', roughness: 0.7 }),
    );
    caps.rotation.x = -Math.PI / 2;
    caps.position.set(0, base + 0.001, -depth * 0.17);
    g.add(caps);
    const pad = new Mesh(panel(w * 0.34, depth * 0.32, 0.04), shell.clone());
    pad.material.roughness = 0.24;
    pad.material.color.multiplyScalar(0.9);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, base + 0.001, depth * 0.28);
    pad.receiveShadow = true;
    g.add(pad);
    return g;
  }
}

function key(x: number, y: number, w: number, h: number): Shape {
  const s = new Shape();
  const r = 0.018;
  const l = x - w / 2;
  const b = y - h / 2;
  s.moveTo(l + r, b);
  s.lineTo(l + w - r, b);
  s.quadraticCurveTo(l + w, b, l + w, b + r);
  s.lineTo(l + w, b + h - r);
  s.quadraticCurveTo(l + w, b + h, l + w - r, b + h);
  s.lineTo(l + r, b + h);
  s.quadraticCurveTo(l, b + h, l, b + h - r);
  s.lineTo(l, b + r);
  s.quadraticCurveTo(l, b, l + r, b);
  return s;
}
