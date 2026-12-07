// The studio stage: one full-bleed WebGL scene shared by every chapter.
// Portrait (a cut-out on a plane), a giant word behind it, a floating screen for products,
// procedural pieces at several depths, drifting sparks and code glyphs, and a colour field.
import * as THREE from '../vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, mergeGeometries } from '../vendor/three.min.js';
import { PRODUCTS, HERO_ART, shot } from './data.js';

const PORTRAIT_H = 10;
const PORTRAIT_W = PORTRAIT_H * 2 / 3;
const SCREEN_W = 8.4;
const SCREEN_H = 7.0;
const WORD_Z = -4;
const TYPES = ['ring', 'crystal', 'bubble', 'sphere', 'box', 'coin', 'node', 'envelope', 'play'];

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const mix = (a, b, t) => a + (b - a) * t;
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const CHUNK_OUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

/* ---------- textures drawn on canvases ---------- */
function wordTexture(text, italic) {
  const c = document.createElement('canvas');
  const fs = 360;
  const font = `${italic ? 'italic ' : ''}900 ${fs}px "Bodoni Moda", "Didot", "Bodoni 72", Georgia, serif`;
  const x = c.getContext('2d');
  x.font = font;
  const m = x.measureText(text);
  const w = Math.ceil(m.width + fs * 0.3);
  const h = Math.ceil(fs * 1.12);
  c.width = Math.min(4096, w); c.height = h;
  const g = c.getContext('2d');
  g.font = font; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  const grad = g.createLinearGradient(0, h * 0.1, 0, h * 0.95);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.55, '#f2e6da'); grad.addColorStop(1, 'rgba(255,255,255,0.42)');
  g.fillStyle = grad;
  const sx = c.width / w;
  g.save(); g.scale(sx, 1); g.fillText(text, w / 2, fs * 0.86); g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, aspect: w / h };
}

function glyphAtlas() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const cell = 128;
  const glyphs = ['', '{', '}', '</>', '=>', ';', '()', '[]', '#', '&&', '01', 'fn', '$_', '*', '//', '<?'];
  glyphs.forEach((s, i) => {
    const cx = (i % 4) * cell + cell / 2, cy = Math.floor(i / 4) * cell + cell / 2;
    if (i === 0) {
      const r = g.createRadialGradient(cx, cy, 0, cx, cy, cell / 2);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(cx - cell / 2, cy - cell / 2, cell, cell);
      return;
    }
    g.fillStyle = '#fff';
    g.font = `600 ${s.length > 2 ? 44 : s.length > 1 ? 56 : 74}px ui-monospace, "Cascadia Code", Consolas, Menlo, monospace`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(s, cx, cy + 2);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function placeholderShot(p) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 530;
  const g = c.getContext('2d');
  g.fillStyle = p.art.field; g.fillRect(0, 0, 640, 530);
  g.fillStyle = p.art.ink; g.textAlign = 'center';
  g.font = 'italic 900 72px "Bodoni Moda", Georgia, serif'; g.fillText(p.name, 320, 260);
  g.font = '600 24px Manrope, system-ui, sans-serif'; g.fillText(p.caption, 320, 310);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- piece geometries ---------- */
const flat = (g) => (g.index ? g.toNonIndexed() : g);
function pieceGeometry(type) {
  let geo;
  switch (type) {
    case 'ring': geo = new THREE.TorusGeometry(0.42, 0.12, 18, 48); break;
    case 'crystal': geo = new THREE.OctahedronGeometry(0.5, 0); geo.scale(0.8, 1.35, 0.8); break;
    case 'sphere': geo = new THREE.SphereGeometry(0.42, 28, 18); break;
    case 'box': geo = new RoundedBoxGeometry(0.72, 0.72, 0.72, 3, 0.12); break;
    case 'coin': geo = new THREE.CylinderGeometry(0.46, 0.46, 0.1, 40); geo.rotateX(Math.PI / 2); break;
    case 'node': geo = new THREE.IcosahedronGeometry(0.42, 1); break;
    case 'bubble': {
      const body = flat(new RoundedBoxGeometry(1.0, 0.7, 0.26, 4, 0.2));
      const tail = flat(new THREE.ConeGeometry(0.13, 0.3, 12));
      tail.rotateZ(Math.PI * 0.82); tail.translate(-0.28, -0.42, 0);
      geo = mergeGeometries([body, tail]);
      break;
    }
    case 'envelope': {
      const body = flat(new RoundedBoxGeometry(1.0, 0.66, 0.1, 2, 0.04));
      const s = new THREE.Shape(); s.moveTo(-0.48, 0.31); s.lineTo(0.48, 0.31); s.lineTo(0, -0.05); s.closePath();
      const flap = flat(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }));
      flap.translate(0, 0, 0.05);
      geo = mergeGeometries([body, flap]);
      break;
    }
    case 'play': {
      const s = new THREE.Shape(); s.moveTo(-0.3, -0.38); s.lineTo(0.42, 0); s.lineTo(-0.3, 0.38); s.closePath();
      geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 });
      geo.center();
      break;
    }
    default: geo = new THREE.SphereGeometry(0.4, 16, 12);
  }
  geo.computeVertexNormals();
  return geo;
}

function pieceMaterial(type) {
  const base = { color: 0xffffff, roughness: 0.32, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12 };
  if (type === 'ring' || type === 'coin') Object.assign(base, { metalness: 1, roughness: 0.22 });
  if (type === 'crystal' || type === 'node') Object.assign(base, { flatShading: true, iridescence: 0.8, iridescenceIOR: 1.6, roughness: 0.12, metalness: 0.15 });
  if (type === 'box') Object.assign(base, { roughness: 0.42, clearcoat: 0.6 });
  if (type === 'bubble' || type === 'sphere') Object.assign(base, { roughness: 0.26 });
  return new THREE.MeshPhysicalMaterial(base);
}

