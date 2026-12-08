import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export let lenis: Lenis | null = null;

export function initSmooth() {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/** Velocidad de scroll normalizada (-1..1 aprox) */
export function scrollVelocity() {
  return lenis ? gsap.utils.clamp(-1, 1, lenis.velocity / 40) : 0;
}
