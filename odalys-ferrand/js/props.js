// Tools that live on the table next to the work: tape that lays itself, stickers that peel, a rubber stamp and the parcel.
import * as THREE from '../vendor/three.min.js';
import { build, tex, sheet, roll, flat, paper } from './things.js';
import { reduced } from './table.js';
const { PI, min, max } = Math, DS = { side: THREE.DoubleSide };
const cast = (g) => { g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

/* ---------- a strip of printed tape that the roll leaves behind as you scroll ---------- */
export class Tape {
  static async make(table) {
    const t = new Tape(); t.table = table; t.map = await tex('tape'); const r = await build('tape', table.env); t.R = r.R; t.roll = new THREE.Group(); r.inner.position.y = 0; r.inner.rotation.x = PI / 2; t.turn = r.g; t.roll.add(r.g); cast(t.roll); t.roll.visible = false; table.scene.add(t.roll); t.lines = []; return t;
  }
  strip(el, dir, s) { const m = this.map.clone(); m.wrapS = THREE.RepeatWrapping; m.needsUpdate = true; const o = sheet(1, 0.6 * s, paper(m)); o.receiveShadow = true; o.frustumCulled = false; this.table.scene.add(o); this.lines.push({ el, dir, s, o, m, k: 0 }); }
  place(W, z, l, k) { const L = max(0.001, k * (W + 1.8)), rep = L / (6 * l.s); l.o.scale.x = L; l.m.repeat.x = rep; l.m.offset.x = l.dir > 0 ? 0 : -rep; l.o.position.set(l.dir > 0 ? L / 2 - 0.3 : W + 0.3 - L / 2, 0.012, z); return l.dir > 0 ? L - 0.3 : W + 0.3 - L; }
  tick(dt) {
    const t = this.table, W = t.vw / 100, H = t.vh / 100, sy = scrollY / 100; let live = false, at = null;
    for (const l of this.lines) {
      const z = (l.el.getBoundingClientRect().top + scrollY) / 100, want = min(1, max(0, (sy + H * 0.96 - z) / (H * 0.62))), d = want - l.k; if (Math.abs(d) > 0.0005) { l.k += reduced ? d : d * min(1, dt * 9); live = true; }
      l.o.visible = l.k > 0.001 && z > sy - 1.5 && z < sy + H + 1.5; if (!l.o.visible) continue; const x = this.place(W, z, l, l.k); if (l.k < 0.998) at = [x, z, l];
    }
    this.roll.visible = !!at; if (at) { const [x, z, l] = at, r = this.R * l.s; this.roll.scale.setScalar(l.s); this.roll.position.set(x, r, z); this.turn.rotation.z = -x / r; } return live;
  }
}

/* ---------- stickers ---------- */
export async function sticker(name) {
  const m = await tex(`st-${name}`), w = 1.8, geo = new THREE.PlaneGeometry(w, w, 26, 1); geo.rotateX(-PI / 2); const base = geo.attributes.position.array.slice(), o = { transparent: true, alphaTest: 0.4 };
  const back = new THREE.MeshLambertMaterial({ map: m, ...o, side: THREE.BackSide }); back.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = vec3(.96,.95,.98);'); };
  const g = new THREE.Group(), a = new THREE.Mesh(geo, paper(m, { ...o })), b = new THREE.Mesh(geo, back); g.add(a, b); a.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m, alphaTest: 0.5, side: THREE.DoubleSide }); b.userData.noCast = true; let k = 0;
  return { g, w: 1.5, d: 1.5, h: 0.015, peel(want, dt) { if (Math.abs(want - k) < 0.002) return false; k += (want - k) * min(1, dt * 10); roll(geo, base, 0, w / 2 - k * w * 0.62, 0.2 + k * 0.12, 1); return true; } };
}

/* ---------- rubber stamp ---------- */
export function stamp() {
  const pts = [[0, 0], [0.24, 0], [0.2, 0.12], [0.12, 0.34], [0.13, 0.6], [0.27, 0.86], [0.27, 1.02], [0.16, 1.16], [0, 1.18]].map(([x, y]) => new THREE.Vector2(x, y)), h = new THREE.Mesh(new THREE.LatheGeometry(pts, 30), flat('#7a3cff')), b = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 1.15), flat('#c9793b')), r = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.1, 1.09), flat('#3a1a6e'));
  r.position.y = 0.05; b.position.y = 0.21; h.position.y = 0.32; h.scale.setScalar(0.92); const g = new THREE.Group(); g.add(r, b, h); return { g, w: 2.1, d: 1.15, h: 1.4 };
}

/* ---------- the parcel everything ends up in ---------- */
export class Parcel {
  constructor(table, w = 4.8, d = 3.4, h = 1.5) {
    Object.assign(this, { table, w, d, h, k: 0 }); const g = (this.g = new THREE.Group()), kr = flat('#d8a468', DS), inn = flat('#c08d54', DS), out = flat('#e3b47b', DS), floor = sheet(w, d, inn); floor.position.y = 0.01; g.add(floor);
    const side = (len, ry, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, h), kr); m.rotation.y = ry; m.position.set(x, h / 2, z); g.add(m); }; side(w, 0, 0, d / 2); side(w, PI, 0, -d / 2); side(d, PI / 2, w / 2, 0); side(d, -PI / 2, -w / 2, 0);
    const flap = (len, dep, x, z, ry) => { const p = new THREE.Group(); p.position.set(x, h, z); p.rotation.y = ry; const f = sheet(len, dep, out); f.position.z = dep / 2; const i = new THREE.Group(); i.add(f); p.add(i); g.add(p); return i; };
    this.f = [flap(d, w / 4, w / 2, 0, PI / 2), flap(d, w / 4, -w / 2, 0, -PI / 2), flap(w, d / 2, 0, d / 2, 0), flap(w, d / 2, 0, -d / 2, PI)]; cast(g); table.scene.add(g); this.set(0);
    tex('tape').then((m) => { const c = m.clone(); c.wrapS = THREE.RepeatWrapping; c.needsUpdate = true; this.tm = c; const o = (this.tape = sheet(1, 0.6, paper(c))); o.visible = false; o.position.y = h + 0.03; g.add(o); });
  }
  /** 0 wide open, 1 shut */
  set(k) { this.k = k; const e = (a, b) => { const v = min(1, max(0, (k - a) / (b - a))); return v * v * (3 - 2 * v); }, A = 0.42, p = e(0, 0.55), q = e(0.35, 1); this.f[0].rotation.x = this.f[1].rotation.x = A - p * (PI + A); this.f[2].rotation.x = this.f[3].rotation.x = A * 0.8 - q * (PI + A * 0.8); this.f[2].position.y = this.f[3].position.y = q * 0.012; }
  seal(k) { const o = this.tape; if (!o) return; const L = max(0.01, k * (this.w + 0.04)); o.visible = k > 0; o.scale.x = L; this.tm.repeat.x = L / 6; o.position.x = -this.w / 2 + L / 2; }
  put(x, z, s = 1) { this.g.position.set(x, 0, z); this.g.scale.setScalar(s); this.s = s; this.x = x; this.z = z; }
}
