/** The colours a visitor can choose. What they look like is in styles/colours.css. */
export const accents = [
  { id: 'sunset', name: 'Sunset' },
  { id: 'ocean', name: 'Ocean' },
  { id: 'forest', name: 'Forest' },
  { id: 'violet', name: 'Violet' },
  { id: 'rose', name: 'Rose' },
];

/** The eight colours of the strip, as the page shows them now. */
export function stripColours(): string[] {
  const style = getComputedStyle(document.documentElement);
  return Array.from({ length: 8 }, (_, i) => style.getPropertyValue(`--s${i + 1}`).trim());
}

let changing = 0;

/** Changes the light or the colour of everything, and remembers it. */
export function setLook(name: 'light' | 'accent', value: string): void {
  const root = document.documentElement;
  root.classList.add('changing');
  clearTimeout(changing);
  changing = window.setTimeout(() => root.classList.remove('changing'), 600);
  root.dataset[name] = value;
  try { localStorage.setItem(name, value); } catch { /* private window */ }
  dispatchEvent(new Event('look'));
}
