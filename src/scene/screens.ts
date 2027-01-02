import type { Screens } from './poses';
import type { Light } from './studio';

/**
 * These projects have a light and a dark look. Each of their screens is in `public/screens` twice:
 * `name.webp` for the day, `name-dark.webp` for the night. The other projects have only one look.
 */
const BOTH_LOOKS = ['chat', 'nearchat', 'relay', 'gymdesk', 'plania', 'clocked', 'autopilot', 'notivault', 'scanly'];

export const hasBothLooks = (screen: string) => BOTH_LOOKS.includes(screen.split('-')[0]!);

/** The pictures of these screens that go with the light of the page. */
export const filesOf = (screens: Screens, light: Light) => screens.map((s) => (light === 'night' && hasBothLooks(s) ? `${s}-dark` : s)) as Screens;

/** Whether this picture shows a look that the page does not have now. */
export const isOtherLook = (file: string, light: Light) => hasBothLooks(file) && file.endsWith('-dark') !== (light === 'night');
