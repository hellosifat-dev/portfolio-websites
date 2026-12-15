// Six living logos. Each one has a single moving part, tied to a single real thing (v runs 0 to 1).
import { FAMILIES, advance, clean, paint, stem } from './letters.js';
import { clamp, lerp, ease } from './core.js';
import { dpr } from './quality.js';

function row(c, text, x, y, w, h, { fam, ink, widths, weight = 1, weights, heights, lift, skew = 0, gap = 0.04, contrast = 1 }) {
  const T = [...clean(text)], g = Math.min(h * gap, (w / T.length) * 0.14), ad = T.map((ch, i) => advance(ch) * (widths?.[i] ?? 1)), u = (w - g * (T.length - 1)) / ad.reduce((a, v) => a + v, 0);
  T.forEach((ch, i) => { const lw = ad[i] * u, hh = h * (heights?.[i] ?? 1), yy = y + (h - hh) * (1 - (lift?.[i] ?? 0)), wt = weights?.[i] ?? weight; c.save(); if (skew) c.transform(1, 0, -skew, 1, skew * (y + h), 0); paint(c, ch, x, yy, lw, hh, stem(lw / advance(ch), u, wt), Math.min(hh * 0.2, u * 0.42) * wt * contrast, fam, ink); c.restore(); x += lw + g; });
}
const B = FAMILIES.brygga, R = FAMILIES.rulle, P = FAMILIES.platt;
export const MARKS = {
  // The faster the boat, the longer the wake: the last letters are pulled out behind the first.
  farja(c, x, y, w, h, v, t, ink) { const bob = Math.sin(t * 1.7) * 0.05 * (1 - v); row(c, 'FÄRJA', x, y, w, h, { fam: B, ink, widths: [0, 1, 2, 3, 4].map((i) => lerp(1, 0.34 + (i / 4) ** 2.4 * 5.2, ease(v)) * (1 + bob * (i - 2))), weight: lerp(1.05, 0.95, v) }); },
  // Four lifts in one shaft. v is the floor.
  hiss(c, x, y, w, h, v, t, ink) { const f = [0, 0.33, 0.66, 1].map((o) => { const k = (v * 1.5 + o * 0.9) % 2; return ease(k < 1 ? k : 2 - k); }); row(c, 'HISS', x, y, w, h, { fam: B, ink, heights: f.map((k) => lerp(0.46, 1, k)), lift: [0, 1, 0, 1], weight: 1 }); },
  // Dough: it gets rounder and heavier while it proves.
  kanel(c, x, y, w, h, v, t, ink) { const e = ease(v), p = Math.sin(t * 1.3) * 0.03 * e; row(c, 'KANEL', x, y + h * (1 - e) * 0.34, w, h * lerp(0.66, 1, e), { fam: { ...R, round: lerp(0.15, 1, e), bend: lerp(0.5523, 0.66, e) }, ink, weight: lerp(0.4, 1.46, e) + p, widths: [1, 1 + p, 1 - p, 1 + p, 1] }); },
  // A level meter: every letter listens to its own band.
  midvinter(c, x, y, w, h, v, t, ink) { const s = [...'MIDVINTER'].map((_, i) => 0.5 + 0.5 * Math.sin(t * (2.1 + (i * 37) % 5 * 0.7) + i * 1.9)); row(c, 'MIDVINTER', x, y, w, h, { fam: P, ink, weights: s.map((k) => lerp(0.22, 0.5 + k * 1.15, v)), widths: s.map((k) => lerp(1, 0.7 + k * 0.75, v)), gap: 0.05 }); },
  // Guy ropes: the stronger the wind, the more it leans. It never falls over.
  talt(c, x, y, w, h, v, t, ink) { const k = v * Math.min(0.62, (0.36 * w) / h) + Math.sin(t * 5) * 0.035 * v + Math.sin(t * 1.1) * 0.02, s = Math.abs(k) * h; row(c, 'TÄLT', x, y, Math.max(20, w - s), h, { fam: P, ink, skew: k, weight: 1.05 }); },
  // Reverb: the word repeats underneath itself, flatter every time.
  ekot(c, x, y, w, h, v, t, ink) { const n = 1 + v * 7; let sum = 0; const hs = []; for (let i = 0; i < 8; i++) { const a = clamp(n - i) * 0.62 ** i; hs.push(a); sum += a; } const g = h * 0.022; let yy = y; hs.forEach((a, i) => { const hh = (a / sum) * (h - g * Math.max(0, Math.ceil(n) - 1)); if (hh < 1.2) return; row(c, 'EKOT', x, yy, w, hh, { fam: R, ink, weight: Math.max(0.5, 1.1 - i * 0.07), gap: 0.06 }); yy += hh + g; }); }
};
/** A canvas that keeps one mark alive. Returns { set(v), to(v), frame(dt, t) }. */
export function live(cv, id, ink, { paper, pad = 0.06, v = 0.5, box } = {}) {
  const c = cv.getContext('2d'); let cur = v, aim = v, vel = 0, W = 0, H = 0, D = 0, at = -1e4, late = false; const size = (now) => { at = now; late = false; cv.width = Math.round(W * D); cv.height = Math.round(H * D); c.setTransform(D, 0, 0, D, 0, 0); };
  // The size comes from a ResizeObserver, so a running mark never asks the page for a fresh layout.
  let rw = 0, rh = 0; new ResizeObserver(([e]) => { rw = e.contentRect.width; rh = e.contentRect.height; }).observe(cv);
  const fit = () => { const d = dpr(); if (Math.abs(rw - W) < 0.5 && Math.abs(rh - H) < 0.5 && d === D) return; D = d; W = rw; H = rh; const now = performance.now(); if (cv.width === 300 || now - at > 170) size(now); else { c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); late = true; } };
  return { get v() { return cur; }, set(n) { cur = aim = n; vel = 0; }, to(n) { aim = n; }, frame(dt, t) { fit(); if (!W || !H) return; if (late && performance.now() - at > 170) size(performance.now()); vel += ((aim - cur) * 60 - vel * 12) * dt; cur = clamp(cur + vel * dt, 0, 1); c.clearRect(0, 0, W, H); if (paper) { c.fillStyle = paper; c.fillRect(0, 0, W, H); } const p = Math.min(W, H) * pad, [x, y, w, h] = box ? box(W, H) : [p, p, W - 2 * p, H - 2 * p]; MARKS[id](c, x, y, w, h, cur, t, ink); } };
}
