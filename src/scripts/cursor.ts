import { gsap } from 'gsap';

const labels: Record<string, string> = { play: 'Play', view: 'Ver' };

export function initCursor() {
  const el = document.querySelector<HTMLElement>('[data-cursor-el]');
  if (!el || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const label = el.querySelector<HTMLElement>('[data-cursor-label]')!;
  const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); });

  document.addEventListener('pointerover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
    el.classList.remove('is-label', 'is-link');
    if (!t) return;
    const kind = t.dataset.cursor!;
    if (labels[kind]) {
      label.textContent = labels[kind];
      el.classList.add('is-label');
    } else el.classList.add('is-link');
  });
}

export function initMagnetic() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
    const inner = btn.firstElementChild as HTMLElement;
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      gsap.to(btn, { x: dx * 0.35, y: dy * 0.45, duration: 0.6, ease: 'power3' });
      gsap.to(inner, { x: dx * 0.15, y: dy * 0.2, duration: 0.6, ease: 'power3' });
    });
    btn.addEventListener('pointerleave', () => {
      gsap.to([btn, inner], { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' });
    });
  });
}
