/** Small notes for the next page of the same visit. A browser can forbid them, and the pages work without them. */
export function remember(name: string, value: string): void {
  try { sessionStorage.setItem(name, value); } catch { /* not allowed */ }
}

export function recall(name: string): string {
  try { return sessionStorage.getItem(name) ?? ''; } catch { return ''; }
}

export function forget(name: string): void {
  try { sessionStorage.removeItem(name); } catch { /* not allowed */ }
}
