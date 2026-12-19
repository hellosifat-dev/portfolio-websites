// A box of loose letters with weight: they fall, stack, can be picked up and thrown.
// Rigid boxes, separating-axis contacts, a few impulse passes per step. No library.
import { advance, clean, paint, stem, FAMILIES } from './letters.js';
import { dpr, Q } from './quality.js';

const G = 2600, idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 60));
// Every loose letter is a block of wood type: maple, with the raised letter on top carrying the ink.
const WOOD = new Image(), PILES = new Set(); WOOD.src = new URL('../img/wood.webp', import.meta.url).href; let GRAIN = WOOD; const WOODY = WOOD.decode().then(() => (window.createImageBitmap ? createImageBitmap(WOOD).then((g) => (GRAIN = g)) : 0)).then(() => PILES.forEach((p) => { p.SC = new Map(); p.b.forEach((b) => (b.img = null)); p.wake(); })).catch(() => {});
export class Pile {
  constructor(cv, o) { this.cv = cv; this.c = cv.getContext('2d'); Object.assign(this, { ink: '#000', paper: '#fff', gx: 0, gy: 1, fam: FAMILIES.brygga, unit: 120, tall: 1.25 }, o); this.b = []; this.grab = null; PILES.add(this); }
  size(w, h) { const d = dpr(), dx = w / (this.W || w); this.W = w; this.H = h; this.d = d; this.qk = Q.k; this.cv.width = w * d; this.cv.height = h * d; this.b.forEach((b) => { b.x *= dx; b.y = Math.min(b.y, h - b.hh); }); this.wake(); }
  fill(text) { this.home = null; const T = [...clean(text)].filter((c) => c !== ' '), u = this.unit; this.b = T.map((ch, i) => { const w = Math.max(0.5, advance(ch)) * u * (0.8 + ((i * 7) % 5) * 0.16), h = u * this.tall * (0.8 + ((i * 11) % 4) * 0.15), lw = this.W - w; return { ch, hw: w / 2, hh: h / 2, x: w / 2 + ((i * 0.618) % 1) * lw, y: -h - (i % 7) * u * 0.9 - Math.floor(i / 7) * u * 1.4, a: ((i * 1.7) % 1.4) - 0.7, vx: 0, vy: 0, w: ((i * 3.1) % 4) - 2, im: 4000 / (w * h), ii: 12 * 4000 / (w * h * (w * w + h * h)) }; }); this.wake(); }
  /** One more body. o: { ch | word, w, h, x, y, vx, vy, a, href } in pixels. */
  add(o) { const { w, h } = o, m = 4000 / (w * h); const b = { vx: 0, vy: 0, w: 0, a: 0, ...o, hw: w / 2, hh: h / 2, im: m, ii: (12 * m) / (w * w + h * h) }; b.w = o.spin || 0; delete b.h; this.b.push(b); this.wake(); return b; }
  remove(b) { this.b = this.b.filter((x) => x !== b); if (this.grab?.b === b) this.grab = null; this.wake(); }
  /** Words cut out of a solid bar. Click one to go there. */
  planks(list, h) { list.forEach(([word, href], i) => { const n = [...word].reduce((a, c) => a + advance(c), 0), w = Math.min(this.W * 0.82, (n + 0.5) * h * 0.72); this.add({ word, href, w, h, x: w / 2 + ((i * 0.618 + 0.2) % 1) * Math.max(1, this.W - w), y: -h * (2 + i * 2.4), a: ((i * 1.9) % 1) - 0.5 }); }); }
  wake() { this.still = 0; }
  at(x, y) { for (let i = this.b.length - 1; i >= 0; i--) { const b = this.b[i], c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dy = y - b.y; if (Math.abs(dx * c + dy * s) < b.hw && Math.abs(-dx * s + dy * c) < b.hh) return b; } return null; }
  take(x, y) { const b = this.at(x, y); if (!b) return false; this.home = null; const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dy = y - b.y; this.grab = { b, lx: dx * c + dy * s, ly: -dx * s + dy * c, x, y, x0: x, y0: y }; this.wake(); return true; }
  drag(x, y) { if (this.grab) { this.grab.far = Math.max(this.grab.far || 0, Math.hypot(x - this.grab.x0, y - this.grab.y0)); this.grab.x = x; this.grab.y = y; this.wake(); } }
  /** Returns the body if it was only tapped, not thrown. */
  drop() { const g = this.grab; this.grab = null; return g && (g.far || 0) < 7 ? g.b : null; }
  shake(p = 1) { this.home = null; this.b.forEach((b, i) => { b.vy -= (900 + ((i * 71) % 700)) * p; b.vx += (((i * 37) % 11) - 5) * 130 * p; b.w += (((i * 13) % 9) - 4) * 1.7 * p; }); this.wake(); }
  /** Line the letters up in rows again, in reading order. */
  tidy() { const rows = [[]]; let w = 0; for (const b of this.b) { if (w + b.hw * 2 > this.W * 0.94) { rows.push([]); w = 0; } rows.at(-1).push(b); w += b.hw * 2 + 8; } let y = this.H; this.home = new Map(); for (const r of rows.reverse()) { const hh = Math.max(...r.map((b) => b.hh)), tw = r.reduce((a, b) => a + b.hw * 2 + 8, -8); let x = (this.W - tw) / 2; for (const b of r) { this.home.set(b, [x + b.hw, y - b.hh]); x += b.hw * 2 + 8; } y -= hh * 2 + 8; } this.wake(); }
  corners(b) { const c = Math.cos(b.a), s = Math.sin(b.a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x + c * b.hw * i - s * b.hh * j, b.y + s * b.hw * i + c * b.hh * j]); }
  step(dt) {
    if (this.home) { let far = 0; for (const [b, [x, y]] of this.home) { const k = Math.min(1, dt * 8), a = Math.round(b.a / (2 * Math.PI)) * 2 * Math.PI; far = Math.max(far, Math.hypot(x - b.x, y - b.y)); b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.a += (a - b.a) * k; b.vx = b.vy = b.w = 0; } if (far < 0.4) this.still = 1; return; }
    const N = 4, h = dt / N; for (let q = 0; q < N; q++) this.sub(h); let e = 0; for (const b of this.b) e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.w) * 40); this.still = e < 14 && !this.grab ? this.still + dt : 0;
  }
  sub(h) {
    const B = this.b, C = []; for (const b of B) { b.vy += G * this.gy * h; b.vx += G * this.gx * h; b.vx *= 1 - 0.25 * h; b.w *= 1 - 0.7 * h; }
    if (this.grab) { const g = this.grab, b = g.b, c = Math.cos(b.a), s = Math.sin(b.a), rx = c * g.lx - s * g.ly, ry = s * g.lx + c * g.ly, vx = b.vx - b.w * ry, vy = b.vy + b.w * rx, K = 420, D = 26, m = 1 / b.im; const fx = ((g.x - b.x - rx) * K - vx * D) * m, fy = ((g.y - b.y - ry) * K - vy * D) * m - G * m * 0.9; b.vx += fx * b.im * h; b.vy += fy * b.im * h; b.w += (rx * fy - ry * fx) * b.ii * h; b.w *= 1 - 5 * h; }
    for (const b of B) b.p = this.corners(b);
    for (const b of B) for (const [x, y] of b.p) { if (this.gy < 0.5 && y < 0 && b.y > 0) C.push([b, null, 0, 1, -y, x, y]); if (y > this.H) C.push([b, null, 0, -1, y - this.H, x, y]); if (x < 0) C.push([b, null, 1, 0, -x, x, y]); if (x > this.W) C.push([b, null, -1, 0, x - this.W, x, y]); }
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
    for (let oi = 0; oi < 4; oi++) { const o = oi < 2 ? a : b, t = oi % 2 ? Math.PI / 2 : 0, x = Math.cos(o.a + t), y = Math.sin(o.a + t); let ax = -Infinity, an = Infinity, bx = -Infinity, bn = Infinity; for (const p of a.p) { const v = p[0] * x + p[1] * y; if (v > ax) ax = v; if (v < an) an = v; } for (const p of b.p) { const v = p[0] * x + p[1] * y; if (v > bx) bx = v; if (v < bn) bn = v; } const l = ax - bn, r = bx - an; if (l <= 0 || r <= 0) return; if (l < best) { best = l; nx = -x; ny = -y; } if (r < best) { best = r; nx = x; ny = y; } }
    const inside = (o, p) => { const c = Math.cos(o.a), s = Math.sin(o.a), dx = p[0] - o.x, dy = p[1] - o.y; return Math.abs(dx * c + dy * s) <= o.hw + 0.5 && Math.abs(-dx * s + dy * c) <= o.hh + 0.5; }; let n = 0;
    for (const p of a.p) if (inside(b, p)) { C.push([a, b, nx, ny, best, p[0], p[1]]); n++; } for (const p of b.p) if (inside(a, p)) { C.push([a, b, nx, ny, best, p[0], p[1]]); n++; } if (!n) C.push([a, b, nx, ny, best, (a.x + b.x) / 2, (a.y + b.y) / 2]);
  }
  /** Each body is painted once and then only moved: the wood face with its ink, and a soft shadow. */
  /** Paint the blocks that make() would add, a few at a time while the page is idle, so they are ready before anyone sees them. */
  ready(make) { const run = () => { const keep = this.b, home = this.home; make(); const list = this.b; this.b = keep; this.home = home; let i = 0; const next = (dl) => { do this.sprite(list[i++]); while (i < list.length && (!dl || dl.timeRemaining() > 4)); if (i < list.length) idle(next); }; idle(next); }; WOODY.then(run, run); }
  sprite(b, may = () => true) { const key = `${b.ch || ''}|${b.word || ''}|${b.hw}|${b.hh}|${b.tv || ''}|${b.th || ''}|${b.fam?.name || ''}`, had = (this.SC ||= new Map()).get(key); if (had) { [b.img, b.sh, b.sm] = had; return true; } if (!may()) return false; this.paintBlock(b); this.SC.set(key, [b.img, b.sh, b.sm]); return true; }
  paintBlock(b) { const d = (this.sd ||= Math.min(devicePixelRatio || 1, Q.cap)), w = b.hw * 2, h = b.hh * 2, mk = (W, H) => { const i = document.createElement('canvas'); i.width = Math.max(1, Math.ceil(W * d)); i.height = Math.max(1, Math.ceil(H * d)); const c = i.getContext('2d', { willReadFrequently: true }); c.setTransform(d, 0, 0, d, 0, 0); return [i, c]; };
    const [i, c] = mk(w, h); b.img = i; const r = Math.min(4, w * 0.04), seed = (b.ch || b.word || 'x').charCodeAt(0) * 7.3 + w, ox = (seed * 37) % 300, oy = (seed * 53) % 300, round = (q = 0) => { c.beginPath(); c.roundRect(q, q, w - q * 2, h - q * 2, Math.max(0, r - q)); };
    round(); c.save(); c.clip(); if (WOOD.complete && WOOD.naturalWidth) { const WOOD = GRAIN, k = b.word ? 1.1 : 0.55; c.save(); if (!b.word) { c.translate(w / 2, h / 2); c.rotate(((seed % 10) / 10) * 0.6 - 0.3); c.translate(-w / 2, -h / 2); } c.drawImage(WOOD, ox, oy, Math.min(212, w / k), Math.min(212, h / k), -4, -4, w + 8, h + 8); c.restore(); } else { c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h); }
    c.fillStyle = 'rgb(244 212 160 / 0.32)'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgb(255 236 200 / 0.28)'); g.addColorStop(0.5, 'rgb(255 236 200 / 0)'); g.addColorStop(1, 'rgb(40 16 0 / 0.26)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
    c.lineWidth = 1.2; round(0.6); c.strokeStyle = 'rgb(255 238 205 / 0.55)'; c.stroke(); c.save(); round(); c.clip(); c.strokeStyle = 'rgb(60 26 6 / 0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(w, 0); c.lineTo(w, h); c.lineTo(0, h); c.stroke(); c.restore();
    // the ink only sits on the raised face, a little worn where the press hit it hardest
    c.save(); if (b.word) { const T = [...clean(b.word)], p = h * 0.17, gp = h * 0.045, sum = T.reduce((a, q) => a + advance(q), 0), u = (w - p * 2 - gp * (T.length - 1)) / sum; let x = p; for (const q of T) { const lw = advance(q) * u; paint(c, q, x, p, lw, h - p * 2, stem(u, u, 1), (h - p * 2) * 0.2, this.fam, this.ink); x += lw + gp; } }
    else { const p = Math.min(w, h) * 0.09, t = Math.min(b.hw, b.hh) * 0.46; paint(c, b.ch, p, p, w - p * 2, h - p * 2, b.tv ? b.tv * 0.86 : t, b.th ? b.th * 0.86 : t * 0.86, b.fam || this.fam, this.ink); }
    c.globalCompositeOperation = 'source-atop'; if (WOOD.complete && WOOD.naturalWidth) { c.globalAlpha = 0.22; c.drawImage(GRAIN, oy, ox, 160, 160, 0, 0, w, h); } c.globalAlpha = 1; const gl = c.createLinearGradient(0, 0, w * 0.6, h); gl.addColorStop(0, 'rgb(255 255 255 / 0.16)'); gl.addColorStop(1, 'rgb(0 0 0 / 0.14)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); c.restore();
    // a soft shadow, painted once, blurred with a canvas shadow so it works everywhere
    const m = Math.round(Math.min(26, 6 + Math.min(w, h) * 0.12)), e = 0.3, si = document.createElement('canvas'), sc = si.getContext('2d', { willReadFrequently: true }); si.width = Math.ceil((w + m * 2) * e); si.height = Math.ceil((h + m * 2) * e); b.sh = si; b.sm = m; sc.shadowColor = 'rgb(12 0 4 / 0.62)'; sc.shadowBlur = m * 0.75 * e; sc.shadowOffsetX = 4000; sc.fillStyle = '#000'; sc.fillRect(m * e - 4000, m * e, w * e, h * e); }
  draw() { const c = this.c, d = this.d; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = this.paper; c.fillRect(0, 0, this.cv.width, this.cv.height); let fresh = 0; const B = this.b.filter((b) => b.y + b.hw + b.hh >= 0 && (b.img || this.sprite(b, () => fresh++ < 3)));
    for (const b of B) { const lift = this.grab?.b === b ? 2.2 : 1, q = Math.cos(b.a) * d, z = Math.sin(b.a) * d; c.setTransform(q, z, -z, q, (b.x + 3 * lift) * d, (b.y + 6 * lift) * d); c.drawImage(b.sh, -b.hw - b.sm, -b.hh - b.sm, b.hw * 2 + b.sm * 2, b.hh * 2 + b.sm * 2); }
    for (const b of B) { const q = Math.cos(b.a) * d, z = Math.sin(b.a) * d; c.setTransform(q, z, -z, q, (b.x + 1.4) * d, (b.y + 3) * d); c.fillStyle = '#4a2a12'; c.beginPath(); c.roundRect(-b.hw, -b.hh, b.hw * 2, b.hh * 2, 4); c.fill(); c.setTransform(q, z, -z, q, b.x * d, b.y * d); c.drawImage(b.img, -b.hw, -b.hh, b.hw * 2, b.hh * 2); } }
}
/** Pointer, thumb and tilt for a pile. */
export function hands(cv, pile, { still } = {}) {
  const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => { if (!pile.take(...at(e))) return; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); });
  cv.addEventListener('pointermove', (e) => { if (pile.grab) pile.drag(...at(e)); else if (e.pointerType === 'mouse') cv.style.cursor = pile.at(...at(e))?.href ? 'pointer' : ''; });
  cv.addEventListener('touchmove', (e) => pile.grab && e.preventDefault(), { passive: false });
  cv.addEventListener('pointerup', () => { cv.classList.remove('held'); const b = pile.drop(); if (b?.href) location.href = b.href; else if (b && !still) { b.vy -= 1100; b.w += 5; pile.wake(); } }); cv.addEventListener('pointercancel', () => { pile.drop(); cv.classList.remove('held'); });
}
let tilting = false;
/** After a tap: let the phone itself tilt and shake the pile. */
export async function tilt(pile) {
  if (tilting || !matchMedia('(pointer: coarse)').matches || typeof DeviceMotionEvent === 'undefined') return; try { if (DeviceMotionEvent.requestPermission && (await DeviceMotionEvent.requestPermission()) !== 'granted') return; } catch { return; } tilting = true;
  let lx = 0, ly = 0, seen = false; addEventListener('devicemotion', (e) => { const g = e.accelerationIncludingGravity; if (!g || g.x === null) return; const ios = /iP(hone|ad|od)/.test(navigator.userAgent) ? -1 : 1, x = (-g.x * ios) / 9.8, y = (g.y * ios) / 9.8; if (seen && Math.hypot(x - lx, y - ly) > 1.5) pile.shake(0.8); seen = true; lx = x; ly = y; pile.home || ((pile.gx = Math.max(-1, Math.min(1, x))), (pile.gy = Math.max(-1, Math.min(1.2, Math.abs(y) < 0.25 ? 0.3 : y)))); if (Math.abs(x) > 0.12) pile.wake(); });
}
