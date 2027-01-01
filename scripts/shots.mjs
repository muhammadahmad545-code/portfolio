// Makes the product picture of every project: real screens on real 3D devices.
//   npm run shots             all projects
//   npm run shots -- relay    only the ones you name
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { build, preview } from 'astro';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = new URL('..', import.meta.url).pathname;
const projects = JSON.parse(await readFile(`${root}scripts/shots/projects.json`, 'utf8'));
const names = process.argv.slice(2);
const size = { width: 1200, height: 750 };

/** This website itself: its first screen by day on the laptop, and by night on the phone. */
async function ownScreens() {
  await build({ root, logLevel: 'error' });
  const site = await preview({ root, logLevel: 'error', server: { port: 4393 } });
  const take = async (width, height, colorScheme) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme });
    await page.goto(`http://localhost:${site.port}/`);
    await page.waitForSelector('#stage.on');
    await page.waitForTimeout(4000); // until the strip has opened
    const png = await page.screenshot();
    await page.close();
    return `data:image/png;base64,${png.toString('base64')}`;
  };
  try {
    return { laptop: await take(1280, 800, 'light'), phones: [await take(390, 844, 'dark')] };
  } finally {
    await site.stop();
  }
}

await mkdir(`${root}shots`, { recursive: true });
const server = await createServer({ root, configFile: false, logLevel: 'error', server: { port: 4391 } });
await server.listen();
const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome', args: ['--enable-gpu', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
try {
  for (const name of names.length ? names : Object.keys(projects)) {
    if (!projects[name]) throw new Error(`There is no project called "${name}" in scripts/shots/projects.json`);
    const project = projects[name].site ? { ...projects[name], ...(await ownScreens()) } : projects[name];
    const page = await browser.newPage({ viewport: size, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error(name, e.message));
    await page.goto('http://localhost:4391/scripts/shots/index.html');
    await page.waitForFunction(() => 'shot' in window);
    await page.evaluate(([p, w, h]) => window.shot(p, w, h), [project, size.width, size.height]);
    const png = await page.screenshot();
    const { size: bytes } = await sharp(png).resize(1800).webp({ quality: 88 }).toFile(`${root}shots/${name}.webp`);
    console.log(`${name}: ${Math.round(bytes / 1024)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
