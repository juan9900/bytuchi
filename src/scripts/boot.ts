// Punto de entrada: con movimiento reducido no se cargan GSAP, Lenis ni Three.js.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  import('./static');
} else {
  import('./main');
}
