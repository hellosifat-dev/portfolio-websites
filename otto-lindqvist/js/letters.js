// The type engine. Every letter is a skeleton in a box: give it a width, a height and two stem
// thicknesses, and it draws itself to fit. Stems keep their weight however far a letter is pulled.
// Paths are written in units of one stem, then scaled by (tv, th), so corners stay true.

const K = 0.5523, n = (v) => Math.round(v * 1000) / 1000;
const THREE = new Set('EFSBGAPR2356890KXÅÄ?&');          // letters that carry a middle bar
const WIDE = { M: 1.56, W: 1.56, I: 0.42, '1': 0.6, '.': 0.36, ',': 0.36, '!': 0.4, ':': 0.36, "'": 0.34, ' ': 0.42, '-': 0.62, L: 0.88, E: 0.92, F: 0.9, J: 0.86, T: 0.96 };
export const advance = (ch) => WIDE[ch] ?? 1;
export const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ0123456789.,!?:-/+&\'';
export const clean = (s) => [...String(s).toUpperCase()].map((c) => ({ É: 'E', È: 'E', Ü: 'Ö', Æ: 'Ä', Ø: 'Ö', '’': "'", '–': '-', '—': '-' })[c] ?? c).filter((c) => c === ' ' || CHARS.includes(c)).join('');

// The three families. round: corner radius, 0 to 1. bend: how square a curve is. cut: straight chamfers.
export const FAMILIES = {
  brygga: { name: 'Brygga', round: 0.62, bend: 0.78, cut: false },
  rulle: { name: 'Rulle', round: 1, bend: K, cut: false },
  platt: { name: 'Plåt', round: 0.42, bend: K, cut: true }
};

