// Makes the picture that WhatsApp, LinkedIn and others show next to a link, and the icon for a phone's home screen.
//   npm run share
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { build, preview } from 'astro';
import sharp from 'sharp';

const root = new URL('..', import.meta.url).pathname;
await build({ root, logLevel: 'error' });
const server = await preview({ root, logLevel: 'error', server: { port: 4392 } });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, colorScheme: 'light', bypassCSP: true });
  await page.goto(`http://localhost:${server.port}/`);
  // Nobody can press a button in a picture.
  await page.addStyleTag({ content: '.top, .skip, .hero .actions { display: none !important }' });
  await page.waitForSelector('#stage.on');
  await page.waitForTimeout(4000); // until the strip has opened
  const { size } = await sharp(await page.screenshot()).resize(1200).jpeg({ quality: 86, mozjpeg: true }).toFile(`${root}public/share.jpg`);
  console.log(`share.jpg: ${Math.round(size / 1024)} KB`);
  await sharp(await readFile(`${root}public/favicon.svg`), { density: 200 }).resize(180).flatten({ background: '#0D0A12' }).png().toFile(`${root}public/apple-touch-icon.png`);
} finally {
  await browser.close();
  await server.stop();
}
