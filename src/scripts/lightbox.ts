import type { gsap as GSAP } from 'gsap';

interface Opts { gsap?: typeof GSAP; onOpen?: () => void; onClose?: () => void }

// Reproductor que crece desde la miniatura clicada (FLIP) y vuelve a ella.
export function initLightbox({ gsap, onOpen, onClose }: Opts = {}) {
  const dlg = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  if (!dlg) return;
  const stage = dlg.querySelector<HTMLElement>('.lb-stage')!;
  const video = dlg.querySelector<HTMLVideoElement>('[data-lb-video]')!;
  const title = dlg.querySelector<HTMLElement>('[data-lb-title]')!;
  const chrome = dlg.querySelectorAll<HTMLElement>('.lb-close, .lb-nav, .lb-title');
  const seen = new Set<string>();
  const items = [...document.querySelectorAll<HTMLElement>('[data-reel]')]
    .map((el) => ({ src: el.dataset.src!, title: el.dataset.title ?? '' }))
    .filter((it) => (seen.has(it.src) ? false : (seen.add(it.src), true)));
  let idx = 0;
  let origin: HTMLElement | null = null;

  const show = (i: number) => {
    idx = (i + items.length) % items.length;
    video.src = items[idx].src;
    title.textContent = items[idx].title;
    video.play().catch(() => {});
  };

  const flipFrom = (el: HTMLElement) => {
    const a = el.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, scaleX: a.width / b.width, scaleY: a.height / b.height };
  };

  const open = (el: HTMLElement) => {
    origin = el;
    show(items.findIndex((it) => it.src === el.dataset.src));
    dlg.showModal();
    onOpen?.();
    if (!gsap) return;
    gsap.set(stage, { transformOrigin: '0 0' });
    gsap.fromTo(dlg, { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: 'rgba(0,0,0,0.96)', duration: 0.6 });
    gsap.from(stage, { ...flipFrom(el), duration: 0.9, ease: 'expo.inOut' });
    gsap.fromTo(chrome, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.55, stagger: 0.05 });
  };

  const close = () => {
    video.pause();
    if (!gsap) { dlg.close(); return; }
    const done = () => { dlg.close(); gsap.set([stage, dlg], { clearProps: 'all' }); };
    const r = origin?.getBoundingClientRect();
    const inView = r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    gsap.to(chrome, { opacity: 0, duration: 0.2 });
    if (origin && inView && items[idx].src === origin.dataset.src) {
      gsap.to(dlg, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.7 });
      gsap.to(stage, { ...flipFrom(origin), duration: 0.75, ease: 'expo.inOut', onComplete: done });
    } else {
      gsap.to(dlg, { opacity: 0, duration: 0.35, onComplete: done });
    }
  };

  document.addEventListener('click', (e) => {
    const r = (e.target as HTMLElement).closest<HTMLElement>('[data-reel]');
    if (r && !dlg.open) open(r);
  });
  document.addEventListener('keydown', (e) => {
    const r = (e.target as HTMLElement).closest?.('[data-reel]') as HTMLElement | null;
    if (r && !dlg.open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(r); }
    if (!dlg.open) return;
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.addEventListener('close', () => { video.pause(); onClose?.(); });
  dlg.querySelector('[data-lb-close]')!.addEventListener('click', close);
  dlg.querySelector('[data-lb-next]')!.addEventListener('click', () => show(idx + 1));
  dlg.querySelector('[data-lb-prev]')!.addEventListener('click', () => show(idx - 1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });

  // Móvil: deslizar ← → cambia de video, deslizar ↓ cierra
  let sx = 0, sy = 0;
  dlg.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
    else if (dy > 90) close();
  }, { passive: true });
}
