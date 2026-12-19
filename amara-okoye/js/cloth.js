// Cloth: a net of points joined by threads (Verlet integration), plus the material that makes it look like one.
import * as THREE from '../vendor/three.min.js';
import { fabric, paint } from './fabrics.js';
import { letGo } from './folds.js';

// How many fixed steps to take now. A slow machine takes one per frame and moves a little slower, so it never falls behind.
export function ticks(o, dt) { o.acc = Math.min((o.acc || 0) + dt, .05); let n = Math.floor(o.acc * 60 + 1e-6); o.acc -= n / 60; if (!o.ms || o.ms > 5) n = Math.min(n, 1); return n; } // the first step is measured before a second is allowed
export const cost = (o, ms) => { o.ms = Math.max(ms, (o.ms || ms) * .9 + ms * .1); }; // rises at once, settles slowly
export const SMALL = matchMedia('(max-width: 820px), (pointer: coarse)').matches;

export class Cloth {
  /** nu x nv points. place(u, v, out) gives each point's starting position; loop joins the sides into a tube. */
  constructor({ nu, nv, w, h, place, loop = false, restU, restV }) {
    this.nu = nu; this.nv = nv; this.loop = loop; const n = this.n = nu * nv;
    this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.free = new Float32Array(n).fill(1);
    this.home = new Float32Array(n * 3); this.tetherTo = new Int32Array(n).fill(-1); this.tether = new Float32Array(n);
    const o = [0, 0, 0], uv = new Float32Array((nu + (loop ? 1 : 0)) * nv * 2);
    for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k += 3) { place(i / (loop ? nu : nu - 1), j / (nv - 1), o); this.p.set(o, k); this.q.set(o, k); this.home.set(o, k); }
    const A = [], B = [], L = [], K = [], late = [], du = w / (loop ? nu : nu - 1), dv = h / (nv - 1), id = (i, j) => j * nu + (loop ? (i + nu) % nu : i);
    const ru = restU || (() => du), rv = restV || (() => dv);
    const add = (a, b, l, k) => { if (k < 1) { late.push([a, b, l, k]); return; } A.push(a); B.push(b); L.push(l); K.push(k); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const R = loop || i < nu - 1, D = j < nv - 1, x = ru(j), y = rv(j);
      if (D) add(id(i, j), id(i, j + 1), y, 1);
      if (R) add(id(i, j), id(i + 1, j), x, 1);
      if (R && D) { const d = Math.hypot(x, y); add(id(i, j), id(i + 1, j + 1), d, .35); add(id(i + 1, j), id(i, j + 1), d, .35); }
      if (loop || i < nu - 2) add(id(i, j), id(i + 2, j), x * 2, -1);
      if (j < nv - 2) add(id(i, j), id(i, j + 2), y * 2, -1);
    }
    this.threads = A.length; for (const [a, b, l, k] of late) { A.push(a); B.push(b); L.push(l); K.push(k); }
    this.A = Uint16Array.from(A); this.B = Uint16Array.from(B); this.L = Float32Array.from(L); this.K = Float32Array.from(K);
    // geometry; a tube repeats its first column so the pattern can close
    const gu = this.gu = nu + (loop ? 1 : 0), g = this.geo = new THREE.BufferGeometry(), ix = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < gu; i++) { uv[(j * gu + i) * 2] = i / (gu - 1); uv[(j * gu + i) * 2 + 1] = 1 - j / (nv - 1); if (i < gu - 1 && j < nv - 1) { const a = j * gu + i; ix.push(a, a + gu, a + 1, a + 1, a + gu, a + gu + 1); } }
    this.pos = new THREE.BufferAttribute(loop ? new Float32Array(gu * nv * 3) : this.p, 3); this.pos.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pos); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.N = new Float32Array(n * 3);
    this.gravity = -9; this.drag = .985; this.bend = .05; this.iter = 6; this.lift = 1; this.wind = null; this.collide = null; this.acc = 0; this.time = 0;
    this.sync();
  }
  pin(k, on = true) { this.free[k] = on ? 0 : 1; }
  /** No point may hang further from its pin than the cloth allows. Cheap, and it stops the cloth stretching. */
  hang(to, len) { for (let k = 0; k < this.n; k++) { this.tetherTo[k] = to(k); this.tether[k] = len(k); } }
  loose() { this.tetherTo.fill(-1); }

  step(dt) {
    const { p, q, free, n, A, B, L, K, N } = this, g = this.gravity * dt * dt, t = this.time += dt, f = [0, 0, 0], d = Math.pow(this.drag, dt * 60), lift = this.lift * dt * dt;
    for (let k = 0, i = 0; k < n; k++, i += 3) {
      if (!free[k]) { q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2]; continue; }
      let vx = (p[i] - q[i]) * d, vy = (p[i + 1] - q[i + 1]) * d, vz = (p[i + 2] - q[i + 2]) * d;
      if (this.wind) { // air only pushes along the surface normal
        this.wind(p[i], p[i + 1], p[i + 2], t, f, k);
        const a = (N[i] * (f[0] - vx / dt) + N[i + 1] * (f[1] - vy / dt) + N[i + 2] * (f[2] - vz / dt)) * lift;
        vx += N[i] * a; vy += N[i + 1] * a; vz += N[i + 2] * a;
      }
      const m = .25, s = Math.sqrt(vx * vx + vy * vy + vz * vz); if (s > m) { vx *= m / s; vy *= m / s; vz *= m / s; }
      q[i] = p[i]; q[i + 1] = p[i + 1]; q[i + 2] = p[i + 2];
      p[i] += vx; p[i + 1] += vy + g; p[i + 2] += vz;
    }
    const bend = this.bend;
    for (let it = 0; it < this.iter; it++) {
      const m = it % 2 ? this.threads : A.length;
      for (let c = 0; c < m; c++) {
        const a = A[c], b = B[c], wa = free[a], wb = free[b], w = wa + wb; if (!w) continue;
        const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6;
        const r = L[c], g2 = K[c], s = (l - r) / l * (g2 < 0 ? bend : l > r ? g2 : g2 * .8) / w;
        if (wa) { const h = s * wa; p[i] += x * h; p[i + 1] += y * h; p[i + 2] += z * h; }
        if (wb) { const h = s * wb; p[j] -= x * h; p[j + 1] -= y * h; p[j + 2] -= z * h; }
      }
      const T = this.tetherTo, R = this.tether;
      for (let k = 0; k < n; k++) {
        const o = T[k]; if (o < 0 || !free[k]) continue;
        const i = k * 3, j = o * 3, x = p[i] - p[j], y = p[i + 1] - p[j + 1], z = p[i + 2] - p[j + 2], l = Math.sqrt(x * x + y * y + z * z);
        if (l > R[k]) { const s = R[k] / l; p[i] = p[j] + x * s; p[i + 1] = p[j + 1] + y * s; p[i + 2] = p[j + 2] + z * s; }
      }
      if (this.collide) this.collide(p, q, free, n);
    }
  }
  /** Advance by real time in fixed steps, whatever the screen's refresh rate. */
  run(dt, before) {
    let n = ticks(this, dt); const did = n > 0, t0 = performance.now(), k = n;
    while (n--) { before && before(1 / 60); this.normals(); this.step(1 / 60); }
    if (did) cost(this, (performance.now() - t0) / k);
    if (did) this.sync();
  }
  normals() {
    const { p, N, nu, nv, loop } = this;
    for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k += 3) {
      const l = (j * nu + (i ? i - 1 : loop ? nu - 1 : 0)) * 3, r = (j * nu + (i < nu - 1 ? i + 1 : loop ? 0 : i)) * 3, u = ((j ? j - 1 : 0) * nu + i) * 3, d = ((j < nv - 1 ? j + 1 : j) * nu + i) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, s = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
      N[k] = x * s; N[k + 1] = y * s; N[k + 2] = z * s;
    }
  }
  sync() {
    this.normals();
    const { nu, nv, gu, loop, p, N, geo } = this; let a = geo.attributes.normal;
    if (!a) { a = new THREE.BufferAttribute(new Float32Array(gu * nv * 3), 3); geo.setAttribute('normal', a); }
    if (loop) for (let j = 0; j < nv; j++) for (let i = 0; i < gu; i++) { const s = (j * nu + i % nu) * 3, d = (j * gu + i) * 3, P = this.pos.array; for (let k = 0; k < 3; k++) { P[d + k] = p[s + k]; a.array[d + k] = N[s + k]; } }
    else a.array.set(N);
    this.pos.needsUpdate = a.needsUpdate = true;
  }
  dispose() { this.geo.dispose(); }
}

