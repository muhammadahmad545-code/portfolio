import type { APIRoute } from 'astro';
import { projects } from '../projects';

/** The list of all pages, for Google and other search engines. */
export const GET: APIRoute = ({ site }) => {
  const pages = ['/', ...projects.map((p) => `/${p.id}/`)].map((path) => `  <url><loc>${new URL(path, site)}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.join('\n')}\n</urlset>\n`);
};
