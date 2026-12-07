// The rainy Osaka street: wet asphalt with blurred, rippled reflections, rain, neon bokeh, mist,
// a giant vertical name sign, a ring of lightbox photographs and a framed print for the prints chapter.
import * as THREE from './vendor/three.min.js';
import { EffectComposer, RenderPass, UnrealBloomPass, OutputPass, RoomEnvironment, RoundedBoxGeometry } from './vendor/three.min.js';
import { img } from './data/series.js';

const F = -2.1;                     // street level
const W = 2.56, H = 3.2;            // 4:5 lightboxes
const PITCH = 3.12;                 // lightbox width plus gap, along the ring
const POOL = 20;                    // most lightboxes a set ever needs
const TAU = Math.PI * 2;
const wrapPi = a => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const easeIO = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = x => 1 - Math.pow(1 - x, 3);
const mod = (a, n) => ((a % n) + n) % n;

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ------------------------------------------------------------------ */
/* Canvas-made textures                                               */
/* ------------------------------------------------------------------ */
const canvas2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// Tileable value noise. R: broad puddle field, G/B: fine grain, A: medium cloud for mist.
function noiseTexture(size) {
  const r = rng(11);
  const grids = {};
  const grid = (n, key) => grids[key + n] || (grids[key + n] = Float32Array.from({ length: n * n }, r));
  const vn = (n, key, x, y) => {
    const a = grid(n, key);
    const gx = x * n, gy = y * n, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const x1 = (x0 + 1) % n, y1 = (y0 + 1) % n, X0 = x0 % n, Y0 = y0 % n;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const v0 = a[Y0 * n + X0] * (1 - sx) + a[Y0 * n + x1] * sx, v1 = a[y1 * n + X0] * (1 - sx) + a[y1 * n + x1] * sx;
    return v0 * (1 - sy) + v1 * sy;
  };
  const [c, g] = canvas2d(size, size);
  const d = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, i = (y * size + x) * 4;
    const R = vn(4, 'a', u, v) * 0.5 + vn(8, 'a', u, v) * 0.27 + vn(16, 'a', u, v) * 0.15 + vn(32, 'a', u, v) * 0.08;
    const Gc = vn(64, 'b', u, v) * 0.6 + vn(128, 'b', u, v) * 0.4;
    const B = vn(128, 'c', u, v) * 0.5 + r() * 0.5;
    const A = vn(8, 'd', u, v) * 0.55 + vn(16, 'd', u, v) * 0.3 + vn(32, 'd', u, v) * 0.15;
    d.data[i] = R * 255; d.data[i + 1] = Gc * 255; d.data[i + 2] = B * 255; d.data[i + 3] = A * 255;
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.premultiplyAlpha = false;
  return t;
}