/** Outline of one letter. Returns { s: stroke path, f: fill path } in stem units. */
export function glyph(ch, w, h, tv, th, fam = FAMILIES.brygga) {
  const W = w / tv, H = h / th, R = (Math.min(w, h) / 2) * fam.round, rx = R / tv, ry = R / th;
  const l = 0.5, r = W - 0.5, t = 0.5, b = H - 0.5, c = W / 2, m = H / 2, T2 = Math.max(1.15, t + (H - 1) * 0.3), B2 = H - T2;
  const S = [], F = [];
  // rounded polyline; a point is [x, y, 1] for a rounded corner
  const line = (pts, closed) => {
    const N = pts.length, out = []; const seg = (i) => { const a = pts[i % N], q = pts[(i + 1) % N]; return Math.abs(a[0] - q[0]) + Math.abs(a[1] - q[1]); };
    for (let i = 0; i < N; i++) {
      const p = pts[i], a = pts[(i - 1 + N) % N], z = pts[(i + 1) % N]; const end = !closed && (i === 0 || i === N - 1);
      if (end || !p[2]) { out.push(`${out.length ? 'L' : 'M'}${n(p[0])} ${n(p[1])}`); continue; }
      const li = seg((i - 1 + N) % N) * (a[2] ? 0.5 : 1), lo = seg(i) * (z[2] ? 0.5 : 1);
      const inH = a[1] === p[1], ci = Math.min(inH ? rx : ry, li), co = Math.min(inH ? ry : rx, lo);
      const ux = Math.sign(a[0] - p[0]), uy = Math.sign(a[1] - p[1]), vx = Math.sign(z[0] - p[0]), vy = Math.sign(z[1] - p[1]);
      const x0 = p[0] + ux * ci, y0 = p[1] + uy * ci, x1 = p[0] + vx * co, y1 = p[1] + vy * co, k = 1 - fam.bend;
      out.push(`${out.length ? 'L' : 'M'}${n(x0)} ${n(y0)}`, fam.cut ? `L${n(x1)} ${n(y1)}` : `C${n(p[0] + ux * ci * k)} ${n(p[1] + uy * ci * k)} ${n(p[0] + vx * co * k)} ${n(p[1] + vy * co * k)} ${n(x1)} ${n(y1)}`);
    }
    S.push(out.join('') + (closed ? 'Z' : ''));
  };
  // a diagonal, cut level at both ends
  const dia = (x0, y0, x1, y1, d) => F.push(`M${n(x0)} ${n(y0)}h${n(d)}L${n(x1 + d)} ${n(y1)}h${n(-d)}Z`);
  const wide = (dx, dy, max = W * 0.42) => Math.min(max, Math.hypot(1, (dx * tv) / (dy * th) * (th / tv)) * 1.02);
  const box = (x, y, ww = 1, hh = 1) => F.push(`M${n(x)} ${n(y)}h${n(ww)}v${n(hh)}h${n(-ww)}Z`);
  const draw = {
    A() { line([[l, H], [l, t, 1], [r, t, 1], [r, H]]); line([[l, H * 0.6], [r, H * 0.6]]); },
    B() { const q = r - Math.min(0.35, W * 0.06); line([[l, t], [q, t, 1], [q, m, 1], [l, m]], true); line([[l, m], [r, m, 1], [r, b, 1], [l, b]], true); },
    C() { line([[r, T2], [r, t, 1], [l, t, 1], [l, b, 1], [r, b, 1], [r, B2]]); },
    D() { line([[l, t], [r, t, 1], [r, b, 1], [l, b]], true); },
    E() { line([[W, t], [l, t], [l, b], [W, b]]); line([[l, m], [W - 0.3, m]]); },
    F() { line([[W, t], [l, t], [l, H]]); line([[l, m + 0.1], [W - 0.4, m + 0.1]]); },
    G() { line([[r, T2], [r, t, 1], [l, t, 1], [l, b, 1], [r, b, 1], [r, m], [Math.max(c, 1.6), m]]); },
    H() { line([[l, 0], [l, H]]); line([[r, 0], [r, H]]); line([[l, m], [r, m]]); },
    I() { line([[c, 0], [c, H]]); },
    J() { line([[r, 0], [r, b, 1], [l, b, 1], [l, H * 0.62]]); },
    K() { const d = wide(W - 1, H / 2); line([[l, 0], [l, H]]); dia(W - d, 0, 0.75, m + 0.45, d); dia(0.75, m - 0.45, W - d, H, d); },
    L() { line([[l, 0], [l, b], [W, b]]); },
    M() { line([[l, H], [l, t, 1], [r, t, 1], [r, H]]); line([[c, t], [c, H]]); },
    N() { const d = wide(W - 1, H, W * 0.36); line([[l, 0], [l, H]]); line([[r, 0], [r, H]]); dia(0, 0, W - d, H, d); },
    O() { line([[l, t, 1], [r, t, 1], [r, b, 1], [l, b, 1]], true); },
    P() { const q = H * 0.58; line([[l, H], [l, t], [r, t, 1], [r, q, 1], [l, q]]); },
    Q() { draw.O(); line([[W * 0.66, Math.max(H - 2.1, m)], [W * 0.66, H]]); },
    R() { const q = H * 0.54; line([[l, H], [l, t], [r, t, 1], [r, q, 1], [l, q]]); line([[c, q], [r, q, 1], [r, H]]); },
    S() { line([[r, T2], [r, t, 1], [l, t, 1], [l, m, 1], [r, m, 1], [r, b, 1], [l, b, 1], [l, B2]]); },
    T() { line([[0, t], [W, t]]); line([[c, t], [c, H]]); },
    U() { line([[l, 0], [l, b, 1], [r, b, 1], [r, 0]]); },
    V() { const d = wide(c, H); dia(0, 0, c - d / 2, H, d); dia(W - d, 0, c - d / 2, H, d); },
    W() { line([[l, 0], [l, b, 1], [r, b, 1], [r, 0]]); line([[c, 0], [c, b]]); },
    X() { const d = wide(W - 1, H); dia(0, 0, W - d, H, d); dia(W - d, 0, 0, H, d); },
    Y() { const d = wide(c, m); line([[c, m - 0.2], [c, H]]); dia(0, 0, c - d / 2, m + 0.5, d); dia(W - d, 0, c - d / 2, m + 0.5, d); },
    Z() { const d = wide(W - 1, H - 2); line([[0, t], [W, t]]); line([[0, b], [W, b]]); dia(W - d, 0.6, 0, H - 0.6, d); },
    0() { draw.O(); }, 1() { line([[Math.max(0, c - 1.3), t], [c, t], [c, H]]); },
    2() { line([[l, T2], [l, t, 1], [r, t, 1], [r, m, 1], [l, m, 1], [l, b], [W, b]]); },
    3() { const q = Math.min(W * 0.3, 1.2); line([[l, T2], [l, t, 1], [r, t, 1], [r, m, 1], [q, m]]); line([[q, m], [r, m, 1], [r, b, 1], [l, b, 1], [l, B2]]); },
    4() { line([[l, 0], [l, H * 0.64], [W, H * 0.64]]); line([[r - 0.35, 0], [r - 0.35, H]]); },
    5() { line([[W - 0.2, t], [l, t], [l, m], [r, m, 1], [r, b, 1], [l, b, 1], [l, B2]]); },
    6() { line([[r, T2], [r, t, 1], [l, t, 1], [l, b, 1], [r, b, 1], [r, m, 1], [l, m]]); },
    7() { line([[0, t], [r, t, 1], [r, H]]); },
    8() { line([[l, t, 1], [r, t, 1], [r, m, 1], [l, m, 1]], true); line([[l, m, 1], [r, m, 1], [r, b, 1], [l, b, 1]], true); },
    9() { line([[l, B2], [l, b, 1], [r, b, 1], [r, t, 1], [l, t, 1], [l, m, 1], [r, m]]); },
    '.'() { box(c - 0.5, H - 1); }, ','() { box(c - 0.5, H - 1.5, 1, 1.5); }, ':'() { box(c - 0.5, H * 0.24); box(c - 0.5, H - 1); },
    '!'() { line([[c, 0], [c, Math.min(H * 0.7, H - 1.6)]]); box(c - 0.5, H - 1); },
    '?'() { line([[l, T2], [l, t, 1], [r, t, 1], [r, m, 1], [c, m, 1], [c, Math.max(m + 0.5, H - 1.6)]]); box(c - 0.5, H - 1); },
    '-'() { line([[0, m], [W, m]]); }, '+'() { const q = Math.min(m, 2.2); line([[0, m], [W, m]]); line([[c, m - q], [c, m + q]]); }, '&'() { line([[W, b], [l, b, 1], [l, m, 1], [r, m]]); line([[c, m], [l, m, 1], [l, t, 1], [r, t, 1], [r, T2]]); line([[r, m], [r, H]]); },
    '/'() { const d = wide(W - 1, H); dia(W - d, 0, 0, H, d); }, "'"() { box(c - 0.5, 0, 1, Math.min(1.8, H * 0.4)); }
  };
  draw[ch]?.();
  return { s: S.join(''), f: F.join('') };
}
// Å Ä Ö sit in the same box as everything else: the letter gives up a little height for its marks.
const MARK = { Å: 'A', Ä: 'A', Ö: 'O' };
export function parts(ch, w, h, tv, th, fam) {
  tv = Math.min(tv, w / (ch === 'M' || ch === 'W' ? 4.1 : ch in WIDE && WIDE[ch] < 0.5 ? 1 : 2.45)); th = Math.min(th, h / (ch in MARK ? 6.2 : THREE.has(ch) ? 4.5 : 3.2));
  if (!(ch in MARK)) return [{ ...glyph(ch, w, h, tv, th, fam), tv, th, y: 0 }];
  const gap = Math.max(1, Math.min(th * 0.55, h * 0.08)), mk = th * 1.05, y = mk + gap, g = glyph(MARK[ch], w, h - y, tv, th, fam), W = w / tv, c = W / 2, q = Math.min(1.1, W * 0.28);
  const f = ch === 'Å' ? `M${n(c - q)} 0h${n(2 * q)}v1.05h${n(-2 * q)}ZM${n(c - q * 0.42)} .34v.37h${n(q * 0.84)}v-.37Z` : `M${n(W * 0.12)} 0h${n(q)}v1.05h${n(-q)}ZM${n(W * 0.88 - q)} 0h${n(q)}v1.05h${n(-q)}Z`;
  return [{ s: '', f, tv, th, y: 0 }, { ...g, tv, th, y }];
}

