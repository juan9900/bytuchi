import * as THREE from 'three';

// Campo de partículas: se ensambla en un marco 9:16 y el cursor lo empuja.
const vert = /* glsl */ `
  attribute vec3 aRandom;
  attribute float aFrame;
  uniform float uTime;
  uniform float uAssemble;
  uniform vec2 uMouse;
  uniform float uPixel;
  varying float vAlpha;
  void main() {
    vec3 target = position;
    vec3 scatter = aRandom;
    vec3 p = mix(scatter, target, uAssemble);
    p.x += sin(uTime * 0.6 + position.y * 0.01) * 4.0;
    p.y += cos(uTime * 0.5 + position.x * 0.012) * 4.0;
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float force = smoothstep(180.0, 0.0, dist);
    p.xy += normalize(d + 0.0001) * force * 70.0;
    vAlpha = mix(0.16, 0.95, aFrame) * (0.35 + 0.65 * uAssemble) + force * 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (aFrame > 0.5 ? 2.6 : 1.7) * uPixel * (1.0 + force);
  }
`;
const frag = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (length(c) > 0.5) discard;
    gl_FragColor = vec4(vec3(1.0), vAlpha);
  }
`;

export function createCtaScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uAssemble: { value: 0 },
      uMouse: { value: new THREE.Vector2(9999, 9999) },
      uPixel: { value: dpr },
    },
  });
  let points: THREE.Points | null = null;

  const build = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    if (points) { points.geometry.dispose(); scene.remove(points); }
    const gap = w < 760 ? 16 : 20;
    const fh = h * 0.78, fw = fh * (9 / 16);
    const pos: number[] = [], rnd: number[] = [], frame: number[] = [];
    for (let x = -w / 2; x <= w / 2; x += gap) {
      for (let y = -h / 2; y <= h / 2; y += gap) {
        pos.push(x, y, 0);
        rnd.push((Math.random() - 0.5) * w * 1.6, (Math.random() - 0.5) * h * 1.6, 0);
        const onEdge = Math.abs(Math.abs(x) - fw / 2) < gap * 0.6 && Math.abs(y) < fh / 2 + gap * 0.5
          || Math.abs(Math.abs(y) - fh / 2) < gap * 0.6 && Math.abs(x) < fw / 2 + gap * 0.5;
        frame.push(onEdge ? 1 : 0);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aRandom', new THREE.Float32BufferAttribute(rnd, 3));
    g.setAttribute('aFrame', new THREE.Float32BufferAttribute(frame, 1));
    points = new THREE.Points(g, mat);
    scene.add(points);
  };
  build();
  addEventListener('resize', build);

  const target = new THREE.Vector2(9999, 9999);
  // En pantallas táctiles no hay cursor: el efecto quedaba "pegado" donde estaba el dedo
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) canvas.parentElement!.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    target.set(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2));
  });
  if (finePointer) canvas.parentElement!.addEventListener('pointerleave', () => target.set(9999, 9999));

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  const t0 = performance.now();
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    mat.uniforms.uTime.value = (performance.now() - t0) / 1000;
    const m = mat.uniforms.uMouse.value as THREE.Vector2;
    if (target.x > 9000 || m.x > 9000) m.copy(target); else m.lerp(target, 0.15);
    renderer.render(scene, camera);
  };
  tick();

  return {
    setAssemble(v: number) { mat.uniforms.uAssemble.value = v; },
  };
}
