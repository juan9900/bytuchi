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
setupProcess();
setupWall();
setupContact();
setupReveals();
setupNav(); // al final: así sus triggers consideran el espacio de los pins

// ── Preloader ───────────────────────────────────────────────────────────
async function runPreloader() {
  const pl = $('[data-preloader]');
  const win = $('[data-pl-window]');
  const cuts = $$<HTMLImageElement>('[data-pl-cut]');
  const word = $('[data-pl-word]');
  const count = $('[data-pl-count]');
  const flash = $('[data-pl-flash]');
  lenis?.stop();

  // Ventana 9:16 centrada (en px) para el clip-path
  const frame = () => {
    const h = Math.min(innerHeight * (isMobile() ? 0.46 : 0.5), 520);
    const w = (h * 9) / 16;
    const y = (innerHeight - h) / 2, x = (innerWidth - w) / 2;
    return `inset(${y}px ${x}px ${y}px ${x}px round 18px)`;
  };

  const loaded = Promise.all([
    document.fonts.ready,
    new Promise((r) => (document.readyState === 'complete' ? r(0) : addEventListener('load', r, { once: true }))),
    heroReady,
  ]);

  // Montaje: cortes que se aceleran con el progreso
  const obj = { v: 0 };
  let k = 0, last = 0, running = true;
  const cut = () => {
    cuts.forEach((c) => c.classList.remove('is-on'));
    const c = cuts[k++ % cuts.length];
    c.classList.add('is-on');
    gsap.fromTo(c, { scale: 1.12 }, { scale: 1, duration: 0.5, ease: 'expo.out' });
    word.textContent = c.dataset.cat ?? '';
  };
  const tick = (t: number) => {
    if (!running) return;
    const interval = gsap.utils.interpolate(260, 70, obj.v / 100);
    if (t * 1000 - last > interval) { last = t * 1000; cut(); }
  };
  gsap.ticker.add(tick);
  const paint = () => (count.textContent = String(Math.round(obj.v)));

  // Apertura: la ventana aparece desde el centro
  await new Promise<void>((res) =>
    gsap.fromTo(win, { clipPath: 'inset(50% 50% 50% 50% round 18px)' }, { clipPath: frame(), duration: 1, ease: 'expo.out', onComplete: res }),
  );
  await new Promise<void>((res) => gsap.to(obj, { v: 84, duration: 1.8, ease: 'power1.inOut', onUpdate: paint, onComplete: res }));
  await Promise.race([loaded, new Promise((r) => setTimeout(r, 4000))]);
  await new Promise<void>((res) => gsap.to(obj, { v: 100, duration: 0.6, ease: 'power2.out', onUpdate: paint, onComplete: res }));

  // Corte final: destello, se detiene el montaje y la ventana se abre a pantalla completa
  running = false;
  gsap.ticker.remove(tick);
  const tl = gsap.timeline({ onComplete: () => { pl.remove(); lenis?.start(); } });
  tl.fromTo(flash, { opacity: 0.85 }, { opacity: 0, duration: 0.5, ease: 'power2.out' })
    .to([word, count], { yPercent: -30, opacity: 0, duration: 0.5, ease: 'power3.in', stagger: 0.05 }, 0)
    .to(win, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.2, ease: 'expo.inOut' }, 0.15)
    .to(cuts, { scale: 1.08, duration: 1.2, ease: 'expo.inOut' }, 0.15)
    .to(pl, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 1.1);
  await new Promise((r) => setTimeout(r, 1250));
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

// ── Proceso: la palabra activa se enciende y su texto entra palabra por palabra
function setupProcess() {
  const words = $$('[data-pa-w]');
  const texts = $$('[data-pa-t]');
  const n = words.length;
  // Cada texto se divide en palabras con máscara
  const splits = texts.map((t) => SplitText.create(t, { type: 'words', mask: 'words' }));
  splits.forEach((s) => gsap.set(s.words, { yPercent: 110, rotate: 4 }));
  let current = -1;

  const go = (i: number) => {
    const prev = current;
    current = i;
    words.forEach((w, j) => {
      w.classList.toggle('is-on', j === i);
      gsap.to(w, { x: j === i ? '0.12em' : 0, duration: 0.7, ease: 'expo.out' });
    });
    if (prev > -1) {
      const out = splits[prev].words;
      gsap.to(out, {
        yPercent: -110, rotate: -3, duration: 0.45, ease: 'power3.in', stagger: 0.006, overwrite: true,
        onComplete: () => { if (current !== prev) gsap.set(texts[prev], { visibility: 'hidden' }); },
      });
    }
    gsap.set(texts[i], { visibility: 'visible' });
    gsap.fromTo(splits[i].words,
      { yPercent: 110, rotate: 4 },
      { yPercent: 0, rotate: 0, duration: 0.9, ease: 'expo.out', stagger: 0.018, delay: prev > -1 ? 0.25 : 0, overwrite: true });
  };

  ScrollTrigger.create({
    trigger: '[data-pa]',
    start: 'top top',
    end: () => (isMobile() ? '+=300%' : '+=400%'),
    pin: true,
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: (s) => {
      const i = Math.min(n - 1, Math.floor(s.progress * n));
      if (i !== current) go(i);
    },
  });
  go(0);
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
