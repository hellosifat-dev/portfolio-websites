// The O that falls out of the headline and rolls down the page. Every section gives it a place to be;
// between places it rolls. All movement is spring based, so it can be picked up and flicked at any moment.
import { $, clamp, ease, lerp } from './core.js';
import { paint } from './letters.js';
import { dpr } from './quality.js';

/** spots: [{ at(), until(), get(k) -> { x, y, w, h, tv, th, fam, rot }, hop, lock(on), turn(dx), tap() }], inks: [[element, colour]] */
export class Roller {
  constructor(spots, inks, end) {
    this.sp = spots; this.inks = inks; this.end = end; this.cv = document.createElement('canvas'); this.cv.id = 'o'; this.cv.setAttribute('aria-hidden', 'true'); this.grip = document.createElement('i'); this.grip.id = 'o-grip'; this.grip.setAttribute('aria-hidden', 'true'); document.body.append(this.cv, this.grip); this.c = this.cv.getContext('2d'); this.S = 0; this.q = null; this.v = { x: 0, y: 0, w: 0, h: 0, rot: 0 }; this.last = scrollY; this.locked = -1; this.given = false;
    const g = this.grip; g.addEventListener('pointerdown', (e) => { this.drag = { x: e.clientX, y: e.clientY, ox: this.q.x - e.clientX, oy: this.q.y - e.clientY, far: 0, lx: e.clientX }; g.setPointerCapture(e.pointerId); }); g.addEventListener('pointermove', (e) => { const d = this.drag; if (!d) return; d.far = Math.max(d.far, Math.hypot(e.clientX - d.x, e.clientY - d.y)); d.nx = e.clientX + d.ox; d.ny = e.clientY + d.oy; const dx = e.clientX - d.lx; d.lx = e.clientX; this.v.rot += (dx / Math.max(30, this.q.w)) * 9; this.now?.turn?.(dx); });
    ['pointerup', 'pointercancel'].forEach((n) => g.addEventListener(n, (e) => { const d = this.drag; this.drag = null; if (d && n === 'pointerup' && d.far < 7) { this.v.y -= 900; this.v.rot += 14; this.now?.tap?.(); } }));
  }
  hide() { if (this.shown) { this.cv.style.visibility = 'hidden'; this.grip.style.display = 'none'; this.gw = 0; this.shown = false; } }
  lock(i) { if (this.locked === i) return; if (this.locked >= 0) this.sp[this.locked].lock?.(false); this.locked = i; if (i >= 0) this.sp[i].lock?.(true); }
  frame(dt) {
    const s = scrollY, ds = s - this.last; this.last = s; let prev = -1e9; const T = this.sp.map((p) => { const a = Math.max(prev + 1, p.at(s)), u = Math.max(a, p.until(s)); prev = u; return [a, u]; }); const n = T.length;
    if (s >= T[n - 1][0]) { if (!this.given) { this.given = true; this.lock(-1); this.end.take(this.q || this.sp[n - 1].get(0), this.v); this.hide(); } return; }
    if (this.given) { this.given = false; const b = this.end.back(); if (b) { this.q = { ...this.sp[n - 1].get(0), ...b }; Object.assign(this.v, { x: 0, y: 0, w: 0, h: 0, rot: 0 }); } }
    let i = 0; while (i < n - 1 && s >= T[i + 1][0]) i++; let to; const inside = s <= T[i][1];
    if (inside) { const k = clamp((s - T[i][0]) / Math.max(1, T[i][1] - T[i][0])); to = this.sp[i].get(k); to.rot = (to.rot || 0) + i * 2 * Math.PI; this.now = this.sp[i]; }
    else { const a = this.sp[i].get(1), b = this.sp[i + 1].get(0), k = (s - T[i][1]) / (T[i + 1][0] - T[i][1]), e = ease(k), m = Math.sin(Math.PI * k), r = Math.min(Math.max(a.w, a.h), Math.max(b.w, b.h), innerWidth * 0.24); to = { fam: k < 0.5 ? a.fam : b.fam }; for (const f of ['x', 'y', 'w', 'h', 'tv', 'th']) to[f] = lerp(a[f], b[f], e); for (const f of ['w', 'h']) to[f] = lerp(to[f], r, m); to.y -= m * (this.sp[i + 1].hop ?? 60); to.rot = lerp((a.rot || 0) + i * 2 * Math.PI, (b.rot || 0) + (i + 1) * 2 * Math.PI, e); this.now = null; }
    if (i === 0 && inside) { this.q = null; this.lock(0); this.hide(); return; }
    if (!this.q) { this.q = { ...this.sp[0].get(1) }; this.q.rot = this.q.rot || 0; if (s > T[1][0]) this.q = { ...to }; Object.assign(this.v, { x: 0, y: 0, w: 0, h: 0, rot: 0 }); } else this.q.y -= ds * 0.92;
    const q = this.q, v = this.v, d = this.drag; if (d?.nx !== undefined && d.far >= 7) { to = { ...to, x: d.nx, y: d.ny, w: to.w * 1.06, h: to.h * 1.06 }; }
    const near = Math.abs(to.x - q.x) + Math.abs(to.y - q.y) < 9 && Math.abs(to.rot - q.rot) < 0.08 && Math.abs(to.w - q.w) < 12; if (inside && this.sp[i].lock && near && !d) { Object.assign(q, to); this.lock(i); this.hide(); return; } if (this.locked >= 0 && !(inside && this.locked === i)) this.lock(-1); else if (this.locked === i && inside) { Object.assign(q, to); return; }
    const K = d ? 420 : this.sp[i].lock && inside ? 240 : 130, D = d ? 30 : this.sp[i].lock && inside ? 27 : 17; for (const f of ['x', 'y', 'w', 'h', 'rot']) { const sub = 2; for (let j = 0; j < sub; j++) { v[f] += ((to[f] - q[f]) * K - v[f] * D) * (dt / sub); q[f] += v[f] * (dt / sub); } } q.w = Math.max(12, q.w); q.h = Math.max(12, q.h); for (const f of ['tv', 'th']) q[f] = to[f]; q.fam = to.fam; this.draw(inside && this.sp[i].lock);
  }
  draw(soft) {
    const q = this.q, c = this.c, need = Math.hypot(q.w, q.h) + 8; if (need > this.S || need < this.S * 0.5 || this.d !== dpr()) { this.S = Math.ceil(need / 96) * 96; this.d = dpr(); this.cv.width = this.cv.height = Math.round(this.S * this.d); this.cv.style.width = this.cv.style.height = `${this.S}px`; }
    const S = this.S, L = q.x - S / 2, t = q.y - S / 2; if (t > innerHeight || t + S < 0) return this.hide(); if (!this.shown) { this.shown = true; this.cv.style.visibility = 'visible'; } this.cv.style.transform = `translate3d(${L}px,${t}px,0)`; const g = this.grip.style; if (this.soft !== !!soft || !this.gw) { this.soft = !!soft; g.display = soft ? 'none' : 'block'; } if (!this.gw || Math.abs(this.gw - q.w) > 6 || Math.abs(this.gh - q.h) > 6) { this.gw = q.w; this.gh = q.h; g.width = `${q.w}px`; g.height = `${q.h}px`; } g.transform = `translate3d(${q.x - this.gw / 2}px,${q.y - this.gh / 2}px,0)`;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); for (const [el, ink] of this.inks) { const r = el.getBoundingClientRect(), a = Math.max(0, r.top - t), b = Math.min(S, r.bottom - t); if (b <= a) continue; c.save(); c.setTransform(this.d, 0, 0, this.d, 0, 0); c.beginPath(); c.rect(0, a, S, b - a); c.clip(); c.translate(S / 2, S / 2); c.rotate(q.rot); paint(c, 'O', -q.w / 2, -q.h / 2, q.w, q.h, Math.min(q.tv, q.w * 0.4), Math.min(q.th, q.h * 0.34), q.fam, ink); c.restore(); }
  }
}
/** A spot defined by an element in the page. */
export const spotAt = (sel, { from = 0.72, to = 0.4, fam, k = 0.26, grow = 1, ...rest }) => ({ at: (s) => { const r = $(sel).getBoundingClientRect(); return s + r.top + r.height / 2 - innerHeight * from; }, until: (s) => { const r = $(sel).getBoundingClientRect(); return s + r.top + r.height / 2 - innerHeight * to; }, get: () => { const r = $(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * grow, h: r.height * grow, tv: Math.min(r.width, r.height) * k, th: Math.min(r.width, r.height) * k * 0.92, fam, rot: 0 }; }, ...rest });
