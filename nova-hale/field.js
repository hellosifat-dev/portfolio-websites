// The stage: one full-bleed WebGL scene behind every page.
// A single THREE.Points cloud holds every form the page needs as separate vertex
// attributes and blends between two of them on the GPU. Around it: a graded
// background, a layer of dust at many depths, an optional wordmark plane that the
// particles pass in front of and behind, bloom, and a "director" that eases the
// camera, colour grade and form towards the cue the page asks for.
import * as THREE from './vendor/three.min.js';
import { EffectComposer, RenderPass, UnrealBloomPass, OutputPass } from './vendor/three.min.js';
import { SHAPES, getShape } from './shapes.js';

const TAU = Math.PI * 2;
const damp = (dt, rate) => 1 - Math.exp(-dt * rate);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* ---------- Shaders ---------- */

function particleVertex(count) {
  const attrs = [];
  const picks = ['if (i < 0.5) return position;'];
  for (let k = 1; k < count; k++) {
    attrs.push(`attribute vec3 aS${k};`);
    picks.push(`if (i < ${k}.5) return aS${k};`);
  }
  return /* glsl */ `
uniform float uTime;
uniform float uClock;
uniform float uA;
uniform float uB;
uniform float uMix;
uniform float uArc;
uniform float uIntro;
uniform float uSize;
uniform float uPixelRatio;
uniform float uFocus;
uniform float uDof;
uniform float uMaxSize;
uniform vec2 uMouse;
uniform float uWell;
uniform float uAspect;
uniform vec4 uShock[4];
uniform float uNoise;
uniform float uNoiseSpeed;
uniform float uDim;
uniform vec3 uCol1;
uniform vec3 uCol2;
uniform vec3 uCol3;
attribute vec4 aRand;
${attrs.join('\n')}
varying vec3 vColor;
varying float vAlpha;
varying float vSharp;

vec3 shapeAt(float i) {
  ${picks.join('\n  ')}
  return position;
}

float stag(float t, float r) { return clamp(t * 1.7 - r * 0.7, 0.0, 1.0); }
float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5; }

void main() {
  float th = aRand.z * 6.2831853;
  float ph = aRand.w * 3.1415926;
  vec3 dir = vec3(cos(th) * sin(ph), cos(ph), sin(th) * sin(ph));

  // Blend between two forms; every point leaves on its own curved path.
  float e = ease(stag(uMix, aRand.x));
  vec3 p = mix(shapeAt(uA), shapeAt(uB), e);
  p += dir * sin(3.1415926 * e) * (0.25 + aRand.y * 0.75) * uArc;

  float t = uTime * uNoiseSpeed;
  p += uNoise * vec3(
    sin(t + p.y * 1.7 + aRand.z * 6.28),
    cos(t * 0.9 + p.z * 1.5 + aRand.w * 6.28),
    sin(t * 1.1 + p.x * 1.6 + aRand.x * 6.28));

  float m = clamp(0.5 + p.y * 0.24 + p.x * 0.12 + (aRand.w - 0.5) * 0.6, 0.0, 1.0);
  vec3 mv = (modelViewMatrix * vec4(p, 1.0)).xyz;

  // Intro: points stream in from deep behind the form, spiralling as they arrive.
  float ip = clamp(uIntro * 1.6 - aRand.y * 0.6, 0.0, 1.0);
  float ie = 1.0 - pow(1.0 - ip, 4.0);
  if (ie < 1.0) {
    float sp = (1.0 - ie) * (1.6 + aRand.z * 2.2);
    vec2 fxy = mv.xy * 0.35 + dir.xy * 3.0;
    fxy = vec2(fxy.x * cos(sp) - fxy.y * sin(sp), fxy.x * sin(sp) + fxy.y * cos(sp));
    vec3 far = vec3(fxy, mv.z - 30.0 - aRand.x * 50.0);
    mv = mix(far, mv, ie);
  }

  float depth = max(-mv.z, 0.05);
  vec4 clip = projectionMatrix * vec4(mv, 1.0);
  vec2 ndc = clip.xy / clip.w;
  vec2 toView = depth / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
  float glow = 0.0;

  // The cursor is a gravity well: points nearby fall towards it and swirl.
  vec2 d = uMouse - ndc;
  vec2 da = vec2(d.x * uAspect, d.y);
  float g = uWell * exp(-dot(da, da) / 0.055);
  vec2 swirl = vec2(-da.y, da.x);
  swirl.x /= uAspect;
  mv.xy += (d * 0.42 + swirl * 0.5) * g * toView;
  mv.z += g * 0.35;
  glow += g * 0.7;

  // Shockwaves from clicks and taps: an expanding ring that pushes points out.
  for (int i = 0; i < 4; i++) {
    vec4 s = uShock[i];
    float age = uClock - s.z;
    if (s.w <= 0.0 || age < 0.0 || age > 2.6) continue;
    vec2 ds = ndc - s.xy;
    ds.x *= uAspect;
    float dd = length(ds);
    float ring = exp(-pow((dd - age * 1.3) / 0.13, 2.0)) * exp(-age * 1.6) * s.w;
    vec2 ps = dd > 0.0001 ? ds / dd : vec2(0.0);
    ps.x /= uAspect;
    mv.xy += ps * ring * 0.26 * toView;
    mv.z += ring * 0.7;
    glow += ring * 1.3;
  }

  depth = max(-mv.z, 0.05);
  gl_Position = projectionMatrix * vec4(mv, 1.0);

  // Depth of field: points away from the focal plane grow, soften and dim.
  float coc = abs(depth - uFocus) * uDof;
  float big = 0.45 + pow(aRand.y, 5.0) * 2.4;
  float px = uSize * big * uPixelRatio / depth * (1.0 + coc * 1.7);
  float capped = min(px, uMaxSize * uPixelRatio);
  gl_PointSize = max(capped, 1.0);
  vSharp = 1.0 / (1.0 + coc * coc * 2.2);

  vec3 col = mix(uCol1, uCol2, smoothstep(0.0, 0.7, m));
  col = mix(col, uCol3, smoothstep(0.6, 1.0, m) * 0.8);
  float spark = step(0.966, aRand.z);
  col = mix(col, uCol3 * 1.5, spark * 0.85);
  col += uCol3 * glow * 0.9;

  float a = (0.5 + 0.5 * aRand.x) * uDim * mix(0.22, 1.0, vSharp);
  a *= 1.0 + spark * (0.9 + 0.7 * sin(uTime * 2.4 + aRand.x * 60.0));
  a *= smoothstep(0.0, 0.3, ip) * (0.6 + 0.4 * ie);
  a *= min(1.0, capped / px);
  vColor = col;
  vAlpha = a * (1.0 + glow * 0.6);
}
`;
}

