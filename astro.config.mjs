import { defineConfig } from 'astro/config';

export default defineConfig({
  // The address of the website. Links for search engines and shared pictures start with it.
  site: 'https://muhammad-ahmad.pages.dev',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
  // The browser only runs the scripts of this website, and sends nothing anywhere else.
  security: {
    csp: {
      directives: ["default-src 'self'", "img-src 'self' data: blob:", "connect-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'"],
    },
  },
});
