// Reproduce solo los reels visibles; carga el src de forma perezosa.
export function initVideos() {
  const reels = document.querySelectorAll<HTMLElement>('[data-reel]');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        const v = el.querySelector('video');
        if (!v) continue;
        if (e.isIntersecting) {
          if (!v.src) v.src = el.dataset.src!;
          v.play().then(() => el.classList.add('is-playing')).catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      }
    },
    { rootMargin: '10% 10%', threshold: 0.15 },
  );
  reels.forEach((r) => io.observe(r));

  // Videos sueltos con autoplay (p. ej. sección de formato)
  const autos = document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]');
  const io2 = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target as HTMLVideoElement;
      e.isIntersecting ? v.play().catch(() => {}) : v.pause();
    }
  });
  autos.forEach((v) => io2.observe(v));
}