/** Paint a letter on a canvas with its top left corner at x, y. */
const PARTS = new Map(), PATHS = new Map(); const path = (d) => { let p = PATHS.get(d); if (!p) { if (PATHS.size > 1800) PATHS.clear(); PATHS.set(d, (p = new Path2D(d))); } return p; };
export function paint(c, ch, x, y, w, h, tv, th, fam, color) {
  if (w < 0.5 || h < 0.5) return; c.fillStyle = c.strokeStyle = color; c.lineWidth = 1; c.lineJoin = 'miter'; c.lineCap = 'butt';
  // Sizes are rounded to a quarter pixel so a letter that has come to rest reuses its outline.
  const qz = (v) => Math.round(v * 4) / 4; w = qz(w); h = qz(h); tv = qz(tv); th = qz(th); const key = `${ch}${fam.name}${w},${h},${tv},${th}`; let P = PARTS.get(key); if (!P) { if (PARTS.size > 900) PARTS.clear(); PARTS.set(key, (P = parts(ch, w, h, tv, th, fam))); }
  for (const p of P) { c.save(); c.translate(x, y + p.y); c.scale(p.tv, p.th); if (p.f) c.fill(path(p.f)); if (p.s) c.stroke(path(p.s)); c.restore(); }
}

/** A word as SVG markup, fitted to the box. widths: optional stretch factor per letter. */
export function wordPaths(text, W, H, { fam = FAMILIES.brygga, weight = 1, gap = 0.035, widths = [], contrast = 1 } = {}) {
  const T = [...clean(text)], g = Math.min(H * gap, (W / T.length) * 0.16), ad = T.map((ch, i) => advance(ch) * (widths[i] ?? 1)), sum = ad.reduce((a, v) => a + v, 0), unit = (W - g * (T.length - 1)) / sum; let x = 0;
  const th = Math.min(H * 0.2, unit * 0.36) * weight * contrast; return T.map((ch, i) => { const w = ad[i] * unit, tv = stem(w / advance(ch), unit, weight), out = ch === ' ' ? '' : parts(ch, w, H, tv, th, fam).map((p) => `<g transform="translate(${n(x)} ${n(p.y)}) scale(${n(p.tv)} ${n(p.th)})">${p.f ? `<path d="${p.f}"/>` : ''}${p.s ? `<path d="${p.s}" fill="none" stroke="currentColor"/>` : ''}</g>`).join(''); x += w + g; return out; }).join('');
}
export const stem = (w, unit, weight) => (w * 0.42 + unit * 0.58) * 0.31 * weight;
export const wordSVG = (text, W, H, o = {}) => `<svg class="word ${o.cls || ''}" viewBox="0 0 ${W} ${H}" fill="currentColor" ${o.label === false ? 'aria-hidden="true"' : `role="img" aria-label="${o.label || text}"`} ${o.attr || ''}>${wordPaths(text, W, H, o)}</svg>`;
