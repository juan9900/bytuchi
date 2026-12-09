import * as THREE from 'three';
import { reels } from '../../data/videos';

const vert = /* glsl */ `
  uniform float uVel;
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // curva de "página" según la velocidad del scroll
    p.z += sin(uv.y * 3.14159) * uVel * 0.9;
    p.z += sin(uv.x * 3.14159) * uVel * 0.35;
    p.y += sin(uTime * 0.8 + uSeed) * 0.04;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uVel;
  uniform float uSat;
  uniform float uAlpha;
  uniform vec2 uSize;
  varying vec2 vUv;

  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float s = uVel * 0.025;
    vec4 base = texture2D(uTex, vUv);
    float r = texture2D(uTex, vUv + vec2(s, s * 0.5)).r;
    float b = texture2D(uTex, vUv - vec2(s, s * 0.5)).b;
    vec3 col = vec3(r, base.g, b);
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(l), col, uSat);
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRound(p, uSize * 0.5, 0.09);
    float a = 1.0 - smoothstep(-0.004, 0.004, d);
    // borde fino blanco
    float edge = (1.0 - smoothstep(0.0, 0.012, abs(d + 0.006))) * 0.35;
    col += edge;
    gl_FragColor = vec4(col, a * uAlpha);
    #include <colorspace_fragment>
  }
`;

export interface HeroScene {
  setProgress(p: number): void;
  setVelocity(v: number): void;
  intro(): void;
  destroy(): void;
}

export function createHeroScene(canvas: HTMLCanvasElement): HeroScene {
  const mobile = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  const CAM_START = 9;
  const DEPTH = 64;
  camera.position.z = CAM_START;

  const group = new THREE.Group();
  scene.add(group);

  // Texturas: algunas con video, el resto con poster
  const loader = new THREE.TextureLoader();
  const posterTex = reels.map((r) => {
    const t = loader.load(r.poster);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
  const videos: HTMLVideoElement[] = [];
  const videoTex = reels.slice(0, mobile ? 2 : 6).map((_r, i) => {
    const v = document.createElement('video');
    v.dataset.src = reels[(i * 3) % reels.length].src;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.crossOrigin = 'anonymous';
    v.preload = 'none';
    videos.push(v);
    const t = new THREE.VideoTexture(v);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });

  const W = 1.8;
  const H = W * (16 / 9);
  const geo = new THREE.PlaneGeometry(W, H, 24, 24);
  const COUNT = mobile ? 14 : 34;
  const planes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < COUNT; i++) {
    // las cards con video muestran su poster hasta que el video arranca
    const vi = i % 3 === 0 && videoTex.length ? (i / 3) % videoTex.length | 0 : -1;
    const tex = posterTex[vi > -1 ? (vi * 3) % reels.length : i % posterTex.length];
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTex: { value: tex },
        uVel: { value: 0 },
        uTime: { value: 0 },
        uSeed: { value: Math.random() * 10 },
        uSat: { value: 0.2 },
        uAlpha: { value: 0 },
        uSize: { value: new THREE.Vector2(W, H) },
      },
    });
    const m = new THREE.Mesh(geo, mat);
    const a = i * golden;
    const radius = (mobile ? 1.9 : 2.6) + ((i * 37) % 10) / 10 * (mobile ? 1.6 : 2.8);
    m.position.set(Math.cos(a) * radius * 1.25, Math.sin(a) * radius * 0.85, -i * (DEPTH / COUNT) + 1);
    m.rotation.set((Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.35 - Math.cos(a) * 0.25, (Math.random() - 0.5) * 0.2);
    m.userData.baseRot = m.rotation.clone();
    if (vi > -1) videos[vi].addEventListener('playing', () => (mat.uniforms.uTex.value = videoTex[vi]), { once: true });
    group.add(m);
    planes.push(m);
  }

  const state = { progress: 0, vel: 0, velS: 0, intro: 0, mx: 0, my: 0, mxs: 0, mys: 0, camZ: CAM_START };

  const onMove = (e: PointerEvent) => {
    state.mx = (e.clientX / innerWidth) * 2 - 1;
    state.my = (e.clientY / innerHeight) * 2 - 1;
  };
  addEventListener('pointermove', onMove);

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 68 : 50;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  let visible = true;
  let started = false;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!started) return;
    videos.forEach((v) => (visible ? v.play().catch(() => {}) : v.pause()));
  });
  io.observe(canvas);

  const t0 = performance.now();
  let raf = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible || !started) return;
    const t = (performance.now() - t0) / 1000;
    state.velS += (state.vel - state.velS) * 0.08;
    state.mxs += (state.mx - state.mxs) * 0.05;
    state.mys += (state.my - state.mys) * 0.05;
    const targetZ = CAM_START - state.progress * (DEPTH - 12);
    state.camZ += (targetZ - state.camZ) * 0.12;
    camera.position.set(state.mxs * 0.8, -state.mys * 0.5, state.camZ);
    camera.lookAt(state.mxs * 0.2, -state.mys * 0.1, state.camZ - 10);
    group.rotation.z = t * 0.03 + state.velS * 0.15;

    for (const m of planes) {
      const u = m.material.uniforms;
      const dz = state.camZ - m.position.z; // >0 delante de la cámara
      const near = THREE.MathUtils.clamp(1 - (dz - 2) / 22, 0, 1);
      u.uSat.value = 0.12 + near * near * 0.88;
      const fadeNear = THREE.MathUtils.smoothstep(dz, 0.2, 1.6);
      const fadeFar = 1 - THREE.MathUtils.smoothstep(dz, 16, 40);
      u.uAlpha.value = state.intro * Math.min(fadeFar, fadeNear);
      u.uVel.value = state.velS;
      u.uTime.value = t;
      const br = m.userData.baseRot as THREE.Euler;
      m.rotation.y = br.y + state.mxs * 0.25;
      m.rotation.x = br.x + state.mys * 0.15;
    }
    renderer.render(scene, camera);
  };
  renderer.compile(scene, camera);
  tick();

  return {
    setProgress(p) { state.progress = p; },
    setVelocity(v) { state.vel = v; },
    intro() {
      started = true;
      videos.forEach((v) => {
        v.src = v.dataset.src!;
        v.play().catch(() => {});
      });
      const start = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - start) / 1800);
        state.intro = 1 - Math.pow(1 - k, 3);
        if (k < 1) requestAnimationFrame(step);
      };
      step();
    },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', onMove);
      removeEventListener('resize', resize);
      io.disconnect();
      renderer.dispose();
    },
  };
}
