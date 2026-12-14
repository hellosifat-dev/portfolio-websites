// A board is a sheet completely filled with rows of letters. Rows share its height, letters share
// the width of their row. Push one and the rest make room: every size is a spring.
import { FAMILIES, advance, clean, paint, parts, stem } from './letters.js';
import { dpr as sharp, Q } from './quality.js';

export class Board {
  constructor(canvas, o = {}) {
    this.cv = canvas; this.c = canvas.getContext('2d'); Object.assign(this, { paper: '#cfe3ec', ink: '#5b0f22', weight: 1, contrast: 1, gap: 0.012, pad: 0, fam: FAMILIES.brygga, reach: 1, skew: 0, rows: [], foot: 0 }, o); this.ptr = { x: -1, y: -1, on: 0, vx: 0, vy: 0, k: 0 }; this.set(o.lines || []);
  }
  /** lines: [{ text, h }] keeps the springs of rows that already exist, so edits move instead of jump. */
  set(lines) {
    this.rows = lines.map((l, i) => { const old = this.rows[i], T = [...(clean(l.text) || ' ')]; const r = old || { h: l.h * 0.2, v: 0 }; r.aim = l.h; r.text = T.join('');
      r.L = T.map((ch, j) => { const p = old?.L[j]; return { ch, a: advance(ch), s: p ? p.s : 0.2, v: p ? p.v : 0, pin: l.pins?.[j] ?? 1 }; }); return r; }); this.dirty = true; return this;
  }
  size(w, h, dpr) { this.auto = !dpr; dpr ||= sharp(); this.qk = Q.k; this.W = w; this.H = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.dirty = true; this.lay(); }
  point(x, y, dt = 0.016) { const p = this.ptr; if (p.x >= 0 && p.on) { p.vx = p.vx * 0.7 + ((x - p.x) / dt) * 0.3; p.vy = p.vy * 0.7 + ((y - p.y) / dt) * 0.3; } p.x = x; p.y = y; p.on = 1; }
  leave() { this.ptr.on = 0; }
  settle() { for (let i = 0; i < 240; i++) this.step(0.016); return this; }
  /** Move every spring by dt seconds. Returns true while something is still moving. */
  step(dt) {
    const p = this.ptr, K = 150, D = 14; p.k += (p.on - p.k) * Math.min(1, dt * 7); p.vx *= 1 - Math.min(1, dt * 5); p.vy *= 1 - Math.min(1, dt * 5); let live = p.k > 0.004 && p.k < 0.996;
    const rush = Math.min(1, Math.hypot(p.vx, p.vy) / 2200); this.skew += (Math.max(-0.5, Math.min(0.5, p.vx / 5200)) * p.k - this.skew) * Math.min(1, dt * 9); if (Math.abs(this.skew) > 0.002 || rush > 0.01) live = true;
    let y = this.pad; this.lay();
    for (const r of this.rows) {
      const cy = r.y + r.ph / 2, near = p.k * this.reach * Math.exp(-(((p.y - cy) / (this.H * 0.24)) ** 2)), hit = r.aim * (1 + near * (0.5 + rush * 0.5));
      r.v += ((hit - r.h) * K - r.v * D) * dt; r.h = Math.max(0.004, r.h + r.v * dt); if (Math.abs(r.v) > 0.004 || Math.abs(hit - r.h) > 0.003) live = true;
      for (const l of r.L) { const d = (p.x - (l.x + l.w / 2)) / (this.W * 0.11), aim = l.pin * (1 + near * ((2.1 + rush * 2.4) * Math.exp(-d * d) - 0.22)) * (1 + (l.wave || 0)); l.v += ((aim - l.s) * K - l.v * D) * dt; l.s = Math.max(0.12, l.s + l.v * dt); if (Math.abs(l.v) > 0.006 || Math.abs(aim - l.s) > 0.004) live = true; }
      y += r.ph;
    }
    this.lay(); return live;
  }
  lay() {
    const g = Math.max(2, Math.min(this.W, this.H) * this.gap), w = this.W - this.pad * 2, h = this.H - this.pad * 2 - this.foot, sum = this.rows.reduce((a, r) => a + r.h, 0) || 1, free = Math.max(1, h - g * (this.rows.length - 1)); let y = this.pad; this.g = g;
    for (const r of this.rows) { r.y = y; r.ph = (r.h / sum) * free; const n = r.L.length, gx = Math.min(g, (w / n) * 0.2), t = r.L.reduce((a, l) => a + l.a * l.s, 0), u = (w - gx * (n - 1)) / t; r.u = u; let x = this.pad; for (const l of r.L) { l.x = x; l.w = l.a * l.s * u; x += l.w + gx; } y += r.ph + g; }
  }
  stems(r, l) { const tv = stem(l.w / l.a, r.u, this.weight); return [tv, Math.min(r.ph * 0.2, r.u * 0.42) * this.weight * this.contrast]; }
  draw() {
    if (this.auto && this.qk !== Q.k) this.size(this.W, this.H); const c = this.c; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.fillStyle = this.paper; c.fillRect(0, 0, this.W, this.H);
    this.rows.forEach((r, i) => { if (!r.pair) return; const a = i ? r.y - this.g / 2 : 0, b = i < this.rows.length - 1 ? r.y + r.ph + this.g / 2 : this.H; c.fillStyle = r.pair[0]; c.fillRect(0, a - 0.5, this.W, b - a + 1); });
    for (const r of this.rows) { c.save(); if (this.skew) { const k = this.skew * Math.min(1, r.ph / 260); c.transform(1, 0, -k, 1, k * (r.y + r.ph / 2), 0); } for (const l of r.L) if (l.ch !== ' ' && !l.out) { const [tv, th] = this.stems(r, l); paint(c, l.ch, l.x, r.y, l.w, r.ph, tv, th, this.fam, r.pair ? r.pair[1] : this.ink); } c.restore(); }
  }
  hit(x, y) { for (let i = 0; i < this.rows.length; i++) { const r = this.rows[i]; if (y >= r.y - 2 && y <= r.y + r.ph + this.g) { const j = r.L.findIndex((l) => x < l.x + l.w + this.g / 2); return { row: i, col: j < 0 ? r.L.length - 1 : j }; } } return null; }
  svg(extra = '') {
    const f = (v) => Math.round(v * 100) / 100; let o = ''; for (const r of this.rows) for (const l of r.L) { if (l.ch === ' ') continue; const [tv, th] = this.stems(r, l); for (const p of parts(l.ch, l.w, r.ph, tv, th, this.fam)) o += `<g transform="translate(${f(l.x)} ${f(r.y + p.y)}) scale(${f(p.tv)} ${f(p.th)})">${p.f ? `<path fill="${this.ink}" d="${p.f}"/>` : ''}${p.s ? `<path fill="none" stroke="${this.ink}" d="${p.s}"/>` : ''}</g>`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(this.W)} ${f(this.H)}"><rect width="100%" height="100%" fill="${this.paper}"/>${o}${extra}</svg>`;
  }
}
