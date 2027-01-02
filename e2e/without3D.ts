import type { Page } from '@playwright/test';

/** The page as on a device without 3D. Faster too, where only words and places count: GitHub has no graphics card. */
export const without3D = (page: Page) => page.addInitScript(() => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    return type === 'webgl2' ? null : (real as (...a: unknown[]) => unknown).call(this, type, ...rest);
  } as typeof real;
});