const PARTICLE_FRAG = /* glsl */ `
uniform float uLight;
uniform float uHalo;
varying vec3 vColor;
varying float vAlpha;
varying float vSharp;

void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d2 = dot(c, c);
  if (d2 > 1.0) discard;
  float core = exp(-d2 * mix(3.2, 11.0, vSharp));
  float disc = smoothstep(1.0, 0.72, sqrt(d2)) * 0.3 + exp(-d2 * 3.0) * 0.18;
  float a = mix(disc, core, vSharp);
  a += uHalo * exp(-d2 * 2.4) * 0.16;
  float alpha = a * vAlpha;
  if (uLight > 0.5) {
    vec3 ink = vColor * vColor * 0.38 + vec3(0.01, 0.01, 0.04);
    gl_FragColor = vec4(ink, clamp(alpha * 1.25, 0.0, 1.0));
  } else {
    gl_FragColor = vec4(vColor, alpha);
  }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const BG_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

const BG_FRAG = /* glsl */ `
uniform vec3 uBg1;
uniform vec3 uBg2;
uniform vec3 uGlow;
uniform vec2 uGlowPos;
uniform float uGlowSize;
uniform float uGlowAmt;
uniform float uTime;
uniform float uAspect;
uniform float uLight;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec3 col = mix(uBg2, uBg1, smoothstep(0.0, 1.0, vUv.y));
  vec2 q = vUv - uGlowPos;
  q.x *= uAspect;
  float g = exp(-dot(q, q) * uGlowSize);
  vec2 s = vUv * vec2(uAspect, 1.0);
  float n = noise(s * 2.2 + vec2(uTime * 0.025, -uTime * 0.018)) * 0.65 + noise(s * 5.5 - uTime * 0.02) * 0.35;
  if (uLight > 0.5) col = mix(col, uGlow, g * 0.2 * (0.6 + 0.8 * n));
  else col += uGlow * g * (0.28 + 0.5 * n) * uGlowAmt;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* ---------- Wordmark: "Nova Hale" drawn on a canvas, placed in the scene ---------- */

