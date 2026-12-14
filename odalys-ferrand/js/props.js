// Tools that live on the table next to the work: tape that lays itself, stickers that peel, a rubber stamp and the parcel.
import * as THREE from '../vendor/three.min.js';
import { RoundedBoxGeometry } from '../vendor/three.min.js';
import { build, tex, sheet, roll, flat, paper } from './things.js';
import { board, turned, metal, wood, touch, pack, fuse } from './surface.js';
import { reduced } from './table.js';
const { PI, min, max } = Math, DS = { side: THREE.DoubleSide };
const cast = (g) => { g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

/* ---------- a strip of printed tape that the roll leaves behind as you scroll ---------- */
export class Tape {
  static async make(table) {
    const t = new Tape(); t.table = table; t.map = await tex('tape'); const r = await build('tape', table.env); t.R = r.R; t.roll = new THREE.Group(); r.inner.position.y = 0; r.inner.rotation.x = PI / 2; t.turn = r.g; t.roll.add(r.g); cast(t.roll); t.roll.visible = false; table.scene.add(t.roll); t.lines = []; return t;
  }
  strip(el, dir, s) { const m = this.map.clone(); m.wrapS = THREE.RepeatWrapping; m.needsUpdate = true; const o = sheet(1, 0.6 * s, paper(m, { roughness: 0.3, grain: 0.2, warp: 1.4, wh: [12, 0.6] })); o.receiveShadow = true; o.frustumCulled = false; this.table.scene.add(o); this.lines.push({ el, dir, s, o, m, k: 0 }); }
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
  const back = new THREE.MeshStandardMaterial({ map: m, ...o, side: THREE.BackSide, roughness: 0.75 }); back.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = vec3(.96,.95,.98);'); };
  const g = new THREE.Group(), a = new THREE.Mesh(geo, paper(m, { ...o, roughness: 0.28, grain: 0.15, warp: 1.6, ink: 0.3, wh: [w, w] })), b = new THREE.Mesh(geo, back); g.add(a, b); a.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m, alphaTest: 0.5, side: THREE.DoubleSide }); b.userData.noCast = true; let k = 0;
  return { g, w: 1.5, d: 1.5, h: 0.015, peel(want, dt) { if (Math.abs(want - k) < 0.002) return false; k += (want - k) * min(1, dt * 10); roll(geo, base, 0, w / 2 - k * w * 0.62, 0.2 + k * 0.12, 1); return true; } };
}

