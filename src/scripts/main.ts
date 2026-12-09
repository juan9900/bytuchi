import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import { initSmooth, scrollVelocity, lenis } from './smooth';
import { initVideos } from './videoManager';
import { initCursor, initMagnetic } from './cursor';
import { initLightbox } from './lightbox';

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText);
CustomEase.create('head', '0.75, 0, 0, 0.35');
CustomEase.create('soft', '0.2, 0, 0.1, 1');
ScrollTrigger.config({ ignoreMobileResize: true });
const isMobile = () => innerWidth < 760;

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];

// Este módulo solo se carga sin movimiento reducido (ver boot.ts)
const conn = (navigator as any).connection;
const lite = conn?.saveData || /2g/.test(conn?.effectiveType ?? '');

type Hero = import('./three/heroScene').HeroScene;
let hero: Hero | null = null;

// ── Boot ────────────────────────────────────────────────────────────────
initSmooth();
initVideos();
initCursor();
initMagnetic();
initLightbox({ gsap, onOpen: () => lenis?.stop(), onClose: () => lenis?.start() });

// Three.js se carga en paralelo al preloader (import dinámico, código aparte)
const heroReady: Promise<void> = lite
  ? Promise.resolve()
  : import('./three/heroScene').then(({ createHeroScene }) => {
      hero = createHeroScene($<HTMLCanvasElement>('[data-hero-canvas]'));
    }).catch(() => {});

runPreloader().then(() => {
  document.body.classList.remove('is-loading');
  intro();
});

setupHero();
setupManifesto();
setupFormat();
setupChapters();
setupProcessA();
setupProcessB();
setupProcessC();
setupWall();
setupContact();
setupReveals();
setupNav(); // al final: así sus triggers consideran el espacio de los pins

