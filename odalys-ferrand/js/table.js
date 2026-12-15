// The table: one WebGL canvas that looks straight down on the page. 100 pixels of page are one unit of table, so things
// stay exactly where the layout puts them. Objects have weight: they fall, slide, bump, stack, lean and can be thrown.
import * as THREE from '../vendor/three.min.js';
import { studio, light, photo, touch, caustic, pack } from './surface.js';

const UP = new THREE.Vector3(0, 1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = new THREE.Vector3();
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), small = () => innerWidth < 760;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- footprints: turned rectangles seen from above ---------- */
const ext = (b, nx, nz) => { const c = Math.cos(b.a), s = Math.sin(b.a); return (Math.abs(nx * c - nz * s) * b.w + Math.abs(nx * s + nz * c) * b.d) / 2; };
export function overlap(p, q) {
  const dx = q.x - p.x, dz = q.z - p.z; let best = 1e9, bx = 0, bz = 0;
  for (const a of [p.a, p.a + Math.PI / 2, q.a, q.a + Math.PI / 2]) {
    const nx = Math.cos(a), nz = -Math.sin(a), dist = dx * nx + dz * nz, pen = ext(p, nx, nz) + ext(q, nx, nz) - Math.abs(dist);
    if (pen <= 0) return null; if (pen < best) { best = pen; const s = dist < 0 ? -1 : 1; bx = nx * s; bz = nz * s; }
  }
  return { pen: best, nx: bx, nz: bz };
}
const inside = (b, x, z, m = 0) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.a), s = Math.sin(b.a); return Math.abs(dx * c - dz * s) < b.w / 2 + m && Math.abs(dx * s + dz * c) < b.d / 2 + m; };

export class Body {
  constructor(thing, o = {}) { Object.assign(this, { x: 0, y: 0, z: 0, a: 0, vx: 0, vy: 0, vz: 0, va: 0, tx: 0, tz: 0, w: thing.w, d: thing.d, h: thing.h, mode: 'free', on: null, t: 0, to: 0, roll: 0, spinning: 0, awake: true, still: 0, slip: 0, zone: null, scale: 1, pick: true }, o); this.thing = thing; this.g = new THREE.Group(); this.g.add(thing.g); this.q = new THREE.Quaternion(); this.setScale(this.scale); }
  setScale(s) { this.scale = s; this.thing.g.scale.setScalar(s); this.w = this.thing.w * s; this.d = this.thing.d * s; this.h = this.thing.h * s; }
  put(x, z, a = this.a, y = 0) { Object.assign(this, { x, z, a, y, vx: 0, vy: 0, vz: 0, va: 0, on: null, awake: true, slip: 0 }); }
  get mass() { return 0.05 + this.w * this.d * (this.h + 0.1); }
}