/* ---------- rubber stamp: a block of beech, a turned handle, red rubber with ink on its face ---------- */
export function stamp() {
  const g = new THREE.Group(), beech = wood(), turn = wood(), ink = flat('#5a22c8', { roughness: 0.3 }); turn.map = turn.map.clone(); turn.map.repeat.set(0.45, 0.4); turn.map.rotation = PI / 2; turn.map.needsUpdate = true;
  const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; }; add(new RoundedBoxGeometry(2.02, 0.035, 1.07, 1, 0.01), ink, 0.018); add(new RoundedBoxGeometry(2.04, 0.06, 1.09, 2, 0.016), flat('#b5503c', { roughness: 0.82, grain: 2 }), 0.062); add(new RoundedBoxGeometry(2.06, 0.05, 1.11, 2, 0.02), flat('#e8dcc4', { roughness: 0.95, grain: 4, scale: 2 }), 0.112); add(new RoundedBoxGeometry(2.1, 0.24, 1.15, 5, 0.05), beech, 0.255);
  const c = document.createElement('canvas'); c.width = 560; c.height = 300; const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = 'rgba(74,24,160,.86)'; x.lineWidth = 7; x.beginPath(); x.roundRect(16, 16, 528, 268, 16); x.stroke(); [[40, 300], [40, 380], [40, 330], [40, 250]].forEach(([p, q], i) => { x.beginPath(); for (let u = p; u < q; u += 13) { x.lineTo(u, 66 + i * 34 + (u % 3) * 5); x.lineTo(u + 6, 80 + i * 34 + (u % 2) * 7); } x.stroke(); }); x.fillRect(40, 214, 150, 13); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { x.globalAlpha = 0.5; x.fillRect((i * 137) % 560, (i * 71) % 300, 1 + (i % 3), 1 + (i % 2)); }
  const lt = new THREE.CanvasTexture(c); lt.colorSpace = THREE.SRGBColorSpace; const lb = sheet(1.2, 0.64, flat('#ffffff', { map: lt, transparent: true, roughness: 0.5 })); lb.position.set(-0.36, 0.378, 0.16); lb.userData.noCast = true; g.add(lb);
  const grip = turned([[0.3, 0], [0.315, 0.02], [0.3, 0.05], [0.24, 0.07], [0.225, 0.1], [0.15, 0.2], [0.125, 0.32], [0.13, 0.44], [0.17, 0.54]], turn, 40), knob = turned([[0.17, 0.54], [0.18, 0.555], [0.23, 0.62], [0.268, 0.72], [0.275, 0.82], [0.255, 0.92], [0.2, 1.0], [0.12, 1.045], [0, 1.06]], flat('#6a2ff0', { roughness: 0.2, grain: 0.25, warp: 0.6, ink: 0.4 }), 40), ring = turned([[0.17, 0.515], [0.186, 0.52], [0.186, 0.55], [0.172, 0.556]], metal({ color: '#e9c877' }), 32); for (const o of [grip, knob, ring]) { o.position.set(0.5, 0.37, -0.16); g.add(o); } return { g, w: 2.1, d: 1.15, h: 1.4 };
}
/** The tin with the inked felt that the stamp rests on. */
export function inkpad() {
  const g = new THREE.Group(), w = 2.5, d = 1.6, h = 0.2, tin = flat('#2c1a52', { roughness: 0.32, metalness: 0.35, wear: 0.7, edge: '#c9ccd6' }); g.add(board(w, h, d, { r: 0.05, t: 0.04, open: ['py'], skin: tin, inner: flat('#1c1036', { roughness: 0.5 }), rim: tin, seg: 3 })); const felt = new THREE.Mesh(new RoundedBoxGeometry(w - 0.13, 0.1, d - 0.13, 2, 0.03), flat('#4a17ad', { roughness: 0.62, grain: 5, scale: 1.6, warp: 4, ink: 3 })); felt.position.y = 0.12; g.add(felt);
  return { g, w, d, h };
}

