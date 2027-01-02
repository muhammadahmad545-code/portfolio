# Portfolio

The website of Muhammad Ahmad, Full Stack Web and Mobile Engineer.

**Live: https://muhammad-ahmad.pages.dev**

[![This portfolio on a laptop by day and on a phone by night](shots/portfolio.webp)](https://muhammad-ahmad.pages.dev)

- **Astro** sends each page as plain HTML, so it can be read before any script has loaded.
- **Three.js** draws the logo as one real folded strip. The same strip is also the backdrop of every project: each part of a page has its own 3D picture, which moves as it scrolls by.
- The devices show real screens of the projects, filled with sample data. By night, the apps that have a dark look show it.
- Day or night and five colours change the complete website together: the strip, the logo, the buttons and the parts to try. All of them are in `src/styles/colours.css`, and a test measures that every text can be read in each one.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

`npm run shots -- portfolio` makes the picture at the top of this page. `npm run shots -- relay` makes the one of a project, and `npm run shots` makes all of them in `shots/`. It uses Google Chrome. Only pictures that are in use belong in the repository.

`npm run share` makes the picture that WhatsApp and LinkedIn show next to a link. Run it again when the first screen changes.

`npm run check` looks for mistakes in the code, and `npm test` runs the tests. GitHub runs both after every push. When both pass, it puts the new version online on Cloudflare Pages.

## Add a project

1. Put its real screens in `public/screens` as `.webp` files, 1280 x 800 for the laptop and 780 wide for a phone. If it has a light and a dark look, add each screen twice, the dark one with `-dark` at the end of its name, and add the project to `src/scene/screens.ts`.
2. Add it to `src/projects.ts`. The order there is the order everywhere.
3. Write its page in `src/stories.ts`, and add a part to try in `src/components/demos`.

The pages and the 3D devices take it from there. `npm test` checks the order, the parts of each page and that every screen exists.

## Where things are

| Folder | What is in it |
|---|---|
| `src/pages` | The main page, the page of a project, and the page for a wrong address |
| `src/layouts` | What every page has: the header, the colours and the start of the 3D pictures |
| `src/components` | Parts that several pages use, and the parts to try in `demos` |
| `src/scene` | The 3D pictures: the strip, the devices, the light and the place of everything |
| `src/effects` | The bulb on the first screen that changes day and night, and the hot coals at the end |
| `src/demos` | The rules behind the parts to try |
| `public/screens`, `public/me` | Real screens of the projects, and the drawings of me |
| `e2e` | The tests |

## Project pages

Each project has its own page, and all pages have the same parts in the same order: the problem, who it is for, what it does, screens, a part to try, the hard part, how it is built and what is good to know. Every sentence on them must be true: check it against the code of the project first. The parts to try follow the rules of the real projects; the rules are in `src/demos/rules.ts` and have tests.
