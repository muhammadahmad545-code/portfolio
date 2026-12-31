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
2. Add an entry to `src/projects.ts`: `websites` or `apps`.

The page and the 3D devices take it from there. `npm test` checks that every screen exists.

## Project pages

Each project has its own page, written in `src/stories.ts`: the problem, what it does, the hard part, more screens and what it cannot do. Most pages have a part to try in the middle (`src/components/demos`). It follows the same rules as the real project; the rules are in `src/demos/rules.ts` and have tests.
