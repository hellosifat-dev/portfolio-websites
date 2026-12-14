// A pad of posters. Pull a corner and the top sheet peels; pull it far enough and it tears off.
import { Board } from './board.js';
import { FAMILIES } from './letters.js';
import { PAIRS } from './data.js';
import { loop, reduced, clamp } from './core.js';
import { dpr, Q } from './quality.js';

export class Pad {
  constructor(cv, hit, next, open) {
    this.cv = cv; this.c = cv.getContext('2d'); this.next = next; this.A = this.sheet(); this.B = this.sheet(); this.t = 0; this.p = { x: 0, y: 0 }; this.v = { x: 0, y: 0 }; this.side = 1; this.gone = 0;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left - this.m, e.clientY - r.top - this.m]; };
    hit.addEventListener('pointerdown', (e) => { const [x, y] = at(e); if (this.gone || x < -10 || y < -10 || x > this.W + 10 || y > this.H + 10) return; this.d = { x, y, far: 0, ox: this.p.x, oy: this.p.y }; if (Math.hypot(this.p.x, this.p.y) < 40) this.side = x > this.W / 2 ? 1 : -1; hit.setPointerCapture(e.pointerId); });
    hit.addEventListener('pointermove', (e) => { const [x, y] = at(e); this.over = e.pointerType === 'mouse' && x > 0 && y > 0 && x < this.W && y < this.H; const d = this.d; if (!d) return; d.far = Math.max(d.far, Math.hypot(x - d.x, y - d.y)); if (d.far > 6) this.aim = [(d.ox + x - d.x) * 1.5, Math.min(0, d.oy + (y - d.y) * 1.5 - Math.abs(x - d.x) * 0.5)]; }); hit.addEventListener('pointerleave', () => (this.over = false));
    hit.addEventListener('touchmove', (e) => this.d && this.d.far > 6 && e.preventDefault(), { passive: false });
    hit.addEventListener('pointerup', () => { const d = this.d; this.d = null; if (!d) return; if (d.far < 7) return open(this.A.o); const a = this.aim || [0, 0]; if (-a[0] * this.side > this.W * 0.62 || -a[1] > this.H * 0.75) this.tear(); else this.aim = null; }); hit.addEventListener('pointercancel', () => { this.d = null; this.aim = null; });
    if (reduced) { new ResizeObserver(() => this.paint(0)).observe(cv); } else loop(cv, (dt, t) => this.frame(dt, t));
  }
  sheet() { const o = this.next(), cv = document.createElement('canvas'), [paper, ink] = PAIRS[o.ink]; return { o, cv, paper, ink, b: new Board(cv, { lines: o.lines.map(([text, h]) => ({ text, h })), fam: FAMILIES[o.fam], paper, ink, gap: 0.02, reach: 0 }) }; }
  tear() { if (this.gone) return; this.gone = 0.001; this.d = this.aim = null; }
  fit() { const r = this.cv.getBoundingClientRect(), d = dpr(); if (r.width === this.rw && r.height === this.rh && d === this.q) return; this.rw = r.width; this.rh = r.height; this.q = d; this.m = r.width * 0.15; this.W = r.width - this.m * 2; this.H = r.height - this.m * 2; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d); for (const s of [this.A, this.B]) this.prep(s); }
  prep(s) { s.b.pad = this.W * 0.06; s.b.size(this.W, this.H, this.q); s.b.settle(); s.b.draw(); }
  frame(dt, t) {
    this.fit(); const s = this.side, p = this.p, v = this.v; if (this.gone) { this.gone += dt; v.x += -s * 9000 * dt; v.y += (this.gone < 0.12 ? -5200 : -1500) * dt; p.x += v.x * dt; p.y += v.y * dt; if (Math.abs(p.x) > this.W * 2.6) { this.gone = 0; this.A = this.B; this.B = this.sheet(); this.prep(this.B); p.x = p.y = v.x = v.y = 0; this.A.b.rows.forEach((r, i) => (r.v = i % 2 ? 5 : -2)); this.torn?.(); } }
    else { const lift = this.over ? 0.3 : 0.12 + 0.05 * Math.sin(t * 1.3 + this.t), a = this.aim || [-s * this.W * lift, -this.W * lift * 0.7], K = this.d ? 500 : 120, D = this.d ? 38 : 11; for (const [f, g] of [['x', a[0]], ['y', a[1]]]) { v[f] += ((g - p[f]) * K - v[f] * D) * dt; p[f] += v[f] * dt; } }
    this.A.b.rows.forEach((r, j) => { r.aim = this.A.o.lines[j][1] * (1 + 0.45 * Math.sin(t * 0.7 + j * 1.6 + this.t)); r.L.forEach((l, n) => (l.wave = 0.25 * Math.sin(t * 0.9 + n * 1.4 + j * 2))); }); this.A.b.step(dt); this.A.b.draw(); this.paint();
  }
  paint() {
    this.fit(); const c = this.c, { W, H, m, side: s, p } = this, put = (q) => c.drawImage(q.cv, 0, 0, W, H); c.setTransform(this.q, 0, 0, this.q, 0, 0); c.clearRect(0, 0, W + m * 2, H + m * 2); c.translate(m, m); put(this.B); const L = Math.hypot(p.x, p.y); if (L < 2) return put(this.A);
    // The fold is halfway between the corner and where the corner has been pulled to.
    const X = s > 0 ? W : 0, Y = H, nx = p.x / L, ny = p.y / L, mx = X + p.x / 2, my = Y + p.y / 2, B = (W + H) * 2, half = (k) => { c.beginPath(); c.moveTo(mx - ny * B, my + nx * B); c.lineTo(mx + ny * B, my - nx * B); c.lineTo(mx + ny * B + nx * B * k, my - nx * B + ny * B * k); c.lineTo(mx - ny * B + nx * B * k, my + nx * B + ny * B * k); c.closePath(); c.clip(); };
    c.save(); half(1); put(this.A); c.restore(); const k = mx * nx + my * ny; c.save(); c.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * k * nx, 2 * k * ny); half(-1); c.fillStyle = this.A.ink; c.fillRect(0, 0, W, H); c.strokeStyle = this.A.paper; c.lineWidth = Math.max(2, W * 0.012); c.strokeRect(0, 0, W, H); c.restore();
  }
}