export const tex = (c, srgb, aniso = 8) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

/** Material for a fabric. src lets the caller pass lettered canvases; rep = [x, y] pattern repeats. */
export function clothMaterial(id, c = 0, { src = paint(id, c), rep = [1, 1], bump = 1 } = {}) {
  const f = fabric(id), m = new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide, roughness: id === 'silk' ? .46 : id === 'brocade' ? .5 : f.rough, metalness: id === 'silk' ? .1 : 0, map: tex(src.map, true), bumpMap: tex(src.height), bumpScale: bump * (id === 'silk' ? 0 : id === 'lace' ? 2.4 : id === 'asooke' || id === 'akwete' ? 1.6 : .9),
    sheen: id === 'silk' ? .9 : f.sheen * .45, sheenRoughness: id === 'silk' ? .32 : .5, sheenColor: new THREE.Color(f.colours[c][2]).lerp(new THREE.Color('#fff'), .3), envMapIntensity: id === 'silk' ? .9 : .7,
  });
  if (src.holes) { m.alphaMap = tex(src.holes); m.alphaTest = .42; }
  if (f.sheer) { m.transparent = true; m.opacity = f.sheer; m.depthWrite = false; }
  if (id === 'brocade') { m.roughnessMap = null; m.clearcoat = .1; m.clearcoatRoughness = .55; }
  for (const t of [m.map, m.bumpMap, m.alphaMap]) if (t) t.repeat.set(...rep);
  m.shadowSide = THREE.DoubleSide; m.userData.weave = { silk: .06, organza: .14, lace: .22, brocade: .2, eleko: .42, oniko: .42, asooke: .6, akwete: .55 }[id] ?? .4;
  return m;
}
export function freeMaterial(m) { for (const k of ['map', 'bumpMap', 'alphaMap']) m[k] && m[k].dispose(); m.userData.fold && letGo(m.userData.fold); m.dispose(); }