function drawWordmark(narrow, light) {
  const fs = narrow ? 300 : 340;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const upright = `300 ${fs}px Newsreader, Georgia, serif`;
  const italic = `italic 300 ${fs}px Newsreader, Georgia, serif`;
  ctx.font = upright;
  const wN = ctx.measureText('Nova').width;
  ctx.font = italic;
  const wH = ctx.measureText('Hale').width;
  const pad = Math.round(fs * 0.12);
  const gap = fs * 0.2;
  const indent = fs * 0.62;
  const W = Math.ceil(narrow ? Math.max(wN, indent + wH) + pad * 2 : wN + gap + wH + pad * 2);
  const H = Math.ceil(narrow ? fs * 1.86 + pad * 2 : fs * 1.08 + pad * 2);
  c.width = W; c.height = H;
  const base1 = pad + fs * 0.84;
  const nova = light ? '#15163c' : '#e6e1f3';
  const grad = light ? ['#2f4fd0', '#7346c4', '#bf4b25'] : ['#9cc0ff', '#cdb9ff', '#ffbd9c'];
  ctx.textBaseline = 'alphabetic';
  ctx.font = upright;
  ctx.fillStyle = nova;
  ctx.fillText('Nova', pad, base1);
  const hx = narrow ? pad + indent : pad + wN + gap;
  const hy = narrow ? base1 + fs * 0.86 : base1;
  const lg = ctx.createLinearGradient(hx, hy - fs * 0.7, hx + wH, hy);
  lg.addColorStop(0, grad[0]); lg.addColorStop(0.5, grad[1]); lg.addColorStop(1, grad[2]);
  ctx.font = italic;
  ctx.fillStyle = lg;
  ctx.fillText('Hale', hx, hy);
  return c;
}

/* ---------- Cues ---------- */

// Everything the director can ease. A page passes two cues and a mix between them.
const CUE_DEFAULTS = {
  d: 8, az: 0, el: 0.08, sx: 0, sy: 0, fit: [0.9, 0.84], scale: 0, tilt: 0, spin: 0.06, face: 0,
  dim: 1, bloom: 1, word: 0, wordZ: 0, noise: 0.03, arc: 0.55, glowX: 0.5, glowY: 0.55, glowSize: 2.4, glowAmt: 1, dust: 0.6, dof: 0.12,
};
const NUM_KEYS = ['d', 'az', 'el', 'sx', 'sy', 'scale', 'tilt', 'spin', 'face', 'dim', 'bloom', 'word', 'wordZ', 'noise', 'arc', 'glowX', 'glowY', 'glowSize', 'glowAmt', 'dust', 'dof'];
const COLOR_KEYS = ['c1', 'c2', 'c3', 'bg1', 'bg2', 'glow'];
const LIGHT_BG = { bg1: '#f4f5fb', bg2: '#e2e5f2' };

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ shapes: string[], calm?: boolean, light?: boolean, wordmark?: boolean, onFrame?: Function }} options
 */
