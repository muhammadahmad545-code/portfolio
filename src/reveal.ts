const parts = 'main :is(.text, .lead) > *, main .ruled, main .board';

/** Lets words come in one after the other when they are scrolled into view.
 * What is in view at the start stays as it is, and without this script everything can simply be read. */
export function reveal(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const watch = new IntersectionObserver((all) => {
    all.filter((e) => e.isIntersecting).forEach((e, i) => {
      const el = e.target as HTMLElement;
      watch.unobserve(el);
      el.style.setProperty('--wait', `${Math.min(i, 6) * 75}ms`);
      el.classList.replace('later', 'now');
      el.addEventListener('animationend', (end) => { if (end.target === el && !end.pseudoElement) el.classList.remove('now'); });
    });
  }, { rootMargin: '0px 0px -7% 0px' });
  for (const el of document.querySelectorAll<HTMLElement>(parts)) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('later');
    watch.observe(el);
  }
}