/* ---------- the parcel everything ends up in: corrugated board, you can see the waves where it was cut ---------- */
const marks = (txt) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 360; const x = c.getContext('2d'), col = '#5b3413'; x.strokeStyle = x.fillStyle = col; x.lineWidth = 9; x.lineJoin = x.lineCap = 'round'; const up = (u) => { x.beginPath(); x.moveTo(u, 250); x.lineTo(u, 120); x.moveTo(u - 34, 158); x.lineTo(u, 116); x.lineTo(u + 34, 158); x.stroke(); }; up(90); up(180); x.fillRect(40, 270, 190, 12); x.beginPath(); x.moveTo(300, 112); x.lineTo(400, 112); x.quadraticCurveTo(398, 200, 350, 204); x.quadraticCurveTo(302, 200, 300, 112); x.moveTo(350, 204); x.lineTo(350, 268); x.moveTo(312, 274); x.lineTo(388, 274); x.moveTo(356, 118); x.lineTo(340, 148); x.lineTo(362, 160); x.stroke(); x.font = '64px Caprasimo, serif'; x.fillText(txt, 470, 176); x.font = '600 30px "Albert Sans", sans-serif'; x.fillText('14 rue des Trois Mages, 13006 Marseille', 472, 232); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++) { x.globalAlpha = 0.35 + (i % 5) * 0.1; x.beginPath(); x.arc((i * 619) % 1024, (i * 263) % 360, 0.6 + (i % 4) * 0.5, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export class Parcel {
  constructor(table, w = 4.8, d = 3.4, h = 1.5) {
    Object.assign(this, { table, w, d, h, k: 0 }); const T = 0.075, g = (this.g = new THREE.Group()), kraft = { grain: 2.2, ink: 2.6, warp: 1.6, roughness: 0.92, gloss: 0.15 }, out = flat('#cf9c62', kraft), top = flat('#d6a56c', kraft), inn = flat('#c28f57', { ...kraft, deep: [-0.9, 1.5] }), cut = flat('#b98a55', { kind: 'flute', roughness: 1 });
    const floor = sheet(w - T, d - T, inn); floor.position.y = 0.012; const gap = sheet(w - T, 0.03, flat('#3d2410')); gap.position.y = 0.016; gap.userData.noCast = true; g.add(gap); const still = [floor];
    const slab = (len, dep, th, a, b) => { const m = new THREE.Mesh(new RoundedBoxGeometry(len, th, dep, 1, 0.012), [cut, cut, a, b, cut, cut]); return m; };
    const side = (len, ry, x, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(len, h, T, 1, 0.014), [out, out, cut, out, out, inn]); m.rotation.y = ry; m.position.set(x, h / 2, z); still.push(m); }; side(w, 0, 0, d / 2 - T / 2); side(w, PI, 0, -d / 2 + T / 2); side(d - T * 2, PI / 2, w / 2 - T / 2, 0); side(d - T * 2, -PI / 2, -w / 2 + T / 2, 0); g.add(fuse(still));
    const flap = (len, dep, x, z, ry) => { const p = new THREE.Group(); p.position.set(x, h, z); p.rotation.y = ry; const f = slab(len - 0.05, dep - 0.02, T * 0.8, inn2, top); f.position.set(0, -T * 0.4, dep / 2 + 0.01); const i = new THREE.Group(); i.add(f); p.add(i); g.add(p); return i; }, inn2 = flat('#cb9a61', kraft);
    this.f = [flap(d, w / 4, w / 2, 0, PI / 2), flap(d, w / 4, -w / 2, 0, -PI / 2), flap(w, d / 2, 0, d / 2, 0), flap(w, d / 2, 0, -d / 2, PI)];
    document.fonts.load('40px Caprasimo').then(() => { const m = sheet(2.9, 1.02, flat('#ffffff', { map: marks('Odalys Ferrand'), transparent: true, roughness: 0.9 })); m.position.set(-0.5, 0.005, d / 4 + 0.02); m.userData.noCast = true; m.receiveShadow = true; this.f[2].add(m); table.wake(); });
    pack(g); cast(g); table.scene.add(g); this.shade = touch(w, d); table.scene.add(this.shade); this.set(0);
    tex('tape').then((m) => { const c = m.clone(); c.wrapS = THREE.RepeatWrapping; c.needsUpdate = true; this.tm = c; const o = (this.tape = sheet(1, 0.6, paper(c, { roughness: 0.28, grain: 0.2, warp: 1.4, wh: [5, 0.6] }))); o.visible = false; o.position.y = h + 0.13; g.add(o); });
  }
  /** 0 wide open, 1 shut */
  set(k) { this.k = k; const e = (a, b) => { const v = min(1, max(0, (k - a) / (b - a))); return v * v * (3 - 2 * v); }, A = 0.42, p = e(0, 0.55), q = e(0.35, 1); this.f[0].rotation.x = this.f[1].rotation.x = A - p * (PI + A); this.f[2].rotation.x = this.f[3].rotation.x = A * 0.8 - q * (PI + A * 0.8); this.f[2].position.y = this.f[3].position.y = q * 0.012; }
  seal(k) { const o = this.tape; if (!o) return; const L = max(0.01, k * (this.w + 0.04)); o.visible = k > 0; o.scale.x = L; this.tm.repeat.x = L / 6; o.position.x = -this.w / 2 + L / 2; }
  put(x, z, s = 1) { this.g.position.set(x, 0, z); this.g.scale.setScalar(s); this.shade.position.set(x, 0.002, z); this.shade.scale.setScalar(s); this.s = s; this.x = x; this.z = z; }
}