// Building facade: dark concrete, ledges and a scatter of lit windows
function facadeTexture(maxAniso) {
  const [c, g] = canvas2d(512, 1024);
  const r = rng(5);
  g.fillStyle = '#080a10'; g.fillRect(0, 0, 512, 1024);
  for (let fl = 0; fl < 16; fl++) {
    const y = fl * 64;
    g.fillStyle = '#0d1018'; g.fillRect(0, y + 56, 512, 8);
    for (let col = 0; col < 8; col++) {
      const x = col * 64 + 10;
      const lit = r();
      if (lit < 0.09) {
        // a lamp somewhere inside: bright near it, falling off behind the curtain
        const warm = r() < 0.7, al = 0.3 + r() * 0.35;
        const rgb = warm ? `255,${160 + r() * 40 | 0},${80 + r() * 40 | 0}` : `150,${190 + r() * 30 | 0},255`;
        const gr = g.createRadialGradient(x + 10 + r() * 24, y + 22, 2, x + 22, y + 30, 34);
        gr.addColorStop(0, `rgba(${rgb},${al})`); gr.addColorStop(1, `rgba(${rgb},${al * 0.25})`);
        g.fillStyle = gr;
        g.fillRect(x, y + 14, 44, 34);
        g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x + 21, y + 14, 2, 34); g.fillRect(x, y + 30, 44, 2);
      } else {
        g.fillStyle = r() < 0.5 ? '#0f131d' : '#0b0e16'; g.fillRect(x, y + 14, 44, 34);
      }
      if (r() < 0.12) { g.fillStyle = '#151924'; g.fillRect(x + 6, y + 50, 30, 10); }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = maxAniso;
  return t;
}

const JP = '"Hiragino Sans", "Yu Gothic", "YuGothic", "Noto Sans JP", "Noto Sans CJK JP", Meiryo, sans-serif';
const LATIN = 'Geist, "Segoe UI", system-ui, sans-serif';

// Lit box letters in a cell: dark casing, a tube outline and a glowing glyph
function neonCell(g, x, y, w, h, ch, font, glyph, tube, scale) {
  const rad = Math.min(w, h) * 0.06;
  g.save();
  g.fillStyle = '#0b0d13';
  g.beginPath(); g.roundRect(x, y, w, h, rad); g.fill();
  g.fillStyle = '#10131b';
  g.beginPath(); g.roundRect(x + w * 0.06, y + h * 0.05, w * 0.88, h * 0.9, rad * 0.6); g.fill();
  // tube outline
  g.strokeStyle = tube; g.lineWidth = Math.max(2, 5 * scale); g.shadowColor = tube; g.shadowBlur = 16 * scale;
  g.beginPath(); g.roundRect(x + w * 0.1, y + h * 0.08, w * 0.8, h * 0.84, rad * 0.5); g.stroke();
  g.shadowBlur = 0; g.strokeStyle = 'rgba(255,240,220,0.65)'; g.lineWidth = Math.max(1, 1.6 * scale); g.stroke();
  // glyph: wide halo, glow, then a hot core
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font;
  const cx = x + w / 2, cy = y + h * 0.53;
  g.fillStyle = glyph; g.shadowColor = glyph;
  g.shadowBlur = 46 * scale; g.fillText(ch, cx, cy);
  g.shadowBlur = 18 * scale; g.fillText(ch, cx, cy);
  g.shadowBlur = 4 * scale; g.fillStyle = '#fff4f7'; g.fillText(ch, cx, cy);
  g.restore();
}

// The big vertical sign: KENZO and ARAI in block cells, plus a narrow 大阪写真 strip
const SIGN = { w: 10.4, h: 20.8 };
const SIGN_COLS = [
  { x0: -4.3, x1: -0.9, top: 9.2, cell: 3.08, chars: 'KENZO', latin: true },
  { x0: -0.5, x1: 2.9, top: 7.6, cell: 3.08, chars: 'ARAI', latin: true },
  { x0: 3.35, x1: 4.65, top: 8.4, cell: 1.3, chars: '大阪写真', latin: false },
];
function signTexture(px, maxAniso) {
  const S = px / SIGN.w;
  const [c, g] = canvas2d(px, px * 2);
  const X = x => (x + SIGN.w / 2) * S, Y = y => (SIGN.h / 2 - y) * S;
  for (const col of SIGN_COLS) {
    const n = col.chars.length;
    const w = (col.x1 - col.x0) * S;
    // column casing first, so the glow of every cell lands on it
    g.fillStyle = '#090b10';
    g.beginPath(); g.roundRect(X(col.x0) - 4, Y(col.top) - 4, w + 8, col.cell * n * S + 8, 10); g.fill();
    [...col.chars].forEach((ch, i) => {
      const y = Y(col.top - i * col.cell);
      const h = col.cell * S;
      const font = col.latin ? `600 ${Math.round(h * 0.66)}px ${LATIN}` : `700 ${Math.round(h * 0.62)}px ${JP}`;
      neonCell(g, X(col.x0) + 4, y + 4, w - 8, h - 8, ch, font, col.latin ? '#ff3f86' : '#5fe8ff', '#ffb347', S / 98);
    });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

// Small projecting street signs, eight per atlas
const STREET_SIGNS = [
  ['居酒屋', '#ff4a3d'], ['写真館', '#33e2ff'], ['終電', '#ffb347'], ['ラーメン', '#ff3fa6'],
  ['喫茶', '#8dff7a'], ['深夜', '#c69bff'], ['大阪', '#ffd36b'], ['バー', '#3dffd8'],
];
function streetSignTexture(scale) {
  const cw = 128 * scale, ch = 512 * scale;
  const [c, g] = canvas2d(cw * 8, ch);
  STREET_SIGNS.forEach(([text, col], i) => {
    const x = i * cw;
    g.fillStyle = '#0a0c12'; g.fillRect(x + 6, 6, cw - 12, ch - 12);
    g.strokeStyle = col; g.lineWidth = 4 * scale; g.shadowColor = col; g.shadowBlur = 14 * scale;
    g.strokeRect(x + 16 * scale, 16 * scale, cw - 32 * scale, ch - 32 * scale);
    g.shadowBlur = 0;
    const chars = [...text];
    const step = (ch - 70 * scale) / chars.length;
    const size = Math.min(cw * 0.62, step * 0.82);
    g.font = `700 ${Math.round(size)}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    chars.forEach((k, j) => {
      const cy = 35 * scale + step * (j + 0.5);
      g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 26 * scale; g.fillText(k, x + cw / 2, cy);
      g.shadowBlur = 3 * scale; g.fillStyle = '#fff6ee'; g.fillText(k, x + cw / 2, cy);
    });
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Wood grain for the print frame, tinted by the material colour
function woodTexture() {
  const [c, g] = canvas2d(128, 1024);
  const r = rng(3);
  g.fillStyle = '#d8d2c8'; g.fillRect(0, 0, 128, 1024);
  for (let i = 0; i < 60; i++) {
    const x = r() * 128, w = 0.6 + r() * 2.4, a = 0.08 + r() * 0.22;
    g.strokeStyle = `rgba(60,40,25,${a})`; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 32) g.lineTo(x + Math.sin(y * 0.01 + i) * 3 + (r() - 0.5) * 1.5, y);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Washi fibres, used as a bump map
function fibreTexture() {
  const [c, g] = canvas2d(512, 512);
  const r = rng(9);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, len = 10 + r() * 60, a = r() * TAU;
    g.strokeStyle = r() < 0.55 ? `rgba(255,255,255,${0.1 + r() * 0.25})` : `rgba(0,0,0,${0.06 + r() * 0.14})`;
    g.lineWidth = 0.5 + r() * 1.4;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a + 0.6) * len * 0.5, y + Math.sin(a + 0.6) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* ------------------------------------------------------------------ */
/* Shader building blocks                                              */
/* ------------------------------------------------------------------ */
const FOG_PARS = /* glsl */`
  uniform vec3 uFogColor; uniform float uFogDensity; uniform float uDim;
  varying float vFogDepth;
  float fogAmt(float k) { float d = uFogDensity * k * vFogDepth; return 1.0 - exp(-d * d); }`;
const OUT = /* glsl */`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;

/* ------------------------------------------------------------------ */
/* Custom end-of-chain pass: chromatic edge                            */
/* ------------------------------------------------------------------ */
class EdgePass {
  constructor() {
    this.enabled = true; this.needsSwap = true; this.clear = false; this.renderToScreen = false;
    this.material = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, uAmt: { value: 0.0035 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse; uniform float uAmt; varying vec2 vUv;
        void main() {
          vec2 d = vUv - 0.5;
          vec2 off = d * dot(d, d) * uAmt * 4.0;
          vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
          gl_FragColor = vec4(c, 1.0);
        }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.quad.frustumCulled = false;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  setSize() {}
  render(renderer, writeBuffer, readBuffer) {
    this.material.uniforms.tDiffuse.value = readBuffer.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    renderer.render(this.quad, this.cam);
  }
  dispose() { this.material.dispose(); this.quad.geometry.dispose(); }
}

/* ================================================================== */
export function createWorld({ canvas, small, reduced, onFront, onProgress }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no context');
  } catch {
    return null;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const useComposer = !small;
  const Q = small
    ? { rain: 900, far: 40, mid: 26, near: 8, mist: 2, signs: 6, refl: 0.33, taps: 3, signPx: 512 }
    : { rain: 2600, far: 72, mid: 46, near: 14, mist: 4, signs: 8, refl: 0.5, taps: 5, signPx: 1024 };

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color(0x070a12);
  scene.background = fogColor;
  scene.fog = new THREE.FogExp2(fogColor, 0.024);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 160);
  camera.layers.enable(1);
  scene.add(camera);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
  scene.environmentIntensity = 0.4;
  roomEnv.dispose?.();
  pmrem.dispose();

  // Uniforms shared by every custom material
  const G = {
    uTime: { value: 0 },
    uTint: { value: new THREE.Color('#f2a33a') },
    uTintAmt: { value: 0.15 },
    uDim: { value: 1 },
    uFogColor: { value: fogColor },
    uFogDensity: { value: 0.024 },
    uMouse: { value: new THREE.Vector2() },
  };
  const noiseTex = noiseTexture(small ? 128 : 256);

  /* ---------------- Reflection target and floor ---------------- */
  const halfOK = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const reflRT = new THREE.WebGLRenderTarget(2, 2, {
    type: halfOK ? THREE.HalfFloatType : THREE.UnsignedByteType,
    generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
  });
  const reflCam = new THREE.PerspectiveCamera();
  reflCam.layers.set(1);
  const texMat = new THREE.Matrix4();

  const floorMat = new THREE.ShaderMaterial({
    defines: { TAPS: Q.taps },
    uniforms: { tRefl: { value: reflRT.texture }, uTexMat: { value: texMat }, uNoise: { value: noiseTex }, uCam: { value: new THREE.Vector3() }, ...G },
    vertexShader: /* glsl */`
      uniform mat4 uTexMat;
      varying vec4 vRefl; varying vec3 vWorld; varying float vFogDepth;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vRefl = uTexMat * wp;
        vec4 mv = viewMatrix * wp;
        vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tRefl; uniform sampler2D uNoise; uniform float uTime; uniform vec3 uTint; uniform float uTintAmt; uniform vec3 uCam;
      ${FOG_PARS}
      varying vec4 vRefl; varying vec3 vWorld;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec2 ripple(vec2 p, float t) {
        vec2 cell = floor(p); vec2 f = fract(p) - 0.5;
        float h = hash(cell);
        float tt = fract(t * 0.9 + h);
        vec2 c = (vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5) * 0.45;
        vec2 d = f - c; float r = length(d);
        float front = tt * 0.55;
        float ring = sin((r - front) * 48.0) * smoothstep(front + 0.07, front, r) * smoothstep(front - 0.14, front, r) * (1.0 - tt) * (1.0 - tt);
        return d / max(r, 1e-3) * ring;
      }
      void main() {
        vec4 big = texture2D(uNoise, vWorld.xz * 0.035);
        vec4 fine = texture2D(uNoise, vWorld.xz * 0.55);
        float puddle = smoothstep(0.47, 0.6, big.r);
        vec2 rip = ripple(vWorld.xz * 1.25, uTime) + ripple(vWorld.xz * 1.9 + 7.3, uTime * 1.13) * 0.6;
        vec2 uv = vRefl.xy / vRefl.w;
        uv += rip * mix(0.007, 0.016, puddle) + (fine.gb - 0.5) * 0.016 * (1.0 - puddle);
        float bias = mix(3.2, 0.4, puddle);
        float spread = mix(0.028, 0.006, puddle);
        vec3 acc = vec3(0.0);
        for (int i = 0; i < TAPS; i++) {
          float o = (float(i) - float(TAPS - 1) * 0.5) * spread;
          acc += texture2D(tRefl, uv + vec2(0.0, o), bias).rgb;
        }
        acc /= float(TAPS);
        vec3 V = normalize(uCam - vWorld);
        float fres = 0.04 + 0.96 * pow(1.0 - clamp(V.y, 0.0, 1.0), 5.0);
        float amt = mix(0.32, 0.95, puddle) * mix(0.5, 1.0, fres);
        vec3 base = vec3(0.011, 0.012, 0.017) * (0.45 + fine.r * 1.1);
        base += uTint * (0.010 + 0.03 * puddle) * (0.25 + uTintAmt);
        vec3 c = base + acc * amt;
        c *= uDim;
        c = mix(c, uFogColor, fogAmt(1.0));
        gl_FragColor = vec4(c, 1.0);
        ${OUT}
      }`,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(35, 92), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, F, 17);
  scene.add(floor);

  /* ---------------- Street: walls, end facade, signs ---------------- */
  const facade = facadeTexture(maxAniso);
  const wallTex = facade.clone(); wallTex.repeat.set(4.5, 1.4); wallTex.needsUpdate = true;
  const endTex = facade.clone(); endTex.repeat.set(2.2, 1.4); endTex.offset.set(0.3, 0); endTex.needsUpdate = true;
  const wallMat = new THREE.MeshBasicMaterial({ map: wallTex, color: 0xb4b8c4 });
  const endMat = new THREE.MeshBasicMaterial({ map: endTex, color: 0x9da2b0 });
  const reflectable = o => { o.layers.enable(1); return o; };
  for (const side of [-1, 1]) {
    const wall = reflectable(new THREE.Mesh(new THREE.BoxGeometry(1, 44, 100), wallMat));
    wall.position.set(side * 17.6, F + 22, 10);
    scene.add(wall);
  }
  const endWall = reflectable(new THREE.Mesh(new THREE.BoxGeometry(37, 44, 2), endMat));
  endWall.position.set(0, F + 22, -26.3);
  scene.add(endWall);

  // The name sign
  const signTex = signTexture(Q.signPx, maxAniso);
  const signU = { map: { value: signTex }, uOn: { value: reduced ? 99 : 0 }, uBuzz: { value: -1 }, uBuzzAmt: { value: 0 }, ...G };
  const signMat = new THREE.ShaderMaterial({
    uniforms: signU, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      varying vec2 vUv; varying vec2 vLocal; varying float vFogDepth;
      void main() { vUv = uv; vLocal = position.xy; vec4 mv = modelViewMatrix * vec4(position, 1.0); vFogDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map; uniform float uOn; uniform float uBuzz; uniform float uBuzzAmt; uniform float uTime; uniform vec3 uTint; uniform float uTintAmt;
      ${FOG_PARS}
      varying vec2 vUv; varying vec2 vLocal;
      float cellIdx(vec2 p) {
        if (p.x > -5.0 && p.x < -0.7 && p.y < 10.0 && p.y > -7.0) return clamp(floor((9.2 - p.y) / 3.08), 0.0, 4.0);
        if (p.x > -0.7 && p.x < 3.12 && p.y < 8.4 && p.y > -5.6) return 5.0 + clamp(floor((7.6 - p.y) / 3.08), 0.0, 3.0);
        if (p.x > 3.12 && p.y < 9.0 && p.y > 2.6) return 9.0 + clamp(floor((8.4 - p.y) / 1.3), 0.0, 3.0);
        return 0.0;
      }
      void main() {
        vec4 t = texture2D(map, vUv);
        float lum = dot(t.rgb, vec3(0.2126, 0.7152, 0.0722));
        float core = smoothstep(0.5, 0.95, lum);
        float idx = cellIdx(vLocal);
        float d = uOn - idx;
        float on = clamp(d, 0.0, 1.0);
        if (d > 0.0 && d < 1.0) on *= step(0.45, fract(sin(floor(uTime * 24.0) * 12.9 + idx * 7.1) * 43758.5));
        if (abs(idx - uBuzz) < 0.5) on *= 1.0 - uBuzzAmt;
        vec3 c = t.rgb * (0.8 + 1.5 * core);
        c = mix(c, uTint * lum * 2.6, uTintAmt * 0.72 * (1.0 - core));
        c *= mix(0.04, 1.0, on) * uDim;
        c = mix(c, uFogColor, fogAmt(0.42) * 0.9);
        float a = t.a > 0.985 ? 1.0 : t.a * on;
        gl_FragColor = vec4(c, a);
        ${OUT}
      }`,
  });
  const signGroup = new THREE.Group();
  // a free-standing tower in the street, its top letters rising out of frame above the ring
  signGroup.position.set(0, 6.3, -16);
  const sign = reflectable(new THREE.Mesh(new THREE.PlaneGeometry(SIGN.w, SIGN.h), signMat));
  sign.renderOrder = 2;
  signGroup.add(sign);
  const casingMat = new THREE.MeshStandardMaterial({ color: 0x0c0e14, metalness: 0.6, roughness: 0.45 });
  for (const col of SIGN_COLS) {
    const n = col.chars.length, w = col.x1 - col.x0, h = col.cell * n;
    const box = reflectable(new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.5), casingMat));
    box.position.set((col.x0 + col.x1) / 2, col.top - h / 2, -0.27);
    signGroup.add(box);
    // steel post down to the street
    const postH = col.top - h - (F - 6.3);
    const post = reflectable(new THREE.Mesh(new THREE.BoxGeometry(Math.min(0.5, w * 0.22), postH, 0.4), casingMat));
    post.position.set((col.x0 + col.x1) / 2, col.top - h - postH / 2, -0.27);
    signGroup.add(post);
  }
  scene.add(signGroup);

  // Projecting street signs on both walls
  const ssTex = streetSignTexture(small ? 0.5 : 1);
  const ssEdge = new THREE.MeshStandardMaterial({ color: 0x101219, metalness: 0.5, roughness: 0.5 });
  const streetSigns = [];
  const signSpots = [[-1, -17, 7.2], [1, -12, 8.4], [-1, -4, 6.0], [1, 3, 6.6], [-1, 11, 8.6], [1, 19, 7.0], [-1, 27, 6.4], [1, 34, 7.6]].slice(0, Q.signs);
  signSpots.forEach(([side, z, y], i) => {
    const u = { map: { value: ssTex }, uSlot: { value: i }, uFlick: { value: 1 }, ...G };
    const mat = new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: /* glsl */`
        varying vec2 vUv; varying float vFogDepth;
        void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vFogDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`
        uniform sampler2D map; uniform float uSlot; uniform float uFlick; uniform vec3 uTint; uniform float uTintAmt;
        ${FOG_PARS}
        varying vec2 vUv;
        void main() {
          vec3 t = texture2D(map, vec2((uSlot + vUv.x) / 8.0, vUv.y)).rgb;
          float lum = dot(t, vec3(0.2126, 0.7152, 0.0722));
          float core = smoothstep(0.55, 0.95, lum);
          vec3 c = t * (1.0 + 2.6 * core);
          c = mix(c, uTint * lum * 2.2, uTintAmt * 0.55 * (1.0 - core));
          c *= uFlick * uDim;
          c = mix(c, uFogColor, fogAmt(0.8));
          gl_FragColor = vec4(c, 1.0);
          ${OUT}
        }`,
    });
    const m = reflectable(new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.2, 0.24), [ssEdge, ssEdge, ssEdge, ssEdge, mat, mat]));
    m.position.set(side * 16.25, F + y, z);
    scene.add(m);
    streetSigns.push({ u, seed: i * 1.7, next: 2 + Math.random() * 6, t: 0 });
  });

  /* ---------------- Neon bokeh at three depths ---------------- */
  // weighted toward sodium and warm neon, with a few cold signs for contrast
const PALETTE = ['#ffb347', '#ffb347', '#ffd36b', '#ff8a3d', '#ff3f86', '#ff4a3d', '#33e2ff', '#c69bff'].map(c => new THREE.Color(c));
  const SODIUM = new THREE.Color('#ffae4a');
  const bokehVert = /* glsl */`
    attribute vec3 aCenter; attribute vec4 aData; attribute vec3 aColor;
    uniform float uTime; uniform vec2 uMouse; uniform float uPar;
    varying vec2 vUv; varying vec3 vColor; varying float vTintMix; varying float vI; varying float vFogDepth;
    void main() {
      vUv = position.xy + 0.5;
      vColor = aColor; vTintMix = aData.y;
      vec3 c = aCenter + vec3(sin(uTime * 0.13 + aData.w * 6.0) * 0.35, cos(uTime * 0.11 + aData.w * 9.0) * 0.25, 0.0);
      vec4 mv = modelViewMatrix * vec4(c, 1.0);
      mv.xy += uMouse * uPar * aData.z;
      vFogDepth = -mv.z;
      vI = 0.78 + 0.22 * sin(uTime * (0.6 + aData.w) + aData.w * 30.0);
      mv.xy += position.xy * aData.x;
      gl_Position = projectionMatrix * mv;
    }`;
  const bokehFrag = /* glsl */`
    uniform vec3 uTint; uniform float uTintAmt; uniform float uGain;
    ${FOG_PARS}
    varying vec2 vUv; varying vec3 vColor; varying float vTintMix; varying float vI;
    void main() {
      vec2 q = vUv * 2.0 - 1.0; float d = length(q);
      float disc = smoothstep(1.0, 0.84, d);
      float rim = smoothstep(0.55, 0.95, d) * disc;
      float a = disc * (0.5 + 0.5 * rim);
      vec3 col = mix(vColor, uTint, uTintAmt * vTintMix) * vI * uGain;
      col *= a * uDim * (1.0 - fogAmt(0.6));
      gl_FragColor = vec4(col, 1.0);
      ${OUT}
    }`;
  function bokehMesh(items, gain, par, layered) {
    const n = items.length;
    const pos = new Float32Array(n * 12), center = new Float32Array(n * 12), data = new Float32Array(n * 16), color = new Float32Array(n * 12);
    const idx = [];
    items.forEach((it, i) => {
      const corners = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
      corners.forEach(([x, y], k) => {
        const v = i * 4 + k;
        pos.set([x, y, 0], v * 3);
        center.set(it.p, v * 3);
        data.set([it.size, it.tint, it.depth, it.phase], v * 4);
        color.set([it.c.r * it.gain, it.c.g * it.gain, it.c.b * it.gain], v * 3);
      });
      const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aCenter', new THREE.BufferAttribute(center, 3));
    geo.setAttribute('aData', new THREE.BufferAttribute(data, 4));
    geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...G, uGain: { value: gain }, uPar: { value: par } },
      vertexShader: bokehVert, fragmentShader: bokehFrag,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    if (layered) reflectable(m);
    return m;
  }
  {
    const r = rng(21);
    const pick = () => PALETTE[Math.floor(r() * PALETTE.length)];
    const far = [], mid = [], near = [];
    // far lights hug the shop fronts on both walls and the end of the street, not the open sky
    for (let i = 0; i < Q.far; i++) {
      const wall = r() < 0.72;
      const side = r() < 0.5 ? -1 : 1;
      const p = wall ? [side * (11.5 + r() * 5), F + 1.5 + r() * 15, -22 + r() * 40] : [(r() - 0.5) * 26, F + 1 + r() * 9, -23 + r() * 4];
      far.push({ p, size: 0.25 + r() * 0.6, tint: 0.4 + r() * 0.6, depth: 0.15, phase: r(), c: pick(), gain: 0.7 + r() * 1.1 });
    }
    for (let z = -18; z <= 40; z += 9.5) for (const side of [-1, 1]) far.push({ p: [side * 16.6, F + 5.4, z + side * 2], size: 0.72, tint: 0.25, depth: 0.15, phase: r(), c: SODIUM, gain: 1.7 });
    for (let i = 0; i < Q.mid; i++) mid.push({ p: [(r() - 0.5) * 26, F + 0.6 + r() * 8, -12 + r() * 44], size: 0.07 + r() * 0.2, tint: 0.6 + r() * 0.4, depth: 0.4, phase: r(), c: pick(), gain: 1.2 + r() * 1.6 });
    // a few soft discs right in front of the lens, kept to the edges of frame
    for (let i = 0; i < Q.near; i++) { const sx = r() < 0.5 ? -1 : 1; near.push({ p: [sx * (1.5 + r() * 1.6), (r() - 0.5) * 2.6, -1.8 - r() * 2.2], size: 0.08 + r() * 0.22, tint: 0.7, depth: 1.0, phase: r(), c: pick(), gain: 0.1 + r() * 0.14 }); }
    scene.add(bokehMesh(far, 1, 0.5, true));
    scene.add(bokehMesh(mid, 1, 0.9, true));
    const nearMesh = bokehMesh(near, 1, 0.35, false);
    nearMesh.material.depthTest = false;
    nearMesh.renderOrder = 10;
    camera.add(nearMesh);
  }

  /* ---------------- Rain ---------------- */
  const rainU = { uCam: { value: new THREE.Vector3() }, uRain: { value: 1 }, ...G };
  {
    const n = Q.rain, r = rng(33);
    const pos = new Float32Array(n * 12), seed = new Float32Array(n * 16), idx = [];
    for (let i = 0; i < n; i++) {
      const s = [r(), r(), r(), r()];
      [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]].forEach(([x, y], k) => { pos.set([x, y, 0], (i * 4 + k) * 3); seed.set(s, (i * 4 + k) * 4); });
      const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      uniforms: rainU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        attribute vec4 aSeed; uniform float uTime; uniform vec3 uCam;
        varying vec2 vUv; varying float vFogDepth; varying float vA;
        void main() {
          vUv = position.xy;
          vec3 box = vec3(34.0, 20.0, 42.0);
          float sp = mix(10.0, 15.0, aSeed.z);
          vec3 w;
          w.x = uCam.x + mod(aSeed.x * box.x - uCam.x + box.x * 0.5, box.x) - box.x * 0.5;
          w.z = uCam.z + mod(aSeed.y * box.z - uCam.z + box.z * 0.8, box.z) - box.z * 0.8;
          w.y = ${F.toFixed(2)} + fract(aSeed.w - uTime * sp / box.y) * box.y;
          vec4 mv = viewMatrix * vec4(w, 1.0);
          float len = mix(0.35, 0.7, aSeed.z);
          mv.x += position.x * 0.012 * (1.0 + 0.04 * -mv.z);
          mv.y += position.y * len;
          vFogDepth = -mv.z;
          vA = mix(0.25, 1.0, aSeed.z) * smoothstep(0.4, 2.5, -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uTint; uniform float uTintAmt; uniform float uRain;
        ${FOG_PARS}
        varying vec2 vUv; varying float vA;
        void main() {
          float a = (1.0 - abs(vUv.x) * 2.0) * smoothstep(0.0, 0.4, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
          vec3 col = mix(vec3(0.55, 0.64, 0.8), uTint, 0.25 + 0.4 * uTintAmt) * 0.16;
          gl_FragColor = vec4(col * a * vA * uRain * uDim * (1.0 - fogAmt(0.7)), 1.0);
          ${OUT}
        }`,
    });
    const rain = new THREE.Mesh(geo, mat);
    rain.frustumCulled = false;
    rain.renderOrder = 5;
    scene.add(rain);
  }

  /* ---------------- Mist banks ---------------- */
  const mistU = { uNoise: { value: noiseTex }, uMist: { value: 1 }, ...G };
  {
    const spots = [[0, F + 1.4, 9, 30, 6], [-4, F + 2.4, -6, 30, 8], [5, F + 1.2, -15, 28, 6], [0, F + 3.2, 24, 34, 9]].slice(0, Q.mist);
    const mat = new THREE.ShaderMaterial({
      uniforms: mistU, transparent: true, depthWrite: false,
      vertexShader: /* glsl */`
        varying vec2 vUv; varying vec2 vSeed; varying float vFogDepth;
        void main() {
          vUv = position.xy + 0.5;
          vec4 wc = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vSeed = wc.xz * 0.05;
          vec4 mv = viewMatrix * wc;
          mv.xy += position.xy * vec2(modelMatrix[0][0], modelMatrix[1][1]);
          vFogDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D uNoise; uniform float uTime; uniform vec3 uTint; uniform float uTintAmt; uniform float uMist;
        ${FOG_PARS}
        varying vec2 vUv; varying vec2 vSeed;
        void main() {
          vec2 p = vUv * vec2(2.2, 0.7) + vSeed;
          float n = texture2D(uNoise, p + vec2(uTime * 0.012, 0.0)).a;
          n = n * 0.65 + texture2D(uNoise, p * 2.1 - vec2(uTime * 0.02, uTime * 0.004)).a * 0.35;
          float edge = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
          float a = smoothstep(0.35, 0.85, n) * edge * 0.26 * uMist;
          vec3 col = mix(uFogColor * 3.2 + vec3(0.02, 0.025, 0.035), uTint * 0.22, 0.3 + 0.3 * uTintAmt) * uDim;
          gl_FragColor = vec4(col, a);
          ${OUT}
        }`,
    });
    for (const [x, y, z, w, h] of spots) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      m.position.set(x, y, z); m.scale.set(w, h, 1);
      m.frustumCulled = false; m.renderOrder = 6;
      scene.add(m);
    }
  }

  /* ================================================================ */
  /* Ring of lightboxes                                               */
  /* ================================================================ */
  const ringGroup = new THREE.Group();
  scene.add(ringGroup);
  const frameGeo = new RoundedBoxGeometry(W + 0.2, H + 0.2, 0.1, 2, 0.035);
  const photoGeo = new THREE.PlaneGeometry(W, H);
  const glowGeo = new THREE.PlaneGeometry(W * 1.9, H * 1.55);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x15171d, metalness: 0.85, roughness: 0.3 });
  const blank = new THREE.DataTexture(new Uint8Array([10, 14, 23, 255]), 1, 1);
  blank.needsUpdate = true;

  const photoVert = /* glsl */`
    varying vec2 vUv; varying float vFogDepth;
    void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vFogDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const photoFrag = /* glsl */`
    uniform sampler2D map; uniform float uHas; uniform float uFocus; uniform float uLoad; uniform float uPower; uniform vec3 uTint; uniform float uTintAmt;
    ${FOG_PARS}
    varying vec2 vUv;
    void main() {
      vec3 tex = texture2D(map, vUv).rgb;
      float l = dot(tex, vec3(0.2126, 0.7152, 0.0722));
      vec3 c = mix(vec3(l), tex, mix(0.3, 1.0, uFocus));
      c *= mix(0.2, 1.12, uFocus);
      c = mix(c * vec3(0.78, 0.86, 1.08), c, uFocus);
      float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
      vec3 empty = vec3(0.012, 0.014, 0.022) + (1.0 - smoothstep(0.0, 0.007, edge)) * vec3(0.4, 0.2, 0.06);
      c = mix(empty, c, uLoad * uHas);
      vec3 leak = mix(vec3(1.0, 0.82, 0.6), uTint, 0.35 + 0.5 * uTintAmt);
      c += leak * (1.0 - smoothstep(0.0, 0.045, edge)) * 0.22 * uFocus;
      c *= uPower * uDim;
      c = mix(c, uFogColor, fogAmt(1.0) * 0.75);
      gl_FragColor = vec4(c, 1.0);
      ${OUT}
    }`;
  const glowFrag = /* glsl */`
    uniform float uFocus; uniform float uPower; uniform vec3 uTint; uniform float uTintAmt;
    ${FOG_PARS}
    varying vec2 vUv;
    void main() {
      vec2 q = (vUv - 0.5) * vec2(1.9 * 2.56, 1.55 * 3.2);
      vec2 b = abs(q) - vec2(1.28, 1.6);
      float d = length(max(b, 0.0));
      float g = exp(-d * 4.2);
      vec3 col = mix(vec3(1.0, 0.72, 0.42), uTint, 0.4 + 0.5 * uTintAmt);
      col *= g * (0.05 + 0.42 * uFocus) * uPower * uDim * (1.0 - fogAmt(1.0));
      gl_FragColor = vec4(col, 1.0);
      ${OUT}
    }`;

  const panels = [];
  for (let s = 0; s < POOL; s++) {
    const u = { map: { value: blank }, uHas: { value: 0 }, uFocus: { value: 0 }, uLoad: { value: 0 }, uPower: { value: 0 }, ...G };
    const pm = new THREE.ShaderMaterial({ uniforms: u, vertexShader: photoVert, fragmentShader: photoFrag });
    const gm = new THREE.ShaderMaterial({ uniforms: u, vertexShader: photoVert, fragmentShader: glowFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const group = new THREE.Group();
    const frame = reflectable(new THREE.Mesh(frameGeo, frameMat));
    const front = reflectable(new THREE.Mesh(photoGeo, pm)); front.position.z = 0.052;
    const back = reflectable(new THREE.Mesh(photoGeo, pm)); back.position.z = -0.052; back.rotation.y = Math.PI;
    const glow = reflectable(new THREE.Mesh(glowGeo, gm)); glow.renderOrder = 3;
    front.userData.slot = back.userData.slot = s;
    group.add(glow, frame, front, back);
    ringGroup.add(group);
    panels.push({ group, front, back, u, photo: 0, loadT: -1, pw: 0, pwT: -1, seed: Math.random() * 10 });
  }

  /* Textures, cached by photo */
  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  const cache = new Map();
  function loadTex(url, cb) {
    let e = cache.get(url);
    if (e && e.state !== 'loading') { cb(e.tex); return; }
    if (e) { e.waiters.push(cb); return; }
    e = { tex: null, state: 'loading', waiters: [cb] };
    cache.set(url, e);
    texLoader.load(url, tex => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
      e.tex = tex; e.state = 'done';
      e.waiters.splice(0).forEach(fn => fn(tex));
    }, undefined, () => { e.state = 'error'; e.waiters.splice(0).forEach(fn => fn(null)); });
  }
  const ringUrl = p => img.ring(p, small);

  const S = {
    rot: 0, vel: 0, target: 0,
    dragging: false, dragX: 0, dragRot: 0, lastX: 0, lastT: 0,
    hold: false, paused: false, idle: 0, autoSpeed: 0, auto: false,
    radPerPx: 0.004, userMoved: false,
  };
  let mode = 'user', scrubX = 0, gapTarget = 0;
  let list = [], N = 1, M = 1, SLOT = 1, R = 7, Rt = 7;
  let firstSet = true, generation = 0, swap = null, powerGate = reduced, front = -1, loadedCount = 0;

  const focusAngle = () => (mode === 'scrub' ? Math.PI : 0);
  const frontSlot = () => Math.round((S.rot + focusAngle()) / SLOT);
  const frontIndex = () => mod(frontSlot(), N);

  function applySet(next, startIndex) {
    generation++;
    const gen = generation;
    list = next; N = list.length;
    M = N * Math.ceil(14 / N);
    SLOT = TAU / M;
    Rt = (M * PITCH) / TAU;
    if (firstSet) { R = Rt; firstSet = false; }
    S.rot = startIndex * SLOT - focusAngle();
    S.target = S.rot; S.vel = 0; S.auto = false; S.autoSpeed = 0;
    gapTarget = S.rot + SLOT / 2;
    loadedCount = 0;
    const order = [];
    for (let s = 0; s < M; s++) {
      const p = panels[s];
      p.photo = s % N;
      p.u.map.value = blank; p.u.uHas.value = 0; p.u.uLoad.value = 0; p.loadT = -1;
      const a = Math.abs(wrapPi(s * SLOT - S.rot - focusAngle()));
      p.pw = 0; p.pwT = -(a * 0.22 + Math.random() * 0.12);
      order.push([a, s]);
    }
    for (let s = M; s < POOL; s++) panels[s].group.visible = false;
    order.sort((x, y) => x[0] - y[0]);
    const seen = new Set();
    order.forEach(([, s]) => {
      const i = panels[s].photo;
      if (seen.has(i)) return;
      seen.add(i);
      loadTex(ringUrl(list[i]), tex => {
        if (gen !== generation) return;
        for (let k = 0; k < M; k++) {
          const p = panels[k];
          if (p.photo !== i) continue;
          if (tex) { p.u.map.value = tex; p.u.uHas.value = 1; }
          if (reduced) p.u.uLoad.value = 1; else p.loadT = 0;
        }
        loadedCount++;
        if (onProgress) onProgress(loadedCount, N);
        invalidate();
      });
    });
    front = -1;
    invalidate();
  }

  const ring = {
    setPhotos(next, startIndex = 0, animate = true) {
      if (!animate || reduced || !panels.some(p => p.pw > 0.01)) { swap = null; applySet(next, startIndex); return; }
      swap = { t: 0, next, startIndex };
      kick();
    },
    get list() { return list; },
    front: frontIndex,
    settled: () => Math.abs(S.rot - (frontSlot() * SLOT - focusAngle())) < SLOT * 0.3,
    loaded: () => loadedCount,
    step(d) {
      touch();
      const base = !S.auto && Math.abs(S.target - S.rot) > 1e-3 ? Math.round(S.target / SLOT) : frontSlot();
      S.auto = false; S.autoSpeed = 0;
      S.target = (base + d) * SLOT;
    },
    goTo(i, user) {
      if (user) touch(); else { S.idle = 0; kick(); }
      S.auto = false; S.autoSpeed = 0;
      const cur = frontSlot();
      let delta = mod(i - mod(cur, N), N);
      if (delta > N / 2) delta -= N;
      S.target = (cur + delta) * SLOT;
      if (reduced && !user) { S.rot = S.target; S.vel = 0; }
    },
    dragStart(x) { touch(); S.dragging = true; S.auto = false; S.autoSpeed = 0; S.dragX = x; S.dragRot = S.rot; S.lastX = x; S.lastT = performance.now(); S.vel = 0; },
    dragMove(x) {
      const now = performance.now();
      S.rot = S.dragRot - (x - S.dragX) * S.radPerPx;
      const v = -(x - S.lastX) * S.radPerPx / (Math.max(1, now - S.lastT) / 1000);
      S.vel = S.vel * 0.7 + v * 0.3;
      S.lastX = x; S.lastT = now; S.idle = 0;
      kick();
    },
    dragEnd() {
      S.dragging = false;
      if (performance.now() - S.lastT > 120) S.vel = 0;
      const v = THREE.MathUtils.clamp(S.vel, -6, 6);
      S.target = Math.round((S.rot + v * 0.32) / SLOT) * SLOT;
      S.vel = v; S.idle = 0;
      kick();
    },
    pick(cx, cy) {
      ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const meshes = [];
      for (let s = 0; s < M; s++) meshes.push(panels[s].front, panels[s].back);
      const hits = raycaster.intersectObjects(meshes, false);
      return hits.length ? panels[hits[0].object.userData.slot].photo : null;
    },
    hold(on) { S.hold = on; S.idle = 0; kick(); },
    pause(on) { S.paused = on; if (!on) S.idle = 0; kick(); },
    setMode(m, x = 0) {
      if (m === 'gap' && mode !== 'gap') gapTarget = (Math.round(S.rot / SLOT - 0.5) + 0.5) * SLOT;
      if (m !== mode) kick();
      mode = m; scrubX = x;
    },
    isCached: p => { const e = cache.get(ringUrl(p)); return !!e && e.state === 'done'; },
    prefetch(photos) { photos.forEach(p => loadTex(ringUrl(p), () => {})); },
    url: ringUrl,
  };
  const touch = () => { S.idle = 0; S.userMoved = true; kick(); };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  /* ================================================================ */
  /* The framed print, carried by the camera into the prints chapter  */
  /* ================================================================ */
  const printRoot = new THREE.Group();
  printRoot.visible = false;
  camera.add(printRoot);
  const tilt = new THREE.Group();
  printRoot.add(tilt);
  const PW = 0.8, PH = 1.0;
  const paperW = 0.92, paperH = 1.12, winW = 1.0, winH = 1.2, matW = 1.32, matH = 1.52, mould = 0.075;
  const wood = woodTexture();
  const fibre = fibreTexture();
  const mouldMat = new THREE.MeshStandardMaterial({ color: 0xc9a77c, map: wood, roughness: 0.55, metalness: 0.0 });
  const framed = new THREE.Group();
  {
    const outerW = matW + mould * 2, outerH = matH + mould * 2;
    const bars = [
      [outerW, mould, 0, (matH + mould) / 2], [outerW, mould, 0, -(matH + mould) / 2],
      [mould, matH, -(matW + mould) / 2, 0], [mould, matH, (matW + mould) / 2, 0],
    ];
    for (const [w, h, x, y] of bars) {
      const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.09, 2, 0.012), mouldMat);
      b.position.set(x, y, 0.02);
      framed.add(b);
    }
    const shape = new THREE.Shape();
    shape.moveTo(-matW / 2, -matH / 2); shape.lineTo(matW / 2, -matH / 2); shape.lineTo(matW / 2, matH / 2); shape.lineTo(-matW / 2, matH / 2); shape.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-winW / 2, -winH / 2); hole.lineTo(-winW / 2, winH / 2); hole.lineTo(winW / 2, winH / 2); hole.lineTo(winW / 2, -winH / 2); hole.closePath();
    shape.holes.push(hole);
    const mat = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color: 0xf0ebe2, roughness: 0.92 }));
    mat.position.z = 0.004;
    const bevelMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f2, roughness: 0.8 });
    for (const [w, h, x, y] of [[winW, 0.012, 0, winH / 2], [winW, 0.012, 0, -winH / 2], [0.012, winH, -winW / 2, 0], [0.012, winH, winW / 2, 0]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.008), bevelMat);
      b.position.set(x, y, 0.002);
      framed.add(b);
    }
    const backing = new THREE.Mesh(new THREE.PlaneGeometry(matW, matH), new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.95 }));
    backing.position.z = -0.02;
    framed.add(mat, backing);
  }
  tilt.add(framed);
  const shadowTex = (() => {
    const [c, g] = canvas2d(128, 128);
    const grd = g.createRadialGradient(64, 64, 10, 64, 64, 64);
    grd.addColorStop(0, 'rgba(0,0,0,0.75)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.7), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, fog: false }));
  shadow.position.set(0.04, -0.06, -0.09);
  tilt.add(shadow);
  const paperMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f2ee, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(paperW, paperH), paperMat);
  paper.position.z = -0.012;
  tilt.add(paper);
  const photoMats = [0, 1].map(() => new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0 }));
  const prints = photoMats.map(m => { const p = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), m); p.position.z = -0.011; tilt.add(p); return { mesh: p, t: 1, dir: 0 }; });
  let printActive = 0;
  const printState = { size: 'l', paper: 'baryta', frame: 'none', photoId: null, scale: 1, scaleT: 1, wob: 0, slot: null, vis: 0, visT: 0, wasVisible: false, finish: 0 };
  const PAPERS = {
    baryta: { color: 0xf4f2ee, roughness: 0.42, clearcoat: 1, cr: 0.06, bump: null, photo: 0xffffff, sheen: 0 },
    matt: { color: 0xf2f0ea, roughness: 0.96, clearcoat: 0, cr: 0.5, bump: null, photo: 0xf2f0ec, sheen: 0 },
    washi: { color: 0xefe4cf, roughness: 0.9, clearcoat: 0, cr: 0.5, bump: fibre, photo: 0xf6e8cc, sheen: 0.6 },
  };
  function applyPaper(id) {
    const P = PAPERS[id] || PAPERS.baryta;
    for (const m of [paperMat, ...photoMats]) {
      m.roughness = P.roughness; m.clearcoat = P.clearcoat; m.clearcoatRoughness = P.cr;
      m.sheen = P.sheen; m.sheenColor.set(0xfff1d6); m.sheenRoughness = 0.6;
      if (m.bumpMap !== P.bump) { m.bumpMap = P.bump; m.bumpScale = 1.2; m.needsUpdate = true; }
    }
    paperMat.color.set(P.color);
    photoMats.forEach(m => m.color.set(P.photo));
  }
  const print = {
    set({ photo, size, paper: pp, frame }) {
      const wasPaper = printState.paper, wasFrame = printState.frame;
      printState.size = size; printState.paper = pp; printState.frame = frame;
      // an unframed sheet is smaller than a framed one, so it is drawn larger to fill the same slot
      printState.scaleT = ({ s: 0.8, m: 0.9, l: 1 }[size] || 1) * (frame === 'none' ? 1.34 : 1);
      if (pp !== wasPaper) { applyPaper(pp); printState.wob = 1; }
      if (frame !== wasFrame) {
        framed.visible = frame !== 'none';
        shadow.visible = frame === 'none';
        mouldMat.color.set(frame === 'ash' ? 0x1d1b1e : 0xc9a77c);
        mouldMat.roughness = frame === 'ash' ? 0.42 : 0.6;
        printState.wob = 1;
      }
      if (photo && photo.id !== printState.photoId) {
        printState.photoId = photo.id;
        loadTex(img.crop(photo, 640, 800), tex => {
          if (printState.photoId !== photo.id || !tex) return;
          const out = prints[printActive];
          printActive = 1 - printActive;
          const inn = prints[printActive];
          inn.mesh.material.map = tex; inn.mesh.material.needsUpdate = true;
          inn.t = 0; inn.dir = 1; out.t = 0; out.dir = -1;
          if (reduced || printState.vis < 0.05) { inn.t = 1; out.t = 1; }
          invalidate();
        });
      }
      invalidate();
    },
    setSlot(el) { printState.slot = el; },
  };
  applyPaper('baryta');
  framed.visible = false;

  // Lights for the print and the lightbox frames, travelling with the camera
  const key = new THREE.DirectionalLight(0xfff0da, 1.6);
  key.position.set(-1.6, 2.2, 1.2);
  const keyTarget = new THREE.Object3D(); keyTarget.position.set(0, 0, -3.2);
  key.target = keyTarget;
  const rim = new THREE.PointLight(0xffb347, 5, 7, 1.6);
  rim.position.set(1.8, -0.6, -2.0);
  camera.add(key, keyTarget, rim);
  scene.add(new THREE.AmbientLight(0xb8c4e0, 0.18));

  /* ================================================================ */
  /* Rendering                                                         */
  /* ================================================================ */
  let composer = null, bloom = null;
  if (useComposer) {
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.55, 0.82);
    composer.addPass(bloom);
    composer.addPass(new EdgePass());
    composer.addPass(new OutputPass());
  }

  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  let vw = 1, vh = 1;
  function resize() {
    const w = innerWidth, h = innerHeight;
    if (!w || !h) return;
    vw = w; vh = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); }
    const rw = Math.max(64, Math.round(w * dpr * Q.refl)), rh = Math.max(64, Math.round(h * dpr * Q.refl));
    reflRT.setSize(rw, rh);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 52 : 40;
    camera.updateProjectionMatrix();
    // a panel's width in pixels sets how far one pixel of drag turns the ring
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = Math.max(4, cur.cam.distanceTo(tmp.set(0, 0, R)));
    const panelPx = (W / (2 * d * t * camera.aspect)) * w;
    S.radPerPx = SLOT / Math.max(panelPx, 80);
    invalidate();
  }
  const tmp = new THREE.Vector3();

  /* Cinematic state: targets from the scroll director, damped every frame */
  const mk = () => ({ cam: new THREE.Vector3(0, 0.6, 16), look: new THREE.Vector3(0, 0, 0), tint: new THREE.Color('#f2a33a'), tintAmt: 0.15, dim: 1, part: 0, fog: 0.024, rain: 1, mist: 1, print: 0 });
  const cur = mk(), tgt = mk();
  const pointer = new THREE.Vector2(), pointerT = new THREE.Vector2();
  let veil = 0, introT = reduced ? 1 : -1, introFrom = null;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), right = new THREE.Vector3(), upv = new THREE.Vector3();

  function setTarget(t) {
    if (t.cam) tgt.cam.copy(t.cam);
    if (t.look) tgt.look.copy(t.look);
    if (t.tint) tgt.tint.copy(t.tint);
    for (const k of ['tintAmt', 'dim', 'part', 'fog', 'rain', 'mist', 'print']) if (t[k] !== undefined) tgt[k] = t[k];
    if (t.snap || reduced) { cur.cam.copy(tgt.cam); cur.look.copy(tgt.look); cur.tint.copy(tgt.tint); for (const k of ['tintAmt', 'dim', 'part', 'fog', 'rain', 'mist', 'print']) cur[k] = tgt[k]; }
    invalidate();
  }

  // Ready-made camera poses, fitted to the viewport
  const poses = {
    hero() {
      const a = vw / vh, t = Math.tan(THREE.MathUtils.degToRad((a < 0.9 ? 52 : 40) / 2));
      // low, wet-street angle: the lit panel fills the middle, the name tower rises behind it
      let d, ly;
      if (a >= 0.9) { d = H / (0.45 * 2 * t); ly = a > 1.9 ? 1.95 : 1.75; }
      else { d = Math.max(W / (0.62 * 2 * t * a), H / (0.36 * 2 * t)); ly = -0.5; }
      return { cam: new THREE.Vector3(0, 0.45, Rt + d), look: new THREE.Vector3(0, ly, 0) };
    },
    inside(p, k = 0) {
      const a = vw / vh, t = Math.tan(THREE.MathUtils.degToRad((a < 0.9 ? 52 : 40) / 2));
      const D = (a < 0.9 ? 8.4 : 7.3) + (1 - p) * 1.1;
      const cam = new THREE.Vector3(a < 0.9 ? 0 : -0.7 + Math.sin(k * 1.7) * 0.35, 0.18 + (k % 2) * 0.18, -Rt + D);
      const look = new THREE.Vector3(0, 0, -Rt);
      if (a >= 0.9) { look.x -= 0.3 * D * t * a; look.y -= 0.06 * D * t; }
      else { look.y -= 0.27 * D * t; }
      return { cam, look };
    },
    radius: () => Rt,
  };

  /* ---------------- Frame loop ---------------- */
  let running = false, last = performance.now(), dirty = true, frameNo = 0, perf = { n: 0, ms: 0, at: 0 };
  let buzzT = 3, slowAvg = 0;
  function invalidate() { dirty = true; kick(); }
  function kick() { if (!running && !document.hidden && (veil < 0.985 || dirty)) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', kick);

  function damp(a, b, l, dt) { return a + (b - a) * (1 - Math.exp(-l * dt)); }

  function frame(now) {
    if (document.hidden) { running = false; return; }
    // normal devices clamp hitches to 50 ms; a very slow renderer (software GL) takes bigger steps so it still converges
    const raw = Math.max(0, (now - last) / 1000);
    slowAvg = slowAvg * 0.8 + Math.min(raw, 2) * 0.2;
    const dt = Math.min(slowAvg > 0.15 ? 0.5 : 0.05, raw);
    last = now;
    frameNo++;
    if (!reduced) G.uTime.value += dt;

    // smooth every cue toward the director's target
    const L = reduced ? 1000 : 2.4;
    cur.cam.x = damp(cur.cam.x, tgt.cam.x, L, dt); cur.cam.y = damp(cur.cam.y, tgt.cam.y, L, dt); cur.cam.z = damp(cur.cam.z, tgt.cam.z, L, dt);
    cur.look.x = damp(cur.look.x, tgt.look.x, L, dt); cur.look.y = damp(cur.look.y, tgt.look.y, L, dt); cur.look.z = damp(cur.look.z, tgt.look.z, L, dt);
    cur.tint.lerp(tgt.tint, 1 - Math.exp(-(reduced ? 1000 : 1.6) * dt));
    for (const k of ['tintAmt', 'dim', 'part', 'fog', 'rain', 'mist']) cur[k] = damp(cur[k], tgt[k], reduced ? 1000 : 2, dt);
    pointer.x = damp(pointer.x, pointerT.x, 3, dt); pointer.y = damp(pointer.y, pointerT.y, 3, dt);
    R = damp(R, Rt, reduced ? 1000 : 2.2, dt);

    G.uTint.value.copy(cur.tint);
    G.uTintAmt.value = cur.tintAmt;
    G.uDim.value = cur.dim;
    G.uFogDensity.value = cur.fog;
    scene.fog.density = cur.fog;
    G.uMouse.value.copy(pointer);
    rainU.uRain.value = cur.rain;
    mistU.uMist.value = cur.mist;
    wallMat.color.setScalar(0.5 * cur.dim); endMat.color.setScalar(0.38 * cur.dim);
    rim.color.copy(cur.tint);

    // camera: intro push-in, then the director's pose plus a little cursor parallax
    camPos.copy(cur.cam); camLook.copy(cur.look);
    if (introT >= 0 && introT < 1) {
      introT = Math.min(1, introT + dt / 2.6);
      const e = easeIO(introT);
      if (!introFrom) introFrom = { cam: cur.cam.clone().add(new THREE.Vector3(0.6, -2.3, 15)), look: cur.look.clone().add(new THREE.Vector3(0, -1.2, 0)) };
      camPos.lerpVectors(introFrom.cam, cur.cam, e);
      camLook.lerpVectors(introFrom.look, cur.look, e);
      renderer.toneMappingExposure = 0.35 + 0.65 * smooth(0, 0.55, introT);
      signU.uOn.value = smooth(0.12, 0.72, introT) * 13.4;
      if (introT > 0.3) powerGate = true;
    } else if (introT < 0) {
      renderer.toneMappingExposure = 0.35;
    } else {
      renderer.toneMappingExposure = 1;
      signU.uOn.value = 13.5;
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    if (!reduced) {
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      upv.setFromMatrixColumn(camera.matrixWorld, 1);
      camera.position.addScaledVector(right, pointer.x * 0.22).addScaledVector(upv, -pointer.y * 0.12);
      camera.lookAt(camLook);
    }
    camera.updateMatrixWorld();
    floorMat.uniforms.uCam.value.copy(camera.position);
    rainU.uCam.value.copy(camera.position);

    // sign buzz: now and then one cell stutters
    if (!reduced && introT >= 1) {
      buzzT -= dt;
      if (buzzT < 0) { signU.uBuzz.value = Math.floor(Math.random() * 13); buzzT = 4 + Math.random() * 7; }
      const b = buzzT > 3.6 ? Math.max(0, Math.sin(G.uTime.value * 70) > 0.2 ? 0.85 : 0) : 0;
      signU.uBuzzAmt.value = b;
    }
    for (const s of streetSigns) {
      if (reduced) { s.u.uFlick.value = 1; continue; }
      s.next -= dt;
      if (s.next < 0) { s.t = 0.5; s.next = 3 + Math.random() * 9; }
      if (s.t > 0) { s.t -= dt; s.u.uFlick.value = Math.random() < 0.5 ? 0.2 : 1; } else s.u.uFlick.value = 1;
    }

    updateRing(dt);
    updatePrint(dt);

    // render: reflection pass, then the main chain (thinned out under a heavy veil)
    const skip = veil > 0.75 && frameNo % 2 === 1 && !dirty;
    if (!skip && (veil < 0.985 || dirty)) {
      if (cur.dim > 0.02 && veil < 0.9) renderReflection();
      if (composer) {
        bloom.strength = 0.6 * (0.6 + 0.4 * cur.dim);
        composer.render(dt);
      } else renderer.render(scene, camera);
      dirty = false;
      measure(now);
    }

    const animating = !reduced || swap || (introT >= 0 && introT < 1) || Math.abs(S.target - S.rot) > 1e-4 || panels.some(p => p.loadT >= 0 || (p.pwT < 0.4 && p.group.visible)) || printAnim;
    if (animating && veil < 0.985) requestAnimationFrame(frame);
    else running = false;
  }

  function renderReflection() {
    const p = camera.position;
    camera.getWorldDirection(tmp).add(p);
    reflCam.position.set(p.x, 2 * F - p.y, p.z);
    tmp.y = 2 * F - tmp.y;
    upv.set(0, 1, 0).applyQuaternion(camera.quaternion); upv.y = -upv.y;
    reflCam.up.copy(upv);
    reflCam.lookAt(tmp);
    reflCam.updateMatrixWorld();
    reflCam.projectionMatrix.copy(camera.projectionMatrix);
    reflCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    texMat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
    const printWas = printRoot.visible;
    printRoot.visible = false;
    renderer.setRenderTarget(reflRT);
    renderer.render(scene, reflCam);
    renderer.setRenderTarget(null);
    printRoot.visible = printWas;
  }

  // drop the pixel ratio if frames run long, never below 1
  function measure(now) {
    if (reduced) return;
    perf.n++; perf.ms += now - (perf.prev || now); perf.prev = now;
    if (perf.n >= 90) {
      const avg = perf.ms / perf.n;
      perf.n = 0; perf.ms = 0;
      if (avg > 26 && dpr > 1 && now - perf.at > 3000) { dpr = Math.max(1, dpr - 0.25); perf.at = now; resize(); }
    }
  }

  function updateRing(dt) {
    // power down the old set, then lay out and light the next one
    if (swap) {
      swap.t += dt;
      if (swap.t > 0.34) { const s = swap; swap = null; applySet(s.next, s.startIndex); }
    }
    S.idle += dt;
    if (mode === 'user') {
      const allowAuto = !reduced && !S.hold && !S.paused && !S.dragging && introT >= 1 && S.idle > 4.5;
      S.autoSpeed += ((allowAuto ? 0.055 : 0) - S.autoSpeed) * Math.min(1, dt * (allowAuto ? 0.6 : 6));
      if (S.dragging) S.auto = false;
      else if (allowAuto) { S.auto = true; S.rot += S.autoSpeed * dt; S.target = S.rot; S.vel = S.autoSpeed; }
      else {
        if (S.auto) { S.auto = false; S.target = Math.ceil(S.rot / SLOT - 0.02) * SLOT; }
        spring(dt, reduced ? 140 : 46);
      }
    } else {
      S.auto = false; S.autoSpeed = 0;
      if (mode === 'gap') S.target = gapTarget;
      else {
        const base = Math.floor(scrubX), f = scrubX - base;
        S.target = (base + smooth(0.2, 0.8, f)) * SLOT - Math.PI;
      }
      spring(dt, reduced ? 140 : 30);
    }

    const fa = focusAngle();
    const t = G.uTime.value;
    for (let s = 0; s < POOL; s++) {
      const p = panels[s];
      if (s >= M) { p.group.visible = false; continue; }
      p.group.visible = true;
      let th = wrapPi(s * SLOT - S.rot);
      const a = Math.abs(th);
      const push = cur.part * 0.16 * (1 - smooth(0.12, 1.3, a));
      th += Math.sign(th) * push;
      const bob = reduced ? 0 : Math.sin(t * 0.55 + p.seed) * 0.05;
      p.group.position.set(R * Math.sin(th), bob + cur.part * 0.25 * (1 - smooth(0.1, 0.9, a)), R * Math.cos(th));
      p.group.rotation.set(0, th, reduced ? 0 : Math.sin(t * 0.4 + p.seed * 2) * 0.006);
      const da = Math.abs(wrapPi(s * SLOT - S.rot - fa));
      p.u.uFocus.value = 1 - smooth(0, SLOT * 1.05, da);
      if (p.loadT >= 0) {
        p.loadT = Math.min(1, p.loadT + dt / 0.9);
        p.u.uLoad.value = easeOut(p.loadT);
        if (p.loadT >= 1) p.loadT = -2;
      }
      // lightbox power: off during a swap, fluorescent flicker when it comes on
      if (swap) p.pw = Math.max(0, p.pw - dt * 4.5);
      else if (powerGate) {
        p.pwT += dt;
        if (p.pwT < 0) p.pw = 0;
        else if (p.pwT < 0.32 && !reduced) p.pw = Math.sin((Math.floor(p.pwT * 26) + p.seed) * 91.7) > -0.1 ? 1 : 0.12;
        else p.pw = 1;
      }
      if (reduced && powerGate && !swap) p.pw = 1;
      p.u.uPower.value = p.pw;
    }
    ringGroup.position.y = 0;

    const fi = frontIndex();
    if (fi !== front) { front = fi; if (onFront) onFront(fi, list[fi]); }
  }
  function spring(dt, k) {
    const c = 2 * Math.sqrt(k), n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n;
    for (let i = 0; i < n; i++) { S.vel += (k * (S.target - S.rot) - c * S.vel) * h; S.rot += S.vel * h; }
    if (Math.abs(S.target - S.rot) < 1e-4 && Math.abs(S.vel) < 1e-3) { S.rot = S.target; S.vel = 0; }
  }

  let printAnim = false;
  const slotNdc = { x: 0, y: 0, h: 0, on: false };
  function updatePrint(dt) {
    printAnim = false;
    const el = printState.slot;
    if (el && tgt.print > 0) {
      const r = el.getBoundingClientRect();
      slotNdc.on = r.bottom > 0 && r.top < vh && r.width > 0;
      slotNdc.x = ((r.left + r.width / 2) / vw) * 2 - 1;
      slotNdc.y = -(((r.top + r.height / 2) / vh) * 2 - 1);
      slotNdc.h = r.height / vh;
    } else slotNdc.on = false;
    printState.visT = slotNdc.on ? tgt.print : 0;
    printState.vis = reduced ? printState.visT : damp(printState.vis, printState.visT, 3.2, dt);
    if (Math.abs(printState.vis - printState.visT) > 0.002) printAnim = true;
    printRoot.visible = printState.vis > 0.01;
    if (!printRoot.visible) {
      if (printState.wasVisible) { printState.wasVisible = false; }
      return;
    }
    if (!printState.wasVisible) {
      printState.wasVisible = true;
      // re-run the slide so the photo arrives with the frame
      const inn = prints[printActive];
      if (inn.mesh.material.map && !reduced) { inn.t = 0; inn.dir = 1; }
    }
    const dist = 3.2;
    const tn = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const halfH = dist * tn, halfW = halfH * camera.aspect;
    const slotH = slotNdc.h * 2 * halfH;
    printState.scale = reduced ? printState.scaleT : damp(printState.scale, printState.scaleT, 5, dt);
    if (Math.abs(printState.scale - printState.scaleT) > 0.001) printAnim = true;
    const base = slotH / 1.7;
    const e = easeOut(printState.vis);
    printRoot.position.set(slotNdc.x * halfW, slotNdc.y * halfH - (1 - e) * 0.6, -dist);
    printRoot.scale.setScalar(base * printState.scale);
    printRoot.rotation.set(0, 0, 0);
    // tactile: the print leans toward the cursor and shrugs when the paper or frame changes
    printState.wob = reduced ? 0 : Math.max(0, printState.wob - dt * 1.6);
    if (printState.wob > 0) printAnim = true;
    const w = Math.sin(printState.wob * 14) * printState.wob * 0.12;
    tilt.rotation.set(-pointer.y * 0.12 + (1 - e) * 0.5, pointer.x * 0.2 + w, 0);
    // photo slide: the new one glides in from the right and settles onto the paper
    for (const pr of prints) {
      if (pr.t < 1) { pr.t = reduced ? 1 : Math.min(1, pr.t + dt / 0.95); printAnim = true; }
      const k = easeIO(pr.t);
      const m = pr.mesh;
      if (pr.dir === 1) {
        m.position.set((1 - smooth(0, 0.7, pr.t)) * 1.1, 0, -0.011 + (1 - smooth(0.55, 1, pr.t)) * 0.14);
        m.material.opacity = smooth(0, 0.35, pr.t);
        m.rotation.z = (1 - k) * -0.08;
      } else if (pr.dir === -1) {
        m.position.set(-smooth(0.2, 1, pr.t) * 1.2, 0, -0.011 + smooth(0, 0.3, pr.t) * 0.14);
        m.material.opacity = 1 - smooth(0.3, 0.9, pr.t);
        m.rotation.z = k * 0.06;
      } else m.material.opacity = 0;
      m.visible = m.material.opacity > 0.001;
    }
  }

  /* Screen rectangle of the photo in focus, for the page-to-page morph */
  function projectFocus() {
    const fa = focusAngle();
    let best = null, bd = 9;
    for (let s = 0; s < M; s++) { const d = Math.abs(wrapPi(s * SLOT - S.rot - fa)); if (d < bd) { bd = d; best = panels[s]; } }
    if (!best) return null;
    const pts = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    best.group.updateMatrixWorld();
    for (const [x, y] of pts) {
      tmp.set(x, y, 0).applyMatrix4(best.group.matrixWorld).project(camera);
      const sx = (tmp.x * 0.5 + 0.5) * vw, sy = (-tmp.y * 0.5 + 0.5) * vh;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0, photo: list[best.photo] };
  }

  /* Warm-up: compile every program before the curtain lifts */
  async function warm() {
    resize();
    const was = printRoot.visible;
    printRoot.visible = true; framed.visible = true;
    panels.forEach(p => { p.group.visible = true; });
    try {
      if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
      else renderer.compile(scene, camera);
    } catch { /* compile errors surface on render */ }
    printRoot.visible = was; framed.visible = printState.frame !== 'none';
    renderReflection();
    if (composer) composer.render(0.016); else renderer.render(scene, camera);
    dirty = true;
  }

  addEventListener('resize', resize);
  resize();

  return {
    ring, print, poses, warm,
    setTarget,
    setPointer(x, y) { if (reduced) return; pointerT.set(x, y); kick(); },
    setVeil(v) { veil = v; kick(); },
    playIntro() { if (reduced) { introT = 1; powerGate = true; invalidate(); return; } introT = 0; introFrom = null; kick(); },
    skipIntro() { introT = 1; powerGate = true; invalidate(); },
    projectFocus,
    invalidate,
    get introDone() { return introT >= 1; },
  };
}