export function createStage(canvas, options) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    return null;
  }
  if (!renderer || !renderer.getContext()) return null;

  const keys = options.shapes.filter((k) => SHAPES[k]);
  const small = Math.min(window.innerWidth, window.innerHeight) < 600 || window.innerWidth < 760;
  const cores = navigator.hardwareConcurrency || 8;
  const COUNT = small ? (cores >= 8 ? 24000 : 16000) : cores <= 4 ? 36000 : 60000;
  const DUST = small ? 1400 : 4800;
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  let bloomOn = !small;

  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  camera.position.set(0, 0, 8);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  /* Shared uniforms */
  const shared = {
    uTime: { value: 0 },
    uClock: { value: 0 },
    uIntro: { value: options.calm ? 1 : 0 },
    uPixelRatio: { value: dpr },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uWell: { value: 0 },
    uAspect: { value: 1 },
    uShock: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -9, 0)) },
    uLight: { value: options.light ? 1 : 0 },
    uHalo: { value: small ? 1 : 0.25 },
    uFocus: { value: 8 },
  };

  /* Main cloud */
  const rand = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT * 4; i++) rand[i] = Math.random();
  const geometry = new THREE.BufferGeometry();
  keys.forEach((k, i) => {
    const attr = new THREE.BufferAttribute(getShape(k, COUNT), 3);
    geometry.setAttribute(i === 0 ? 'position' : `aS${i}`, attr);
  });
  geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 4));

  const pal = (key) => (SHAPES[key] || SHAPES.sphere).palette;
  const first = pal(keys[0]);
  const uniforms = {
    ...shared,
    uA: { value: 0 }, uB: { value: 0 }, uMix: { value: 0 }, uArc: { value: 0.55 },
    uSize: { value: 22 }, uDof: { value: 0.13 }, uMaxSize: { value: 64 },
    uNoise: { value: 0.03 }, uNoiseSpeed: { value: 0.5 }, uDim: { value: 1 },
    uCol1: { value: new THREE.Color(first.c1) }, uCol2: { value: new THREE.Color(first.c2) }, uCol3: { value: new THREE.Color(first.c3) },
  };
  const blending = () => (shared.uLight.value ? THREE.NormalBlending : THREE.AdditiveBlending);
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: particleVertex(keys.length), fragmentShader: PARTICLE_FRAG,
    transparent: true, depthWrite: false, depthTest: true, blending: blending(),
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.rotation.order = 'XYZ';
  points.renderOrder = 2;
  scene.add(points);

  /* Dust at many depths: the world the form lives in */
  const dustPos = new Float32Array(DUST * 3);
  const dustRand = new Float32Array(DUST * 4);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 40;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
    dustPos[i * 3 + 2] = -30 + Math.pow(Math.random(), 0.8) * 37;
    for (let k = 0; k < 4; k++) dustRand[i * 4 + k] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aRand', new THREE.BufferAttribute(dustRand, 4));
  const dustUniforms = {
    ...shared,
    uA: { value: 0 }, uB: { value: 0 }, uMix: { value: 0 }, uArc: { value: 0 },
    uSize: { value: 26 }, uDof: { value: 0.07 }, uMaxSize: { value: 90 },
    uNoise: { value: 0.35 }, uNoiseSpeed: { value: 0.12 }, uDim: { value: 0.6 },
    uCol1: uniforms.uCol1, uCol2: uniforms.uCol2, uCol3: uniforms.uCol3,
  };
  const dustMat = new THREE.ShaderMaterial({
    uniforms: dustUniforms, vertexShader: particleVertex(1), fragmentShader: PARTICLE_FRAG,
    transparent: true, depthWrite: false, depthTest: true, blending: blending(),
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  dust.renderOrder = 3;
  scene.add(dust);

  /* Background */
  const bgUniforms = {
    uBg1: { value: new THREE.Color(first.bg1) }, uBg2: { value: new THREE.Color(first.bg2) }, uGlow: { value: new THREE.Color(first.glow) },
    uGlowPos: { value: new THREE.Vector2(0.5, 0.55) }, uGlowSize: { value: 2.4 }, uGlowAmt: { value: 1 },
    uTime: shared.uTime, uAspect: shared.uAspect, uLight: shared.uLight,
  };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bgUniforms, vertexShader: BG_VERT, fragmentShader: BG_FRAG, depthTest: false, depthWrite: false,
  }));
  bg.frustumCulled = false;
  bg.renderOrder = -10;
  scene.add(bg);

  /* Wordmark plane */
  let word = null;
  let wordAspect = 4;
  function buildWord() {
    if (!options.wordmark) return;
    const narrow = state.narrow;
    const cv = drawWordmark(narrow, !!shared.uLight.value);
    wordAspect = cv.width / cv.height;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (!word) {
      word = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
        map: tex, transparent: true, alphaTest: 0.32, depthWrite: true, depthTest: true, color: 0xb9b5c9,
      }));
      word.renderOrder = 1;
      scene.add(word);
    } else {
      word.material.map.dispose();
      word.material.map = tex;
      word.material.needsUpdate = true;
    }
    word.material.color.set(shared.uLight.value ? 0xffffff : 0xb9b5c9);
    state.wordNarrow = narrow;
  }

  /* Post-processing: bloom on larger screens */
  let composer = null;
  let bloomPass = null;
  function buildComposer() {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.5, 0.4);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }
  if (bloomOn) buildComposer();

  /* State */
  const state = {
    calm: !!options.calm,
    narrow: false,
    wordNarrow: null,
    w: 1, h: 1,
    time: 0,
    clock0: performance.now(),
    introStart: -1,
    introDur: 2.2,
    cueA: {}, cueB: {}, cueT: 0,
    scrollShapes: false,
    shapeCur: keys[0], shapeNext: keys[0], shapeT: 1, shapePending: null, shapeDur: 1.5,
    cur: null,
    colors: Object.fromEntries(COLOR_KEYS.map((k) => [k, new THREE.Color()])),
    targetColors: Object.fromEntries(COLOR_KEYS.map((k) => [k, new THREE.Color()])),
    spinAngle: 0,
    mouse: new THREE.Vector2(9, 9),
    well: 0,
    parallax: new THREE.Vector2(),
    parallaxTarget: new THREE.Vector2(),
    shockSlot: 0,
    orbit: 0,
    wordScale: 1,
    raf: 0, last: 0,
    pageVisible: !document.hidden,
    frames: 0, slowFrames: 0, adapted: false,
  };

  const index = (key) => Math.max(0, keys.indexOf(key));

  /* Resolve a cue into numbers for the current viewport */
  function resolve(cue) {
    const c = { ...CUE_DEFAULTS, ...cue };
    const halfH = c.d * tanHalf;
    const halfW = halfH * camera.aspect;
    let scale = c.scale;
    if (!scale) {
      const [ex, ey] = (SHAPES[c.shape || state.shapeNext] || SHAPES.sphere).extent;
      scale = Math.min((c.fit[0] * halfW) / ex, (c.fit[1] * halfH) / ey);
    }
    c.scale = scale;
    return c;
  }

  function paletteFor(cue, shapeKey) {
    const p = cue.palette || pal(cue.shape || shapeKey);
    return p;
  }

  function computeTarget() {
    const shapeKey = state.scrollShapes ? null : state.shapeNext;
    const A = resolve(state.cueA);
    const B = resolve(state.cueB);
    const t = state.cueT;
    const out = {};
    NUM_KEYS.forEach((k) => { out[k] = lerp(A[k], B[k], t); });
    if (A.word > 0 || B.word > 0) state.wordScale = A.word > 0 ? A.scale : B.scale;
    const pa = paletteFor(state.cueA, shapeKey);
    const pb = paletteFor(state.cueB, shapeKey);
    const light = !!shared.uLight.value;
    COLOR_KEYS.forEach((k) => {
      const ka = light && LIGHT_BG[k] ? LIGHT_BG[k] : pa[k];
      const kb = light && LIGHT_BG[k] ? LIGHT_BG[k] : pb[k];
      state.targetColors[k].set(ka).lerp(tmpColor.set(kb), t);
    });
    return out;
  }
  const tmpColor = new THREE.Color();

  /* Public: cues */
  function setScene(a, b = a, t = 0) {
    state.cueA = a;
    state.cueB = b;
    state.cueT = clamp01(t);
    if (state.scrollShapes) {
      uniforms.uA.value = index(a.shape);
      uniforms.uB.value = index(b.shape);
      uniforms.uMix.value = state.calm ? Math.round(state.cueT) : state.cueT;
    }
  }

  function useScrollShapes(on) { state.scrollShapes = on; }

  /** Morph to a form over time (pages where hover or sections pick the form). */
  function setShape(key) {
    if (!SHAPES[key] || keys.indexOf(key) < 0) return;
    if (state.calm) {
      if (key === state.shapeNext && state.shapeT >= 1) return;
      state.shapeCur = state.shapeNext = key;
      state.shapeT = 1;
      state.shapePending = null;
      invalidate();
      return;
    }
    if (state.shapeT < 1) { state.shapePending = key; return; }
    if (key === state.shapeNext) return;
    state.shapeCur = state.shapeNext;
    state.shapeNext = key;
    state.shapeT = 0;
    invalidate();
  }

  function stepShapeMorph(dt) {
    if (state.scrollShapes) return;
    if (state.shapeT < 1) {
      const speed = state.shapePending ? 2.2 : 1;
      state.shapeT = Math.min(1, state.shapeT + (dt * speed) / state.shapeDur);
    } else if (state.shapePending) {
      const k = state.shapePending;
      state.shapePending = null;
      if (k !== state.shapeNext) {
        state.shapeCur = state.shapeNext;
        state.shapeNext = k;
        state.shapeT = 0;
      }
    }
    uniforms.uA.value = index(state.shapeCur);
    uniforms.uB.value = index(state.shapeNext);
    uniforms.uMix.value = state.calm ? 1 : state.shapeT;
  }

  /* Pointer */
  function pointer(x, y, strength) {
    state.mouse.set(x, y);
    state.well = strength;
    state.parallaxTarget.set(strength ? x : 0, strength ? y : 0);
  }
  function shock(x, y, amp = 1) {
    if (state.calm) return;
    const s = shared.uShock.value[state.shockSlot];
    s.set(x, y, shared.uClock.value, amp);
    state.shockSlot = (state.shockSlot + 1) % 4;
    start();
  }

  function setOrbit(v) { state.orbit = v; }

  /* Resize */
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    state.w = w; state.h = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
    }
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    shared.uAspect.value = camera.aspect;
    shared.uPixelRatio.value = dpr;
    const sizeK = Math.sqrt(Math.max(h, 520) / 900);
    uniforms.uSize.value = (small ? 26 : 18) * sizeK;
    dustUniforms.uSize.value = (small ? 34 : 26) * sizeK;
    state.narrow = w < 900 || w / h < 1.05;
    if (options.wordmark && state.wordNarrow !== state.narrow) buildWord();
    invalidate();
  }

  /* Per-frame update */
  function update(dt) {
    const snap = state.calm;
    if (!snap) state.time += dt;
    shared.uTime.value = state.time;
    shared.uClock.value = (performance.now() - state.clock0) / 1000;

    if (options.onFrame) options.onFrame(dt, snap);
    stepShapeMorph(dt);

    // Intro runs on wall-clock time so slow devices never get stuck mid-flight.
    if (snap) shared.uIntro.value = 1;
    else if (state.introStart >= 0) {
      shared.uIntro.value = clamp01((performance.now() - state.introStart) / 1000 / state.introDur);
    }

    const target = computeTarget();
    if (!state.cur || snap) {
      state.cur = { ...target };
      COLOR_KEYS.forEach((k) => state.colors[k].copy(state.targetColors[k]));
    } else {
      const k = damp(dt, 3.4);
      NUM_KEYS.forEach((key) => { state.cur[key] += (target[key] - state.cur[key]) * k; });
      const kc = damp(dt, 2.6);
      COLOR_KEYS.forEach((key) => state.colors[key].lerp(state.targetColors[key], kc));
    }
    const c = state.cur;

    uniforms.uCol1.value.copy(state.colors.c1);
    uniforms.uCol2.value.copy(state.colors.c2);
    uniforms.uCol3.value.copy(state.colors.c3);
    bgUniforms.uBg1.value.copy(state.colors.bg1);
    bgUniforms.uBg2.value.copy(state.colors.bg2);
    bgUniforms.uGlow.value.copy(shared.uLight.value ? state.colors.c1 : state.colors.glow);
    bgUniforms.uGlowPos.value.set(c.glowX, c.glowY);
    bgUniforms.uGlowSize.value = c.glowSize;
    bgUniforms.uGlowAmt.value = c.glowAmt;
    uniforms.uDof.value = c.dof;

    uniforms.uDim.value = c.dim;
    uniforms.uNoise.value = snap ? 0 : c.noise;
    uniforms.uArc.value = c.arc;
    dustUniforms.uDim.value = c.dust;
    dustUniforms.uNoise.value = snap ? 0 : 0.35;
    if (bloomPass) bloomPass.strength = 0.7 * c.bloom;

    // Pointer: the well eases in and out, parallax follows slowly.
    const kp = snap ? 1 : damp(dt, 9);
    if (shared.uWell.value < 0.01) shared.uMouse.value.copy(state.mouse);
    else shared.uMouse.value.lerp(state.mouse, kp);
    shared.uWell.value += ((snap ? 0 : state.well) - shared.uWell.value) * (snap ? 1 : damp(dt, 3));
    state.parallax.lerp(state.parallaxTarget, snap ? 1 : damp(dt, 2));

    // The form: scale, spin (or turn to face the viewer), tilt.
    points.scale.setScalar(c.scale);
    if (!snap) state.spinAngle += dt * c.spin;
    if (c.face > 0.001) {
      const front = Math.round(state.spinAngle / TAU) * TAU;
      state.spinAngle += (front - state.spinAngle) * (snap ? 1 : damp(dt, 1.4)) * Math.min(1, c.face);
    }
    const sway = snap ? 0 : Math.sin(state.time * 0.32) * 0.14 * c.face;
    points.rotation.set(c.tilt, state.spinAngle + sway, 0);

    // Camera: orbit and dolly around the form, nudged by the cursor.
    const az = c.az + state.orbit + state.parallax.x * 0.07;
    const el = c.el + state.parallax.y * 0.05;
    camera.position.set(Math.sin(az) * Math.cos(el) * c.d, Math.sin(el) * c.d, Math.cos(az) * Math.cos(el) * c.d);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const e = camera.projectionMatrix.elements;
    e[8] = -c.sx;
    e[9] = -c.sy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    shared.uFocus.value = c.d;

    if (word) {
      const iv = clamp01((shared.uIntro.value - 0.18) / 0.5);
      const vis = c.word * iv * iv * (3 - 2 * iv);
      word.visible = vis > 0.01;
      word.material.opacity = vis;
      const ww = state.wordScale * (state.narrow ? 1.22 : 1.3) * (1.06 - 0.06 * iv);
      word.scale.set(ww, ww / wordAspect, 1);
      word.position.set(0, 0, c.wordZ);
      word.quaternion.copy(camera.quaternion).slerp(identityQ, 0.85);
    }
  }
  const identityQ = new THREE.Quaternion();

  function render() {
    if (composer && bloomOn && !shared.uLight.value) composer.render();
    else renderer.render(scene, camera);
  }

  function frame(now) {
    state.raf = 0;
    const dt = Math.max(0, Math.min((now - state.last) / 1000, 0.25));
    state.last = now;
    update(dt);
    render();
    adapt(dt);
    if (shouldRun()) state.raf = requestAnimationFrame(frame);
  }

  // If the device struggles, lower the pixel ratio, then drop bloom.
  function adapt(dt) {
    if (state.calm || state.adapted || state.introStart < 0) return;
    state.frames++;
    if (state.frames < 40) return;
    if (dt > 0.034) state.slowFrames++;
    if (state.frames < 160) return;
    if (state.slowFrames > 70) {
      if (dpr > 1.01) { dpr = 1; resize(); }
      else if (bloomOn) bloomOn = false;
      state.frames = 0; state.slowFrames = 0;
      if (dpr <= 1.01 && !bloomOn) state.adapted = true;
    } else state.adapted = true;
  }

  function shouldRun() {
    return !state.calm && state.pageVisible;
  }
  function start() {
    if (!state.raf && shouldRun()) {
      state.last = performance.now();
      state.raf = requestAnimationFrame(frame);
    }
  }
  function invalidate() {
    if (!state.raf && state.pageVisible) {
      state.last = performance.now();
      state.raf = requestAnimationFrame(frame);
    }
  }

  function intro(duration = 2.2) {
    if (state.calm) { shared.uIntro.value = 1; invalidate(); return; }
    state.introDur = duration;
    state.introStart = performance.now();
    start();
  }

  function setCalm(calm) {
    state.calm = calm;
    if (calm) {
      shared.uIntro.value = 1;
      state.introStart = -1;
      state.shapeT = 1;
      state.shapeCur = state.shapeNext;
    }
    invalidate();
    start();
  }

  function setLight(light) {
    shared.uLight.value = light ? 1 : 0;
    material.blending = blending();
    dustMat.blending = blending();
    material.needsUpdate = true;
    dustMat.needsUpdate = true;
    renderer.toneMapping = light ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    if (word) buildWord();
    invalidate();
  }

  document.addEventListener('visibilitychange', () => {
    state.pageVisible = !document.hidden;
    if (state.pageVisible) start();
  });
  window.addEventListener('resize', resize);
  resize();
  if (options.wordmark && !word) buildWord();
  setLight(!!options.light);

  // Compile every shader before the curtain lifts, then draw the first frame.
  const ready = (async () => {
    state.cueA = state.cueB = { shape: keys[0] };
    try {
      if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
      else renderer.compile(scene, camera);
    } catch (e) { /* compile lazily on first render */ }
    shared.uIntro.value = state.calm ? 1 : 0;
    update(0);
    render();
    await new Promise((r) => requestAnimationFrame(() => r()));
  })();

  return {
    ready, setScene, setShape, useScrollShapes, pointer, shock, setOrbit, intro, setCalm, setLight, start, invalidate,
    get narrow() { return state.narrow; },
    get calm() { return state.calm; },
    get aspect() { return camera.aspect; },
    count: COUNT,
    small,
  };
}

/** Pointer wiring: the cursor is a gravity well; clicks and taps send a shockwave. */
export function bindPointer(stage) {
  const toNdc = (e) => [(e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1];
  const interactive = 'a, button, input, select, textarea, label, summary, [role="button"], kbd';
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const [x, y] = toNdc(e);
    const overText = e.target.closest && e.target.closest('input, textarea, select, .contact-form-wrap');
    stage.pointer(x, y, overText ? 0.25 : 1);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => stage.pointer(9, 9, 0));
  window.addEventListener('blur', () => stage.pointer(9, 9, 0));
  window.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    if (e.target.closest && e.target.closest(interactive)) return;
    const [x, y] = toNdc(e);
    stage.shock(x, y, e.pointerType === 'touch' ? 0.8 : 1);
  }, { passive: true });
}
