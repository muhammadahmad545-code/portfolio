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

/** Autopilot: where the prayer times are calculated for. */
const LAHORE = { lat: 31.5204, lng: 74.3587, zone: 5 };
const rad = Math.PI / 180;
const sin = (d: number) => Math.sin(d * rad);
const cos = (d: number) => Math.cos(d * rad);
const tan = (d: number) => Math.tan(d * rad);
const turn = (a: number, b: number) => a - b * Math.floor(a / b);

/** The place of the sun: its angle to the equator, and how far a sundial is from the clock. */
function sun(days: number): { angle: number; shift: number } {
  const g = turn(357.529 + 0.98560028 * days, 360);
  const q = turn(280.459 + 0.98564736 * days, 360);
  const l = turn(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * days;
  const right = turn(Math.atan2(cos(e) * sin(l), cos(l)) / rad / 15, 24);
  return { angle: Math.asin(sin(e) * sin(l)) / rad, shift: q / 15 - right };
}
/** Days since the start of 2000, at the start of this day in Lahore's sun time. */
const since2000 = (d: Date) => d.getTime() / 86_400_000 + 2440587.5 - 2451545 - LAHORE.lng / 360;
const noon = (days: number) => turn(12 - sun(days).shift, 24);

export const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

/** Autopilot: the five prayer times in Lahore, in minutes after midnight (Karachi method, Hanafi Asr). */
export function prayerMinutes(day: Date): number[] {
  const start = since2000(day);
  const at = (below: number, part: number, before: boolean) => {
    const { angle } = sun(start + part);
    const hours = Math.acos((-sin(below) - sin(angle) * sin(LAHORE.lat)) / (cos(angle) * cos(LAHORE.lat))) / rad / 15;
    return noon(start + part) + (before ? -hours : hours);
  };
  const shadow = Math.atan(1 / (2 + tan(Math.abs(LAHORE.lat - sun(start + 13 / 24).angle)))) / rad;
  const hours = [at(18, 5 / 24, true), noon(start + 0.5) + 1 / 60, at(-shadow, 13 / 24, false), at(0.833, 0.75, false), at(18, 0.75, false)];
  return hours.map((h) => Math.round((h + LAHORE.zone - LAHORE.lng / 15) * 60));
}

/** How high the sun stands over Lahore, in degrees. Below 0 it is night. */
export function sunHeight(day: Date, minute: number): number {
  const days = since2000(day) + 0.5;
  const middle = (noon(days) + LAHORE.zone - LAHORE.lng / 15) * 60;
  const { angle } = sun(days);
  return Math.asin(sin(LAHORE.lat) * sin(angle) + cos(LAHORE.lat) * cos(angle) * cos((minute - middle) / 4)) / rad;
}

/** Autopilot: the prayer that keeps the phone silent at this minute, or -1. The rule starts five minutes before. */
export const silentFor = (times: number[], minute: number, length: number): number => times.findIndex((t) => minute >= t - 5 && minute < t - 5 + length);

/** Clocked: what Android reports. An empty app means that the screen went off. */
export interface PhoneEvent { at: number; app: string }
export interface Session { app: string; from: number; to: number }

/** Clocked: rebuilds the times of use. Another app in front, or a dark screen, ends the one before. */
export function sessions(events: PhoneEvent[], now: number): Session[] {
  const out: Session[] = [];
  events.forEach(({ at, app }, i) => {
    const to = events[i + 1]?.at ?? now;
    if (!app || to <= at) return;
    const last = out.at(-1);
    if (last?.app === app && last.to === at) last.to = to;
    else out.push({ app, from: at, to });
  });
  return out;
}

/** Clocked: a reminder five minutes before the limit, and one when it is reached. */
export const limitState = (used: number, limit: number): 'fine' | 'soon' | 'reached' => (used >= limit ? 'reached' : limit >= 10 && limit - used <= 5 ? 'soon' : 'fine');

export type Repeat = 'daily' | 'weekdays' | 'weekly' | 'monthly';

/** Plania: the next time a repeating task is due. */
export function nextDue(d: Date, repeat: Repeat, day: number): Date {
  if (repeat === 'monthly') return addMonths(d, 1, day);
  if (repeat === 'weekly') return addDays(d, 7);
  let next = addDays(d, 1);
  while (repeat === 'weekdays' && next.getUTCDay() % 6 === 0) next = addDays(next, 1);
  return next;
}

/** Plania: the round after this one, without the rounds that are already over. */
export function nextRound(due: Date, repeat: Repeat, finished: Date): { next: Date; skipped: Date[] } {
  const skipped: Date[] = [];
  let next = nextDue(due, repeat, due.getUTCDate());
  while (next < finished) {
    skipped.push(next);
    next = nextDue(next, repeat, due.getUTCDate());
  }
  return { next, skipped };
}

/** doctorBook: cuts the hours of a doctor into visits, in minutes since midnight. What is left at the end is a shorter one. */
export function visits(from: number, to: number, minutes: number): [number, number][] {
  const out: [number, number][] = [];
  for (let at = from; at < to; at += minutes) out.push([at, Math.min(at + minutes, to)]);
  return out;
}

export interface Cake { id: string; name: string; kind: string; price: number; available: boolean }

/** Sweet Dreams Bakery: the list for a word, a kind, or only what is available. */
export function findCakes(all: Cake[], word: string, kind: string): Cake[] {
  if (word) return all.filter((c) => c.name.toLowerCase().includes(word.toLowerCase()));
  if (kind === 'available') return all.filter((c) => c.available);
  return kind === 'all' ? all : all.filter((c) => c.kind === kind);
}

/** Sweet Dreams Bakery: each product is in the cart once. */
export const total = (cart: Cake[]) => cart.reduce((sum, c) => sum + c.price, 0).toFixed(2);