// ── Preloader ───────────────────────────────────────────────────────────
async function runPreloader() {
  const pl = $('[data-preloader]');
  const count = $('[data-pl-count]');
  const rect = $('rect', pl);
  lenis?.stop();
  const loaded = Promise.all([
    document.fonts.ready,
    new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true }))),
    heroReady,
  ]);
  const obj = { v: 0 };
  // avanza hasta 86 solo; termina cuando todo cargó
  await new Promise<void>((res) =>
    gsap.to(obj, { v: 86, duration: 1.6, ease: 'power2.inOut', onUpdate: () => paint(), onComplete: res }),
  );
  await Promise.race([loaded, new Promise((r) => setTimeout(r, 4000))]);
  await new Promise<void>((res) =>
    gsap.to(obj, { v: 100, duration: 0.5, ease: 'power2.out', onUpdate: () => paint(), onComplete: res }),
  );
  function paint() {
    count.textContent = String(Math.round(obj.v)).padStart(2, '0');
    rect.style.strokeDashoffset = String(1 - obj.v / 100);
  }
  const tl = gsap.timeline({ onComplete: () => { pl.remove(); lenis?.start(); } });
  tl.to('.pl-inner', { opacity: 0, scale: 0.96, duration: 0.5, ease: 'soft' })
    .to('.pl-top', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.15')
    .to('.pl-bottom', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<');
  await new Promise((r) => setTimeout(r, 650));
}

function intro() {
  hero?.intro();
  gsap.fromTo('.hc-i', { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: { each: 0.06, from: 'center' } });
  gsap.from('[data-hero-sub]', { opacity: 0, y: 20, duration: 1, delay: 0.5, stagger: 0.1, ease: 'soft' });
  gsap.from('.vf > *', { opacity: 0, duration: 1.2, delay: 0.3, stagger: 0.04 });
  gsap.from('[data-nav] > *', { opacity: 0, y: -12, duration: 1, delay: 0.4, stagger: 0.08, ease: 'soft', clearProps: 'transform' });
}

// ── Nav: timecode + sección actual ──────────────────────────────────────
function setupNav() {
  const tc = $('[data-timecode]');
  const label = $('[data-section-label]');
  const fps = 30;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    const totalFrames = Math.round(p * 90 * fps); // la página "dura" 90 s
    const f = totalFrames % fps, s = Math.floor(totalFrames / fps) % 60, m = Math.floor(totalFrames / fps / 60);
    tc.textContent = `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
  };
  gsap.ticker.add(update);
  const nav = $('[data-nav]');
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (st) => {
      const y = st.scroll();
      nav.classList.toggle('is-solid', y > 80);
      if (Math.abs(y - last) > 6) nav.classList.toggle('is-hidden', y > last && y > innerHeight * 0.6);
      last = y;
    },
  });
  $$('[data-section]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => self.isActive && (label.textContent = sec.dataset.section!),
    });
  });
}

// ── Hero 3D ─────────────────────────────────────────────────────────────
function setupHero() {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: () => (isMobile() ? '+=110%' : '+=150%'),
      pin: '[data-hero]',
      scrub: true,
      onUpdate: (self) => hero?.setProgress(self.progress),
    },
  });
  const chars = $$('.hc');
  const mid = (chars.length - 1) / 2;
  tl.to(chars, { xPercent: (i) => (i - mid) * 160, yPercent: (i) => Math.abs(i - mid) * -12, opacity: 0, ease: 'power1.in', duration: 1 }, 0)
    .to('[data-hero-title]', { scale: 1.25, ease: 'none', duration: 1 }, 0)
    .to('[data-hero-sub]', { opacity: 0, y: -30, duration: 0.3 }, 0)
    .to('[data-hero-bar] span', { scaleX: 1, ease: 'none', duration: 1 }, 0)
    .to('.vf', { opacity: 0, duration: 0.2 }, 0.8);
  gsap.ticker.add(() => hero?.setVelocity(scrollVelocity()));
}

// ── Manifiesto ──────────────────────────────────────────────────────────
function setupManifesto() {
  const words = $$('.mw');
  const time = $('[data-mf-time]');
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '[data-manifesto]',
      start: 'top top',
      end: () => (isMobile() ? '+=90%' : '+=140%'),
      pin: true,
      scrub: 0.6,
      onUpdate: (s) => (time.textContent = `${(s.progress * 3).toFixed(1)}s`),
    },
  });
  tl.to(words, { opacity: 1, stagger: 0.1, duration: 0.3, ease: 'none' }, 0)
    .to('[data-mf-fill]', { scaleX: 1, ease: 'none', duration: tl.duration() || 1.9 }, 0);
}

// ── Horizontal → Vertical (clip-path: el encuadre se recorta a 9:16) ──
function setupFormat() {
  const frame = $('[data-fs-frame]');
  const label = $('.fs-ratio', frame);
  const ui = $('[data-fs-ui]');
  const ratio = $('[data-fs-ratio]');
  const dims = () => {
    const startW = Math.min(innerWidth * (innerWidth < 760 ? 0.86 : 0.72), 1100);
    const boxH = Math.min(innerHeight * 0.76, 820);
    const endW = Math.min(startW, (boxH * 9) / 16);
    const endH = (endW * 16) / 9;
    return { startW, boxH, iy0: (boxH - (startW * 9) / 16) / 2, ix1: (startW - endW) / 2, iy1: (boxH - endH) / 2 };
  };
  let d = dims();
  const layout = () => {
    d = dims();
    gsap.set(frame, { width: d.startW, height: d.boxH, aspectRatio: 'auto' });
    gsap.set(ui, { top: d.iy1, bottom: d.iy1, left: d.ix1, right: d.ix1 });
  };
  layout();
  ScrollTrigger.addEventListener('refreshInit', layout);
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '[data-fs]',
      start: 'top top',
      end: () => (isMobile() ? '+=170%' : '+=260%'),
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (s) => (ratio.textContent = s.progress > 0.42 ? '9:16' : '16:9'),
    },
  });
  tl.to('[data-fs-w1]', { xPercent: -120, opacity: 0, ease: 'head', duration: 1 }, 0.2)
    .to('[data-fs-w2]', { xPercent: 120, opacity: 0, ease: 'head', duration: 1 }, 0.2)
    .fromTo(frame,
      { clipPath: () => `inset(${d.iy0}px 0px ${d.iy0}px 0px round 6px)`, rotation: -4 },
      { clipPath: () => `inset(${d.iy1}px ${d.ix1}px ${d.iy1}px ${d.ix1}px round 28px)`, rotation: 0, ease: 'expo.inOut', duration: 1.6 }, 0.25)
    .fromTo(label, { x: 12, y: () => d.iy0 + 12 }, { x: () => d.ix1 + 12, y: () => d.iy1 + 12, ease: 'expo.inOut', duration: 1.6 }, 0.25)
    .fromTo('[data-fs-big]', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'soft' }, 1.55)
    .to('[data-fs-ui]', { opacity: 1, duration: 0.5 }, 1.75)
    .to('[data-fs-big]', { yPercent: -18, duration: 0.8, ease: 'none' }, 2.3)
    .from('[data-fs-note]', { opacity: 0, y: 10, duration: 0.4 }, 2.0);
}

// ── Capítulos horizontales ──────────────────────────────────────────────
function setupChapters() {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const track = $('[data-ch-track]');
    const panels = $$('[data-ch-panel]');
    const dist = () => track.scrollWidth - innerWidth;
    const move = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '[data-ch-pin]',
        start: 'top top',
        end: () => '+=' + dist(),
        pin: true,
        scrub: 0.7,
        invalidateOnRefresh: true,
        onUpdate: (s) => {
          gsap.set('[data-ch-bar]', { scaleX: s.progress });
        },
      },
    });
    panels.forEach((p, i) => {
      const cards = $$('.ch-card', p);
      const fanTl = gsap.timeline({
        scrollTrigger: { trigger: p, containerAnimation: move, start: 'left 85%', end: 'left 15%', scrub: true },
      });
      fanTl.fromTo(cards,
        { xPercent: 0, rotation: 0, scale: 0.86, y: 40 },
        { xPercent: (j) => (j - 1) * 36, rotation: (j) => (j - 1) * 5, scale: (j) => (j === 1 ? 1 : 0.9), y: (j) => (j === 1 ? 0 : 30), ease: 'none' });
      revealLines($('[data-lines]', p), { trigger: p, containerAnimation: move, start: 'left 55%' });
      gsap.fromTo($('[data-ch-name]', p), { xPercent: i === 0 ? 0 : 25 }, {
        xPercent: -8, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
      });
    });
    return () => gsap.set(track, { clearProps: 'x' });
  });
  mm.add('(max-width: 899px)', () => {
    $$('[data-ch-panel]').forEach((p) => {
      gsap.from($$('.ch-card', p), { x: 80, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 70%' } });
      revealLines($('[data-lines]', p), { trigger: p, start: 'top 70%' });
    });
  });
}

// ── Proceso (3 versiones para elegir) ───────────────────────────────────
// Activa un paso: marca .is-on y reproduce solo el video activo
function activate(groups: HTMLElement[][], videos: HTMLVideoElement[], i: number) {
  groups.forEach((g) => g.forEach((el, j) => el.classList.toggle('is-on', j === i)));
  videos.forEach((v, j) => {
    v.classList.toggle('is-on', j === i);
    if (j === i) v.play().catch(() => {});
    else v.pause();
  });
}

function pinSteps(trigger: string, onStep: (i: number) => void, onProgress?: (p: number) => void, steps = 5) {
  let current = -1;
  ScrollTrigger.create({
    trigger,
    start: 'top top',
    end: () => (isMobile() ? '+=300%' : '+=400%'),
    pin: true,
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: (s) => {
      onProgress?.(s.progress);
      const i = Math.min(steps - 1, Math.floor(s.progress * steps));
      if (i !== current) { current = i; onStep(i); }
    },
    onToggle: (s) => { if (!s.isActive) $$<HTMLVideoElement>(`${trigger} video`).forEach((v) => v.pause()); else if (current >= 0) onStep(current); },
  });
  onStep(0);
}

// A · Lista gigante + reel
function setupProcessA() {
  const words = $$('[data-pa-w]');
  const texts = $$('[data-pa-t]');
  const videos = $$<HTMLVideoElement>('[data-pa-v]');
  pinSteps('[data-pa]', (i) => activate([words, texts], videos, i));
}

// B · Teléfono al centro, la palabra cruza por detrás
function setupProcessB() {
  const words = $$('[data-pb-w]');
  const texts = $$('[data-pb-t]');
  const videos = $$<HTMLVideoElement>('[data-pb-v]');
  const n = words.length;
  pinSteps('[data-pb]', (i) => activate([texts], videos, i), (p) => {
    words.forEach((w, j) => {
      // cada palabra cruza de derecha a izquierda durante su tramo
      const t = gsap.utils.clamp(-0.2, 1.2, p * n - j);
      const x = gsap.utils.interpolate(innerWidth, -w.offsetWidth, t);
      gsap.set(w, { x, yPercent: -50, opacity: t > -0.1 && t < 1.1 ? 1 : 0 });
    });
  });
}

// C · Cinco reels en fila: el activo se abre
function setupProcessC() {
  const row = $('[data-pc] .pc-row');
  const cards = $$('[data-pc-card]');
  const videos = cards.map((c) => $<HTMLVideoElement>('video', c));
  let active = 0;
  const layout = (i: number, instant = false) => {
    active = i;
    const R = row.clientWidth;
    const h = row.clientHeight;
    const gap = parseFloat(getComputedStyle(row).columnGap) || 10;
    const W = Math.min((h * 9) / 16, R * 0.62);
    const rest = (R - W - gap * (cards.length - 1)) / (cards.length - 1);
    cards.forEach((c, j) => gsap.to(c, { flexBasis: j === i ? W : rest, flexGrow: 0, duration: instant ? 0 : 0.9, ease: 'expo.inOut' }));
  };
  pinSteps('[data-pc]', (i) => { activate([cards], videos, i); layout(i); });
  addEventListener('resize', () => layout(active, true));
  layout(0, true);
}

// ── Muro de reels con parallax por columna ──────────────────────────────
function setupWall() {
  $$('[data-wall-col]').forEach((col) => {
    gsap.fromTo(col, { yPercent: 0 }, {
      yPercent: Number(col.dataset.speed) * (innerWidth < 760 ? 0.4 : 1),
      ease: 'none',
      scrollTrigger: { trigger: '[data-wall]', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  gsap.from('[data-wall] .reel', {
    clipPath: 'inset(100% 0% 0% 0% round 20px)',
    duration: 1.4,
    ease: 'expo.out',
    stagger: { each: 0.06, from: 'random' },
    scrollTrigger: { trigger: '.rw-grid', start: 'top 80%' },
  });
}

// ── Contacto ────────────────────────────────────────────────────────────
function setupContact() {
  gsap.fromTo('.ctc', { yPercent: 110, rotate: 6 }, {
    yPercent: 0, rotate: 0, ease: 'expo.out', stagger: 0.04, duration: 1.4,
    scrollTrigger: { trigger: '[data-contact]', start: 'top 55%' },
  });
  if (lite) return;
  import('./three/ctaScene').then(({ createCtaScene }) => {
    const s = createCtaScene($<HTMLCanvasElement>('[data-cta-canvas]'));
    ScrollTrigger.create({
      trigger: '[data-contact]',
      start: 'top 90%',
      end: 'top 10%',
      scrub: true,
      onUpdate: (st) => s.setAssemble(gsap.parseEase('power2.inOut')(st.progress)),
    });
  });
}

// ── Reveals genéricos de títulos ────────────────────────────────────────
function setupReveals() {
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      yPercent: 40, opacity: 0, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

// ── Texto que aparece línea por línea (máscara) ─────────────────────────
function revealLines(el: HTMLElement, st: ScrollTrigger.Vars) {
  if (!el) return;
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, { yPercent: 105, duration: 1.1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { ...st, once: true } }),
  });
}