/* ---------- the stage ---------- */
export async function createStage(canvas, opts = {}) {
  const mobile = !!opts.mobile;
  const still = !!opts.still;
  const mode = opts.mode || 'home';
  const onProgress = opts.onProgress || (() => {});

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no context');
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  onProgress(0.15);

  /* lights */
  const key = new THREE.DirectionalLight('#ffb98a', 3.2); key.position.set(-7, 9, 8); scene.add(key);
  const rim = new THREE.DirectionalLight('#ff7a2f', 4.0); rim.position.set(6, 4, -7); scene.add(rim);
  const fill = new THREE.HemisphereLight('#3a2a22', '#050302', 0.6); scene.add(fill);

  /* background colour field */
  const bgUniforms = {
    uA: { value: new THREE.Color(HERO_ART.field) }, uB: { value: new THREE.Color(HERO_ART.field) },
    uGA: { value: new THREE.Color(HERO_ART.glow) }, uGB: { value: new THREE.Color(HERO_ART.glow) },
    uWipe: { value: 0 }, uTime: { value: 0 }, uGlowAmt: { value: 0.5 }, uAspect: { value: 1 }, uDim: { value: 0 }, uKey: { value: still ? 1 : 0 },
    uGlowPos: { value: new THREE.Vector2(0.42, 0.62) }
  };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: bgUniforms, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }',
    fragmentShader: `
      uniform vec3 uA, uB, uGA, uGB; uniform float uWipe, uTime, uAspect, uDim, uKey, uGlowAmt; uniform vec2 uGlowPos; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
        float d = length(p - (vec2(0.5, 0.45) - 0.5) * vec2(uAspect, 1.0));
        float rough = n(p * 4.0 + uTime * 0.15) * 0.14;
        float m = 1.0 - smoothstep(uWipe * 1.9 - 0.14, uWipe * 1.9, d + rough);
        vec3 field = mix(uA, uB, m);
        vec3 glow = mix(uGA, uGB, m);
        vec2 g = (uGlowPos - 0.5) * vec2(uAspect, 1.0);
        float gd = length((p - g) * vec2(0.8, 1.0));
        vec3 col = field * (0.3 + 0.7 * uKey);
        col += glow * (exp(-gd * gd * 5.0) * 0.34 + exp(-gd * gd * 26.0) * 0.2) * uKey * uGlowAmt;
        vec2 L = vec2(-0.62 * uAspect, 0.62); vec2 D = normalize(vec2(0.62, -0.78));
        vec2 q = p - L; float along = dot(q, D); float across = abs(q.x * D.y - q.y * D.x);
        col += glow * 0.1 * uGlowAmt * uKey * exp(-across * across * 30.0) * smoothstep(0.0, 0.4, along) * smoothstep(1.6, 0.4, along) * (0.8 + 0.2 * n(vec2(along * 3.0 - uTime * 0.3, across * 9.0)));
        float v = smoothstep(1.25, 0.2, length(p * vec2(0.85, 1.15)));
        col *= mix(0.25, 1.0, v);
        col *= 1.0 - uDim * 0.55;
        col += (h(gl_FragCoord.xy + uTime) - 0.5) / 255.0;
        gl_FragColor = vec4(col, 1.0);
        ${CHUNK_OUT}
      }`
  }));
  bg.frustumCulled = false; bg.renderOrder = -100; scene.add(bg);

  /* floor pool of light under the chair */
  const floorU = { uOpacity: { value: 0 }, uGlow: { value: new THREE.Color(HERO_ART.glow) }, uKey: bgUniforms.uKey };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.ShaderMaterial({
    uniforms: floorU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uOpacity, uKey; uniform vec3 uGlow; varying vec2 vUv;
      void main(){ vec2 p = (vUv - 0.5) * vec2(2.6, 1.4); float d = length(p);
        float pool = exp(-d * d * 3.0) * 0.35;
        float shadow = exp(-dot(p * vec2(2.4, 5.0), p * vec2(2.4, 5.0))) * 0.75;
        vec3 c = uGlow * pool * uKey;
        gl_FragColor = vec4(c * (1.0 - shadow), (pool * 0.9 + shadow * 0.6) * uOpacity);
        ${CHUNK_OUT} }`
  }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = -50; scene.add(floor);

  /* giant words: two planes so one can hand over to the other */
  const wordCache = new Map();
  const getWord = (text, italic) => {
    const k = text + (italic ? '/i' : '');
    if (!wordCache.has(k)) {
      wordCache.set(k, wordTexture(text, italic));
    }
    return wordCache.get(k);
  };
  const makeWordPlane = () => {
    const u = { uMap: { value: null }, uOpacity: { value: 0 }, uReveal: { value: still ? 1 : 0 }, uTint: { value: new THREE.Color('#f4ead9') } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D uMap; uniform float uOpacity, uReveal; uniform vec3 uTint; varying vec2 vUv;
        void main(){ vec4 t = texture2D(uMap, vUv);
          float r = smoothstep(vUv.x - 0.08, vUv.x, uReveal * 1.1);
          vec3 c = t.rgb * uTint;
          gl_FragColor = vec4(c, t.a * uOpacity * r);
          ${CHUNK_OUT} }`
    }));
    m.renderOrder = -10; m.visible = false; m.userData.u = u; m.userData.k = '';
    scene.add(m);
    return m;
  };
  const words = [makeWordPlane(), makeWordPlane()];
  let wordFront = 0; // index of the plane currently showing the word
  let wordAnim = 1;  // 0..1 hand-over progress

  /* portrait */
  const portraitU = { uMap: { value: null }, uLight: { value: still ? 1 : 0 }, uSweep: { value: -1 }, uRim: { value: new THREE.Color('#ff8a3d') }, uDark: { value: 1 } };
  const portrait = new THREE.Mesh(new THREE.PlaneGeometry(PORTRAIT_W, PORTRAIT_H), new THREE.ShaderMaterial({
    uniforms: portraitU, alphaToCoverage: true,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uMap; uniform float uLight, uSweep, uDark; uniform vec3 uRim; varying vec2 vUv;
      void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < 0.35) discard;
        vec3 c = t.rgb * mix(0.04, 1.0, uLight);
        float band = exp(-pow((vUv.x * 0.7 + vUv.y * 0.5 - uSweep) * 5.0, 2.0));
        c += uRim * band * 0.28;
        c *= uDark;
        gl_FragColor = vec4(c, t.a);
        ${CHUNK_OUT} }`
  }));
  portrait.visible = false;
  if (mode === 'home') scene.add(portrait);

  /* floating screen */
  const screen = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: '#16110e', metalness: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(SCREEN_W, SCREEN_H, 0.32, 4, 0.2), bodyMat);
  screen.add(body);
  const faceGeo = new THREE.PlaneGeometry(SCREEN_W - 0.4, (SCREEN_W - 0.4) * 1060 / 1280);
  const faceMats = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: 0xeeeeee }));
  const faces = faceMats.map((m, i) => {
    const f = new THREE.Mesh(faceGeo, m);
    f.position.z = i === 0 ? 0.165 : -0.165;
    if (i === 1) f.rotation.y = Math.PI;
    screen.add(f); return f;
  });
  const glare = new THREE.Mesh(faceGeo, new THREE.ShaderMaterial({
    uniforms: { uShift: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uShift; varying vec2 vUv; void main(){ float b = exp(-pow((vUv.x + vUv.y * 0.6 - 0.4 - uShift) * 3.0, 2.0)); gl_FragColor = vec4(vec3(1.0), b * 0.10); }`
  }));
  glare.position.z = 0.17; screen.add(glare);
  screen.visible = false; scene.add(screen);
  const shotTex = PRODUCTS.map((p) => placeholderShot(p));
  const texLoader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loadShot = (i) => new Promise((res) => {
    texLoader.load(shot(PRODUCTS[i]), (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
      shotTex[i] = t;
      faces.forEach((f, k) => { if (faceIdx[k] === i) { f.material.map = t; f.material.needsUpdate = true; } });
      res();
    }, undefined, () => res());
  });
  const faceIdx = [-1, -1];
  const setFace = (k, i) => { faceIdx[k] = i; faces[k].material.map = shotTex[i]; faces[k].material.needsUpdate = true; };
  let screenFlip = 0, screenFlipFrom = 0, screenFlipTo = 0, screenFlipT = 1, screenFace = 0, screenProduct = -1;

  /* pieces */
  const perType = mobile ? 10 : 24;
  const rand = mulberry(7);
  const pieceSets = TYPES.map((type, ti) => {
    const mesh = new THREE.InstancedMesh(pieceGeometry(type), pieceMaterial(type), perType);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    const items = [];
    for (let i = 0; i < perType; i++) {
      items.push({
        r1: rand(), r2: rand(), r3: rand(), r4: rand(),
        pos: new THREE.Vector3((rand() - 0.5) * 30, (rand() - 0.5) * 20, -20), vel: new THREE.Vector3(),
        rot: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6), spin: new THREE.Vector3((rand() - 0.5) * 0.9, (rand() - 0.5) * 0.9, (rand() - 0.5) * 0.6),
        size: 0.55 + rand() * 0.7, col: new THREE.Color('#ff8a3d'), colT: new THREE.Color('#ff8a3d'), delay: rand()
      });
      mesh.setColorAt(i, items[i].col);
    }
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    scene.add(mesh);
    return { type, ti, mesh, items, scale: 0, scaleT: 0 };
  });

  /* motes: sparks and code glyphs */
  const moteCount = mobile ? 130 : 320;
  const mg = new THREE.BufferGeometry();
  const mBase = new Float32Array(moteCount * 3), mSeed = new Float32Array(moteCount), mCell = new Float32Array(moteCount), mSize = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    mBase[i * 3] = (rand() - 0.5) * 1.3; mBase[i * 3 + 1] = (rand() - 0.5) * 1.2; mBase[i * 3 + 2] = -9 + rand() * 15;
    mSeed[i] = rand();
    const spark = rand() < 0.72;
    mCell[i] = spark ? 0 : 1 + Math.floor(rand() * 15);
    mSize[i] = spark ? 0.05 + rand() * 0.16 : 0.32 + rand() * 0.38;
  }
  mg.setAttribute('position', new THREE.BufferAttribute(mBase, 3));
  mg.setAttribute('aSeed', new THREE.BufferAttribute(mSeed, 1));
  mg.setAttribute('aCell', new THREE.BufferAttribute(mCell, 1));
  mg.setAttribute('aSize', new THREE.BufferAttribute(mSize, 1));
  const moteU = {
    uTime: { value: 0 }, uFrame: { value: new THREE.Vector2(18, 11) }, uScale: { value: 400 }, uAtlas: { value: glyphAtlas() },
    uSpark: { value: new THREE.Color('#ff9a4a') }, uGlyph: { value: new THREE.Color('#ffd9b8') }, uAlpha: { value: still ? 1 : 0 },
    uPointer: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 }, uCenter: { value: new THREE.Vector2() }, uClear: { value: -2 }, uClearAmt: { value: 0 }
  };
  const motes = new THREE.Points(mg, new THREE.ShaderMaterial({
    uniforms: moteU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uTime, uScale, uAspect, uClear, uClearAmt; uniform vec2 uFrame, uPointer, uCenter; attribute float aSeed, aCell, aSize;
      varying float vCell, vA, vSeed;
      void main(){
        vec3 b = position; vec3 p = vec3(b.x * uFrame.x + uCenter.x, b.y * uFrame.y + uCenter.y, b.z);
        float t = uTime * (0.25 + 0.35 * aSeed);
        if (aCell < 0.5) {
          p.y = (fract(b.y + 0.5 + uTime * 0.018 * (0.6 + aSeed)) - 0.5) * uFrame.y * 1.25 + uCenter.y;
          p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.35;
        } else {
          p.x += sin(t + aSeed * 12.0) * 0.45; p.y += cos(t * 0.8 + aSeed * 7.0) * 0.4;
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec4 clip = projectionMatrix * mv;
        vec2 ndc = clip.xy / clip.w; vec2 d = (ndc - uPointer) * vec2(uAspect, 1.0);
        float f = exp(-dot(d, d) * 14.0) * smoothstep(-2.0, 3.0, p.z);
        ndc += normalize(d + 1e-4) / vec2(uAspect, 1.0) * f * 0.09;
        clip.xy = ndc * clip.w;
        gl_Position = clip;
        gl_PointSize = aSize * uScale / -mv.z;
        vCell = aCell; vSeed = aSeed;
        float fl = aCell < 0.5 ? 0.6 + 0.4 * sin(uTime * (3.0 + aSeed * 5.0) + aSeed * 30.0) : 1.0;
        vA = fl * smoothstep(1.0, 4.0, -mv.z) * (1.0 - uClearAmt * smoothstep(uClear + 0.15, uClear - 0.1, ndc.x));
      }`,
    fragmentShader: `uniform sampler2D uAtlas; uniform vec3 uSpark, uGlyph; uniform float uAlpha; varying float vCell, vA, vSeed;
      void main(){
        vec2 pc = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y);
        float cx = mod(vCell, 4.0), cy = floor(vCell / 4.0);
        vec2 uv = (pc + vec2(cx, 3.0 - cy)) / 4.0;
        float a = texture2D(uAtlas, uv).a;
        vec3 c = vCell < 0.5 ? uSpark * 2.6 : uGlyph * (0.55 + 0.45 * vSeed);
        float k = vCell < 0.5 ? 1.0 : 0.3;
        gl_FragColor = vec4(c * a * k * vA * uAlpha, 1.0);
        ${CHUNK_OUT}
      }`
  }));
  motes.frustumCulled = false; motes.renderOrder = 5; scene.add(motes);

  /* post: bloom on desktop only */
  let composer = null, bloom = null;
  if (!mobile) {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.38, 0.5, 1.0);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  /* ---------- frame geometry ---------- */
  const view = { w: 1, h: 1, vw: 18, vh: 11.4, dist: 20, aspect: 1.6 };
  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    view.w = w; view.h = h; view.aspect = w / h;
    renderer.setSize(w, h, false);
    if (composer) { composer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); }
    const portraitFrac = view.aspect < 0.8 ? 0.95 : 0.88;
    view.vh = Math.max(PORTRAIT_H / 0.88, PORTRAIT_W / portraitFrac / view.aspect);
    if (view.aspect < 0.8) view.vh = Math.max(view.vh, PORTRAIT_H / 0.64);
    view.vw = view.vh * view.aspect;
    camera.aspect = view.aspect; camera.fov = 30; camera.updateProjectionMatrix();
    view.dist = view.vh / 2 / Math.tan(THREE.MathUtils.degToRad(15));
    moteU.uFrame.value.set(view.vw * 1.1, view.vh);
    moteU.uAspect.value = view.aspect;
    moteU.uScale.value = h * renderer.getPixelRatio() / (2 * Math.tan(THREE.MathUtils.degToRad(15)));
    bgUniforms.uAspect.value = view.aspect;
    needsFrame = true;
  }

  /* ---------- looks: what each chapter asks of the stage ---------- */
  const narrow = () => view.aspect < 0.8;
  function look(name, pi = 0) {
    const { vw, vh } = view; const n = narrow();
    const groundY = -vh / 2 + (n ? 0.13 : 0.025) * vh;
    const pY = groundY + PORTRAIT_H / 2;
    const off = { x: 0, y: pY - vh * 1.15, o: 0, dark: 0.6 };
    const L = {
      name, product: -1, art: HERO_ART,
      portrait: { x: 0, y: pY, o: 1, dark: 1 },
      word: { text: 'SIFAT', italic: false, x: 0, y: n ? vh * 0.2 : vh * 0.17, w: n ? 1.04 : 0.9, o: 1 },
      screen: { x: 0, y: 0, w: 0, o: 0 },
      form: { kind: 'halo', cx: 0, cy: n ? 0 : 0.3, clear: null, hero: true, mul: 1 },
      glow: { x: n ? 0.45 : 0.44, y: n ? 0.6 : 0.66 }, dim: 0, cam: { x: 0, y: 0 }, groundY,
      mote: { x: -2, amt: 0 }
    };
    if (name === 'about' || name === 'contact') {
      L.word.text = name === 'about' ? 'AHMED' : 'HELLO';
      L.form.hero = false;
      if (n) { L.portrait.dark = 0.3; L.word.o = 0.3; L.word.y = vh * 0.3; L.dim = 0.3; L.form.mul = 0.6; L.mote = { x: 2, amt: 0.75 }; }
      else { L.portrait.x = vw * 0.25; L.word.x = vw * 0.25; L.word.w = 0.5; L.word.y = vh * 0.16; L.form.cx = vw * 0.25; L.form.clear = vw * 0.02; L.glow.x = 0.7; L.mote = { x: 0.08, amt: 0.85 }; }
    }
    if (name === 'products' || name === 'project') {
      const p = PRODUCTS[pi] || PRODUCTS[0];
      L.product = pi; L.art = p.art;
      L.portrait = { ...off, x: n ? 0 : vw * 0.24 };
      L.word = { text: p.art.word, italic: true, x: 0, y: n ? vh * 0.36 : vh * 0.22, w: n ? 1.02 : 0.94, o: 1 };
      const sw = n ? Math.min(0.86 * vw, 0.38 * vh * SCREEN_W / SCREEN_H) : Math.min(0.5 * vw, 0.58 * vh * SCREEN_W / SCREEN_H);
      L.screen = { x: n ? 0 : vw * 0.17, y: n ? vh * 0.17 : vh * 0.02, w: sw, o: 1 };
      if (name === 'project' && !n) { L.screen.x = vw * 0.2; L.screen.y = vh * 0.0; L.word.y = vh * 0.22; }
      L.form = { kind: 'halo', cx: L.screen.x, cy: L.screen.y, clear: n ? null : -vw * 0.06, hero: false, mul: 1, low: n ? -vh * 0.02 : null, hole: n ? sw * 0.56 : vw * 0.16 };
      L.glow = { x: n ? 0.5 : 0.62, y: n ? 0.72 : 0.55 };
      L.mote = n ? { x: 2, amt: 0 } : { x: -0.12, amt: 0.85 };
    }
    if (name === 'stack') {
      L.portrait = off;
      L.word = { text: 'STACK', italic: false, x: n ? 0 : vw * 0.24, y: n ? vh * 0.3 : vh * 0.02, w: n ? 0.95 : 0.46, o: n ? 0.25 : 0.5 };
      L.form = { kind: 'sphere', cx: n ? 0 : vw * 0.25, cy: n ? vh * 0.24 : 0, clear: null, mul: n ? 0.6 : 1 };
      L.glow = { x: n ? 0.5 : 0.72, y: n ? 0.7 : 0.5 }; L.dim = n ? 0.3 : 0.1;
      L.mote = n ? { x: 2, amt: 0.7 } : { x: 0.02, amt: 0.85 };
    }
    if (name === 'services') {
      L.portrait = off;
      L.word = { text: 'CRAFT', italic: true, x: vw * 0.12, y: vh * 0.3, w: 0.7, o: 0.12 };
      L.form = { kind: 'ring', cx: n ? 0 : vw * 0.26, cy: vh * 0.27, clear: null, mul: 0.5 };
      L.glow = { x: 0.5, y: 0.9 }; L.dim = 0.5;
      L.mote = { x: 2, amt: 0.8 };
    }
    L.pieceMul = L.form.mul == null ? 1 : L.form.mul;
    return L;
  }

  /* formation: where piece k of a set wants to be */
  const tmpV = new THREE.Vector3();
  function formation(form, it, idx, count, time, out) {
    const { vw, vh } = view;
    if (form.kind === 'sphere') {
      const r = Math.min(vw, vh) * (narrow() ? 0.34 : 0.3);
      const k = (idx + 0.5) / count, phi = Math.acos(1 - 2 * ((k + it.r1 * 0.13) % 1)), th = Math.PI * (1 + Math.sqrt(5)) * (idx + it.r2 * 3) + time * 0.12;
      out.set(Math.sin(phi) * Math.cos(th) * r + form.cx, Math.cos(phi) * r + form.cy, Math.sin(phi) * Math.sin(th) * r * 0.8 - 1);
      return out;
    }
    if (form.kind === 'ring') {
      const a = it.r1 * Math.PI * 2 + time * 0.06 * (0.6 + it.r2);
      out.set(form.cx + Math.cos(a) * vw * (0.18 + it.r2 * 0.1), Math.sin(a) * vh * 0.08 + (it.r3 - 0.5) * vh * 0.12 + form.cy, Math.sin(a) * 4 - 8 + it.r4 * 3);
      return out;
    }
    // halo around the subject, at several depths; nothing in front of the face or the text
    const a = it.r1 * Math.PI * 2;
    const rx = (0.2 + it.r2 * 0.3) * vw, ry = (0.16 + it.r2 * 0.3) * vh;
    let x = form.cx + Math.cos(a) * rx, y = form.cy + Math.sin(a) * ry;
    const z = -8 + it.r3 * 12;
    const hole = form.hole || vw * 0.16;
    if (z > 0 && Math.abs(x - form.cx) < hole) x = form.cx + Math.sign(x - form.cx || 1) * (hole + vw * it.r4 * 0.08);
    if (z > -3 && !narrow()) { if (y > vh * 0.36) y = vh * 0.72 - y; if (y < -vh * 0.4) y = -vh * 0.8 - y; }
    if (form.clear != null && x < form.clear) x = form.clear + (form.clear - x) * 0.45 + vw * 0.02;
    if (form.hero && !narrow()) { if (y < -vh * 0.26 && Math.abs(x) > vw * 0.19) y = -vh * 0.26 + (y + vh * 0.26) * -0.3; if (y > vh * 0.36) y = vh * 0.36 - (y - vh * 0.36); }
    if (form.low != null && y < form.low) y = form.low + (form.low - y) * 0.3;
    out.set(x, y, z);
    return out;
  }

  /* ---------- state ---------- */
  const state = {
    portrait: { x: 0, y: -20, o: 0, dark: 1 }, word: { x: 0, y: 0, w: 0.9, o: 0 }, screen: { x: 0, y: 0, w: 0, o: 0 },
    glow: { x: 0.44, y: 0.66 }, dim: 0, cam: { x: 0, y: 0 }, groundY: -5.5, mote: { x: -2, amt: 0 }, pieceMul: 1
  };
  let target = look(mode === 'project' ? 'project' : 'hero', opts.product || 0);
  let blendB = null, blendT = 0, formA = target.form, formB = target.form;
  let curArt = null, curWordKey = '', curPieces = null;
  let wipeT = 1;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false };
  let introT = still ? 1 : 0, introRunning = false;
  let time = 0, last = performance.now(), running = false, needsFrame = true, raf = 0;

  function applyArt(art, instant) {
    if (curArt === art) return;
    const prev = curArt; curArt = art;
    // colour field wipe
    if (instant || !prev) {
      bgUniforms.uA.value.set(art.field); bgUniforms.uB.value.set(art.field);
      bgUniforms.uGA.value.set(art.glow); bgUniforms.uGB.value.set(art.glow); wipeT = 1; bgUniforms.uWipe.value = 0;
    } else {
      if (wipeT < 1 && bgUniforms.uWipe.value > 0.5) { bgUniforms.uA.value.copy(bgUniforms.uB.value); bgUniforms.uGA.value.copy(bgUniforms.uGB.value); }
      else if (wipeT >= 1) { bgUniforms.uA.value.copy(bgUniforms.uB.value); bgUniforms.uGA.value.copy(bgUniforms.uGB.value); }
      bgUniforms.uB.value.set(art.field); bgUniforms.uGB.value.set(art.glow); wipeT = 0;
    }
    rim.userData.target = new THREE.Color(art.glow);
    key.userData.target = new THREE.Color(art === HERO_ART ? '#ffb98a' : '#fff1e4');
    floorU.uGlow.value.set(art.glow);
    portraitU.uRim.value.set(art.glow);
    moteU.uSpark.userData = new THREE.Color(art.hue[0]);
    moteU.uGlyph.userData = new THREE.Color(art.ink);
    // pieces: which shapes, what colours, and a burst outward
    curPieces = art.pieces;
    pieceSets.forEach((s) => {
      s.scaleT = art.pieces.includes(s.type) ? 1 : 0;
      s.items.forEach((it, i) => {
        it.colT.set(art.hue[(i + s.ti) % art.hue.length]);
        if (instant || !prev) it.col.copy(it.colT);
        if (!instant && prev) { tmpV.set(it.pos.x - state.screen.x, it.pos.y - state.screen.y, 0).normalize().multiplyScalar(6 + it.r4 * 6); it.vel.add(tmpV); it.vel.z += (it.r3 - 0.5) * 8; }
      });
    });
    needsFrame = true;
  }

  function applyWord(w, instant) {
    const k = w.text + (w.italic ? '/i' : '');
    if (k === curWordKey) return;
    curWordKey = k;
    const back = words[1 - wordFront];
    const info = getWord(w.text, w.italic);
    back.userData.u.uMap.value = info.tex; back.userData.aspect = info.aspect; back.userData.k = k;
    wordFront = 1 - wordFront;
    wordAnim = instant ? 1 : 0;
  }

  function applyProduct(pi, instant) {
    if (pi < 0 || pi === screenProduct) return;
    const first = screenProduct < 0 || state.screen.o < 0.05;
    screenProduct = pi;
    loadShotOnce(pi);
    if (first || instant) { setFace(screenFace, pi); return; }
    const hidden = 1 - screenFace;
    setFace(hidden, pi);
    screenFace = hidden;
    screenFlipFrom = screenFlip; screenFlipTo = Math.round(screenFlip / Math.PI) * Math.PI + Math.PI; screenFlipT = 0;
  }
  const loaded = new Set();
  function loadShotOnce(i) { if (loaded.has(i)) return; loaded.add(i); loadShot(i).then(() => { needsFrame = true; }); }

  function setTarget(nameA, piA, nameB, piB, t) {
    target = look(nameA, piA);
    blendB = nameB ? look(nameB, piB) : null;
    blendT = blendB ? clamp01(t) : 0;
    const dom = blendT > 0.5 && blendB ? blendB : target;
    applyArt(dom.art, false);
    applyWord(dom.word, false);
    if (dom.product >= 0) applyProduct(dom.product, false);
    formA = target.form; formB = blendB ? blendB.form : target.form;
    needsFrame = true;
  }

  function blended(path) {
    const a = path.split('.').reduce((o, k) => o[k], target);
    if (!blendB) return a;
    const b = path.split('.').reduce((o, k) => o[k], blendB);
    return mix(a, b, ease(blendT));
  }

  /* ---------- per-frame update ---------- */
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = new THREE.Vector3(), fA = new THREE.Vector3(), fB = new THREE.Vector3();
  const ray = new THREE.Vector3(), camPos = new THREE.Vector3();
  function update(dt, realDt = dt) {
    const k = still ? 1000 : 4.2;
    // intro timeline
    if (introRunning) { introT = Math.min(1, introT + realDt / 2.3); if (introT >= 1) introRunning = false; }
    const I = introT;
    bgUniforms.uKey.value = still ? 1 : ease(I * 1.6);
    portraitU.uLight.value = still ? 1 : ease((I - 0.08) / 0.6);
    portraitU.uSweep.value = still ? -1 : mix(-0.6, 1.8, clamp01((I - 0.15) / 0.75));
    moteU.uAlpha.value = still ? 1 : ease((I - 0.2) / 0.6);

    // numeric blend
    for (const key2 of ['mote.x', 'mote.amt', 'pieceMul', 'portrait.x', 'portrait.y', 'portrait.o', 'portrait.dark', 'word.x', 'word.y', 'word.w', 'word.o', 'screen.x', 'screen.y', 'screen.w', 'screen.o', 'glow.x', 'glow.y', 'dim', 'cam.x', 'cam.y', 'groundY']) {
      const parts = key2.split('.');
      const tv = blended(key2);
      if (parts.length === 1) state[key2] = damp(state[key2], tv, k, dt);
      else state[parts[0]][parts[1]] = damp(state[parts[0]][parts[1]], tv, parts[0] === 'screen' ? k * 0.9 : k, dt);
    }

    // camera with pointer parallax and the intro dolly
    pointer.sx = damp(pointer.sx, pointer.x, 3, dt); pointer.sy = damp(pointer.sy, pointer.y, 3, dt);
    const dolly = 1 + 0.14 * (1 - easeOut(I));
    camera.position.set(state.cam.x + pointer.sx * 0.45, state.cam.y + pointer.sy * 0.3, view.dist * dolly);
    camera.lookAt(state.cam.x * 0.9, state.cam.y, 0);

    // background
    if (wipeT < 1) { wipeT = Math.min(1, wipeT + dt / 1.05); bgUniforms.uWipe.value = ease(wipeT); if (wipeT >= 1) { bgUniforms.uA.value.copy(bgUniforms.uB.value); bgUniforms.uGA.value.copy(bgUniforms.uGB.value); bgUniforms.uWipe.value = 0; } }
    bgUniforms.uGlowPos.value.set(state.glow.x + pointer.sx * 0.02, state.glow.y + pointer.sy * 0.02);
    bgUniforms.uDim.value = state.dim;
    bgUniforms.uGlowAmt.value = damp(bgUniforms.uGlowAmt.value, curArt && curArt.glowAmt != null ? curArt.glowAmt : 1, 2.5, dt);
    bgUniforms.uTime.value = time;
    if (rim.userData.target) rim.color.lerp(rim.userData.target, 1 - Math.exp(-3 * dt));
    if (key.userData.target) key.color.lerp(key.userData.target, 1 - Math.exp(-3 * dt));
    if (moteU.uSpark.userData && moteU.uSpark.userData.isColor) moteU.uSpark.value.lerp(moteU.uSpark.userData, 1 - Math.exp(-3 * dt));
    if (moteU.uGlyph.userData && moteU.uGlyph.userData.isColor) moteU.uGlyph.value.lerp(moteU.uGlyph.userData, 1 - Math.exp(-3 * dt));

    // portrait
    portrait.position.set(state.portrait.x, state.portrait.y + (1 - easeOut(I)) * -0.5, 0);
    portraitU.uDark.value = state.portrait.dark * clamp01(state.portrait.o * 1.5);
    portrait.visible = state.portrait.o > 0.01 && state.portrait.y > -view.vh * 1.5;
    floor.position.set(state.portrait.x, state.groundY - 0.05, 0.2);
    floorU.uOpacity.value = state.portrait.o * state.portrait.dark * (mode === 'home' ? 1 : 0);

    // words: scale so the apparent width matches the look at the word's depth
    if (wordAnim < 1) wordAnim = Math.min(1, wordAnim + dt / 0.75);
    const depthScale = (view.dist - WORD_Z) / view.dist;
    words.forEach((w, i) => {
      const front = i === wordFront;
      const a = front ? ease(wordAnim) : 1 - ease(wordAnim);
      const u = w.userData.u;
      if (!u.uMap.value) { w.visible = false; return; }
      const width = state.word.w * view.vw * depthScale;
      w.scale.set(width, width / (w.userData.aspect || 4), 1);
      const lift = front ? (1 - ease(wordAnim)) * -0.8 : ease(wordAnim) * 0.9;
      w.position.set(state.word.x * depthScale, (state.word.y + lift) * depthScale, WORD_Z);
      u.uOpacity.value = a * state.word.o;
      u.uReveal.value = still ? 1 : ease((I - 0.25) / 0.6);
      u.uTint.value.set(curArt ? curArt.ink : '#f4ead9');
      w.visible = u.uOpacity.value > 0.003;
    });

    // screen
    if (screenFlipT < 1) { screenFlipT = Math.min(1, screenFlipT + dt / 1.0); }
    const fe = screenFlipT < 1 ? (() => { const t = screenFlipT; const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); })() : 1;
    screenFlip = mix(screenFlipFrom, screenFlipTo, fe);
    const so = state.screen.o;
    const ss = state.screen.w / SCREEN_W * (0.6 + 0.4 * easeOut(so)) * (1 - Math.sin(Math.PI * Math.min(1, screenFlipT)) * 0.12);
    screen.visible = so > 0.01 && ss > 0.001;
    screen.scale.setScalar(Math.max(ss, 0.0001));
    screen.position.set(state.screen.x, state.screen.y + Math.sin(time * 0.8) * 0.12 * (still ? 0 : 1) - (1 - so) * 3, 0.6);
    screen.rotation.set(-pointer.sy * 0.12 + 0.04, screenFlip - 0.22 * (view.aspect > 0.8 ? 1 : 0) + pointer.sx * 0.22 + (1 - so) * 0.9, Math.sin(time * 0.5) * 0.015);
    glare.material.uniforms.uShift.value = pointer.sx * 0.3 + Math.sin(screenFlip) * 0.5;

    // pieces
    camPos.copy(camera.position);
    ray.set(pointer.sx, pointer.sy, 0.5).unproject(camera).sub(camPos).normalize();
    const bT = blendB ? ease(blendT) : 0;
    const pdt = Math.min(dt, 0.08);
    pieceSets.forEach((s) => {
      s.scale = damp(s.scale, s.scaleT, 3.2, dt);
      const on = s.scale > 0.002;
      s.mesh.visible = on;
      if (!on) return;
      const n = s.items.length;
      s.items.forEach((it, i) => {
        formation(formA, it, i, n, time, fA);
        if (blendB && formB !== formA) { formation(formB, it, i, n, time, fB); fA.lerp(fB, bT); }
        if (!still) { fA.x += Math.sin(time * 0.4 + it.r1 * 20) * 0.35; fA.y += Math.cos(time * 0.33 + it.r2 * 20) * 0.3; }
        if (still) it.pos.copy(fA);
        else {
          tmpV.copy(fA).sub(it.pos).multiplyScalar(9); it.vel.addScaledVector(tmpV, pdt); it.vel.multiplyScalar(Math.exp(-3.6 * pdt));
          // cursor pushes nearby pieces aside
          if (pointer.active) {
            const tt = (it.pos.z - camPos.z) / ray.z;
            const px = camPos.x + ray.x * tt, py = camPos.y + ray.y * tt;
            const dx = it.pos.x - px, dy = it.pos.y - py, d = Math.hypot(dx, dy);
            const R = 2.6;
            if (d < R && d > 0.0001) { const f = (R - d) / R * 26 * pdt; it.vel.x += dx / d * f; it.vel.y += dy / d * f; }
          }
          it.pos.addScaledVector(it.vel, pdt);
          it.rot.x += it.spin.x * dt; it.rot.y += it.spin.y * dt; it.rot.z += it.spin.z * dt;
        }
        it.col.lerp(it.colT, 1 - Math.exp(-2.5 * dt));
        const intro = still ? 1 : easeOut((I - 0.3 - it.delay * 0.35) / 0.45);
        const sc = it.size * s.scale * intro * state.pieceMul * (it.pos.z > 1 ? 0.8 : 1);
        q.setFromEuler(it.rot); sv.setScalar(Math.max(sc, 0.0001));
        m4.compose(it.pos, q, sv);
        s.mesh.setMatrixAt(i, m4); s.mesh.setColorAt(i, it.col);
      });
      s.mesh.instanceMatrix.needsUpdate = true; s.mesh.instanceColor.needsUpdate = true;
    });

    // motes follow the subject loosely
    moteU.uTime.value = time;
    moteU.uClear.value = state.mote.x; moteU.uClearAmt.value = state.mote.amt;
    moteU.uCenter.value.set(state.cam.x, 0);
    moteU.uPointer.value.set(pointer.active ? pointer.sx : 9, pointer.active ? pointer.sy : 9);
  }

  function render() {
    if (composer) composer.render(); else renderer.render(scene, camera);
  }

  // adaptive quality: slow devices drop bloom, then resolution, then frame rate
  let quality = 0, ema = 16, frames = 0, throttle = false;
  const baseDpr = renderer.getPixelRatio();
  function degrade() {
    quality++;
    if (quality >= 1) { composer = null; if (quality === 1) renderer.setPixelRatio(Math.min(1, baseDpr)); }
    if (quality === 2) renderer.setPixelRatio(0.7);
    if (quality >= 3) { renderer.setPixelRatio(0.5); throttle = true; }
    resize();
  }
  function frame(now) {
    raf = 0;
    const gap = now - last;
    const dt = Math.min(0.25, gap / 1000); last = now;
    if (running && !still) { ema = ema * 0.85 + gap * 0.15; if (++frames > 4 && ema > 55 && quality < 3) { if (ema > 220) { quality = 2; } degrade(); frames = 0; ema = 30; } }
    window.__stageInfo = { quality, ema: Math.round(ema) };
    if (!still) time += dt;
    update(still ? 1 : dt, Math.min(0.25, gap / 1000));
    render();
    needsFrame = false;
    if (running && !still) { if (throttle) setTimeout(() => { if (running && !raf) raf = requestAnimationFrame(frame); }, 110); else raf = requestAnimationFrame(frame); }
  }
  function kick() { if (still) { if (!raf) raf = requestAnimationFrame(frame); } }

  /* ---------- startup ---------- */
  resize();
  // fonts first, so the canvas words use the display face
  try { await Promise.race([Promise.all([document.fonts.load('900 120px "Bodoni Moda"'), document.fonts.load('italic 900 120px "Bodoni Moda"')]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fall back to serif */ }
  onProgress(0.35);
  if (mode === 'home') {
    const src = mobile ? opts.portraitSmall : opts.portrait;
    await new Promise((res) => texLoader.load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; portraitU.uMap.value = t; res(); }, undefined, () => res()));
  } else {
    await loadShot(opts.product || 0); loaded.add(opts.product || 0);
  }
  onProgress(0.6);
  // first look, applied instantly
  const first = look(mode === 'project' ? 'project' : 'hero', opts.product || 0);
  applyArt(first.art, true); applyWord(first.word, true);
  if (first.product >= 0) applyProduct(first.product, true);
  Object.assign(state.portrait, { x: first.portrait.x, y: first.portrait.y, o: first.portrait.o, dark: first.portrait.dark });
  Object.assign(state.word, first.word); Object.assign(state.screen, first.screen); Object.assign(state.glow, first.glow);
  state.groundY = first.groundY;
  pieceSets.forEach((s) => s.items.forEach((it, i) => { formation(first.form, it, i, s.items.length, 0, it.pos); if (!still) it.pos.multiplyScalar(1.6).setZ(it.pos.z - 14); }));
  if (mode === 'home') PRODUCTS.forEach((_, i) => setTimeout(() => loadShotOnce(i), 1200 + i * 150));
  // compile every program before the curtain lifts
  for (const s of pieceSets) s.mesh.visible = true;
  portrait.visible = mode === 'home'; screen.visible = true; words.forEach((w) => { w.visible = true; });
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); else renderer.compile(scene, camera); } catch (e) { renderer.compile(scene, camera); }
  onProgress(0.9);
  update(0.016); render();
  onProgress(1);

  const api = {
    renderer, view,
    setTarget,
    playIntro() { if (still) return; introT = 0; introRunning = true; last = performance.now(); },
    pointerMove(nx, ny) { pointer.x = nx; pointer.y = ny; pointer.active = true; kick(); },
    pointerLeave() { pointer.active = false; pointer.x = 0; pointer.y = 0; },
    resize() { resize(); kick(); },
    start() { if (running) return; running = true; last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); },
    stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    renderOnce() { kick(); },
    get running() { return running; }
  };
  return api;
}