// One renderer draws every scene on the page, one after another, and each scene keeps its own flat canvas.
// So a page with six scenes still has one WebGL context, and a canvas always scrolls exactly with the page.
let R = null, RW = 0, RH = 0, env = null, lost = false, born = 0;
function gl() {
  if (R) return R;
  const cv = document.createElement('canvas'), cx = cv.getContext('webgl2', { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!cx) throw new Error('no WebGL'); // asked once, quietly
  R = new THREE.WebGLRenderer({ canvas: cv, context: cx, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.setPixelRatio(1); R.setScissorTest(true);
  // big enough for a scene the size of the screen from the start: growing it later, mid-scroll, means a new drawing buffer
  { const k = Math.min(devicePixelRatio, SMALL ? 1.35 : 1.75); RW = Math.ceil(innerWidth * k); RH = Math.ceil(innerHeight * k); R.setSize(RW, RH, false); }
  // If the browser takes the graphics memory away, every scene keeps its last picture and goes on when it comes back
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); R.domElement.addEventListener('webglcontextrestored', () => { lost = false; env = null; born++; });
  return R;
}
// studio_small_09 from Poly Haven (CC0), stored as an 8-bit picture: light = 439 * (value / 255)^4
let photo = null; const room = new Promise(res => { const i = new Image(); i.onload = () => { photo = i; res(i); }; i.onerror = () => res(null); i.src = 'media/tex/studio.png'; }); export const studioReady = room;
function fromPhoto(r) {
  const w = 256, h = w / 2, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(photo, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data, d = new Uint16Array(w * h * 4), one = THREE.DataUtils.toHalfFloat(1), T = new Uint16Array(256);
  for (let i = 0; i < 256; i++) T[i] = THREE.DataUtils.toHalfFloat(Math.min(6e4, 439 * Math.pow(i / 255, 4)));
  for (let i = 0; i < w * h; i++) { d[i * 4] = T[px[i * 4]]; d[i * 4 + 1] = T[px[i * 4 + 1]]; d[i * 4 + 2] = T[px[i * 4 + 2]]; d[i * 4 + 3] = one; }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  r.setScissorTest(false); const p = new THREE.PMREMGenerator(r), e = p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); r.setScissorTest(true); return e;
}
/** True when the page can draw in 3D. The context it opens is the one every scene then uses. */
export const hasGL = () => { try { return !!gl(); } catch { return false; } };
/** A photo studio for reflections: the real one when its picture is here, soft boxes for the first moments. */
export function studio() {
  if (env || lost) return env;
  if (photo) { env = fromPhoto(gl()); return env; }
  room.then(i => { if (!i || lost) return; const was = env; env = null; studio(); if (env) { born++; if (was) setTimeout(() => was.dispose(), 2000); } });
  const s = new THREE.Scene(), box = (x, y, z, w, h, i, col = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(.34, .33, .37);
  box(-6, 5, 5, 4, 7, 4.5, '#fff4e6'); box(7, 3, 3, 2, 8, 2.6, '#e8ecff'); box(0, 9, 0, 9, 4, 2.2); box(0, -6, 4, 12, 4, .35); box(3, 2, -8, 8, 5, 1.1);
  const r = gl(); r.setScissorTest(false); const p = new THREE.PMREMGenerator(r); env = p.fromScene(s, SMALL ? 0 : .03, .1, 100, { size: SMALL ? 64 : 128 }).texture; p.dispose(); r.setScissorTest(true); return env;
}
const tone = (r, s) => { const t = s.userData.tone ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; if (r.toneMapping !== t) r.toneMapping = t; r.toneMappingExposure = s.userData.exposure || 1; };
/** A view: looks like a renderer to a scene, draws with the shared one. Lowers its own sharpness when frames come late. */
export function makeRenderer(canvas) {
  const g = canvas.getContext('2d'), v = {
    ratio: 1, q: 1, w: 0, h: 0, last: 0, slow: 0,
    setPixelRatio(r) { this.ratio = Math.min(r, SMALL ? 1.35 : 1.75); }, setSize(w, h) { this.w = w; this.h = h; this.fit(); },
    fit() { const k = this.ratio * this.q, w = Math.max(1, Math.round(this.w * k)), h = Math.max(1, Math.round(this.h * k)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    upload(textures) { const r = gl(); if (!lost) for (const t of textures) t && r.initTexture(t); },
    prepare(scene, cam, textures = []) { const r = gl(); if (lost) return; tone(r, scene); for (const t of textures) t && r.initTexture(t); r.compile(scene, cam); },
    /** Builds the program for a material that is not hanging yet. */
    early(scene, cam, m) { const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.visible = false; o.castShadow = o.receiveShadow = true; scene.add(o); tone(gl(), scene); if (!lost) return gl().compileAsync(scene, cam).catch(() => 0).then(() => {
      // and the program that draws its shadow, which compiling leaves out: one picture the size of a pin, before anyone scrolls to it
      const r = gl(); if (!lost && r.shadowMap.enabled) { o.visible = true; o.scale.setScalar(1e-4); r.setViewport(0, 0, 1, 1); r.setScissor(0, 0, 1, 1); tone(r, scene); r.render(scene, cam); }
      scene.remove(o); o.geometry.dispose(); }); },
    /** The same in small steps with a pause between them, so nothing on the page stops. */
    async warm(scene, cam, pause) { const r = gl(), maps = new Set(); scene.traverse(o => { if (o.material) for (const k of ['map', 'bumpMap', 'alphaMap']) o.material[k] && maps.add(o.material[k]); }); for (const t of maps) { if (lost) return; r.initTexture(t); await pause(); } tone(r, scene); if (!lost) await r.compileAsync(scene, cam); await pause();
      // one picture the size of a pin builds what compiling cannot: the programs that draw the shadows
      if (!lost && r.shadowMap.enabled) { let cast = false; scene.traverse(o => { cast ||= !!(o.isLight && o.castShadow); }); if (cast) { r.setViewport(0, 0, 1, 1); r.setScissor(0, 0, 1, 1); tone(r, scene); r.render(scene, cam); await pause(); } } },
    render(scene, cam) {
      if (lost) return; if (scene.environment && scene.userData.born !== born) { scene.userData.born = born; scene.environment = studio(); }
      const now = performance.now(), dt = now - this.last; this.last = now; if (dt < 120) { this.slow += ((dt > 24 ? 1 : 0) - this.slow) * .04; if (this.slow > .6 && this.q > .6) { this.q = Math.max(.6, this.q - .15); this.slow = 0; this.fit(); } }
      const r = gl(), w = canvas.width, h = canvas.height; if (w > RW || h > RH) { RW = Math.max(RW, w); RH = Math.max(RH, h); r.setSize(RW, RH, false); }
      r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); tone(r, scene); r.render(scene, cam); if (r.getContext().isContextLost()) return; g.clearRect(0, 0, w, h); g.drawImage(r.domElement, 0, RH - h, w, h, 0, 0, w, h);
    },
  }; gl(); return v;
}
export { THREE };
