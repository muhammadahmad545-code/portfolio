import {
  BackSide, BoxGeometry, Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, WebGLRenderer,
} from 'three';

export type Light = 'day' | 'evening' | 'night';

interface Setup {
  key: string;
  keyPower: number;
  sky: string;
  ground: string;
  fill: number;
  env: number;
  shadow: number;
  from: [number, number, number];
}

/** The three lights of the studio. The page colours that go with them are in global.css. */
export const LIGHTS: Record<Light, Setup> = {
  day: { key: '#fffaf2', keyPower: 2.25, sky: '#ffffff', ground: '#cfd8e2', fill: 1.0, env: 0.85, shadow: 0.24, from: [-5, 9, 7] },
  evening: { key: '#ffd0a0', keyPower: 3.0, sky: '#7fa0d8', ground: '#22365c', fill: 0.9, env: 0.6, shadow: 0.42, from: [-8, 5.5, 6] },
  night: { key: '#dfe4ff', keyPower: 2.9, sky: '#4a4466', ground: '#120d18', fill: 0.7, env: 0.5, shadow: 0.6, from: [4, 10, 5] },
};

export class Studio {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(26, 1, 1, 120);
  readonly renderer: WebGLRenderer;
  readonly key = new DirectionalLight('#fff', 1);
  readonly sky = new HemisphereLight('#fff', '#fff', 1);
  readonly floor: Mesh<PlaneGeometry, ShadowMaterial>;

  constructor(canvas: HTMLCanvasElement, options: { shadowSize?: number; keep?: boolean } = {}) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: options.keep ?? false });
    this.renderer.setClearColor(0, 0);
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    this.key.castShadow = true;
    this.key.shadow.mapSize.setScalar(options.shadowSize ?? 1024);
    this.key.shadow.radius = 7;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.02;
    const cam = this.key.shadow.camera;
    cam.left = -8;
    cam.right = 8;
    cam.top = 8;
    cam.bottom = -5;
    cam.near = 1;
    cam.far = 30;

    this.floor = new Mesh(new PlaneGeometry(60, 40), new ShadowMaterial({ opacity: 0.3 }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = -0.02;
    this.floor.receiveShadow = true;
    this.scene.add(this.key, this.sky, this.floor);
    this.scene.environment = softboxes(this.renderer);
  }

  /** Moves the light part of the way to another setup. */
  light(to: Light, amount = 1): void {
    const s = LIGHTS[to];
    this.key.color.lerp(new Color(s.key), amount);
    this.key.intensity += (s.keyPower - this.key.intensity) * amount;
    this.key.position.x += (s.from[0] - this.key.position.x) * amount;
    this.key.position.y += (s.from[1] - this.key.position.y) * amount;
    this.key.position.z += (s.from[2] - this.key.position.z) * amount;
    this.sky.color.lerp(new Color(s.sky), amount);
    this.sky.groundColor.lerp(new Color(s.ground), amount);
    this.sky.intensity += (s.fill - this.sky.intensity) * amount;
    this.scene.environmentIntensity += (s.env - this.scene.environmentIntensity) * amount;
    this.floor.material.opacity += (s.shadow - this.floor.material.opacity) * amount;
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}

/** Large soft lamps around the set. They are what the metal and the glass reflect. */
function softboxes(renderer: WebGLRenderer) {
  const room = new Scene();
  const wall = new Mesh(new BoxGeometry(20, 14, 20), new MeshBasicMaterial({ color: '#5b5e68', side: BackSide }));
  room.add(wall);
  const lamp = (w: number, h: number, power: number, x: number, y: number, z: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(power, power, power) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  lamp(9, 5, 5, 0, 6.5, 2);
  lamp(3, 9, 6, -9, 1, 3);
  lamp(2, 9, 4, 9, 1, 1);
  lamp(8, 2, 2.5, 0, 3, -9);
  const gen = new PMREMGenerator(renderer);
  const env = gen.fromScene(room, 0.03).texture;
  gen.dispose();
  return env;
}
