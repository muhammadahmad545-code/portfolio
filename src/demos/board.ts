/** What the parts to try have in common. There is one of them on each project page. */
export const board = document.querySelector<HTMLElement>('.board')!;

/** Finds something in the part to try. */
export function $<K extends keyof HTMLElementTagNameMap>(query: K): HTMLElementTagNameMap[K];
export function $<T extends Element = HTMLElement>(query: string): T;
export function $(query: string): Element {
  return board.querySelector(query)!;
}

/** Writes the line that says what just happened. */
export function say(text: string): void {
  const line = $('.tell');
  // The same words again would be read out twice.
  if (line.textContent !== text) line.textContent = text;
}

/** The value that is chosen in a group of choices. */
export const chosen = (name: string) => $<HTMLInputElement>(`[name=${name}]:checked`).value;

/** Makes an element with its properties and what is in it. */
export function make<K extends keyof HTMLElementTagNameMap>(tag: K, set: Partial<HTMLElementTagNameMap[K]> = {}, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] {
  const el = Object.assign(document.createElement(tag), set);
  el.append(...inside);
  return el;
}

/** Colours a slider up to where it stands. */
export function paint(slider: HTMLInputElement): void {
  const min = Number(slider.min);
  slider.style.setProperty('--fill', `${((Number(slider.value) - min) / (Number(slider.max) - min)) * 100}%`);
}

/** Minutes since midnight as a time. */
export const clock = (minute: number) => `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}`;
