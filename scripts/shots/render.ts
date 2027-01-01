import { Laptop, loadScreen, Phone } from '../../src/scene/devices';
import { Studio } from '../../src/scene/studio';

interface Project { colour: string; laptop?: string; phones: string[] }

/** Draws one project picture. Called by scripts/shots.mjs, once for each project. */
async function shot(p: Project, w: number, h: number): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('#c')!;
  document.body.style.background = `radial-gradient(90% 90% at 38% 30%, color-mix(in oklab, ${p.colour}, white 26%), ${p.colour} 75%)`;
  const studio = new Studio(canvas, { shadowSize: 4096, keep: true });
  studio.renderer.setPixelRatio(2);
  studio.renderer.setSize(w, h);
  studio.camera.aspect = w / h;
  studio.light('day');
  studio.floor.material.opacity = 0.34;
  const most = studio.renderer.capabilities.getMaxAnisotropy();
  const picture = (name: string) => loadScreen(name.startsWith('data:') ? name : `/screens/${name}.webp`, most);

  if (p.laptop) {
    const laptop = new Laptop();
    laptop.display.show(await picture(p.laptop));
    laptop.position.set(-0.45, 0, 0);
    laptop.rotation.y = 0.42;
    laptop.open(1.9);
    const phone = new Phone('#2c2b31');
    phone.display.show(await picture(p.phones[0]!));
    phone.position.set(1.62, 0.87, 1.15);
    phone.rotation.set(-0.09, -0.2, 0);
    phone.scale.setScalar(1.04);
    studio.scene.add(laptop, phone);
    studio.camera.position.set(1.4, 2.4, 7.3);
    studio.camera.lookAt(0.16, 0.93, 0);
  } else {
    const spots = [[-1.02, -0.3, 0.34], [-0.02, 0.45, 0.1], [0.94, -0.3, -0.26]] as const;
    for (const [i, name] of p.phones.entries()) {
      const phone = new Phone(['#8d86a0', '#2c2b31', '#c9a58a'][i]);
      phone.display.show(await picture(name));
      const [x, z, turn] = spots[i]!;
      phone.position.set(x, 0.84, z);
      phone.rotation.set(-0.1, turn, 0);
      studio.scene.add(phone);
    }
    studio.camera.position.set(0.75, 1.7, 5.1);
    studio.camera.lookAt(0.0, 0.82, 0);
  }
  studio.camera.updateProjectionMatrix();
  studio.render();
}

Object.assign(window, { shot });
