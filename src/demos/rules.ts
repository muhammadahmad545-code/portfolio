/** The rules behind the parts that visitors can try. They are the same as in the real projects. */

/** GymVerse: the plates of a barbell, heaviest first. Sizes are for drawing. */
export const PLATES = [
  { kg: 25, w: 28, h: 196, face: '#cf2318', edge: '#a4170d', ink: '#fff' },
  { kg: 20, w: 24, h: 196, face: '#1b5fb8', edge: '#124888', ink: '#fff' },
  { kg: 15, w: 20, h: 196, face: '#f0b400', edge: '#c48f00', ink: '#151718' },
  { kg: 10, w: 18, h: 196, face: '#1a7f45', edge: '#125d32', ink: '#fff' },
  { kg: 5, w: 13, h: 100, face: '#fdfdfc', edge: '#b9bfbe', ink: '' },
  { kg: 2.5, w: 10, h: 84, face: '#cf2318', edge: '#a4170d', ink: '' },
  { kg: 1.25, w: 8, h: 66, face: '#99a1a3', edge: '#6f777a', ink: '' },
] as const;

/** GymVerse: the fewest plates for one side of the bar. */
export function platesPerSide(total: number, bar: number): number[] {
  let left = (total - bar) / 2;
  const out: number[] = [];
  for (const { kg } of PLATES) {
    while (left >= kg - 0.001) {
      out.push(kg);
      left -= kg;
    }
  }
  return out;
}

/** Gymdesk: adds calendar months and keeps the day, or takes the last day of a shorter month. */
export function addMonths(d: Date, months: number, day = d.getUTCDate()): Date {
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, Math.min(day, last)));
}

export const addDays = (d: Date, days: number): Date => new Date(d.getTime() + days * 86_400_000);

/** Gymdesk: the next fee dates. A break in the first month moves the first date, and later ones follow it. */
export function feeDates(joined: Date, breakDays: number, count: number): Date[] {
  const first = addDays(addMonths(joined, 1), breakDays);
  const day = breakDays ? first.getUTCDate() : joined.getUTCDate();
  return Array.from({ length: count }, (_, i) => addMonths(first, i, day));
}

/** Nearchat: how many times a message is passed on at most. */
export const STEPS = 6;

export interface Hop { from: string; to: string }

/**
 * Nearchat: messages in a group of phones without any network.
 * Each phone handles a message once, keeps a copy and offers it to every phone it meets later.
 */
export class Mesh {
  /** Phones that keep a copy, with the number of times it may still be passed on. */
  readonly copies = new Map<string, number>();
  private readonly offered = new Set<string>();
  private readonly seen = new Set<string>();
  delivered = false;
  /** Phone-to-phone steps the message needed. */
  steps = 0;

  constructor(readonly sender: string, readonly receiver: string) {
    this.copies.set(sender, STEPS);
    this.seen.add(sender);
  }

  /** What leaves now, when these pairs of phones can reach each other. */
  next(links: [string, string][]): Hop[] {
    if (this.delivered) return [];
    const out: Hop[] = [];
    for (const [a, b] of links) {
      for (const [from, to] of [[a, b], [b, a]] as const) {
        const left = this.copies.get(from);
        if (left === undefined || left < 1 || this.offered.has(`${from}>${to}`) || this.seen.has(to)) continue;
        this.offered.add(`${from}>${to}`);
        out.push({ from, to });
      }
    }
    return out;
  }

  arrive({ from, to }: Hop): void {
    if (this.seen.has(to)) return;
    this.seen.add(to);
    const left = this.copies.get(from) ?? 0;
    if (to === this.receiver) {
      this.delivered = true;
      this.steps = STEPS - left + 1;
      this.copies.clear();
    } else if (left > 1) this.copies.set(to, left - 1);
  }

  /** A message on its way was lost, so it may be offered again. */
  lose({ from, to }: Hop): void {
    this.offered.delete(`${from}>${to}`);
  }
}
