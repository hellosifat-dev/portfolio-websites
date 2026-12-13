// A box of loose letters with weight: they fall, stack, can be picked up and thrown.
// Rigid boxes, separating-axis contacts, a few impulse passes per step. No library.
import { advance, clean, paint, FAMILIES } from './letters.js';

const G = 2600;
export class Pile {
  constructor(cv, o) { this.cv = cv; this.c = cv.getContext('2d'); Object.assign(this, { ink: '#000', fam: FAMILIES.brygga, unit: 120, tall: 1.25 }, o); this.b = []; this.grab = null; }
  size(w, h) { const d = Math.min(devicePixelRatio || 1, 2), dx = w / (this.W || w); this.W = w; this.H = h; this.d = d; this.cv.width = w * d; this.cv.height = h * d; this.b.forEach((b) => { b.x *= dx; b.y = Math.min(b.y, h - b.hh); }); this.wake(); }
  fill(text) { this.home = null; const T = [...clean(text)].filter((c) => c !== ' '), u = this.unit; this.b = T.map((ch, i) => { const w = Math.max(0.5, advance(ch)) * u * (0.8 + ((i * 7) % 5) * 0.16), h = u * this.tall * (0.8 + ((i * 11) % 4) * 0.15), lw = this.W - w; return { ch, hw: w / 2, hh: h / 2, x: w / 2 + ((i * 0.618) % 1) * lw, y: -h - (i % 7) * u * 0.9 - Math.floor(i / 7) * u * 1.4, a: ((i * 1.7) % 1.4) - 0.7, vx: 0, vy: 0, w: ((i * 3.1) % 4) - 2, im: 4000 / (w * h), ii: 12 * 4000 / (w * h * (w * w + h * h)) }; }); this.wake(); }
  wake() { this.still = 0; }
  at(x, y) { for (let i = this.b.length - 1; i >= 0; i--) { const b = this.b[i], c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dy = y - b.y; if (Math.abs(dx * c + dy * s) < b.hw && Math.abs(-dx * s + dy * c) < b.hh) return b; } return null; }
  take(x, y) { const b = this.at(x, y); if (!b) return false; this.home = null; const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dy = y - b.y; this.grab = { b, lx: dx * c + dy * s, ly: -dx * s + dy * c, x, y }; this.wake(); return true; }
  drag(x, y) { if (this.grab) { this.grab.x = x; this.grab.y = y; this.wake(); } }
  drop() { this.grab = null; }
  shake(p = 1) { this.home = null; this.b.forEach((b, i) => { b.vy -= (900 + ((i * 71) % 700)) * p; b.vx += (((i * 37) % 11) - 5) * 130 * p; b.w += (((i * 13) % 9) - 4) * 1.7 * p; }); this.wake(); }
  /** Line the letters up in rows again, in reading order. */
  tidy() { const rows = [[]]; let w = 0; for (const b of this.b) { if (w + b.hw * 2 > this.W * 0.94) { rows.push([]); w = 0; } rows.at(-1).push(b); w += b.hw * 2 + 8; } let y = this.H; this.home = new Map(); for (const r of rows.reverse()) { const hh = Math.max(...r.map((b) => b.hh)), tw = r.reduce((a, b) => a + b.hw * 2 + 8, -8); let x = (this.W - tw) / 2; for (const b of r) { this.home.set(b, [x + b.hw, y - b.hh]); x += b.hw * 2 + 8; } y -= hh * 2 + 8; } this.wake(); }
  corners(b) { const c = Math.cos(b.a), s = Math.sin(b.a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x + c * b.hw * i - s * b.hh * j, b.y + s * b.hw * i + c * b.hh * j]); }
  step(dt) {
    if (this.home) { let far = 0; for (const [b, [x, y]] of this.home) { const k = Math.min(1, dt * 8), a = Math.round(b.a / (2 * Math.PI)) * 2 * Math.PI; far = Math.max(far, Math.hypot(x - b.x, y - b.y)); b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.a += (a - b.a) * k; b.vx = b.vy = b.w = 0; } if (far < 0.4) this.still = 1; return; }
    const N = 4, h = dt / N; for (let q = 0; q < N; q++) this.sub(h); let e = 0; for (const b of this.b) e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.w) * 40); this.still = e < 14 && !this.grab ? this.still + dt : 0;
  }
  sub(h) {
    const B = this.b, C = []; for (const b of B) { b.vy += G * h; b.vx *= 1 - 0.25 * h; b.w *= 1 - 0.7 * h; }
    if (this.grab) { const g = this.grab, b = g.b, c = Math.cos(b.a), s = Math.sin(b.a), rx = c * g.lx - s * g.ly, ry = s * g.lx + c * g.ly, vx = b.vx - b.w * ry, vy = b.vy + b.w * rx, K = 420, D = 26, m = 1 / b.im; const fx = ((g.x - b.x - rx) * K - vx * D) * m, fy = ((g.y - b.y - ry) * K - vy * D) * m - G * m * 0.9; b.vx += fx * b.im * h; b.vy += fy * b.im * h; b.w += (rx * fy - ry * fx) * b.ii * h; b.w *= 1 - 5 * h; }
    for (const b of B) b.p = this.corners(b);
    for (const b of B) for (const [x, y] of b.p) { if (y > this.H) C.push([b, null, 0, -1, y - this.H, x, y]); if (x < 0) C.push([b, null, 1, 0, -x, x, y]); if (x > this.W) C.push([b, null, -1, 0, x - this.W, x, y]); }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) this.pair(B[i], B[j], C);
    for (let k = 0; k < 7; k++) for (const [a, b, nx, ny, d, x, y] of C) {
      const ax = x - a.x, ay = y - a.y, bx = b ? x - b.x : 0, by = b ? y - b.y : 0, bm = b ? b.im : 0, bi = b ? b.ii : 0; let vx = a.vx - a.w * ay - (b ? b.vx - b.w * by : 0), vy = a.vy + a.w * ax - (b ? b.vy + b.w * bx : 0); const vn = vx * nx + vy * ny, an = ax * ny - ay * nx, bn = bx * ny - by * nx; const want = Math.min(260, Math.max(0, d - 0.6) * 0.16 / h); if (vn > want) continue;
      const jn = (want - vn) / (a.im + bm + an * an * a.ii + bn * bn * bi); this.push(a, b, nx * jn, ny * jn, ax, ay, bx, by); vx = a.vx - a.w * ay - (b ? b.vx - b.w * by : 0); vy = a.vy + a.w * ax - (b ? b.vy + b.w * bx : 0);
      const tx = -ny, ty = nx, vt = vx * tx + vy * ty, at = ax * ty - ay * tx, bt = bx * ty - by * tx, jt = Math.max(-jn * 0.55, Math.min(jn * 0.55, -vt / (a.im + bm + at * at * a.ii + bt * bt * bi))); this.push(a, b, tx * jt, ty * jt, ax, ay, bx, by);
    }
    for (const b of B) { const s = Math.hypot(b.vx, b.vy), m = s > 3600 ? 3600 / s : 1; b.vx *= m; b.vy *= m; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; }
  }
  push(a, b, x, y, ax, ay, bx, by) { a.vx += x * a.im; a.vy += y * a.im; a.w += (ax * y - ay * x) * a.ii; if (b) { b.vx -= x * b.im; b.vy -= y * b.im; b.w -= (bx * y - by * x) * b.ii; } }
  pair(a, b, C) {
    const R = a.hw + a.hh + b.hw + b.hh; if (Math.abs(a.x - b.x) > R || Math.abs(a.y - b.y) > R) return; let best = 1e9, nx = 0, ny = 0;
    for (const o of [a, b]) for (const t of [0, Math.PI / 2]) { const x = Math.cos(o.a + t), y = Math.sin(o.a + t), pa = a.p.map((p) => p[0] * x + p[1] * y), pb = b.p.map((p) => p[0] * x + p[1] * y), l = Math.max(...pa) - Math.min(...pb), r = Math.max(...pb) - Math.min(...pa); if (l <= 0 || r <= 0) return; if (l < best) { best = l; nx = -x; ny = -y; } if (r < best) { best = r; nx = x; ny = y; } }
    const inside = (o, p) => { const c = Math.cos(o.a), s = Math.sin(o.a), dx = p[0] - o.x, dy = p[1] - o.y; return Math.abs(dx * c + dy * s) <= o.hw + 0.5 && Math.abs(-dx * s + dy * c) <= o.hh + 0.5; }; let n = 0;
    for (const p of a.p) if (inside(b, p)) { C.push([a, b, nx, ny, best, p[0], p[1]]); n++; } for (const p of b.p) if (inside(a, p)) { C.push([a, b, nx, ny, best, p[0], p[1]]); n++; } if (!n) C.push([a, b, nx, ny, best, (a.x + b.x) / 2, (a.y + b.y) / 2]);
  }
  draw() { const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.W, this.H); for (const b of this.b) { c.save(); c.translate(b.x, b.y); c.rotate(b.a); const t = Math.min(b.hw, b.hh) * 0.52; paint(c, b.ch, -b.hw, -b.hh, b.hw * 2, b.hh * 2, t, t * 0.86, this.fam, this.ink); c.restore(); } }
}
