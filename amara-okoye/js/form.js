// The dress form: a body made from measurements, a cut bodice, sleeves, and skirts that are real simulated cloth.
import { THREE, Cloth, clothMaterial, freeMaterial, studio, studioReady, makeRenderer, tex, SMALL, ticks, cost } from './cloth.js';
import { fabric, paint, REPEAT } from './fabrics.js';
import { pleats, noise, field, sewn, wearable, loaded } from './folds.js';
import { BASE, LENGTHS } from './names.js';
import { clamp, lerp, smooth, REDUCE } from './core.js';

// Sleeve folds: the ones at the crown are not the ones at the cuff
const pl = [pleats(13, 3), pleats(19, 8), pleats(8, 5, .7), pleats(11, 6)], fold = { puff: (a, v, q) => lerp(pl[0](a * q + .4), pl[1](a * q + v * .3), smooth(.35, .85, v)), bell: (a, v, q) => lerp(pl[3](a * q), pl[2](a * q + .5), smooth(.2, .8, v)) };
const U = .026, PI = Math.PI;                                  // world units per centimetre
const ell = (C, r) => { const k = PI * (3 * (r + 1) - Math.sqrt((3 * r + 1) * (r + 3))); const b = C / k; return [b * r, b]; };

/** Body surface from measurements, in centimetres. y = 0 is the floor. */
export class Body {
  constructor(m = BASE) {
    this.m = m; const k = this.k = m.height / 170, [ba, bb] = ell(m.bust - 5, 1.36), [ua, ub] = ell(m.bust - 13, 1.34), [wa, wb] = ell(m.waist, 1.38), [ha, hb] = ell(m.hip, 1.42), s = Math.pow(m.bust / 92, .4);
    this.rows = [[0, ha * .62, hb * .66], [48, ha * .72, hb * .76], [78, ha * .97, hb * .97], [85, ha, hb], [95, lerp(ha, wa, .45), lerp(hb, wb, .5)], [105, wa, wb], [114, ua, ub], [123, ba, bb], [129, ba * 1.02, bb * .95], [133.5, 17.6 * s, 9.2 * s], [136.5, 15.6 * s, 8.2 * s], [139, 12.1 * s, 7.2 * s], [141, 8.6 * s, 6.5], [143, 6.5, 6], [147, 5.7, 5.5], [153, 5.5, 5.3]].map(([y, a, b]) => [y * k, a, b]);
    this.bustY = 122 * k; this.waistY = 105 * k; this.hipY = 85 * k; this.cup = clamp((m.bust - 70) * .115, .8, 5);
  }
  ring(y) {
    const R = this.rows; let i = 0; while (i < R.length - 2 && y > R[i + 1][0]) i++;
    const p = R[Math.max(0, i - 1)], a = R[i], b = R[i + 1], n = R[Math.min(R.length - 1, i + 2)], t = clamp((y - a[0]) / (b[0] - a[0])), h = b[0] - a[0];
    const c = j => { const m0 = i ? (b[j] - p[j]) / (b[0] - p[0]) * h : b[j] - a[j], m1 = n === b ? b[j] - a[j] : (n[j] - a[j]) / (n[0] - a[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[j] + (t3 - t2) * m1; };
    return [c(1), c(2)];
  }
  /** A whole row of points at one height: the same as at(), with the slow parts worked out once. */
  row(y, off, S, C, X, Z) {
    const [a, b] = this.ring(y), A = a + off, D = b + off, dy = (y - this.bustY) / (y > this.bustY ? 7.5 : 5.6), e = y > 98 * this.k ? this.cup * Math.exp(-dy * dy) : 0, back = y < 100 * this.k ? 2.2 * Math.exp(-Math.pow((y - 86 * this.k) / 8, 2)) : 0;
    for (let i = 0; i < S.length; i++) { const c = C[i], x = S[i] * A; let z = c * D; if (c > 0 && e > .01) { const p = (x + a * .5) / 5.8, q = (x - a * .5) / 5.8; z += e * (Math.exp(-p * p) + Math.exp(-q * q)) * smooth(0, .35, c); } else if (c < 0) z += back * c; X[i] = x; Z[i] = z; }
  }
  /** Point on the skin at angle th (0 = front) and height y, off centimetres away from it. */
  at(th, y, off, o) {
    const [a, b] = this.ring(y), s = Math.sin(th), c = Math.cos(th); let z = c * (b + off), x = s * (a + off);
    if (c > 0 && y > 98 * this.k) { const dy = (y - this.bustY) / (y > this.bustY ? 7.5 : 5.6); for (const q of [-1, 1]) { const dx = (x - q * a * .5) / 5.8; z += this.cup * Math.exp(-dx * dx - dy * dy) * smooth(0, .35, c); } }
    if (c < 0 && y < 100 * this.k) z -= 2.2 * Math.exp(-Math.pow((y - 86 * this.k) / 8, 2)) * -c;
    o[0] = x; o[1] = y; o[2] = z; return o;
  }
}

// Signed distance in cm to the edge of the cloth: positive means there is cloth here.
function cutter(g, B) {
  const k = B.k, sl = g.sleeve && g.sleeve !== 'none', neck = g.neck;
  return (x, y, z) => {
    y /= k; const front = z > 0, ax = Math.abs(x); let d = 99;
    if (neck === 'off') d = 128.5 + (front ? -Math.pow(Math.max(0, 1 - ax / 9), 2) * 3.4 + .9 * Math.sin(Math.min(ax / 9, 1) * PI) : 0) - y;
    else if (neck === 'high') d = 149 - y;
    else {
      d = 141.4 - y;
      if (front) {
        if (neck === 'v') d = Math.min(d, (ax * 2.15 + 118.5 - y) * .42);
        if (neck === 'scoop') d = Math.min(d, (Math.hypot(ax / 10.2, (y - 142) / 15) - 1) * 10);
        if (neck === 'square') d = Math.min(d, Math.max(ax - 9.2, 127.2 - y));
      } else d = Math.min(d, (Math.hypot(ax / 9.6, (y - 142.5) / 7) - 1) * 7);
    }
    if (neck !== 'off') { const e = (Math.hypot((z + .4) / 8.4, (y - 130.5) / (sl ? 7.4 : 9.2)) - 1) * 8; if (ax > 10.5) d = Math.min(d, e); }
    return d;
  };
}


const PHYS = { silk: [.988, .02, 1], lace: [.972, .1, .8], organza: [.965, .22, 1.5], asooke: [.965, .5, .5], akwete: [.965, .45, .5], eleko: [.972, .16, .8], oniko: [.972, .16, .8], brocade: [.965, .4, .7] };

const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const scratch = (g, n, w, h, col, a, dx, dy) => { g.strokeStyle = col; for (let i = 0; i < n; i++) { g.globalAlpha = Math.random() * a; g.lineWidth = .4 + Math.random() * 1.4; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * dx, y + (Math.random() - .5) * dy); g.stroke(); } g.globalAlpha = 1; };
const grain = () => draw(512, 256, (g, w, h) => { g.fillStyle = '#57301c'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 1.5) { g.strokeStyle = noise(y * .11, 3) > 0 ? '#2c130a' : '#8a5230'; g.globalAlpha = .12 + Math.random() * .3; g.lineWidth = .6 + Math.random() * 1.4; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + noise(x / w * 4, y * .03, 4) * 9); g.stroke(); } g.globalAlpha = 1; scratch(g, 60, w, h, '#c08d62', .3, 40, 5); });
const worn = () => draw(256, 256, (g, w, h) => { g.fillStyle = '#b0b0b0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h, r = 6 + Math.random() * 26, a = g.createRadialGradient(x, y, 0, x, y, r); a.addColorStop(0, i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(90,90,90,.16)'); a.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = a; g.fillRect(x - r, y - r, r * 2, r * 2); } scratch(g, 160, w, h, '#fff', .6, 60, 6); });
// Photographs of real linen and walnut (Poly Haven, CC0), shared by every form on the page. The drawn ones stand in until they arrive.
const shots = {}, waits = []; export const photos = () => Promise.all([...waits, ...loaded, studioReady]);
const photo = (src, stand, rep = 1) => { if (shots[src]) return shots[src]; const t = shots[src] = tex(stand(), true); t.repeat.set(rep, rep); const i = new Image(); waits.push(new Promise(r => { i.onerror = r; i.onload = () => { t.image = i; t.needsUpdate = true; r(); }; })); i.src = src; return t; };
/** Unbleached linen, photographed: slubs in both directions, over taped seams. */
function linen() { const m = new THREE.MeshStandardMaterial({ map: photo('media/tex/linen.webp', () => draw(4, 4, g => { g.fillStyle = '#d8c7a8'; g.fillRect(0, 0, 4, 4); }), 4), roughness: .94 }); m.userData.weave = .9; m.userData.weaveRep = 1; m.userData.keep = true; return sewn(m, field('torso', {})); }
/** The old drawn linen, kept for reference. */
function drawnLinen() {
  const W = 1024, H = 512, map = draw(W, H, g => { g.fillStyle = '#d8c7a8'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5200; i++) { const v = i & 1, x = Math.random() * W, y = Math.random() * H, l = 10 + Math.random() * 60; g.globalAlpha = .05 + Math.random() * .16; g.fillStyle = Math.random() > .5 ? '#f2e6cf' : '#9c8663'; v ? g.fillRect(x, y, 1, l) : g.fillRect(x, y, l, 1); } g.globalAlpha = 1; for (let i = 0; i < 26; i++) { const x = Math.random() * W, y = Math.random() * H, r = 40 + Math.random() * 90, a = g.createRadialGradient(x, y, 0, x, y, r); a.addColorStop(0, 'rgba(150,116,66,.09)'); a.addColorStop(1, 'rgba(150,116,66,0)'); g.fillStyle = a; g.fillRect(x - r, y - r, r * 2, r * 2); } });
  const t = tex(map, true), b = tex(draw(512, 512, (g, w, h) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { g.globalAlpha = .25 + Math.random() * .3; g.fillStyle = '#000'; g.fillRect(i, 0, 1.6, h); g.fillRect(0, i, w, 1.6); } g.fillStyle = '#fff'; for (let i = 0; i < 260; i++) { g.globalAlpha = .4; const l = 20 + Math.random() * 60; i & 1 ? g.fillRect(Math.random() * w, Math.random() * h, 2.2, l) : g.fillRect(Math.random() * w, Math.random() * h, l, 2.2); } }));
  t.repeat.set(1, 1); b.repeat.set(2, 2); return sewn(new THREE.MeshStandardMaterial({ map: t, roughness: .96, bumpMap: b, bumpScale: .8 }), field('torso', {}));
}
/** A linen-covered plate with a corded edge and one brass-coloured pin. */
function plate() { const g = new THREE.LatheGeometry([[0, 1.5], [3.6, 1.35], [4.5, 1.1], [4.7, .9], [4.95, 1.02], [5.2, .85], [5.25, .5], [5, .2], [5, -1.6]].reverse().map(([a, b]) => new THREE.Vector2(a * U, b * U)), 40); g.rotateX(PI / 2); g.scale(.92, 1.28, 1); { const p = g.attributes.position, v = g.attributes.uv; for (let i = 0; i < p.count; i++) v.setXY(i, .3 + p.getX(i) / U / 80, .4 + p.getY(i) / U / 80); } return wearable(g, new THREE.BufferAttribute(Float32Array.from({ length: g.attributes.position.count * 2 }, (_, i) => .16 + g.attributes.position.array[(i >> 1) * 3 + (i & 1)] * .12), 2)); }

