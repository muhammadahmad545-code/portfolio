import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  // GitHub draws the 3D scenes without a graphics card, so everything takes longer there.
  expect: { timeout: 20_000 },
  use: { baseURL: 'http://127.0.0.1:4340', launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } },
  webServer: { command: 'npm run build && npx astro preview --host 127.0.0.1 --port 4340 --ignore-lock', url: 'http://127.0.0.1:4340', reuseExistingServer: false },
});
