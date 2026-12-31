# Portfolio

The website of Muhammad Ahmad, Full Stack Web and Mobile Engineer. It is still being built.

![Realtime Chat on a laptop and a phone](shots/chat.webp)

- **Astro** sends each page as plain HTML, so it can be read before any script has loaded.
- **Three.js** draws the logo as one real folded strip. While you scroll, the strip opens and becomes the stage for the devices.
- The devices show real screens of the projects, filled with sample data.
- Day, evening and night change the light in the scene together with the colours of the page.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

`npm run shots` makes the product pictures in `shots/` again. `npm run shots -- relay` makes only one. It uses Google Chrome.

## Add a project

1. Put its real screens in `public/screens` as `.webp` files, 1280 x 800 for the laptop and 780 wide for a phone.
2. Add it to `src/projects.ts`. The order there is the order everywhere.
3. Write its page in `src/stories.ts`, and add a part to try in `src/components/demos`.

The pages and the 3D devices take it from there. `npm test` checks the order, the parts of each page and that every screen exists.

## Project pages

Each project has its own page, and all pages have the same parts in the same order: the problem, who it is for, what it does, screens, a part to try, the hard part, how it is built and what is good to know. Every sentence on them must be true: check it against the code of the project first. The parts to try follow the rules of the real projects; the rules are in `src/demos/rules.ts` and have tests.