export class Table {
  constructor(host, { overscan = 0.16, pick = true } = {}) {
    this.frame = this.frame.bind(this); this.host = host; this.bodies = []; this.ticks = new Set(); this.held = null; this.shown = null; this.over = overscan; this.dirty = 3; this.dead = false; this.pointer = { x: innerWidth / 2, y: innerHeight / 2 };
    const c = (this.canvas = document.createElement('canvas')); c.className = 'table3d'; c.setAttribute('aria-hidden', 'true'); host.append(c);
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, powerPreference: 'high-performance' }));
    r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0);
    const s = (this.scene = new THREE.Scene()); this.cam = new THREE.PerspectiveCamera(40, 1, 0.5, 60); this.cam.up.set(0, 0, -1);
    this.env = studio(r); light(s, r, this.env); photo(r, s, () => this.wake?.());
    s.add(new THREE.HemisphereLight(0xffffff, 0xcfc6e8, 0.55));
    const l = (this.sun = new THREE.DirectionalLight(0xfff1dc, 2.0)); l.castShadow = true; l.shadow.mapSize.setScalar(small() ? 1024 : 2048); l.shadow.bias = -0.0009; l.shadow.normalBias = 0.03; s.add(l, l.target);
    const g = (this.ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.4, color: 0x0c0818 }))); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
    const v = (this.veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x1c0b3d, transparent: true, opacity: 0, depthWrite: false }))); v.rotation.x = -Math.PI / 2; v.visible = false; s.add(v);
    this.ratio = Math.min(devicePixelRatio, small() ? 1.5 : 1.75); this.slow = 0; this.size();
    let w0 = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (innerWidth !== w0 || Math.abs(innerHeight - h0) > 130) { w0 = innerWidth; h0 = innerHeight; this.size(); this.onSize?.(); } });
    addEventListener('scroll', () => this.wake(true), { passive: true }); document.addEventListener('visibilitychange', () => this.wake());
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; document.documentElement.classList.add('no3d'); }); c.addEventListener('webglcontextrestored', () => { this.dead = false; document.documentElement.classList.remove('no3d'); this.wake(); });
    if (pick) this.hands(); this.wake();
  }
  get W() { return this.vw; } get H() { return this.vh; }
  size() {
    this.vw = document.documentElement.clientWidth; this.vh = innerHeight; this.ch = Math.round(this.vh * (1 + this.over * 2)); const D = Math.max(this.vh * 1.35, this.vw * 1.02); this.D = D / 100;
    this.cam.fov = (2 * Math.atan(this.vh / 2 / D) * 180) / Math.PI; this.cam.aspect = this.vw / this.vh; this.cam.near = 0.3; this.cam.far = this.D + 4;
    this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(this.vw, this.ch, false); this.canvas.style.width = '100%'; this.canvas.style.height = `${this.ch}px`;
    const s = this.sun.shadow.camera, a = Math.max(this.vw, this.ch) / 200 + 2.1; Object.assign(s, { left: -a, right: a, top: a, bottom: -a, near: 1, far: 34 }); this.sun.shadow.radius = (33 * 0.21) / (2 * a); s.updateProjectionMatrix(); this.ground.scale.set(this.vw / 100 + 4, this.ch / 100 + 4, 1); this.veil.scale.set(this.vw / 50, this.vh / 50, 1); this.wake();
  }
  wake(only) { if (only !== true) this.moved = true; this.dirty = 3; if (!this.raf && !document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  add(b) { pack(b.g); this.bodies.push(b); this.scene.add(b.g); if (!b.st) { b.foot = touch(b.thing.w, b.thing.d, b.thing.round); this.scene.add(b.foot); if (b.thing.glow) { const [c, x, z] = b.thing.glow; b.beam = caustic(x, z, c); this.scene.add(b.beam); } } b.g.traverse((o) => { if (o.isMesh) { o.castShadow = !o.userData.noCast; o.receiveShadow = !o.userData.flat; } }); this.block(b); this.wake(); return b; }
  /** While a thing is shut, one plain block throws its shadow instead of every fold and rim. */
  block(b) { const t = b.thing, k = t.solid; if (!k) return; const e = 0.02, m = new THREE.Mesh(k === 'can' ? new THREE.CylinderGeometry(t.w / 2 - e, t.w / 2 - e, t.h - e * 2, 28) : new THREE.BoxGeometry(t.w - e * 2 - (k === 'tin' ? 0.1 : 0), t.h - e * 2, t.d - e * 2 - (k === 'tin' ? 0.1 : 0)), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.position.y = t.h / 2; m.castShadow = true; const all = []; t.g.traverse((o) => { if (o.isMesh && o.castShadow) all.push(o); }); t.g.add(m); let shut = null; b.cover = (s) => { if (s === shut) return; shut = s; m.visible = s; for (const o of all) o.castShadow = !s; }; b.cover(true); }
  /** Build every material and send every picture to the graphics card before it is needed. */
  async warm() { const seen = new Set(); try { await this.renderer.compileAsync(this.scene, this.cam); } catch { /* it will compile when drawn */ } this.scene.traverse((o) => { for (const m of [].concat(o.material || [])) if (m.map && !seen.has(m.map) && m.map.image) seen.add(m.map); }); for (const t of seen) { if (this.dead) return; this.renderer.initTexture(t); await new Promise((r) => setTimeout(r, 12)); } }
  remove(b) { this.bodies = this.bodies.filter((x) => x !== b); this.scene.remove(b.g, ...[b.foot, b.beam].filter(Boolean)); this.wake(); }

  /* ---------- a ray from the eye through a point of the screen, met at height y ---------- */
  at(cx, cy, y = 0) { const e = this.cam.position, px = cx / 100, pz = (scrollY + cy) / 100, k = (e.y - y) / e.y; return [e.x + (px - e.x) * k, e.z + (pz - e.z) * k]; }
  screen(x, y, z) { const e = this.cam.position, k = e.y / (e.y - y); return [(e.x + (x - e.x) * k) * 100, (e.z + (z - e.z) * k) * 100 - scrollY]; }
  hit(cx, cy) { let best = null, top = -1; for (const b of this.bodies) { if (!b.pick || !b.g.visible) continue; const t = b.y + b.h, m = small() ? 0.1 : 0.04; for (const y of [t, b.y + b.h / 2]) { const [x, z] = this.at(cx, cy, y); if (inside(b, x, z, m) && t > top) { best = b; top = t; } } } return best; }

  hands() {
    const h = this.host; let start = null, last = null;
    h.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('a,button,input,select,textarea,label,[data-free]')) return; this.pointer = { x: e.clientX, y: e.clientY };
      if (this.shown) { start = { x: e.clientX, y: e.clientY, t: performance.now(), spin: true, moved: 0, id: e.pointerId }; last = { x: e.clientX, y: e.clientY }; return; }
      const b = this.hit(e.clientX, e.clientY); if (!b) return; if (e.pointerType === 'mouse') e.preventDefault(); this.held = b; b.slip = 0; b.mode = 'held'; b.on = null; const [x, z] = this.at(e.clientX, e.clientY, b.y + b.h); b.gx = b.x - x; b.gz = b.z - z; start = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, id: e.pointerId }; try { h.setPointerCapture(e.pointerId); } catch { /* gone already */ } h.classList.add('grabbing'); this.onGrab?.(b); this.wake();
    });
    h.addEventListener('touchstart', (e) => { if (this.held || (this.shown && !e.target.closest('a,button'))) e.preventDefault(); }, { passive: false });
    addEventListener('pointermove', (e) => {
      this.pointer = { x: e.clientX, y: e.clientY }; if (start && e.pointerId === start.id) start.moved = Math.max(start.moved, Math.hypot(e.clientX - start.x, e.clientY - start.y));
      if (start?.spin && this.shown) { const k = 0.011; qa.setFromAxisAngle(va.set(0, 0, 1), -(e.clientX - last.x) * k); qb.setFromAxisAngle(va.set(1, 0, 0), (e.clientY - last.y) * k); this.shown.turn.premultiply(qa).premultiply(qb); last = { x: e.clientX, y: e.clientY }; }
      if (this.held || this.shown) this.wake(); else if (e.pointerType === 'mouse' && h.contains(e.target)) { const b = !e.target.closest('a,button,input,select,textarea,label') && this.hit(e.clientX, e.clientY); h.classList.toggle('can-grab', !!b); this.onHover?.(b || null); }
    }, { passive: true });
    const up = (e) => {
      if (!start || (e.pointerId !== undefined && e.pointerId !== start.id)) return; const s = start; start = null; h.classList.remove('grabbing');
      if (s.spin) { if (s.moved < 7 && this.shown) { const [x, y] = this.screen(this.shown.x, this.shown.y, this.shown.z); this.onShownTap?.(Math.hypot(e.clientX - x, e.clientY - y) < Math.min(this.vw, this.vh) * 0.36); } return; }
      const b = this.held; this.held = null; if (!b) return; b.mode = 'free'; const tap = s.moved < 7 && performance.now() - s.t < 420; if (tap) { b.vx = b.vz = 0; this.onTap?.(b); } else { const m = Math.hypot(b.vx, b.vz), k = m > 22 ? 22 / m : 1; b.vx *= k * 0.75; b.vz *= k * 0.75; b.va = clamp((b.gx * b.vz - b.gz * b.vx) * 0.5, -5, 5); b.vy = 0; this.onDrop?.(b, m); } this.wake();
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  /* ---------- pick one up and look at it ---------- */
  show(b) { if (this.shown) this.unshow(); this.shown = b; b.mode = 'show'; b.on = null; b.turn = new THREE.Quaternion(); this.veil.visible = true; this.wake(); }
  unshow() { const b = this.shown; if (!b) return; this.shown = null; b.to = 0; b.mode = 'free'; b.awake = true; b.still = 0; b.vx = b.vz = 0; b.vy = 0; b.tx = b.tz = 0; b.x = b.home?.[0] ?? b.x; b.z = b.home?.[1] ?? b.z; this.wake(); }
  shake(force = 1) { const z = scrollY / 100, H = this.vh / 100; for (const b of this.bodies) if (b.mode === 'free' && !b.fixed && b.z > z - 1 && b.z < z + H + 1) { b.vy = (4 + Math.random() * 4) * force * Math.sqrt(b.scale); b.vx += (Math.random() - 0.5) * 11 * force; b.vz += (Math.random() - 0.5) * 11 * force; b.va += (Math.random() - 0.5) * 9 * force; b.on = null; b.slip = 0; b.awake = true; } this.wake(); }

  floor(b) {
    let f = 0, o = null, hit = null; for (const p of this.bodies) { if (p === b || p.mode !== 'free' || p.ghost) continue; const top = p.y + p.h; if (top <= f || (b.on !== p && b.y < top - 0.07)) continue; const v = overlap(p, b); if (!v || v.pen < 0.06) continue; f = top; o = p; hit = v; }
    let lx = 0, lz = 0; if (o && !inside(o, b.x, b.z) && !inside(b, o.x, o.z)) { const r = ext(b, hit.nx, hit.nz); if (b.h < 0.3 && b.w * b.d > 0.4) { const a = Math.asin(Math.min(0.5, f / (2 * r))); lx = hit.nx * a; lz = hit.nz * a; f *= 0.5; } else if (++b.slip < 140) { b.vx += hit.nx * 0.35; b.vz += hit.nz * 0.35; } }
    b.on = o; return [f, lx, lz];
  }
  step(dt) {
    let live = false;
    for (const b of this.bodies) {
      if (b.mode === 'held') {
        const lift = 1.1 * Math.max(0.6, b.scale); b.y += (lift - b.y) * Math.min(1, dt * 12); const [x, z] = this.at(this.pointer.x, this.pointer.y, b.y + b.h), m = b.w / 3; const X = clamp(x + b.gx, m, this.vw / 100 - m), Z = z + b.gz; const k = 16; const nx = (X - b.x) * k, nz = (Z - b.z) * k; b.vx += (nx - b.vx) * Math.min(1, dt * 22); b.vz += (nz - b.vz) * Math.min(1, dt * 22); b.x += b.vx * dt; b.z += b.vz * dt; b.vy = 0;
        const s = 0.035; b.tx += (clamp(-b.vx * s, -0.55, 0.55) - b.tx) * Math.min(1, dt * 9); b.tz += (clamp(-b.vz * s, -0.55, 0.55) - b.tz) * Math.min(1, dt * 9); if (b.thing.spin) b.roll += (b.vz * dt) / (b.h / 2); live = true; b.awake = true;
      } else if (b.mode === 'show') {
        const big = Math.max(b.w, b.d) * (1 + 0.35 * b.t * (b.thing.grow || 0)), want = Math.min(this.vw, this.vh * 0.92) / 100 * (small() ? 0.66 : 0.6), y = clamp(this.D * (1 - big / want), 1.5, this.D * 0.72); const cx = this.vw / 200, cz = (scrollY + this.vh * (small() ? 0.37 : 0.44)) / 100, e = this.cam.position, k = (e.y - y) / e.y; const X = e.x + (cx + (b.sx || 0) - e.x) * k, Z = e.z + (cz - e.z) * k, s = Math.min(1, dt * 7);
        b.x += (X - b.x) * s; b.z += (Z - b.z) * s; b.y += (y - b.y) * s; b.a += ((b.thing.face || 0) + Math.round((b.a - (b.thing.face || 0)) / (Math.PI * 2)) * Math.PI * 2 - b.a) * s; const px = this.pointer.x / this.vw - 0.5, py = this.pointer.y / this.vh - 0.5; b.tx += (px * 0.5 - b.tx) * s; b.tz += ((py * 0.45 + 0.16) - b.tz) * s; if (b.thing.spin) b.roll += dt * 0.5 * (1 - b.t); live = true;
      } else if (b.mode === 'go') { // walking to a tidy place
        b.gt += dt / b.gd; const k = clamp(b.gt, 0, 1), s = k * k * (3 - 2 * k); b.x = b.g0[0] + (b.g1[0] - b.g0[0]) * s; b.z = b.g0[1] + (b.g1[1] - b.g0[1]) * s; b.a = b.g0[2] + (b.g1[2] - b.g0[2]) * s; b.y = Math.max(0, b.g0[3] * (1 - s)) + Math.sin(Math.PI * k) * b.g1[3]; b.tx = Math.sin(Math.PI * k * 2) * 0.16; b.tz = 0; if (b.thing.spin) b.roll = b.r0 * (1 - s); live = true; if (b.gt >= 1) { b.mode = 'free'; b.on = null; b.vx = b.vy = b.vz = b.va = 0; b.awake = true; }
      } else if (b.mode === 'free' && b.awake && !b.fixed) {
        const [f, lx, lz] = this.floor(b); b.fl = b.on && !lx && !lz ? f : 0; b.vy -= 34 * dt; b.y += b.vy * dt; let g = false; if (b.y <= f) { if (b.y < f - 0.3) b.y += (f - b.y) * Math.min(1, dt * 18); else b.y = f; if (b.vy < -2.4) { this.onThud?.(b, -b.vy); b.vy *= -0.26; b.va *= 0.7; } else b.vy = 0; g = true; }
        if (g) { const c = Math.cos(b.a), s = Math.sin(b.a); if (b.thing.spin) { let u = b.vx * c - b.vz * s, w = b.vx * s + b.vz * c; const fu = 11 * dt, fw = 1.5 * dt; u = Math.abs(u) < fu ? 0 : u - Math.sign(u) * fu; w = Math.abs(w) < fw ? 0 : w - Math.sign(w) * fw; b.vx = u * c + w * s; b.vz = -u * s + w * c; } else { const m = Math.hypot(b.vx, b.vz), dec = 13 * dt; if (m < dec) b.vx = b.vz = 0; else { b.vx -= (b.vx / m) * dec; b.vz -= (b.vz / m) * dec; } } const vd = 9 * dt; b.va = Math.abs(b.va) < vd ? 0 : b.va - Math.sign(b.va) * vd; }
        b.x += b.vx * dt; b.z += b.vz * dt; b.a += b.va * dt; if (b.thing.spin) b.roll += ((b.vx * Math.sin(b.a) + b.vz * Math.cos(b.a)) * dt) / (b.h / 2);
        const ex = ext(b, 1, 0) * 0.8, ez = ext(b, 0, 1) * 0.8, R = this.vw / 100; if (b.x < ex) { b.x = ex; b.vx = Math.abs(b.vx) * 0.4; } if (b.x > R - ex) { b.x = R - ex; b.vx = -Math.abs(b.vx) * 0.4; } if (b.zone) { if (b.z < b.zone[0] + ez) { b.z = b.zone[0] + ez; b.vz = Math.abs(b.vz) * 0.4; } if (b.z > b.zone[1] - ez) { b.z = b.zone[1] - ez; b.vz = -Math.abs(b.vz) * 0.4; } }
        const s = Math.min(1, dt * 13); b.tx += (lx - b.tx) * s; b.tz += (lz - b.tz) * s; if (g && !b.vx && !b.vz && !b.va && !b.vy && Math.abs(b.tx - lx) + Math.abs(b.tz - lz) < 0.002) { if (++b.still > 8) b.awake = false; } else b.still = 0; live = true;
      }
      b.cover?.(b.t === 0 && b.to === 0); if (b.t !== b.to) { const k = dt / (b.thing.slow || 0.75); b.t = b.t < b.to ? Math.min(b.to, b.t + k) : Math.max(b.to, b.t - k); b.thing.open?.(b.t); live = true; } if (b.thing.idle && b.t > 0) { b.thing.idle(dt, b.t); live = true; }
    }
    const B = this.bodies; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const p = B[i], q = B[j]; if (p.mode !== 'free' || q.mode !== 'free' || (!p.awake && !q.awake) || p.on === q || q.on === p || p.ghost || q.ghost) continue; if (p.y + p.h < q.y + 0.05 || q.y + q.h < p.y + 0.05) continue; const v = overlap(p, q); if (!v) continue;
      const mp = p.fixed ? 1e6 : p.mass, mq = q.fixed ? 1e6 : q.mass, t = mp + mq, push = Math.min(v.pen, 0.12); p.x -= v.nx * push * (mq / t); p.z -= v.nz * push * (mq / t); q.x += v.nx * push * (mp / t); q.z += v.nz * push * (mp / t);
      const rv = (q.vx - p.vx) * v.nx + (q.vz - p.vz) * v.nz; if (rv < 0) { const J = (-1.3 * rv) / (1 / mp + 1 / mq); p.vx -= (J / mp) * v.nx; p.vz -= (J / mp) * v.nz; q.vx += (J / mq) * v.nx; q.vz += (J / mq) * v.nz; const tw = (p.vx * v.nz - p.vz * v.nx) * 0.3; q.va += clamp(tw, -3, 3); p.va -= clamp(tw, -3, 3) * 0.5; } if (v.pen > 0.015 && (rv < -0.15 || ++p.slip < 200)) { p.awake = q.awake = true; p.still = q.still = 0; live = true; }
    }
    return live;
  }
  /** The soft dark line under a thing, and the light a bottle lets through. */
  under(b, on) { const f = b.foot, y0 = b.fl || 0, up = Math.max(0, b.y - y0); if (f) { const k = on && b.mode !== 'show' ? Math.max(0, 1 - up * 1.6) * (1 - b.t) * (1 - Math.min(1, Math.hypot(b.tx, b.tz) * 2.4)) : 0; f.visible = k > 0.01; if (f.visible) { f.material.uniforms.uK.value = b.beam ? k * 0.4 : k; f.position.set(b.x, y0 + 0.003, b.z); f.rotation.y = b.a; f.scale.setScalar(b.scale); } } if (b.beam) { const c = b.beam; c.visible = on && b.mode !== 'show' && !b.on; if (c.visible) { const h = b.y + b.h * 0.5; c.material.uniforms.uK.value = Math.max(0, 1 - up * 0.5); c.position.set(b.x + h * 0.3 + Math.cos(b.a) * 0.62 * b.scale, 0.005, b.z + h * 0.43 - Math.sin(b.a) * 0.62 * b.scale); c.rotation.y = b.a; c.scale.setScalar(b.scale); } } }
  /** Walk a body to a place: x, z, angle, after a delay. */
  send(b, x, z, a, { delay = 0, time = 0.6, hop = 0.8 } = {}) { const n = Math.round((b.a - a) / (Math.PI * 2)) * Math.PI * 2; Object.assign(b, { mode: 'go', gt: -delay / time, gd: time, g0: [b.x, b.z, b.a, b.y], g1: [x, z, a + n, hop * b.scale], r0: b.roll, on: null, slip: 0 }); if (reduced) b.gt = 1; this.wake(); }

  frame(now) {
    this.raf = 0; if (document.hidden || this.dead) return; const ms = now - this.last, dt = Math.min(0.033, ms / 1000); this.last = now; let live = false; const n = dt > 0.019 && dt < 0.029 ? 2 : 1; for (let i = 0; i < n; i++) live = this.step(dt / n) || live; for (const f of this.ticks) live = f(dt, now / 1000) || live;
    if (live) { this.dirty = 3; this.moved = true; } if (this.dirty > 0) { this.dirty--; this.draw(); if (ms < 200) { this.slow += (ms - this.slow) * 0.05; if (this.slow > 26 && ++this.bad > 70) this.ease(); else if (this.slow < 24) this.bad = 0; } this.raf = requestAnimationFrame(this.frame); }
  }
  ease() { this.moved = true; this.bad = 0; this.slow = 16; if (this.ratio > 1) { this.ratio = Math.max(1, this.ratio * 0.8); this.size(); } else if (this.sun.shadow.mapSize.x > 1024) { this.sun.shadow.mapSize.setScalar(1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } else if (this.ratio > 0.8) { this.ratio = 0.8; this.size(); } }
  draw() {
    const sy = scrollY, top = Math.round(clamp(sy - this.vh * this.over, 0, Math.max(0, this.host.offsetHeight - this.ch))); if (top !== this.top) { this.top = top; this.canvas.style.transform = `translate3d(0,${top}px,0)`; }
    const c = this.cam, cx = this.vw / 200, cz = (sy + this.vh / 2) / 100; c.position.set(cx, this.D, cz); c.lookAt(cx, 0, cz); c.setViewOffset(this.vw, this.vh, 0, top - sy, this.vw, this.ch);
    const mz = (top + this.ch / 2) / 100, sn = 1.2, tz = Math.round(mz / sn) * sn; if (this.moved || tz !== this.tz) { if (!small() || tz !== this.tz || !this.skip) { this.renderer.shadowMap.needsUpdate = true; this.moved = false; this.skip = true; } else this.skip = false; } this.tz = tz; this.sun.position.set(cx - 4.5, 15, tz - 6.5); this.sun.target.position.set(cx, 0, tz); this.ground.position.set(cx, 0, mz);
    const V = this.veil.material, want = this.shown ? 0.62 : 0; V.opacity += (want - V.opacity) * 0.16; if (Math.abs(want - V.opacity) > 0.01) this.dirty = 3; else if (!want) this.veil.visible = false; this.veil.position.set(cx, this.shown ? Math.max(1.4, this.shown.y * 0.45) : 1.5, cz);
    const reach = this.ch / 200 + 3; for (const b of this.bodies) { const g = b.g; g.visible = !b.hidden && Math.abs(b.z - mz) < reach; this.under(b, g.visible); if (!g.visible) continue; const a = Math.hypot(b.tx, b.tz); qb.setFromAxisAngle(UP, b.a); if (a > 1e-4) { qa.setFromAxisAngle(va.set(b.tz / a, 0, -b.tx / a), a); qb.premultiply(qa); } if (b.mode === 'show') { qb.premultiply(b.turn); } g.quaternion.copy(qb); const lift = b.mode === 'show' ? 0 : 0.004; g.position.set(b.x, b.y + lift, b.z); if (b.thing.spin) b.thing.spin(b.roll); }
    this.renderer.render(this.scene, c);
  }
}
