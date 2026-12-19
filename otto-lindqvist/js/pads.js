// A pad of posters. Pull a corner and the top sheet peels; pull it far enough and it tears off.
import { Board } from './board.js';
import { FAMILIES } from './letters.js';
import { PAIRS } from './data.js';
import { loop, reduced, clamp } from './core.js';
import { dpr, Q } from './quality.js';

// On a phone a pad that nobody holds is repainted every second frame; its sway is slow.
const SMALL = innerWidth < 900;
export class Pad {
  constructor(cv, hit, next, open) {
    this.cv = cv; this.c = cv.getContext('2d'); this.next = next; this.A = this.sheet(); this.B = this.sheet(); this.t = 0; this.p = { x: 0, y: 0 }; this.v = { x: 0, y: 0 }; this.side = 1; this.gone = 0;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left - this.m, e.clientY - r.top - this.m]; };
    hit.addEventListener('pointerdown', (e) => { const [x, y] = at(e); if (this.gone || x < -10 || y < -10 || x > this.W + 10 || y > this.H + 10) return; this.d = { x, y, far: 0, ox: this.p.x, oy: this.p.y }; if (Math.hypot(this.p.x, this.p.y) < 40) this.side = x > this.W / 2 ? 1 : -1; hit.setPointerCapture(e.pointerId); });
    hit.addEventListener('pointermove', (e) => { const [x, y] = at(e); this.over = e.pointerType === 'mouse' && x > 0 && y > 0 && x < this.W && y < this.H; const d = this.d; if (!d) return; d.far = Math.max(d.far, Math.hypot(x - d.x, y - d.y)); if (d.far > 6) this.aim = [(d.ox + x - d.x) * 1.5, Math.min(0, d.oy + (y - d.y) * 1.5 - Math.abs(x - d.x) * 0.5)]; }); hit.addEventListener('pointerleave', () => (this.over = false));
    hit.addEventListener('touchmove', (e) => this.d && this.d.far > 6 && e.preventDefault(), { passive: false });
    hit.addEventListener('pointerup', () => { const d = this.d; this.d = null; if (!d) return; if (d.far < 7) return open(this.A.o); const a = this.aim || [0, 0]; if (-a[0] * this.side > this.W * 0.62 || -a[1] > this.H * 0.75) this.tear(); else this.aim = null; }); hit.addEventListener('pointercancel', () => { this.d = null; this.aim = null; });
    if (reduced) { new ResizeObserver(() => this.paint(0)).observe(cv); } else { loop(cv, (dt, t) => this.frame(dt, t)); (window.requestIdleCallback || setTimeout)(() => { if (!this.rw) this.paint(); }, { timeout: 5000 }); }
  }
  sheet() { const o = this.next(), cv = document.createElement('canvas'), [paper, ink] = PAIRS[o.ink]; return { o, cv, paper, ink, b: new Board(cv, { lines: o.lines.map(([text, h]) => ({ text, h })), fam: FAMILIES[o.fam], paper, ink, gap: 0.02, reach: 0 }) }; }
  /** The pad itself: a soft shadow on the wall and the edges of the sheets underneath. */
  stack() { const c = this.c, { W, H } = this; if (!this.shd || this.shd.w !== W + '/' + this.q) { const r = Math.round(Math.max(10, W * 0.07)), d = 0.25, i = document.createElement('canvas'), x = i.getContext('2d', { willReadFrequently: true }); i.width = Math.ceil((W + r * 2) * d); i.height = Math.ceil((H + r * 2) * d); x.shadowColor = 'rgb(20 4 8 / 0.5)'; x.shadowBlur = r * 0.8 * d; x.shadowOffsetX = 4000; x.fillRect(r * d - 4000, r * d, W * d, H * d); this.shd = { i, r, w: W + '/' + this.q }; } const z = this.shd; c.drawImage(z.i, 4 - z.r, 9 - z.r, W + z.r * 2, H + z.r * 2); for (const [o, a] of [[4, 0.3], [2.6, 0.18], [1.3, 0.08]]) { c.fillStyle = this.B.paper; c.fillRect(o * 0.6, o, W, H); c.fillStyle = `rgb(30 10 14 / ${a})`; c.fillRect(o * 0.6, o, W, H); } }
  tear() { if (this.gone) return; this.gone = 0.001; this.d = this.aim = null; }
  fit() { if (!this.ro) { this.box = this.cv.getBoundingClientRect(); this.ro = new ResizeObserver(([e]) => (this.box = e.contentRect)); this.ro.observe(this.cv); } const r = this.box, d = dpr(); if (r.width === this.rw && r.height === this.rh && this.q) return; /* the sharpness is chosen once: changing it later means painting every sheet again at once */ this.rw = r.width; this.rh = r.height; this.q = d; this.m = r.width * 0.15; this.W = r.width - this.m * 2; this.H = r.height - this.m * 2; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d); for (const s of [this.A, this.B]) this.prep(s); }
  prep(s) { s.b.pad = this.W * 0.06; s.b.size(this.W, this.H, this.q); s.b.settle(); s.b.draw(); }
  frame(dt, t) {
    this.fit(); const s = this.side, p = this.p, v = this.v; if (this.gone) { this.gone += dt; v.x += -s * 9000 * dt; v.y += (this.gone < 0.12 ? -5200 : -1500) * dt; p.x += v.x * dt; p.y += v.y * dt; if (Math.abs(p.x) > this.W * 2.6) { this.gone = 0; this.A = this.B; this.B = this.sheet(); this.prep(this.B); p.x = p.y = v.x = v.y = 0; this.A.b.rows.forEach((r, i) => (r.v = i % 2 ? 5 : -2)); this.torn?.(); } }
    else { const lift = this.over ? 0.3 : 0.12 + 0.05 * Math.sin(t * 1.3 + this.t), a = this.aim || [-s * this.W * lift, -this.W * lift * 0.7], K = this.d ? 500 : 120, D = this.d ? 38 : 11; for (const [f, g] of [['x', a[0]], ['y', a[1]]]) { v[f] += ((g - p[f]) * K - v[f] * D) * dt; p[f] += v[f] * dt; } }
    this.A.b.rows.forEach((r, j) => { r.aim = this.A.o.lines[j][1] * (1 + 0.45 * Math.sin(t * 0.7 + j * 1.6 + this.t)); r.L.forEach((l, n) => (l.wave = 0.25 * Math.sin(t * 0.9 + n * 1.4 + j * 2))); }); this.A.b.step(dt); if (SMALL && !this.d && !this.gone && !this.aim && (this.odd ^= 1)) return; this.A.b.draw(); this.paint();
  }
  paint() {
    this.fit(); const c = this.c, { W, H, m, side: s, p } = this, put = (q) => c.drawImage(q.cv, 0, 0, W, H); c.setTransform(this.q, 0, 0, this.q, 0, 0); c.clearRect(0, 0, W + m * 2, H + m * 2); c.translate(m, m); this.stack(); put(this.B); const L = Math.hypot(p.x, p.y); if (L < 2) return put(this.A);
    // The fold is halfway between the corner and where the corner has been pulled to.
    const X = s > 0 ? W : 0, Y = H, nx = p.x / L, ny = p.y / L, mx = X + p.x / 2, my = Y + p.y / 2, B = (W + H) * 2, half = (k) => { c.beginPath(); c.moveTo(mx - ny * B, my + nx * B); c.lineTo(mx + ny * B, my - nx * B); c.lineTo(mx + ny * B + nx * B * k, my - nx * B + ny * B * k); c.lineTo(mx - ny * B + nx * B * k, my + nx * B + ny * B * k); c.closePath(); c.clip(); };
    c.save(); half(1); put(this.A); c.restore(); const k = mx * nx + my * ny; c.save(); c.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * k * nx, 2 * k * ny); half(-1); c.fillStyle = '#e4ddcd'; c.fillRect(0, 0, W, H); c.restore();
    // the lifted flap throws a soft shadow onto the sheet beside the fold
    // (plain see-through strips, no gradients: a gradient's first use can stall the GPU for a moment)
    const sw = Math.max(10, W * 0.09), strip = (u0, u1, a) => { c.beginPath(); for (const [t, u] of [[-B, u0], [B, u0], [B, u1], [-B, u1]]) c.lineTo(mx - ny * t + nx * u, my + nx * t + ny * u); c.closePath(); c.fillStyle = `rgb(20 4 8 / ${a})`; c.fill(); }; c.save(); half(1); strip(0, sw, 0.1); strip(0, sw * 0.45, 0.12); strip(0, sw * 0.15, 0.12); c.restore();
  }
}