export class Form {
  constructor(canvas, { turn = true, zoom = 1, shadow = 2048, preserve = false } = {}) {
    this.canvas = canvas; const r = this.r = makeRenderer(canvas, { preserve }); this.zoom = zoom;
    const s = this.scene = new THREE.Scene(); s.environment = studio(r); s.environmentIntensity = .5; s.userData.tone = true; s.userData.exposure = 1.1;
    this.cam = new THREE.PerspectiveCamera(22, 1, .1, 60);
    const sun = this.sun = new THREE.DirectionalLight('#fff0da', 2.75); sun.position.set(-4.4, 6.9, 4); sun.target.position.set(0, 1.9, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(SMALL ? 640 : shadow); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.4, bottom: -3.2, near: 1, far: 20 }); s.add(sun, sun.target);
    const rim = new THREE.DirectionalLight('#dfe6ff', .9); rim.position.set(4, 4, -4); s.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .26 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; s.add(floor);
    this.body = new THREE.Group(); this.stand = new THREE.Group(); s.add(this.body, this.stand); this.fixed = []; this.cloths = [];
    this.linen = linen();
    this.yaw = .35; this.aim = .35; this.spin = 0; this.auto = turn && !REDUCE; this.breeze = .5; this.time = 0; this.measures = { ...BASE };
    this.resize(); new ResizeObserver(() => { this.resize(); this.onresize && this.onresize(); }).observe(canvas); if (turn) this.listen();
    this.makeStand();
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h;
    const a = w / h, need = 4.86 / this.zoom, hh = Math.max(need, 3.3 / this.zoom / a), d = hh / 2 / Math.tan(11 * PI / 180);
    this.cam.position.set(0, 2.7, d); this.cam.lookAt(0, 2.2 + (hh - need) * .04, 0); this.cam.updateProjectionMatrix();
  }
  listen() {
    const c = this.canvas; c.style.touchAction = 'pan-y'; let x = null;
    c.addEventListener('pointerdown', e => { x = e.clientX; c.setPointerCapture(e.pointerId); this.auto = false; c.classList.add('held'); });
    c.addEventListener('pointermove', e => { if (x === null) return; this.aim += (e.clientX - x) * .011; x = e.clientX; this.onmove && this.onmove(); });
    const up = () => { x = null; c.classList.remove('held'); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }
  makeStand() {
    const brass = new THREE.MeshStandardMaterial({ color: '#c79a52', roughness: .27, metalness: 1, roughnessMap: tex(worn()) }), wood = new THREE.MeshPhysicalMaterial({ color: '#fff', map: photo('media/tex/wood.webp', grain), roughness: .55, clearcoat: .5, clearcoatRoughness: .22 }), turned = p => new THREE.LatheGeometry(new THREE.SplineCurve(p.map(([a, b]) => new THREE.Vector2(a * U, b * U))).getPoints(p.length * 5), 56), add = (g, m, y, p = this.stand) => { const o = new THREE.Mesh(g, m); o.position.y = y * U; o.castShadow = true; p.add(o); return o; };
    add(new THREE.CylinderGeometry(1.1 * U, 1.1 * U, 90 * U, 24), brass, 45); add(turned([[16.6, 0], [17.4, .5], [17.2, 1.5], [15.6, 2.2], [15, 2.5], [14.6, 2.3], [10, 3.1], [6.2, 4.4], [5.6, 4.9], [5.8, 5.5], [4.6, 6.1], [3.2, 8], [2.6, 10.4], [1.6, 10.8]]), wood, 0);
    add(turned([[1.1, 0], [2.1, .1], [2.2, .7], [1.7, 1.1], [1.7, 2.2], [2, 2.6], [1.9, 3], [1.1, 3.1]]), brass, 10.6); { const s = add(new THREE.CylinderGeometry(.45 * U, .45 * U, 3.4 * U, 12), brass, 60); s.rotation.x = PI / 2; s.position.z = 1.8 * U; const k = add(new THREE.SphereGeometry(1.1 * U, 16, 12), brass, 60); k.position.z = 3.8 * U; k.scale.z = .6; add(turned([[1.1, -2], [1.8, -1.8], [1.8, 1.8], [1.1, 2]]), brass, 60); }
    { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), a = g.createRadialGradient(64, 64, 20, 64, 64, 64); a.addColorStop(0, 'rgba(36,16,40,.62)'); a.addColorStop(.45, 'rgba(36,16,40,.4)'); a.addColorStop(1, 'rgba(36,16,40,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); const f = this.under = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(c, true), transparent: true, depthWrite: false })); f.rotation.x = -PI / 2; f.position.y = .004; f.scale.setScalar(52 * U); this.stand.add(f); }
    this.cap = add(turned([[5.5, -1.2], [5.9, -.9], [5.9, -.1], [5.5, .3], [4.9, .5], [4.9, .9], [4.2, 1.5], [2.4, 1.9], [0, 2]]), wood, 154, this.body); this.knob = add(turned([[1, -1.4], [1.1, -.6], [.9, -.2], [1.7, .5], [2, 1.5], [1.6, 2.6], [.8, 3.2], [0, 3.3]]), brass, 157, this.body);
  }
  surface(y0, y1, nu, nv, off) {
    const B = this.B, P = [], UVs = [], UV1 = [], ix = [], o = [0, 0, 0], C = 2 * PI * 14;
    const S = new Float32Array(nu + 1), K = new Float32Array(nu + 1), X = new Float32Array(nu + 1), Z = new Float32Array(nu + 1); for (let i = 0; i <= nu; i++) { S[i] = Math.sin(-PI + i / nu * 2 * PI); K[i] = Math.cos(-PI + i / nu * 2 * PI); }
    for (let j = 0; j <= nv; j++) for (let i = 0, y = lerp(y0, y1, j / nv); i <= nu; i++) { if (!i) B.row(y, off, S, K, X, Z); P.push(X[i] * U, y * U, Z[i] * U); UVs.push(i / nu * C / REPEAT, y / REPEAT); UV1.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i; ix.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UVs, 2)); g.setAttribute('uv1', new THREE.Float32BufferAttribute(UV1, 2)); g.setIndex(ix); g.computeVertexNormals();
    const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3().fromBufferAttribute(N, a).add(new THREE.Vector3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  clear() { for (const m of this.fixed) { m.parent.remove(m); m.userData.lasting || m.geometry.dispose(); if (!m.userData.keep) freeMaterial(m.material); } for (const c of this.cloths) { this.scene.remove(c.mesh, c.inner); c.cloth.dispose(); freeMaterial(c.mesh.material); c.inner && c.inner.material.dispose(); } this.fixed = []; this.cloths = []; }
  fix(g, m, shadow = true) { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; this.body.add(o); this.fixed.push(o); return o; }
  plain(id, c, tone = 3) { return new THREE.MeshStandardMaterial({ color: fabric(id).colours[c][tone], roughness: .8, side: THREE.DoubleSide }); }

  /** spec: { top, neck, sleeve, skirt, length, fabric, colour, second, secondColour, sash } */
  /** Resolves when every seam and fold has arrived. */
  get ready() { return Promise.all([...this.fixed, ...this.cloths.map(c => c.mesh)].map(m => m.material.userData.fold && m.material.userData.fold.ready)); }
  settle(n) { const was = this.breeze; this.breeze = .15; for (let i = 0; i < n; i++) this.step(1 / 60); this.breeze = was; for (const c of this.cloths) c.cloth.sync(); }
  /** The same dress, one piece at a time with a pause between, so the page never waits for it. */
  async sew(g, pause) { const P = []; this.parts = P; this.wear(g, undefined, 0); this.parts = null; for (const f of P) { await pause(); f(); } }
  wear(g, m = this.measures, settle = 50) {
    const part = f => this.parts ? this.parts.push(f) : f(); this.spec = g; this.measures = m; this.clear(); const B = this.B = new Body(m), k = B.k;
    this.torso(); this.cap.position.y = 154 * k * U; this.knob.position.y = 157 * k * U;
    const f2 = g.second || g.fabric, c2 = g.second ? g.secondColour || 0 : g.colour;
    if (g.top === 'boubou') part(() => this.cape(g.fabric, g.colour, { boubou: true }));
    else {
      part(() => this.bodice(g)); if (g.sleeve !== 'none' && g.neck !== 'off') part(() => this.sleeves(g, f2, c2));
      part(() => this.skirt(g)); if (g.sash !== undefined) part(() => this.sash(g));
      if (g.top === 'cape') part(() => this.cape(f2, c2, {}));
    }
    this.settle(settle);
  }
  /** The linen body: five panels with taped seams, and a covered plate where each arm would be. */
  torso() {
    const B = this.B, k = B.k, g = this.surface(72 * k, 153 * k, 96, 90, 0); wearable(g, g.attributes.uv1); this.fix(g, this.linen).userData.keep = true; const o = [0, 0, 0], s = Math.pow(this.measures.bust / 92, .4);
    for (const q of [-1, 1]) { const y = 131.2 * k, a = B.ring(y)[0], p = this.fix(this.plate ||= plate(), this.linen); p.userData.keep = true; p.userData.lasting = true; p.position.set(q * (a - 3.6 * s) * U, (y - .8) * U, -.3 * U); p.rotation.set(0, q * PI / 2, 0); p.rotateX(-.3); p.scale.setScalar(s * .86); }
  }
  bodice(g) {
    const B = this.B, k = B.k, y0 = (g.skirt === 'full' || g.skirt === 'aline' ? 104 : 103) * k, y1 = 150 * k, geo = this.surface(y0, y1, 128, 110, .75), W = 768, H = 400, cut = cutter(g, B);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), dist = new Float32Array(W * H).fill(-9), sn = Float32Array.from({ length: W }, (_, i) => Math.sin(-PI + i / W * 2 * PI)), cs = Float32Array.from({ length: W }, (_, i) => Math.cos(-PI + i / W * 2 * PI)), X = new Float32Array(W), Z = new Float32Array(W), o = [0, 0, 0], lace = fabric(g.fabric).holes && paint(g.fabric, g.colour).holes, ld = lace && lace.getContext('2d').getImageData(0, 0, 1024, 1024).data;
    for (let j = 0; j < H; j++) { const y = lerp(y1, y0, (j + .5) / H); if (y > 141.5 * k && g.neck !== 'high' || (g.neck === 'off' && y > 131 * k)) { for (let i = 0; i < W; i++) im.data[(j * W + i) * 4 + 3] = 255; continue; }
      B.row(y, .75, sn, cs, X, Z); for (let i = 0; i < W; i++) { const d = dist[j * W + i] = cut(X[i], y, Z[i]); let v = clamp(.5 + d * 1.1) * 255; if (ld && d > .9) { const lx = (i / W * 2 * PI * 14 * 16 | 0) & 1023, ly = 1023 - ((y * 16 | 0) & 1023); v = Math.min(v, ld[(ly * 1024 + lx) * 4]); } const q = (j * W + i) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = v; im.data[q + 3] = 255; } }
    x.putImageData(im, 0, 0);
    const mat = clothMaterial(g.fabric, g.colour, { rep: [1, 1] }), a = tex(c, false, 16); a.channel = 1; a.wrapS = THREE.RepeatWrapping; a.wrapT = THREE.ClampToEdgeWrapping; mat.alphaMap = a; mat.alphaTest = .5;
    if (fabric(g.fabric).sheer) { mat.transparent = false; mat.opacity = 1; mat.depthWrite = true; }
    const st = fabric(g.fabric).stiff; sewn(mat, field('bodice', { W, H, half: SMALL ? 2 : 1, dist, y0, y1, k, bust: B.bustY, cup: B.cup, round: this.measures.bust, soft: 1 - st }, { share: false }));
    wearable(geo, geo.attributes.uv1); this.fix(geo, mat);
    if (ld) { const L = this.plain(g.fabric, g.colour, 1); L.color.multiplyScalar(.86); const c3 = document.createElement('canvas'); c3.width = W / 2; c3.height = H / 2; const q = c3.getContext('2d'), i2 = q.createImageData(W / 2, H / 2); for (let j = 0; j < H / 2; j++) for (let i = 0; i < W / 2; i++) { B.at(-PI + i / (W / 2) * 2 * PI, lerp(y1, y0, (j + .5) / (H / 2)), .4, o); const v = clamp(.5 + (cut(...o) - .4)) * 255, n = (j * W / 2 + i) * 4; i2.data[n] = i2.data[n + 1] = i2.data[n + 2] = v; i2.data[n + 3] = 255; } q.putImageData(i2, 0, 0); const t = tex(c3); t.channel = 1; t.wrapT = THREE.ClampToEdgeWrapping; L.alphaMap = t; L.alphaTest = .5; this.fix(this.surface(y0, y1, 96, 80, .35), L, false); }
  }
  sleeves(g, f, c) {
    const k = this.B.k, s = Math.pow(this.measures.bust / 92, .4), T = g.sleeve, sh = this.B.ring(134 * k)[0], folds = { cap: 0, puff: 13, bell: 8, long: 0 }[T];
    const path = { cap: [[-5, 134.5], [0, 134], [4.5, 131.5], [8, 127]], puff: [[-5, 133], [2, 133.5], [9, 128], [10.5, 115], [9.5, 108]], bell: [[-5, 133.5], [1, 133], [6, 125], [9, 108], [13, 90], [17, 76]], long: [[-5, 133.5], [.5, 133], [4.5, 125], [7, 108], [9, 92], [10.5, 78]] }[T];
    const rad = { cap: [8, 8.6, 8.8, 9.2], puff: [8, 10.5, 14.5, 11.5, 6], bell: [8, 8.8, 8.4, 9.5, 14, 19], long: [8, 8.4, 7.2, 5.9, 5, 4.6] }[T];
    for (const q of [-1, 1]) {
      const cv = new THREE.CatmullRomCurve3(path.map(([x, y], i) => new THREE.Vector3(q * (sh + x * s), y * k, T === 'bell' || T === 'long' ? i * .55 : 0))), nu = 112, nv = 64, P = [], V = [], ix = [], p = new THREE.Vector3(), t = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1), b = new THREE.Vector3(), L = cv.getLength();
      const R = v => { const e = v * (rad.length - 1), i = Math.min(e | 0, rad.length - 2), w = e - i; return lerp(rad[i], rad[i + 1], w * w * (3 - 2 * w)); };
      for (let j = 0; j <= nv; j++) { const v = j / nv; cv.getPoint(v, p); cv.getTangent(v, t); b.crossVectors(z, t).normalize(); const r = R(v) * s;
        for (let i = 0; i <= nu; i++) { const a = i / nu * 2 * PI, dr = folds ? 1 + fold[T](a, v, q) * (T === 'puff' ? .16 * Math.pow(Math.sin(v * PI * .94 + .1), .6) : .2 * v * v) : 1 + .045 * noise(a * 1.2 + q, v * 9 + Math.sin(a) * 1.2) * (1 - v * .4) * (T === 'long' ? 1 : .5); const ca = Math.cos(a) * r * dr, sa = Math.sin(a) * r * dr; P.push((p.x + b.x * ca) * U, (p.y + b.y * ca) * U, (p.z + sa) * U); V.push(i / nu * 2 * PI * 9 / REPEAT * (T === 'puff' ? 1.4 : T === 'bell' ? 1.2 : 1), -v * L / REPEAT); if (i < nu && j < nv) { const n = j * (nu + 1) + i; ix.push(n, n + nu + 1, n + 1, n + 1, n + nu + 1, n + nu + 2); } } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); geo.setIndex(ix); geo.computeVertexNormals();
      { const n = geo.attributes.normal, m = 20 * (nu + 1), dx = P[m * 3] - P[(m + nu / 2) * 3], dy = P[m * 3 + 1] - P[(m + nu / 2) * 3 + 1]; if (n.getX(m) * dx + n.getY(m) * dy < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; geo.setIndex(ix); geo.computeVertexNormals(); } }
      const N = geo.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), e = a + nu, n = new THREE.Vector3().fromBufferAttribute(N, a).add(new THREE.Vector3().fromBufferAttribute(N, e)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(e, n.x, n.y, n.z); }
      const F = new Float32Array((nu + 1) * (nv + 1) * 2); for (let j = 0, n = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { F[n++] = i / nu; F[n++] = 1 - j / nv; }
      const wide = 2 * PI * Math.max(...rad) * s, dark = folds ? n => { const j = n / (nu + 1) | 0, i = n % (nu + 1); return clamp(.5 - 1.1 * fold[T](i / nu * 2 * PI, j / nv, q)) * (T === 'puff' ? .75 : .6 * j / nv); } : null;
      wearable(geo, new THREE.BufferAttribute(F, 2), dark); const o = this.fix(geo, sewn(clothMaterial(f, c), field('tube', { round: wide, len: L, gather: { puff: 44, bell: 12, long: 0, cap: 8 }[T], top: T === 'puff' ? 1 : .6, foot: T === 'puff' ? 1 : 0, stiff: fabric(f).stiff, seams: [.25], hem: T === 'puff' ? 0 : 1.6, seed: q + 3, size: SMALL ? 224 : 320, crumple: 1.3 }, { part: 'sleeve' + q }))); o.userData.sway = q;
      if (T === 'puff') { const band = this.fix(new THREE.CylinderGeometry(6.1 * s * U, 6.1 * s * U, 2.2 * U, 48, 1, true), this.plain(f, c, 3)); cv.getPoint(.985, p); cv.getTangent(1, t); band.position.set(p.x * U, p.y * U, p.z * U); band.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), t); }
    }
  }
  sash(g) {
    const k = this.B.k, [id, c, tone] = g.sash === true ? [g.fabric, g.colour, 2] : g.sash, m = sewn(new THREE.MeshPhysicalMaterial({ color: fabric(id).colours[c][tone || 1], roughness: .78, sheen: .5, sheenRoughness: .5, side: THREE.DoubleSide, bumpMap: tex(paint('eleko').height), bumpScale: .9 }), field('sash', {})), geo = this.surface(103.6 * k, 109 * k, 96, 14, 2.1), P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const v = (i / 97 | 0) / 14, s = 1 + .022 * Math.abs(Math.sin(v * PI * 3 + Math.sin((i % 97) / 96 * PI * 4) * .7)); P.setX(i, P.getX(i) * s * 1.01); P.setZ(i, P.getZ(i) * s); } geo.computeVertexNormals(); wearable(geo, geo.attributes.uv1); this.fix(geo, m);
  }
  addCloth(cloth, id, c, rep, lining) {
    const d = PHYS[id]; cloth.drag = d[0]; cloth.bend = d[1]; cloth.lift = d[2] * .8; cloth.iter = SMALL ? 3 : 4; cloth.memory = .035 + .035 * fabric(id).stiff;
    const mesh = new THREE.Mesh(cloth.geo, sewn(clothMaterial(id, c, { rep }), cloth.field)); wearable(cloth.geo, cloth.geo.attributes.uv, cloth.shade); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; this.scene.add(mesh);
    let inner = null; if (lining) { const m = this.plain(id, c, fabric(id).sheer ? 2 : 1); m.color.multiplyScalar(.82); m.polygonOffset = true; m.polygonOffsetFactor = 2; m.polygonOffsetUnits = 2; inner = new THREE.Mesh(cloth.geo, m); inner.frustumCulled = false; inner.receiveShadow = true; this.scene.add(inner); }
    const o = { cloth, mesh, inner, local: cloth.home.slice() };
    { const cs = Math.cos(this.yaw), sn = Math.sin(this.yaw), p = cloth.p; for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2]; p[i] = x * cs + z * sn; p[i + 2] = -x * sn + z * cs; } cloth.q.set(p); cloth.normals(); } // start facing the way the form is turned
    this.cloths.push(o); cloth.wind = this.wind(); cloth.collide = this.collider(cloth.skin || 1, cloth.flare); return o;
  }
  /** The net keeps the lengths it was cut with, folds and all, so gathers stay gathers. */
  settleInto(cloth) {
    const { A, B, L, home, nu, nv } = cloth; for (let i = 0; i < A.length; i++) { const a = A[i] * 3, b = B[i] * 3; L[i] = Math.hypot(home[a] - home[b], home[a + 1] - home[b + 1], home[a + 2] - home[b + 2]); }
    const far = new Float32Array(nu * nv); for (let k = nu; k < far.length; k++) far[k] = far[k - nu] + Math.hypot(home[k * 3] - home[(k - nu) * 3], home[k * 3 + 1] - home[(k - nu) * 3 + 1], home[k * 3 + 2] - home[(k - nu) * 3 + 2]);
    cloth.hang(i => i < nu ? -1 : i % nu, i => far[i] * 1.012);
  }
  skirt(g) {
    const B = this.B, k = B.k, m = this.measures, top = 104.5 * k, hem = LENGTHS[g.length][1] * k, len = top - hem, T = g.skirt, fine = this.fine || (SMALL ? .6 : .9), nu = Math.round(64 * fine) * 2, nv = Math.round((g.length === 'knee' ? 30 : 40) * fine), st = fabric(g.fabric).stiff;
    const hipV = (top - B.hipY) / len, hipR = (m.hip + 6) / (2 * PI), w0 = (m.waist + 5) / (2 * PI), kneeV = (top - 52 * k) / len, seed = g.fabric.length + T.length + g.length.length;
    // how far the middle of the folds stands from the body, and how deep the folds are, in cm
    const wide = v => T === 'full' ? lerp(w0, w0 + (15 + 19 * st) * Math.pow(Math.min(len, 95) / 70, .6), Math.pow(smooth(-.5, 1, v) * 1.18 - .18, .82)) : T === 'aline' ? (v < hipV ? lerp(w0, hipR, Math.sin(v / hipV * PI / 2)) : hipR + (v - hipV) * len * (.12 + .1 * st)) : T === 'column' ? (v < hipV ? lerp(w0, hipR, Math.sin(v / hipV * PI / 2)) : hipR * (1 - .1 * smooth(hipV, kneeV, v) + .05 * smooth(kneeV, 1, v))) : v < hipV ? lerp(w0, hipR, Math.sin(v / hipV * PI / 2)) : v < kneeV ? lerp(hipR, hipR * .88, smooth(hipV, kneeV, v)) : lerp(hipR * .88, hipR * 1.95, Math.pow((v - kneeV) / Math.max(.12, 1 - kneeV), 1.25));
    const many = pleats(T === 'full' ? 24 : 15, seed, .75), few = pleats(T === 'full' ? 14 : T === 'trumpet' ? 11 : T === 'aline' ? 10 : 6, seed + 4, .9);
    const deep = v => T === 'full' ? 1.5 + (8 - 2.6 * st) * v : T === 'aline' ? .5 * smooth(hipV * .5, hipV, v) + Math.max(0, v - hipV * .6) * (8.2 - st * 3.6) * Math.min(1.2, len / 80) : T === 'trumpet' ? 1.1 * smooth(hipV * .6, kneeV, v) * (1.2 - st * .5) + smooth(kneeV - .08, 1, v) * (6 - st * 1.6) : .5 + 2.9 * Math.max(0, v - hipV * .5) * (1.25 - st);
    const at = (th, v) => { const lean = (.06 * Math.sin(th * 3 + seed) + .05 * noise(th * .8 + seed, v * 2)) * v, a = many(th + lean), b = few(th + lean + noise(th * 1.5, v * 1.3 + seed) * .03); return lerp(a, b, smooth(.12, .6, v)) * smooth(0, .07, v); };
    const o = [0, 0, 0], cloth = new Cloth({ nu, nv, w: 1, h: len * U, loop: true, place: (u, v, p) => {
      const th = -PI + u * 2 * PI, y = top - v * len, [a, b] = B.ring(Math.max(y, 80 * k)), mid = (a + b) / 2, R = wide(v), d = deep(v), f = at(th, v), over = Math.max(.95, R - mid) + Math.max(0, d * .55) + d * f;
      B.at(th, Math.max(y, 80 * k), v === 0 ? .9 : Math.max(.8, over), o); const hemDrop = (T === 'column' ? f * d * .06 : f * d * (T === 'full' ? .3 : .22)) * v + noise(u * 5, seed * .37 + 11, 5) * Math.min(len, 100) * .024 * v * v * (1 - st * .4); p[0] = o[0] * U; p[1] = (y + hemDrop) * U; p[2] = o[2] * U;
    } });
    for (let i = 0; i < nu; i++) { cloth.pin(i); cloth.pin(i + nu, false); }
    this.settleInto(cloth); cloth.skin = .75; let round = 0; { const H = cloth.home, j = (nv - 1) * nu; for (let i = 0; i < nu; i++) { const a = (j + i) * 3, b = (j + (i + 1) % nu) * 3; round += Math.hypot(H[a] - H[b], H[a + 1] - H[b + 1], H[a + 2] - H[b + 2]) / U; } }
    cloth.field = field('tube', { round, len, gather: T === 'full' ? 62 : 0, stiff: st, seams: [.25, .75, 0], seed, size: SMALL ? 320 : 512, hem: g.fabric === 'silk' ? .9 : 2.6, fine: g.fabric === 'silk' || g.fabric === 'organza' }, { part: 'skirt' });
    cloth.shade = n => { const i = n % (nu + 1), j = n / (nu + 1) | 0, v = j / (nv - 1), f = at(-PI + i / nu * 2 * PI, v); return clamp((.2 - f) * .95) * clamp(deep(v) / 3); };
    cloth.flare = T === 'full' ? y => Math.max(0, wide(clamp((top - y) / len)) - hipR - deep(clamp((top - y) / len)) * 1.1) * .8 : () => 0; // the net underskirt
    this.addCloth(cloth, g.fabric, g.colour, [Math.max(1, Math.round(round / REPEAT)), len / REPEAT], fabric(g.fabric).holes || fabric(g.fabric).sheer);
  }
  cape(id, c, { boubou }) {
    const B = this.B, k = B.k, fine = this.fine || (SMALL ? .6 : .9), nu = Math.round(66 * fine) * 2, nv = Math.round((boubou ? 56 : 30) * fine), y0 = 141 * k, len = boubou ? 142 * k : 58 * k, st = fabric(id).stiff, few = pleats(boubou ? 13 : 12, 7, .8), many = pleats(19, 9, .6), o = [0, 0, 0];
    // a boubou is one wide cloth: flat in front, the fullness falls in folds from the shoulders
    const at = (th, v) => lerp(many(th), few(th + .04 * Math.sin(v * 4 + th * 2)), smooth(.15, .55, v)) * (boubou ? .45 + .55 * Math.pow(Math.abs(Math.sin(th)), 1.5) : 1), deep = v => smooth(.05, 1, v) * (boubou ? 11 - st * 4 : 4.6 - st);
    const cloth = new Cloth({ nu, nv, w: 1, h: len * U, loop: true, place: (u, v, p) => {
      const th = -PI + u * 2 * PI, s = v * len, y = s < 14 ? y0 - s * .42 : y0 - 5.9 - (s - 14) * .985, yy = Math.max(y, 84 * k), side = boubou ? 1 + .55 * Math.pow(Math.abs(Math.sin(th)), 3) : 1, d = deep(v), f = at(th, v); B.at(th, boubou ? Math.max(y, 112 * k) : yy, 1.6 + s * (boubou ? .1 : .12) * side + d * .4 + d * f, o);
      p[0] = o[0] * U; p[1] = Math.max(y + f * d * .12, .5) * U; p[2] = o[2] * U;
    } });
    for (let i = 0; i < nu; i++) cloth.pin(i);
    this.settleInto(cloth); cloth.skin = boubou ? 1.2 : 2.6; const round = boubou ? 300 : 190;
    cloth.field = field('tube', { round, len, gather: boubou ? 0 : 30, stiff: st, seams: boubou ? [.25, .75] : [.5], seed: 6, size: SMALL ? 320 : 512, hem: 2, fine: id === 'organza' }, { part: 'cape' }); cloth.shade = n => { const i = n % (nu + 1), v = (n / (nu + 1) | 0) / (nv - 1); return clamp((.12 - at(-PI + i / nu * 2 * PI, v)) * .95) * clamp(deep(v) / 3); };
    this.addCloth(cloth, id, c, [4, len / REPEAT], fabric(id).holes);
    const m = this.plain(id, c, 3), geo = this.surface(139.6 * k, 143 * k, 96, 8, 1.4); this.fix(geo, m);
  }
  wind() { return (x, y, z, t, f) => { const g = this.breeze, a = Math.sin(x * 1.1 - t * 1.4 + y) + .5 * Math.sin(z * 1.9 + t * 2.1); f[0] = (.9 + a * .7) * g + (this.push || 0); f[1] = 0; f[2] = (a * .8 - .2) * g; }; }
  collider(off, flare = () => 0) {
    const B = this.B, top = 141 * B.k, o = [0, 0, 0], n = 160, tab = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const r = B.ring(i); const e = flare(i); tab[i * 2] = r[0] + e; tab[i * 2 + 1] = r[1] + e; }
    return (p, q, free, N) => {
      const cs = Math.cos(this.yaw), sn = Math.sin(this.yaw), fl = .35 * U;
      for (let k = 0; k < N; k++) {
        if (!free[k]) continue; const i = k * 3; let y = p[i + 1] / U;
        if (p[i + 1] < fl) { p[i + 1] = fl; q[i] += (p[i] - q[i]) * .5; q[i + 2] += (p[i + 2] - q[i + 2]) * .5; y = .35; }
        if (y > top) continue;
        const wx = p[i] / U, wz = p[i + 2] / U, x = wx * cs - wz * sn, z = wx * sn + wz * cs, yi = Math.min(y | 0, n - 2) * 2, fr = y - (y | 0), a = tab[yi] + (tab[yi + 2] - tab[yi]) * fr + off, b = tab[yi + 1] + (tab[yi + 3] - tab[yi + 1]) * fr + off;
        let b2 = b; if (z > 0 && y > 108 * B.k && y < 134 * B.k) b2 += B.cup * .9 * Math.exp(-Math.pow((y - B.bustY) / 7.5, 2)) * clamp(1.5 - Math.abs(x) / 11);
        if (z < 0 && y < 100 * B.k && y > 70 * B.k) b2 += 2 * Math.exp(-Math.pow((y - 86 * B.k) / 8, 2));
        const e = x * x / (a * a) + z * z / (b2 * b2); if (e >= 1) continue;
        const s = 1 / Math.sqrt(e || 1e-6), nx = x * s, nz = z * s, X = (nx * cs + nz * sn) * U, Z = (-nx * sn + nz * cs) * U;
        p[i] = X; p[i + 2] = Z; q[i] += (X - q[i]) * .25; q[i + 2] += (Z - q[i + 2]) * .25; q[i + 1] += (p[i + 1] - q[i + 1]) * .12;
      }
    };
  }
  step(dt) {
    if (this.auto) this.aim += dt * .32; const v = clamp((this.aim - this.yaw) * 7, -7, 7); this.yaw += v * dt; this.spin = v;
    const cs = Math.cos(this.yaw), sn = Math.sin(this.yaw);
    for (const { cloth, local } of this.cloths) { for (let i = 0; i < cloth.nu; i++) { const k = i * 3, x = local[k], z = local[k + 2]; cloth.p[k] = x * cs + z * sn; cloth.p[k + 2] = -x * sn + z * cs; }
      // the cut remembers its shape: gathers come back after a swing instead of collapsing into one fold
      const m = cloth.memory || 0, p = cloth.p, n = cloth.n * 3; if (m) for (let k = cloth.nu * 3; k < n; k += 3) { const x = local[k], z = local[k + 2]; p[k] += (x * cs + z * sn - p[k]) * m; p[k + 1] += (local[k + 1] - p[k + 1]) * m * .5; p[k + 2] += (-x * sn + z * cs - p[k + 2]) * m; }
      cloth.normals(); cloth.step(dt); }
  }
  render(dt) {
    let n = ticks(this, dt); const did = n > 0, k = n, t0 = performance.now(); while (n--) this.step(1 / 60); if (did) cost(this, (performance.now() - t0) / k);
    if (did) for (const c of this.cloths) c.cloth.sync();
    this.body.rotation.y = this.yaw; this.time += dt;
    for (const m of this.fixed) if (m.userData.sway) m.rotation.z = Math.sin(this.time * 1.1 + m.userData.sway) * .002 * this.breeze;
    this.r.render(this.scene, this.cam);
  }
}
