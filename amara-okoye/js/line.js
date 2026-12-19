// The washing line: one very large cloth at a time, hung across the whole screen.
import { THREE, Cloth, clothMaterial, freeMaterial, studio, makeRenderer, tex, SMALL } from './cloth.js';
import { lettered, fabric } from './fabrics.js';
import { clamp, easeOut, REDUCE } from './core.js';

const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
/** Cotton line, three strands laid together. */
const twist = () => { const t = tex(draw(32, 64, (g, w, h) => { g.fillStyle = '#f3ece0'; g.fillRect(0, 0, w, h); for (let k = -2; k < 5; k++) { const a = g.createLinearGradient(0, k * 21, 8, k * 21 + 21); a.addColorStop(0, 'rgba(96,74,60,.75)'); a.addColorStop(.3, 'rgba(255,252,244,0)'); a.addColorStop(1, 'rgba(120,98,80,.35)'); g.fillStyle = a; g.beginPath(); g.moveTo(0, k * 21.3); g.lineTo(w, k * 21.3 + 21.3); g.lineTo(w, k * 21.3 + 42.6); g.lineTo(0, k * 21.3 + 21.3); g.fill(); } }), true); t.repeat.set(2, 520); return t; };
const beech = () => tex(draw(64, 256, (g, w, h) => { g.fillStyle = '#dcb37c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.globalAlpha = .1 + Math.random() * .28; g.fillStyle = i % 3 ? '#a9743c' : '#f3d7a8'; const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, h * .3, x - 5, h * .7, x + 2, h); g.lineWidth = .5 + Math.random() * 1.3; g.strokeStyle = g.fillStyle; g.stroke(); } g.globalAlpha = .35; for (let i = 0; i < 90; i++) { g.fillStyle = '#7d4f26'; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 5); } const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(70,40,20,.4)'); s.addColorStop(.12, 'rgba(70,40,20,0)'); s.addColorStop(.9, 'rgba(70,40,20,0)'); s.addColorStop(1, 'rgba(60,34,18,.5)'); g.globalAlpha = 1; g.fillStyle = s; g.fillRect(0, 0, w, h); }), true);
/** One leg of a wooden peg, narrower at the foot, with a notch for the wire. Two of them, back to back. */
const leg = () => { const s = new THREE.Shape(), p = [[-.019, .085], [.019, .085], [.0235, .05], [.0235, .022], [.0195, .017], [.0195, .005], [.0235, 0], [.0235, -.04], [.016, -.085], [-.016, -.085], [-.0235, -.04], [-.0235, 0], [-.0195, .005], [-.0195, .017], [-.0235, .022], [-.0235, .05]]; p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(s, { depth: .058, bevelSize: .0035, bevelThickness: .005, bevelSegments: 2, curveSegments: 1 }), a = g.attributes.position, u = g.attributes.uv; g.translate(0, 0, -.029); for (let i = 0; i < a.count; i++) u.setXY(i, a.getX(i) / .05 + .5 + a.getZ(i) * 5, a.getY(i) / .18 + .5); return g; };

const H = 4.6;                                   // world height of the view at the cloth
export class Line {
  constructor(canvas, { cover = .8, pegs = 7, nu = 76, nv = 42 } = {}) {
    Object.assign(this, { canvas, cover, pegs, nu, nv });
    const r = this.r = makeRenderer(canvas);
    const s = this.scene = new THREE.Scene(); s.environment = studio(r); s.environmentIntensity = .62;
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 40); this.cam.position.set(0, -.1, H / 2 / Math.tan(15 * Math.PI / 180)); this.cam.lookAt(0, 0, 0);
    const sun = this.sun = new THREE.DirectionalLight('#fff3e0', 2.5); sun.position.set(-3.4, 3.4, 5.2); sun.castShadow = true;
    sun.shadow.mapSize.setScalar(SMALL ? 640 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; sun.shadow.radius = 5; s.add(sun, sun.target);
    const wall = this.wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ opacity: .3 })); wall.position.z = -.85; wall.receiveShadow = true; s.add(wall);
    const rope = this.rope = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, 40, 8), new THREE.MeshStandardMaterial({ map: twist(), roughness: .9 })); rope.rotation.z = Math.PI / 2; rope.castShadow = true; s.add(rope);
    this.pegMat = new THREE.MeshStandardMaterial({ map: beech(), roughness: .72 }); this.pegGeo = leg(); this.wire = new THREE.MeshStandardMaterial({ color: '#b9b4ac', roughness: .3, metalness: 1 }); this.coil = new THREE.TorusGeometry(.0125, .0035, 8, 18);
    this.sheets = []; this.ptr = { x: 0, y: 0, vx: 0, vy: 0, on: 0, grab: -1 }; this.gust = 1; this.side = 0; this.breeze = 1;
    this.resize(); this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); this.listen();
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this.w && h === this.h)) return;
    const wide = Math.abs(w - (this.w || 0)) > 2 || Math.abs(h - (this.h || 0)) > 140; this.w = w; this.h = h;
    this.r.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75)); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.vw = H * w / h;
    const c = this.sun.shadow.camera, q = Math.max(this.vw, H) * .62; c.left = -q; c.right = q; c.top = q * .9; c.bottom = -q * .9; c.near = .5; c.far = 16; c.updateProjectionMatrix();
    this.top = H / 2 - H * (w < 700 ? .105 : .12);
    this.rope.position.set(0, this.top + .012, 0);
    if (wide) { this.vat?.forEach(freeMaterial); this.vat?.clear(); }
    if (wide && this.last) { const l = this.last; this.sheets.forEach(s => this.drop(s)); this.sheets = []; this.hang(l, true); }
    this.onresize && this.onresize();
  }
  drop(s) { this.scene.remove(s.mesh, ...s.pegs); s.cloth.dispose(); if (s.key && this.vat && !this.vat.has(s.key)) this.vat.set(s.key, s.mesh.material); else freeMaterial(s.mesh.material); }

  /** Hang a cloth: { fabric, colour, words(ctx, w, h), gather } */
  hang(o, at = false) {
    this.last = o; this.sheets.forEach(s => this.release(s)); if (SMALL) while (this.sheets.length > 1) this.drop(this.sheets.shift()); // two cloths in the air are enough for a phone
    const tall = this.w < 700, w = this.vw * (tall ? .9 : .94), h = (this.top + H / 2) * (o.cover || (tall ? .735 : this.cover)), gather = o.gather || 1.07, pegs = tall ? 4 : this.pegs;
    const cw = w * gather, cmW = cw * (tall ? 52 : 34), cmH = cmW * h / cw, nu = SMALL ? Math.min(25, this.nu) : this.nu, nv = SMALL ? Math.min(28, this.nv) : this.nv;
    const start = at ? 0 : H * 1.05;
    const cloth = new Cloth({ nu, nv, w: cw, h, place: (u, v, p) => { p[0] = (u - .5) * w; p[1] = this.top - v * h + start; p[2] = Math.sin(u * Math.PI * pegs * 2) * .05 + .02; } });
    const D = { silk: [.994, .02, 5, 1.5], lace: [.986, .07, 6, 1], organza: [.975, .08, 5, 2.6], asooke: [.982, .16, 8, .62], akwete: [.982, .14, 8, .7], eleko: [.986, .06, 6, 1], oniko: [.986, .06, 6, 1], brocade: [.982, .14, 7, .95] }[o.fabric];
    cloth.drag = D[0]; cloth.bend = D[1]; cloth.iter = SMALL ? 3 : Math.min(6, D[2]); cloth.lift = D[3];
    const pins = []; for (let i = 0; i < pegs; i++) pins.push(Math.round(i * (nu - 1) / (pegs - 1)));
    pins.forEach(k => cloth.pin(k));
    const near = i => pins.reduce((a, b) => Math.abs(b - i) < Math.abs(a - i) ? b : a), du = cw / (nu - 1), dv = h / (nv - 1);
    cloth.hang(k => near(k % nu), k => Math.hypot(Math.abs(near(k % nu) - k % nu) * du, (k / nu | 0) * dv) * 1.015 + 1e-4);
    const mesh = new THREE.Mesh(cloth.geo, this.dye(o, cmW, cmH, tall)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const peg = pins.map(k => { const m = new THREE.Mesh(this.pegGeo, this.pegMat); m.castShadow = true; m.userData.k = k; m.rotation.set(0, Math.sin(k * 7) * .25, Math.sin(k * 3.7) * .07); for (const y of [.006, .016]) { const w = new THREE.Mesh(this.coil, this.wire); w.rotation.y = Math.PI / 2; w.scale.set(3, 1, 1); w.position.set(0, y, 0); m.add(w); } return m; });
    this.scene.add(mesh, ...peg);
    const s = { cloth, mesh, pegs: peg, pins, t: 0, start, gone: 0, w, h, key: o.key && [o.fabric, o.colour || 0, o.key, Math.round(cmW), Math.round(cmH)].join(), cm: [cmW, cmH, tall] }; this.sheets.push(s);
    if (at === 'later') s.t = 9; else if (at) { for (let i = 0; i < (SMALL ? 50 : 70); i++) { cloth.wind = this.windFn(); cloth.normals(); cloth.step(1 / 60); } cloth.sync(); s.t = 9; }
    this.place(s);
    return s;
  }
  /** Lets a cloth hung with at = 'later' fall into place a few steps at a time, with pauses between. */
  async settle(s, pause) { const c = s.cloth; for (let k = 0; k < (SMALL ? 50 : 70); k += 7) { for (let i = 0; i < 7; i++) { c.wind = this.windFn(); c.normals(); c.step(1 / 60); } await pause(); } c.sync(); this.place(s); }
  /** The dyed material. ready() makes one ahead of time, so a change of cloth does not stop the page. */
  dye(o, cmW, cmH, tall) {
    const key = [o.fabric, o.colour || 0, o.key || '', Math.round(cmW), Math.round(cmH)].join(), kept = this.vat?.get(key); if (kept) { this.vat.delete(key); return kept; }
    return clothMaterial(o.fabric, o.colour || 0, { src: lettered(o.fabric, o.colour || 0, cmW, cmH, (g, W, HH) => o.words && o.words(g, W, HH, tall), tall ? 832 : 2048) });
  }
  ready(o) {
    const tall = this.w < 700, w = this.vw * (tall ? .9 : .94), h = (this.top + H / 2) * (o.cover || (tall ? .735 : this.cover)), cw = w * (o.gather || 1.07), cmW = cw * (tall ? 52 : 34), cmH = cmW * h / cw, key = [o.fabric, o.colour || 0, o.key || '', Math.round(cmW), Math.round(cmH)].join();
    this.vat ||= new Map(); if (this.vat.has(key) || !o.key) return; const m = this.dye(o, cmW, cmH, tall); this.vat.set(key, m); this.r.prepare(this.scene, this.cam, [m.map, m.bumpMap, m.alphaMap]); this.r.early(this.scene, this.cam, m);
  }
  /** One tiny cloth of each kind, so the programs that draw them exist before the first one is hung. Kept, so the programs stay. */
  async variants(ids, pause) { const c = document.createElement('canvas'); c.width = c.height = 4; this.kinds ||= new Map();
    for (const id of new Set(ids)) { if (this.kinds.has(id)) continue; const m = clothMaterial(id, 0, { src: { map: c, height: c, holes: fabric(id).holes ? c : null } }); this.kinds.set(id, m); await this.r.early(this.scene, this.cam, m); await pause(); } }
  /** New words or a new dye on the cloth that is already hanging. */
  print(o) { const s = this.sheets.find(s => !s.gone); this.last = o; if (!s) return; const m = s.mesh.material; s.mesh.material = this.dye(o, ...s.cm); freeMaterial(m); }
  release(s) { if (!s.gone) s.gone = 1e-6; }
  place(s) { for (const m of s.pegs) { const k = m.userData.k * 3, p = s.cloth.p; m.position.set(p[k], p[k + 1] + .03, p[k + 2] + .01); m.visible = !s.cloth.free[m.userData.k]; } }

  windFn() {
    const P = this.ptr, g = this.gust * this.breeze;
    return (x, y, z, t, f) => {
      const a = Math.sin(x * .9 - t * 1.5) + .6 * Math.sin(x * 2.1 + y * 1.3 - t * 2.3) + .35 * Math.sin(y * 3.2 - t * 1.1);
      f[0] = (1.1 + a * .5) * g + this.side; f[1] = .25 * a * g; f[2] = (a * 1.15 + .35) * g;
      if (P.on > .01) { const dx = x - P.x, dy = y - P.y, r = Math.exp(-(dx * dx + dy * dy) * 3.2) * P.on; f[0] += P.vx * r * 2.2; f[1] += P.vy * r * 2.2; f[2] -= r * (3.2 + Math.hypot(P.vx, P.vy) * 1.7); }
    };
  }
  listen() {
    const c = this.canvas, P = this.ptr, ray = new THREE.Raycaster(), v = new THREE.Vector2(), pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(); let lt = 0;
    const at = e => { const b = c.getBoundingClientRect(); v.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v, this.cam); return ray.ray.intersectPlane(pl, hit); };
    const host = this.host = c.parentElement;
    this.move = e => { if (!at(e)) return; const n = performance.now(), dt = Math.max(8, n - lt) / 1000; lt = n; if (P.on) { P.vx += (clamp((hit.x - P.x) / dt, -9, 9) - P.vx) * .35; P.vy += (clamp((hit.y - P.y) / dt, -9, 9) - P.vy) * .35; } P.x = hit.x; P.y = hit.y; P.on = 1; };
    host.addEventListener('pointermove', this.move, { passive: true });
    host.addEventListener('pointerdown', e => {
      this.move(e); if (e.target.closest('a,button,input')) return;
      const s = this.sheets.find(s => !s.gone); if (!s) return; let best = .5, k0 = -1; const p = s.cloth.p;
      for (let k = this.nu; k < s.cloth.n; k++) { const d = Math.hypot(p[k * 3] - P.x, p[k * 3 + 1] - P.y); if (d < best && s.cloth.free[k]) { best = d; k0 = k; } }
      if (k0 >= 0) { P.grab = k0; P.sheet = s; s.cloth.pin(k0); host.classList.add('grabbing'); }
    });
    const up = () => { if (P.grab >= 0) { P.sheet.cloth.pin(P.grab, false); P.grab = -1; host.classList.remove('grabbing'); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); host.addEventListener('pointerleave', () => { P.on = Math.min(P.on, .6); });
  }
  render(dt) {
    const P = this.ptr; P.vx *= .9; P.vy *= .9; P.on *= Math.abs(P.vx) + Math.abs(P.vy) > .2 ? 1 : .985;
    this.side *= .97;
    for (const s of [...this.sheets]) {
      const { cloth } = s; s.t += dt; cloth.wind = this.windFn();
      if (s.t < 2.2 && !s.gone) { const y = s.start * (1 - easeOut(clamp(s.t / 1.1))), by = y - (s.y ?? s.start); s.y = y; for (let k = 0; k < cloth.n; k++) { const i = k * 3 + 1; if (cloth.free[k]) { cloth.p[i] += by * .985; cloth.q[i] += by * .985; } else cloth.p[i] = this.top + y; } }
      if (s.gone) {
        s.gone += dt; const n = Math.ceil(clamp(s.gone / .42) * s.pins.length);
        if (cloth.tetherTo[0] >= 0) { cloth.loose(); cloth.gravity = -13; }
        for (let i = 0; i < n; i++) cloth.pin(s.pins[i], false);
        if (s.gone > (SMALL ? 1.15 : 2.1)) { this.drop(s); this.sheets.splice(this.sheets.indexOf(s), 1); continue; }
      }
      cloth.run(dt, () => { if (P.grab >= 0 && P.sheet === s) { const i = P.grab * 3, q = cloth.p; if (this.tear && !s.gone && Math.hypot(P.x - cloth.home[i], P.y - cloth.home[i + 1]) > this.tear) { this.release(s); this.ontear && this.ontear(); } q[i] += (P.x - q[i]) * .3; q[i + 1] += (P.y - q[i + 1]) * .3; q[i + 2] += (.55 - q[i + 2]) * .1; } });
      this.place(s);
    }
    this.r.render(this.scene, this.cam);
  }
}
export const still = REDUCE;
