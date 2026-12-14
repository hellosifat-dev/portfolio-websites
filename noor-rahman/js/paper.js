// Cut-paper drawing kit. Every picture on this site is built from these pieces:
// a path, a flat colour, two shadows, a lit and a dark cut edge and its own run of paper fibres.
// Each motif is drawn around (0,0) = bottom centre of the piece, with y pointing up as negative.

export const C = {
  ink: '#1d1b4c', night: '#232264', indigo: '#34358f', violet: '#6a3fa3', plum: '#4a1f5e',
  pink: '#ef3f74', rose: '#ff8fa6', blush: '#ffc9cf', red: '#d7263d', brick: '#c9503f',
  orange: '#ff7a2f', marigold: '#ffb620', lemon: '#ffdc62', cream: '#fff1d6', white: '#fffaf1',
  leaf: '#138a63', moss: '#0b6150', mint: '#86d3b3', lime: '#b6cf3f',
  river: '#2a7fc9', sky: '#a5dfee', teal: '#0f6f78', aqua: '#4fbcc4', brown: '#7a3f2c', bark: '#4b2a34'
};

/* ---------- basics ---------- */
export function rng(seed = 1) { let s = seed * 9301 + 49297; return () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xfffffff) / 0x10000000; }; }
export const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
export const rect = (x, y, w, h, r = 0) => { const p = new Path2D(); if (r) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; };
export const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
export const svg = (d) => new Path2D(d);
export function at(c, x, y, s, fn, rot = 0, flip = 1) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s * flip, s); fn(c); c.restore(); }
const kOf = (c) => { const m = c.getTransform(); return Math.hypot(m.a, m.b); };

/** Draw one piece of paper. sh = how far it lifts off the sheet below.
    Every piece throws two shadows (a tight one where it nearly touches, a wide soft one), has its own
    run of fibres, a lit edge towards the lamp and a dark one on the far side. */
let piece = 1;
export function cut(c, path, fill, sh = 7, rule = 'nonzero') {
  const k = kOf(c);
  c.save(); c.fillStyle = fill;
  if (sh) {
    c.shadowColor = 'rgba(24,8,48,.34)'; c.shadowBlur = sh * 2.7 * k; c.shadowOffsetY = sh * 1.05 * k; c.shadowOffsetX = sh * 0.68 * k; c.fill(path, rule);
    c.shadowColor = 'rgba(24,8,48,.46)'; c.shadowBlur = (1.2 + sh * 0.42) * k; c.shadowOffsetY = (0.6 + sh * 0.24) * k; c.shadowOffsetX = (0.4 + sh * 0.16) * k;
  }
  c.fill(path, rule); c.restore(); if (!sh) return;
  c.save(); c.clip(path, rule); const m = c.getTransform();
  const n = (piece = (piece * 16807) % 2147483647), R = c.canvas.width + c.canvas.height; c.setTransform(1, 0, 0, 1, 0, 0); c.translate(n % 997, n % 991); c.rotate((n % 628) / 100); c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(-R, -R, 2 * R, 2 * R); c.setTransform(m);
  const flip = m.a * m.d - m.b * m.c < 0 ? -1 : 1, t = Math.min(1, sh / 6);
  c.lineJoin = 'round'; c.lineWidth = 3 + t; c.strokeStyle = 'rgba(30,8,50,.26)'; c.translate(-1.1 * flip, -1.4); c.stroke(path); c.translate(2.2 * flip, 2.8); c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(path); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,252,244,.5)'; c.translate(-0.8 * flip, -1); c.stroke(path);
  c.restore();
}
/** A thin paper strip along a line of points. */
export function strip(c, pts, w, col, sh = 4) {
  const k = kOf(c), line = () => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w;
  if (sh) { c.shadowColor = 'rgba(24,8,48,.3)'; c.shadowBlur = sh * 2.4 * k; c.shadowOffsetY = sh * 0.95 * k; c.shadowOffsetX = sh * 0.6 * k; line(); c.shadowColor = 'rgba(24,8,48,.42)'; c.shadowBlur = sh * 0.6 * k; c.shadowOffsetY = sh * 0.34 * k; c.shadowOffsetX = sh * 0.22 * k; }
  line(); if (sh && w > 2.5) { c.shadowColor = 'transparent'; c.translate(-w * 0.2, -w * 0.24); c.lineWidth = w * 0.3; c.strokeStyle = 'rgba(255,255,255,.22)'; line(); } c.restore();
}

/* the sheet itself: cloudy pulp, then long fibres pressed into it, each lit on one side */
let grainTile;
function grain(plain) {
  if (grainTile && !plain) return grainTile;
  const n = 420, t = document.createElement('canvas'); t.width = t.height = n; const x = t.getContext('2d'), r = rng(7);
  const round = (fn) => { for (const i of [-n, 0, n]) for (const j of [-n, 0, n]) { x.save(); x.translate(i, j); fn(); x.restore(); } };
  for (let i = 0; i < (plain ? 0 : 46); i++) { const a = r() * n, b = r() * n, q = 22 + r() * 62, v = r() < 0.5 ? '255,255,255' : '40,16,60', o = 0.025 + r() * 0.035; round(() => { if (a + q < 0 || a - q > n) return; const g = x.createRadialGradient(a, b, 0, a, b, q); g.addColorStop(0, `rgba(${v},${o})`); g.addColorStop(1, `rgba(${v},0)`); x.fillStyle = g; x.fillRect(a - q, b - q, 2 * q, 2 * q); }); }
  const bits = document.createElement('canvas'); bits.width = bits.height = n; const bx = bits.getContext('2d'), im = bx.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = r(); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v < 0.5 ? 20 : 255; im.data[i * 4 + 3] = Math.abs(v - 0.5) * 30; } bx.putImageData(im, 0, 0); x.drawImage(bits, 0, 0);
  x.lineCap = 'round'; for (let i = 0; i < 620; i++) { const a = r() * n, b = r() * n, g = r() * 6.28, l = 4 + r() * r() * 24, h = g + (r() - 0.5) * 2.4, f = new Path2D(), o = 0.04 + r() * r() * 0.12; f.moveTo(a, b); f.quadraticCurveTo(a + Math.cos(g) * l * 0.5, b + Math.sin(g) * l * 0.5, a + Math.cos(g) * l * 0.5 + Math.cos(h) * l * 0.5, b + Math.sin(g) * l * 0.5 + Math.sin(h) * l * 0.5); x.lineWidth = 0.7 + r() * 0.7; const on = () => { x.save(); x.translate(0.7, 0.8); x.strokeStyle = `rgba(34,12,56,${o})`; x.stroke(f); x.restore(); x.strokeStyle = `rgba(255,253,246,${o * 1.25})`; x.stroke(f); }; if (a > 40 && b > 40 && a < n - 40 && b < n - 40) on(); else round(on); }
  return plain ? t : (grainTile = t);
}
/** The same sheet for anything that was not cut with cut(): s = how coarse it looks, o = how strong. */
export function addGrain(c, w, h, o = 0.55, s = 1) { c.save(); c.setTransform(s, 0, 0, s, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = o; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, w / s, h / s); c.restore(); }
/** One lamp, up on the left: warm where it stands, less of it towards the far corner. */
export function lampLight(c, w, h) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let g = c.createRadialGradient(w * 0.24, h * 0.1, 0, w * 0.24, h * 0.1, w * 0.7); g.addColorStop(0, 'rgba(255,236,196,.3)'); g.addColorStop(1, 'rgba(255,236,196,0)'); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'multiply'; g = c.createRadialGradient(w * 0.34, h * 0.26, w * 0.28, w * 0.34, h * 0.26, w * 0.95); g.addColorStop(0, 'rgba(120,96,150,0)'); g.addColorStop(1, 'rgba(120,96,150,.5)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
}
export const sheetTile = () => grain(true); // the one the pages use (art/paper.webp): no clouds, so you never see it repeat

/** Render one layer to its own canvas: origin bottom centre, w by h art units, with a pale cut edge. */
export function layerCanvas(draw, w, h, scale = 1, edge = true) {
  const W = Math.round(w * scale), H = Math.round(h * scale);
  const a = document.createElement('canvas'); a.width = W; a.height = H;
  const x = a.getContext('2d'); x.setTransform(scale, 0, 0, scale, W / 2, H); draw(x); addGrain(x, W, H);
  if (!edge) return a;
  const b = document.createElement('canvas'); b.width = W; b.height = H; const y = b.getContext('2d');
  y.drawImage(a, -1.6 * scale, -2.4 * scale); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff6ea'; y.fillRect(0, 0, W, H);
  y.globalCompositeOperation = 'destination-over'; y.globalAlpha = 0.9; y.filter = 'brightness(.62)'; y.drawImage(a, 0.9 * scale, 1.3 * scale); y.filter = 'none'; y.globalAlpha = 1; // the far edge, in its own colour but unlit
  y.globalCompositeOperation = 'source-over'; y.drawImage(a, 0, 0);
  return b;
}

/* ---------- land, water, sky ---------- */
export function ridge(w, h, seed = 1, n = 5) { // rolling hill silhouette
  const r = rng(seed), p = new Path2D(), st = w / n; let x = -w / 2, y = -h * (0.45 + r() * 0.5);
  p.moveTo(x, 0); p.lineTo(x, y);
  for (let i = 0; i < n; i++) { const ny = -h * (0.4 + r() * 0.6); p.bezierCurveTo(x + st * 0.45, y - h * 0.06, x + st * 0.55, ny - h * 0.06, x + st, ny); x += st; y = ny; }
  p.lineTo(w / 2, 0); p.closePath(); return p;
}
export function waves(w, h, n = 14, amp = 12) { // scalloped water edge
  const p = new Path2D(), s = w / n; p.moveTo(-w / 2, 0); p.lineTo(-w / 2, -h);
  for (let i = 0; i < n; i++) { const x = -w / 2 + i * s; p.quadraticCurveTo(x + s * 0.5, -h + amp * 2, x + s, -h); }
  p.lineTo(w / 2, 0); p.closePath(); return p;
}
export function scallop(w, h, n = 10) { // a sheet with a bumpy top, like a cloud bank or a hedge
  const p = new Path2D(), s = w / n; p.moveTo(-w / 2, 0); p.lineTo(-w / 2, -h);
  for (let i = 0; i < n; i++) p.arc(-w / 2 + s * (i + 0.5), -h, s / 2, Math.PI, 0);
  p.lineTo(w / 2, 0); p.closePath(); return p;
}
export function arch(w, h) { // a tall window shape
  const r = w / 2; return svg(`M${-r} 0V${-h + r * 0.82}C${-r} ${-h + r * 0.2} ${-r * 0.55} ${-h} 0 ${-h}C${r * 0.55} ${-h} ${r} ${-h + r * 0.2} ${r} ${-h + r * 0.82}V0Z`);
}
export function sun(c, o = {}) {
  const { r = 80, a = C.marigold, b = C.lemon, n = 18, rays = true } = o;
  if (rays) {
    const p = new Path2D();
    for (let i = 0; i < n; i++) { const t = (i / n) * 6.2832, d = 0.11, l = i % 2 ? 1.5 : 1.75; p.moveTo(Math.cos(t - d) * r * 1.16, Math.sin(t - d) * r * 1.16); p.lineTo(Math.cos(t) * r * l, Math.sin(t) * r * l); p.lineTo(Math.cos(t + d) * r * 1.16, Math.sin(t + d) * r * 1.16); p.closePath(); }
    cut(c, p, a, 6);
  }
  cut(c, circle(0, 0, r), a, 9); cut(c, circle(0, 0, r * 0.72), b, 6);
}
export function moon(c, o = {}) {
  const { r = 80, a = C.cream, b = '#f1dcae' } = o; cut(c, circle(0, 0, r), a, 12);
  [[-0.3, -0.25, 0.2], [0.32, 0.1, 0.26], [-0.12, 0.42, 0.14], [0.2, -0.48, 0.1]].forEach(([x, y, s]) => cut(c, circle(x * r, y * r, s * r), b, 0));
}
export function cloud(c, o = {}) {
  const { a = C.white, b } = o;
  cut(c, svg('M-118 0C-162 0-160-54-112-52C-104-100-38-112-14-74C12-116 84-104 90-56C142-60 146 0 104 0Z'), a, 9);
  if (b) cut(c, svg('M-60 0C-84 0-84-30-56-30C-48-58-8-58 2-34C22-48 56-40 56-20C76-20 76 0 60 0Z'), b, 5);
}
export function star(c, o = {}) {
  const { r = 14, a = C.lemon } = o, p = [];
  for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; p.push([Math.cos(t) * q, Math.sin(t) * q]); }
  cut(c, poly(p), a, 4);
}

/* ---------- plants ---------- */
export function frond(len, wid, droop, teeth = 13) { // toothed leaf cut along a bending spine
  const up = [], dn = [];
  const q = (t) => [len * t * (1 - 0.12 * droop * t), -len * 0.4 * t * (1 - t * 0.4) + droop * len * t * t * 0.62];
  for (let i = 0; i <= teeth * 2; i++) {
    const t = i / (teeth * 2), [x, y] = q(t), [x2, y2] = q(t + 0.02), a = Math.atan2(y2 - y, x2 - x);
    const b = wid * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06)) * (i % 2 ? 1 : 0.42);
    up.push([x + Math.sin(a) * b, y - Math.cos(a) * b]); dn.push([x - Math.sin(a) * b + (i % 2 ? b * 0.3 : 0), y + Math.cos(a) * b]);
  }
  return poly([...up, ...dn.reverse()]);
}
export function palm(c, o = {}) {
  const { h = 300, a = C.leaf, b = C.moss, t = C.bark, lean = 30, nuts = C.orange, s = 1 } = o;
  cut(c, svg(`M-11 0C-8 ${-h * 0.4} ${lean - 20} ${-h * 0.8} ${lean - 5} ${-h}L${lean + 6} ${-h}C${lean - 6} ${-h * 0.7} 10 ${-h * 0.35} 13 0Z`), t, 7);
  for (let i = 1; i < 8; i++) { const k = i / 8, x = lean * k * k; strip(c, [[x - 8, -h * k], [x + 7, -h * k - 3]], 2, 'rgba(255,255,255,.18)', 0); }
  const L = 132 * s; c.save(); c.translate(lean, -h);
  // [angle from level, droop, colour, flip]
  [[0.35, 1, b, -1], [0.35, 1, b, 1], [-0.1, 0.95, b, -1], [-0.1, 0.95, b, 1], [-0.45, 0.8, a, -1], [-0.45, 0.8, a, 1], [-0.95, 0.6, a, -1], [-0.95, 0.6, a, 1]].forEach(([g, d, col, f]) => {
    c.save(); c.scale(f, 1); c.rotate(g); cut(c, frond(L, 19, d, 11), col, 6); c.restore();
  });
  [[-9, 8], [8, 10], [0, 18]].forEach(([x, y]) => cut(c, circle(x, y, 9), nuts, 4)); c.restore();
}
export function puff(r, n = 12) { // a leafy ball with a scalloped outline
  const p = new Path2D(), R = (i) => r * (1.02 + ((i * 7) % 5) * 0.02), pt = (t, q) => [Math.cos(t) * q, Math.sin(t) * q * 0.86], st = 6.28319 / n;
  p.moveTo(...pt(0, R(0)));
  for (let i = 0; i < n; i++) { const a = i * st, b = a + st, q = r * 1.36; p.bezierCurveTo(...pt(a + st * 0.1, q), ...pt(b - st * 0.1, q), ...pt(b, R((i + 1) % n))); }
  p.closePath(); return p;
}
export const leafShape = (l, w) => svg(`M0 0C${w} ${-l * 0.3} ${w * 0.8} ${-l * 0.75} 0 ${-l}C${-w * 0.8} ${-l * 0.75} ${-w} ${-l * 0.3} 0 0Z`);
export function tree(c, o = {}) {
  const { a = C.leaf, b = C.mint, d = C.moss, t = C.bark, r = 92, h = 150, dots, seed = 3 } = o, q = rng(seed);
  cut(c, svg(`M-15 0C-7 ${-h * 0.4} -10 ${-h * 0.7} -38 ${-h - 26}L-24 ${-h - 30}L-2 ${-h * 0.86}L16 ${-h - 34}L30 ${-h - 28}C10 ${-h * 0.7} 8 ${-h * 0.4} 17 0Z`), t, 7);
  c.save(); c.translate(0, -h - r * 0.55);
  cut(c, puff(r, 13), d, 9); c.save(); c.translate(-r * 0.14, -r * 0.14); cut(c, puff(r * 0.76, 11), a, 8); c.restore();
  for (let i = 0; i < 15; i++) {
    const ang = q() * 6.28, m = Math.sqrt(q()) * r * 0.86;
    c.save(); c.translate(Math.cos(ang) * m, Math.sin(ang) * m * 0.8); c.rotate(q() * 6.28);
    if (dots) { for (let j = 0; j < 5; j++) { c.rotate(1.2566); cut(c, svg('M0 0C7-5 7-14 0-17C-7-14-7-5 0 0Z'), dots, 2); } cut(c, circle(0, 0, 3.6), C.lemon, 0); } else cut(c, leafShape(27, 8), i % 3 ? b : C.lime, 3);
    c.restore();
  }
  c.restore();
}
export function banana(c, o = {}) {
  const { a = C.leaf, b = C.mint, n = 6, l = 190 } = o;
  cut(c, svg('M-12 0C-8-40-8-70-5-96L6-96C9-70 9-40 13 0Z'), '#6f8f3a', 5);
  for (let i = 0; i < n; i++) {
    const t = -1.05 + (2.1 * i) / (n - 1), L = l * (1 - Math.abs(t) * 0.16);
    c.save(); c.translate(0, -84); c.rotate(t);
    cut(c, svg(`M0 0C30 ${-L * 0.3} 36 ${-L * 0.72} 0 ${-L}C-36 ${-L * 0.72} -30 ${-L * 0.3} 0 0Z`), i % 2 ? a : C.moss, 7); strip(c, [[0, -8], [0, -L + 10]], 3.4, b, 0);
    for (let j = 1; j < 7; j++) { const y = (-L * j) / 7.4; strip(c, [[0, y], [17, y - 13]], 1.5, 'rgba(255,255,255,.28)', 0); strip(c, [[0, y], [-17, y - 13]], 1.5, 'rgba(255,255,255,.28)', 0); }
    c.restore();
  }
}
export function mangrove(c, o = {}) {
  const { a = C.leaf, b = C.lime, d = C.moss, t = C.bark, h = 210, r = 92, seed = 2 } = o, q = rng(seed);
  for (let i = -4; i <= 4; i++) { if (!i) continue; const x = i * 25 + q() * 8, y = -70 - (4 - Math.abs(i)) * 17; c.save(); c.lineCap = 'round'; c.strokeStyle = t; c.lineWidth = 8; c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x * 0.95, y, 0, y - 22); c.stroke(); c.restore(); }
  cut(c, svg(`M-13 -84C-9 ${-h * 0.8} -16 ${-h} -46 ${-h - 34}L-32 ${-h - 40}L0 ${-h * 0.93}L26 ${-h - 46}L40 ${-h - 38}C12 ${-h} 11 ${-h * 0.7} 14 -84Z`), t, 6);
  [[-60, -h - 42, 0.66, d], [56, -h - 50, 0.7, d], [0, -h - 86, 0.86, a]].forEach(([x, y, s, col]) => {
    c.save(); c.translate(x, y); cut(c, puff(r * s, 11), col, 8);
    for (let i = 0; i < 6; i++) { c.save(); c.translate((q() - 0.5) * r * s * 1.4, (q() - 0.5) * r * s); c.rotate(q() * 6.28); cut(c, leafShape(22, 6), b, 2); c.restore(); }
    c.restore();
  });
}
export function reeds(c, o = {}) {
  const { w = 180, h = 110, n = 13, a = C.moss, b = C.leaf, seed = 4 } = o, q = rng(seed);
  for (let i = 0; i < n; i++) { const x = -w / 2 + (w * i) / (n - 1), l = h * (0.55 + q() * 0.5), k = (q() - 0.5) * 54; cut(c, svg(`M${x - 7} 4C${x - 5} ${-l * 0.5} ${x + k * 0.4} ${-l * 0.8} ${x + k} ${-l}C${x + k * 0.5 + 8} ${-l * 0.7} ${x + 8} ${-l * 0.4} ${x + 7} 4Z`), i % 2 ? a : b, 5); }
}
export function lotus(c, o = {}) {
  const { a = C.rose, b = C.white, d = C.pink } = o;
  [[-1.15, d], [1.15, d], [-0.78, a], [0.78, a], [-0.4, b], [0.4, b], [0, a]].forEach(([t, col]) => { c.save(); c.rotate(t); cut(c, leafShape(62, 17), col, 4); c.restore(); });
  cut(c, svg('M-20-4C-8 8 8 8 20-4C10-16-10-16-20-4Z'), C.marigold, 2);
}
export function pad(c, o = {}) { const { a = C.leaf, r = 40 } = o, p = new Path2D(); p.moveTo(0, 0); p.ellipse(0, 0, r, r * 0.34, 0, -1.1, 4.9); p.closePath(); cut(c, p, a, 4); }

/* ---------- animals ---------- */
const dot = (c, x, y, r, col = C.ink) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export function bird(c, o = {}) {
  const { a = C.white, b = '#e9d9f2', k = C.marigold, up = 1 } = o;
  cut(c, svg(`M8 -6C-4 ${-52 * up} -38 ${-66 * up} -62 ${-60 * up}C-46 ${-40 * up} -40 -10 -18 4Z`), b, 4);
  cut(c, svg('M-58 6C-30-12 10-16 40-12L62-5L41 0C20 16-20 18-58 6Z'), a, 5);
  cut(c, svg(`M12 -6C14 ${-44 * up} -8 ${-74 * up} -34 ${-84 * up}C-28 ${-52 * up} -30 -20 -14 4Z`), a, 5);
  cut(c, svg('M50-9L70-4L49-1Z'), k, 0); dot(c, 38, -7, 2.4);
}
export function egret(c, o = {}) {
  const { a = C.white } = o; strip(c, [[-4, -40], [-6, 0]], 3.4, C.ink, 0); strip(c, [[8, -40], [10, 0]], 3.4, C.ink, 0);
  cut(c, svg('M-52-46C-20-84 18-84 30-62C20-38-14-30-52-46Z'), a, 5);
  cut(c, svg('M16-60C44-74 20-96 24-118C28-136 48-134 50-124L80-118L49-112C42-108 44-96 46-84C46-66 34-52 20-50Z'), a, 4);
  cut(c, svg('M50-123L84-118L50-113Z'), C.marigold, 0); dot(c, 42, -121, 2.5); cut(c, svg('M-46-48C-24-66 2-70 16-62C4-48-18-42-46-48Z'), '#e5dff2', 2);
}
export function tiger(c, o = {}) {
  const { a = C.orange, b = C.white, k = C.ink } = o;
  cut(c, svg('M-118-92C-168-96-186-136-164-164C-154-176-138-168-146-156C-158-136-146-116-112-114Z'), a, 5);
  strip(c, [[-163, -144], [-147, -138]], 6, k, 0); strip(c, [[-158, -122], [-145, -126]], 6, k, 0);
  [-96, 38].forEach((x) => cut(c, svg(`M${x} -64L${x - 4} -8C${x - 6} 0 ${x + 32} 0 ${x + 30} -9L${x + 38} -60Z`), '#d95b1c', 3));
  cut(c, svg('M-130-94C-128-136-70-144-20-138C40-146 92-140 108-104C112-78 96-52 60-50C20-40-40-42-84-48C-116-52-132-66-130-94Z'), a, 8);
  cut(c, svg('M-74-52C-30-36 30-38 64-52C40-64-44-64-74-52Z'), b, 0);
  [-120, 66].forEach((x) => { cut(c, svg(`M${x} -84L${x - 8} -10C${x - 9} 2 ${x + 34} 2 ${x + 32} -9L${x + 44} -70Z`), a, 6); cut(c, svg(`M${x - 8} -12C${x - 9} 2 ${x + 34} 2 ${x + 32} -11C${x + 20} -20 ${x + 4} -20 ${x - 8} -12Z`), b, 0); });
  [[-96, 32], [-66, 40], [-34, 36], [-4, 42], [26, 36], [54, 40]].forEach(([x, l], i) => cut(c, svg(`M${x - 8} -137C${x - 4} ${-137 + l * 0.5} ${x + 8} ${-137 + l * 0.8} ${x + 4 + (i % 2) * 8} ${-129 + l}C${x + 16} ${-137 + l * 0.6} ${x + 12} ${-137 + l * 0.2} ${x + 9} -138Z`), k, 0));
  c.save(); c.translate(116, -128); // the head looks out of the page
  [[-34, -34], [30, -36]].forEach(([x, y]) => { cut(c, circle(x, y, 15), a, 5); cut(c, circle(x, y + 1, 7), b, 0); });
  cut(c, svg('M-52 0C-54-38-28-50-2-50C26-50 50-38 48 0C46 34 22 48-2 48C-28 48-50 34-52 0Z'), a, 9);
  cut(c, svg('M-30 20C-30 2-14 4-2 10C10 4 26 2 26 20C26 40 10 46-2 46C-14 46-30 40-30 20Z'), b, 0);
  cut(c, svg('M-28-14C-26-26-12-26-10-14C-14-8-24-8-28-14Z'), b, 0); cut(c, svg('M8-14C10-26 24-26 26-14C22-8 12-8 8-14Z'), b, 0);
  dot(c, -18, -14, 4.6, k); dot(c, 17, -14, 4.6, k);
  cut(c, svg('M-11 8L7 8L-2 18Z'), C.pink, 0); strip(c, [[-2, 18], [-2, 26], [-10, 31]], 2.6, k, 0); strip(c, [[-2, 26], [6, 31]], 2.6, k, 0);
  ['M-7-49L-2-26L3-49Z', 'M-20-47L-14-32L-10-48Z', 'M6-48L11-32L16-47Z', 'M-52-4L-34 0L-52 6Z', 'M-49 14L-34 13L-46 22Z', 'M48-4L30 0L48 6Z', 'M46 14L30 13L42 22Z'].forEach((d) => cut(c, svg(d), k, 0));
  c.restore();
}
export function cat(c, o = {}) {
  const { a = C.ink, k = C.lemon } = o;
  cut(c, svg('M30-6C70-4 78-40 62-62C56-70 46-62 52-54C62-38 52-20 26-22Z'), a, 4); cut(c, svg('M-34 0C-42-50-24-84 0-86C26-84 42-48 36 0Z'), a, 7);
  cut(c, svg('M-34-124L-36-160L-16-144L12-144L32-160L32-122C34-96 18-82-1-82C-22-82-36-98-34-124Z'), a, 6);
  [-14, 14].forEach((x) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, -118, 6, 7.5, 0, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(x + 1, -118, 2, 6, 0, 0, 7); c.fill(); });
  cut(c, svg('M-5-106L5-106L0-100Z'), C.rose, 0); cut(c, svg('M-26-82C-10-72 12-72 26-82L24-74C10-64-10-64-25-74Z'), C.pink, 2);
}
export function fish(c, o = {}) {
  const { a = '#cfe3ee', b = C.river, d = C.indigo, f = C.rose } = o;
  cut(c, svg('M118 0C150-34 176-48 196-52C180-18 180 18 196 52C176 48 150 34 118 0Z'), d, 5); cut(c, svg('M-20-52C0-86 40-84 52-74C50-58 40-46 30-42Z'), d, 4); cut(c, svg('M0 46C14 70 40 70 50 62C46 50 36 42 30 38Z'), d, 4);
  const body = svg('M-160 4C-120-52-30-74 60-42C96-28 120-12 132 0C120 12 96 28 60 42C-30 72-120 50-160 4Z'); cut(c, body, a, 8);
  c.save(); c.clip(body); cut(c, svg('M-160 4C-120-52-30-74 60-42C96-28 120-12 134 0C60-22-40-30-160 4Z'), b, 0);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = -70 + i * 22 + (j % 2) * 11, y = -20 + j * 17; c.strokeStyle = 'rgba(29,27,76,.3)'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 11, -1.2, 1.2); c.stroke(); }
  c.restore();
  cut(c, svg('M-160 4C-140-22-112-38-88-44C-72-16-72 18-88 42C-114 38-142 24-160 4Z'), f, 4); dot(c, -120, -9, 10, C.white); dot(c, -121, -9, 5); strip(c, [[-158, 8], [-136, 14]], 3, C.ink, 0);
}

/* ---------- boats, wheels, people ---------- */
export function umbrella(c, o = {}) {
  const { a = C.pink, b = C.white, n = 6, r = 78 } = o, s = (r * 2) / n;
  strip(c, [[0, -60], [0, 44]], 4, C.ink, 2);
  const p = new Path2D(); p.arc(0, 0, r, Math.PI, 0); for (let i = 0; i < n; i++) p.quadraticCurveTo(r - s * (i + 0.5), -18, r - s * (i + 1), 0); cut(c, p, a, 8);
  c.save(); c.clip(p); for (let i = 1; i < n; i += 2) { const l = -r + s * i, m = l + s; cut(c, svg(`M0 ${-r}C${l} ${-r * 0.7} ${l} -20 ${l} 4L${m} 4C${m} -20 ${m} ${-r * 0.7} 0 ${-r}Z`), b, 0); } c.restore(); cut(c, rect(-3, -r - 12, 6, 14, 2), C.ink, 0);
}
export function person(c, o = {}) { // small standing figure in a long dress or lungi
  const { a = C.pink, b = C.marigold, skin = '#9a5b3c', hair = C.ink, carry, u = C.river } = o;
  cut(c, svg('M-26 0C-22-40-16-62-12-78L12-78C16-62 22-40 26 0Z'), a, 5); strip(c, [[-23, -9], [23, -9]], 5, b, 0); cut(c, svg('M-14-76C-18-106-10-118 0-118C10-118 18-106 14-76Z'), b, 4);
  strip(c, carry ? [[-11, -106], [-25, -126], [-14, -150]] : [[-12, -104], [-22, -84], [-17, -62]], 8, skin, 2); strip(c, [[12, -104], [22, -84], [16, -62]], 8, skin, 2);
  cut(c, circle(0, -134, 15), skin, 4); cut(c, svg('M-17-132C-20-156 18-158 17-132C10-142-8-144-17-132Z'), hair, 0); dot(c, 13, -143, 7, hair);
  if (carry === 'basket') { [[-15, -178], [0, -184], [15, -178]].forEach(([x, y]) => cut(c, circle(x, y, 12), C.leaf, 3)); cut(c, svg('M-30-176L30-176L21-150L-21-150Z'), C.brown, 4); }
  if (carry === 'umbrella') at(c, 0, -166, 1, (k) => umbrella(k, { a: u }));
}
export function boat(c, o = {}) {
  const { a = C.bark, b = C.marigold, hood = C.orange, man = true, sail, eye = C.white } = o;
  if (sail) {
    strip(c, [[6, -30], [6, -330]], 7, C.bark, 4); cut(c, svg('M14-318C70-310 112-270 128-96L-84-84C-96-190-60-290 14-318Z'), sail, 9);
    [[-60, -150, 44, 40, C.lemon], [10, -230, 46, 40, C.white], [52, -160, 44, 46, C.pink], [-20, -130, 40, 34, C.river]].forEach(([x, y, w, h, col]) => cut(c, rect(x, y, w, h, 3), col, 2)); strip(c, [[-84, -84], [128, -96]], 7, C.bark, 3);
  }
  if (man) {
    c.save(); c.translate(-112, -34); strip(c, [[-26, 26], [34, -164]], 5, C.brown, 3); cut(c, svg('M-15 0L-12-44L13-44L16 0Z'), C.river, 4); cut(c, svg('M-13-42C-16-78 14-80 14-42Z'), C.white, 4);
    strip(c, [[9, -66], [20, -100]], 7, '#8a4e33', 2); cut(c, circle(2, -92, 13), '#8a4e33', 3); cut(c, svg('M-24-95C-10-118 14-118 28-95Z'), C.lemon, 3); c.restore();
  }
  if (hood) {
    const h = svg('M-64-18C-66-92 62-98 66-22Z'); cut(c, h, hood, 8); c.save(); c.clip(h); for (let i = -4; i < 5; i++) strip(c, [[i * 18, 0], [i * 15, -100]], 3, 'rgba(29,27,76,.28)', 0); strip(c, [[-80, -52], [80, -54]], 6, C.lemon, 0); c.restore();
    cut(c, svg('M44-20C42-62 60-70 66-22Z'), C.ink, 0);
  }
  cut(c, svg('M-204-66C-150-18 110-12 206-84C176 18 104 34-20 34C-130 34-188 6-204-66Z'), a, 9); cut(c, svg('M-190-48C-130-6 110 0 194-66C188-48 182-36 174-26C100 18-110 12-178-24Z'), b, 3);
  for (let i = 0; i < 9; i++) dot(c, -130 + i * 32, -7 - Math.pow((i - 4) / 4, 2) * 11, 5, i % 2 ? C.pink : C.white);
  if (eye) { dot(c, 164, -36, 10, eye); dot(c, 166, -36, 4.6); }
}
export function wheel(c, x, y, r, col = C.ink) {
  c.save(); c.translate(x, y); const p = new Path2D(); p.arc(0, 0, r, 0, 7); p.closePath(); p.moveTo(r * 0.82, 0); p.arc(0, 0, r * 0.82, 0, 7); p.closePath(); cut(c, p, col, 4, 'evenodd');
  c.strokeStyle = C.white; c.lineWidth = 1.6; for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 8, a = Math.cos(t) * r * 0.8, b = Math.sin(t) * r * 0.8; c.beginPath(); c.moveTo(a, b); c.lineTo(-a, -b); c.stroke(); }
  dot(c, 0, 0, r * 0.16, C.pink); c.restore();
}
export function rickshaw(c, o = {}) {
  const { a = C.pink, b = C.marigold, d = C.river, rider = true, seat = C.red } = o;
  wheel(c, -74, -40, 40); wheel(c, 100, -38, 38);
  strip(c, [[-74, -40], [10, -44], [56, -96]], 7, C.ink, 3); strip(c, [[10, -44], [26, -92]], 7, C.ink, 2); strip(c, [[100, -38], [78, -112], [66, -120]], 7, C.ink, 3); strip(c, [[28, -94], [72, -92]], 6, C.ink, 2);
  cut(c, svg('M-132-58L-18-58L-6-92L-118-92C-130-92-136-72-132-58Z'), d, 6);
  for (let i = 0; i < 5; i++) { dot(c, -112 + i * 23, -74, 8, [b, C.white, a, C.white, b][i]); dot(c, -112 + i * 23, -74, 3, C.red); }
  cut(c, svg('M-112-92L-30-92L-34-108L-110-108Z'), seat, 4); cut(c, svg('M-122-92C-128-150-118-158-108-160L-100-100Z'), seat, 4);
  const h = svg('M-112-100C-158-180-96-222-30-210C-4-204 8-190 10-176L-34-160C-70-164-96-140-112-100Z'); cut(c, h, a, 8);
  c.save(); c.clip(h); [[-150, -160], [-120, -226], [-70, -236], [-20, -230]].forEach(([x, y], i) => cut(c, poly([[-104, -104], [x, y], [x + 24, y - 6]]), i % 2 ? b : C.white, 0)); c.restore();
  for (let i = 0; i < 6; i++) dot(c, -30 + i * 8, -158 - i * 3.4, 5.4, i % 2 ? C.white : b);
  if (rider) {
    cut(c, svg('M22-100C8-110 14-128 30-126L64-82L50-44L38-46L44-78Z'), C.teal, 4); strip(c, [[46, -46], [56, -36]], 7, '#8a4e33', 0); cut(c, svg('M12-104C12-140 28-170 52-170C66-166 64-148 54-130L38-100Z'), C.white, 5); strip(c, [[52, -154], [66, -134], [74, -118]], 8, '#8a4e33', 2);
    cut(c, circle(62, -184, 14), '#8a4e33', 4); cut(c, svg('M46-188C44-206 76-210 78-190C68-194 56-194 46-188Z'), C.ink, 0); cut(c, svg('M44-172C52-164 62-162 70-168L72-160C60-154 50-158 42-164Z'), C.red, 2);
  }
}
export function cng(c, o = {}) {
  const { a = C.leaf } = o; wheel(c, -62, -22, 22); wheel(c, 78, -22, 22);
  cut(c, svg('M-104-30C-110-100-92-140-64-146L46-146C64-144 78-110 86-84C108-76 112-50 108-28L-60-24Z'), a, 8); cut(c, svg('M-70-128L-10-128L-10-76L-82-76Z'), C.ink, 0); cut(c, svg('M4-128L42-128L64-80L4-76Z'), C.sky, 0);
  cut(c, rect(-104, -62, 208, 9, 2), C.lemon, 2); for (let i = 0; i < 6; i++) strip(c, [[-70 + i * 11, -126], [-76 + i * 12, -78]], 2, C.mint, 0); cut(c, circle(102, -50, 8), C.lemon, 2); cut(c, rect(-74, -158, 122, 14, 6), C.moss, 5);
}
export function train(c, o = {}) {
  const { n = 2, a = C.leaf, b = C.lemon } = o;
  for (let i = n - 1; i >= 0; i--) {
    c.save(); c.translate(-i * 322, 0); [-110, -60, 60, 110].forEach((x) => wheel(c, x, -16, 17));
    if (!i) { cut(c, svg('M-155-30L-155-150L96-150C130-150 158-100 160-30Z'), a, 8); cut(c, svg('M92-136L106-136C120-130 130-112 136-92L92-92Z'), C.sky, 2); cut(c, circle(146, -50, 8), C.white, 2); } else cut(c, rect(-155, -150, 310, 120, 10), a, 8);
    cut(c, rect(-155, -74, i ? 310 : 300, 15), b, 0);
    for (let j = 0; j < (i ? 6 : 5); j++) { const x = -143 + j * 48; cut(c, rect(x, -134, 34, 42, 6), j % 3 ? C.cream : C.sky, 2); if ((j + i) % 2) { dot(c, x + 17, -112, 8, '#8a4e33'); cut(c, rect(x + 6, -104, 22, 12, 5), [C.pink, C.river, C.orange][(j + i) % 3], 0); } }
    c.restore();
  }
}

/* ---------- buildings and things ---------- */
export const archWin = (x, y, w, h) => svg(`M${x} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y - h + w / 2}V${y}Z`);
export function house(c, o = {}) { // glowOnly draws just the lit windows, for the night glow map
  const { w = 170, h = 300, a = C.rose, b = C.white, win = C.ink, shut = C.leaf, seed = 1, cols = 3, lit = 0, tank = true, top = 'flat', glowOnly } = o, q = rng(seed), rows = Math.max(1, Math.floor((h - 50) / 78)), g = w / cols;
  if (!glowOnly) {
    if (tank && top === 'flat') { c.save(); c.translate(w * 0.22, -h); strip(c, [[-14, 0], [-14, -16]], 5, C.ink, 0); strip(c, [[14, 0], [14, -16]], 5, C.ink, 0); cut(c, rect(-21, -50, 42, 36, 5), C.ink, 4); c.restore(); }
    if (top === 'dome') cut(c, svg(`M${-w * 0.3} ${-h}C${-w * 0.36} ${-h - w * 0.36} ${-w * 0.08} ${-h - w * 0.44} 0 ${-h - w * 0.62}C${w * 0.08} ${-h - w * 0.44} ${w * 0.36} ${-h - w * 0.36} ${w * 0.3} ${-h}Z`), b, 7);
    cut(c, rect(-w / 2, -h, w, h), a, 9); cut(c, rect(-w / 2 - 7, -h - 8, w + 14, 17, 2), b, 5);
  }
  for (let r = 0; r < rows; r++) {
    const y = -h + 92 + r * 78;
    if (!glowOnly && r) cut(c, rect(-w / 2, y - 70, w, 6), b, 2);
    for (let i = 0; i < cols; i++) {
      const x = -w / 2 + g * i + g * 0.24, ww = g * 0.52, on = q() < lit, sh = q() < 0.5, p = archWin(x, y, ww, 50);
      if (glowOnly) { if (on) { c.fillStyle = '#ffce54'; c.fill(p); } continue; }
      cut(c, archWin(x - 4, y + 3, ww + 8, 57), b, 3); cut(c, p, on ? C.lemon : win, 0);
      if (!on && sh && shut) { const e = g * 0.17; cut(c, poly([[x - 2, y], [x - 2, y - 36], [x - e, y - 30], [x - e, y + 4]]), shut, 2); cut(c, poly([[x + ww + 2, y], [x + ww + 2, y - 36], [x + ww + e, y - 30], [x + ww + e, y + 4]]), shut, 2); }
    }
    if (!glowOnly && r % 2 === 1) { cut(c, rect(-w * 0.46, y + 2, w * 0.92, 7, 2), C.ink, 3); for (let i = 0; i <= 12; i++) { const x = -w * 0.44 + (w * 0.88 * i) / 12; strip(c, [[x, y + 2], [x, y - 17]], 2, C.ink, 0); } strip(c, [[-w * 0.46, y - 17], [w * 0.46, y - 17]], 3, C.ink, 0); }
  }
}
export function palace(c, o = {}) { // the pink palace on the Buriganga
  const { a = '#f2788f', b = C.white, d = '#d94f72', win = C.plum } = o;
  cut(c, svg('M-58-236C-84-300-40-326 0-372C40-326 84-300 58-236Z'), d, 9); [-0.5, 0, 0.5].forEach((k) => strip(c, [[k * 78, -240], [k * 60, -300], [0, -366]], 2.4, 'rgba(255,255,255,.45)', 0));
  strip(c, [[0, -370], [0, -404]], 5, C.marigold, 2); cut(c, circle(0, -406, 7), C.marigold, 2);
  cut(c, rect(-70, -246, 140, 80), a, 7); cut(c, rect(-77, -252, 154, 12, 2), b, 4); [-44, -14, 16].forEach((x) => cut(c, archWin(x, -172, 28, 58), win, 0));
  cut(c, rect(-320, -168, 640, 150), a, 9); cut(c, rect(-328, -176, 656, 14, 2), b, 5); cut(c, rect(-320, -96, 640, 8), b, 3);
  for (let i = 0; i < 14; i++) { const x = -306 + i * 45; if (i > 5 && i < 8) continue; cut(c, archWin(x - 3, -102, 33, 55), b, 2); cut(c, archWin(x, -102, 27, 48), win, 0); cut(c, archWin(x - 3, -24, 33, 62), b, 2); cut(c, archWin(x, -24, 27, 55), win, 0); }
  cut(c, rect(-64, -190, 128, 172), a, 8); cut(c, poly([[-76, -188], [0, -226], [76, -188]]), b, 6); [-46, -14, 18].forEach((x) => cut(c, archWin(x, -98, 28, 64), win, 0));
  cut(c, svg('M-92 4L-58-92H58L92 4Z'), b, 8); for (let i = 1; i < 7; i++) strip(c, [[-58 - i * 5, -92 + i * 14], [58 + i * 5, -92 + i * 14]], 2.4, 'rgba(74,31,94,.3)', 0);
}
export function hut(c, o = {}) {
  const { a = C.brick, b = C.lemon, r = C.brown, lit } = o; cut(c, rect(-78, -84, 156, 84), a, 7); cut(c, archWin(-18, 0, 36, 60), lit ? C.lemon : C.ink, 0);
  [-56, 34].forEach((x) => { cut(c, rect(x - 3, -62, 28, 30, 3), b, 2); cut(c, rect(x, -59, 22, 24, 2), lit ? C.lemon : C.ink, 0); });
  cut(c, svg('M-112-74C-70-92-60-140-52-152L52-152C60-140 70-92 112-74Z'), r, 9); for (let i = -4; i < 5; i++) strip(c, [[i * 11, -148], [i * 21, -84]], 2.4, 'rgba(255,255,255,.2)', 0);
}
export function kite(c, o = {}) {
  const { a = C.pink, b = C.lemon, tail = true } = o;
  if (tail) { c.strokeStyle = 'rgba(29,27,76,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 44); c.bezierCurveTo(20, 80, -24, 104, 4, 144); c.stroke(); [[6, 74], [-6, 102], [2, 134]].forEach(([x, y], i) => cut(c, svg(`M${x - 13} ${y - 7}L${x} ${y}L${x - 13} ${y + 7}ZM${x + 13} ${y - 7}L${x} ${y}L${x + 13} ${y + 7}Z`), i % 2 ? a : b, 2)); }
  cut(c, poly([[0, -50], [42, 0], [0, 46], [-42, 0]]), a, 7); cut(c, poly([[0, -50], [42, 0], [0, 0]]), b, 0); cut(c, poly([[0, 46], [-42, 0], [0, 0]]), b, 0); cut(c, circle(0, 0, 9), C.white, 1);
}
export function lamp(c, o = {}) {
  const { a = C.orange, r = 22 } = o; strip(c, [[0, -60], [0, -r * 1.2]], 2.4, C.ink, 0);
  const b = (k) => svg(`M${-r * 0.6 * k} ${-r * 1.2}H${r * 0.6 * k}C${r * 1.5 * k} ${-r * 0.6} ${r * 1.5 * k} ${r * 0.6} ${r * 0.6 * k} ${r * 1.2}H${-r * 0.6 * k}C${-r * 1.5 * k} ${r * 0.6} ${-r * 1.5 * k} ${-r * 0.6} ${-r * 0.6 * k} ${-r * 1.2}Z`);
  cut(c, b(1), a, 5); cut(c, b(0.4), C.lemon, 0);
}
export function bunting(c, o = {}) {
  const { w = 500, sag = 60, n = 13, cols = [C.pink, C.lemon, C.leaf, C.white, C.river] } = o, q = (t) => [-w / 2 + w * t, sag * 4 * t * (1 - t)];
  strip(c, Array.from({ length: 25 }, (_, i) => q(i / 24)), 2.6, C.ink, 0); for (let i = 0; i < n; i++) { const [x, y] = q((i + 0.5) / n); cut(c, poly([[x - 14, y], [x + 14, y], [x, y + 30]]), cols[i % cols.length], 3); }
}
export function mango(c, o = {}) {
  const { a = C.marigold, b = C.orange } = o; cut(c, svg('M-4-100C44-118 74-76 62-36C50 0 6 12-24-6C-56-28-46-84-4-100Z'), a, 8); cut(c, svg('M-4-100C-46-84-56-28-24-6C-6 4 12 4 26-2C-18-14-26-64-4-100Z'), b, 0);
  strip(c, [[0, -100], [6, -122]], 6, C.bark, 2); c.save(); c.translate(6, -118); c.rotate(1.1); cut(c, leafShape(70, 17), C.leaf, 5); strip(c, [[0, -6], [0, -58]], 2.4, C.mint, 0); c.restore();
}
export function books(c, o = {}) {
  [[C.pink, 110, 0], [C.river, 96, 8], [C.lemon, 104, -6], [C.leaf, 84, 4]].slice(0, o.n || 4).forEach(([col, w, x], i) => { cut(c, rect(x - w / 2, -22 - i * 22, w, 21, 3), col, 4); cut(c, rect(x - w / 2 + 8, -17 - i * 22, w - 14, 11, 1), C.white, 0); });
}
export function portrait(c) { // self-portrait, 900 x 1000, origin bottom centre
  const skin = '#a8683f', dark = '#8f5231';
  cut(c, circle(0, -520, 410), C.marigold, 14); cut(c, circle(0, -520, 330), C.lemon, 10); cut(c, circle(0, -520, 252), '#ffeeb0', 8);
  [[-390, -120, 0.4], [385, -150, -0.4]].forEach(([x, y, r]) => at(c, x, y, 1.9, (k) => { for (let i = -2; i < 3; i++) at(k, 0, 0, 1, (m) => cut(m, leafShape(150 - Math.abs(i) * 22, 24), [C.leaf, C.moss, C.teal][Math.abs(i)], 6), i * 0.44); }, r));
  cut(c, circle(78, -872, 84), C.ink, 10); cut(c, svg('M-176 -560C-214 -800 -110 -880 6 -880C130 -880 208 -790 178 -560C150 -470 -150 -470 -176 -560Z'), C.ink, 12);
  cut(c, svg('M-58 -470H58L70 -300C40 -250 -40 -250 -70 -300Z'), dark, 6);
  cut(c, svg('M-380 0C-380 -220 -250 -318 -96 -338C-60 -276 60 -276 96 -338C250 -318 380 -220 380 0Z'), C.pink, 14); cut(c, svg('M-96 -338C-60 -276 60 -276 96 -338L66 -352C40 -306 -40 -306 -66 -352Z'), C.white, 6); cut(c, svg('M-14 -292H14V0H-14Z'), '#c92a5e', 4); [-230, -160, -90].forEach((y) => dot(c, 0, y, 9, C.lemon));
  for (let i = 0; i < 9; i++) { const x = -260 + i * 65; if (Math.abs(x) < 40) continue; at(c, x, -46 - (i % 2) * 70, 0.7, (k) => { for (let j = 0; j < 5; j++) { k.rotate(1.2566); cut(k, svg('M0 0C13-10 13-28 0-34C-13-28-13-10 0 0Z'), C.lemon, 2); } dot(k, 0, 0, 7, C.white); }); }
  [-150, 150].forEach((x) => { cut(c, circle(x, -610, 30), skin, 5); cut(c, poly([[x, -576], [x + 14, -550], [x, -524], [x - 14, -550]]), C.river, 4); });
  cut(c, svg('M-148 -650C-150 -770 -80 -810 0 -810C80 -810 150 -770 148 -650C146 -520 80 -436 0 -436C-80 -436 -146 -520 -148 -650Z'), skin, 12); cut(c, svg('M-156 -640C-168 -800 -80 -850 4 -846C110 -846 172 -780 156 -640C140 -720 96 -762 20 -768C-40 -740 -120 -730 -156 -640Z'), C.ink, 8);
  [-66, 66].forEach((x) => { cut(c, svg(`M${x - 40} -688C${x - 20} -706 ${x + 20} -706 ${x + 40} -690L${x + 38} -682C${x + 18} -694 ${x - 18} -694 ${x - 38} -680Z`), C.ink, 0); cut(c, svg(`M${x - 28} -628C${x - 14} -650 ${x + 14} -650 ${x + 28} -628C${x + 14} -610 ${x - 14} -610 ${x - 28} -628Z`), C.white, 0); dot(c, x + 4, -629, 12); dot(c, x + 8, -633, 3.6, C.white); c.strokeStyle = C.red; c.lineWidth = 9; c.beginPath(); c.arc(x, -628, 50, 0, 7); c.stroke(); dot(c, x * 1.5, -556, 22, '#d9715c'); });
  strip(c, [[-18, -636], [18, -636]], 9, C.red, 0); cut(c, svg('M-4 -620C-12 -590 -24 -572 -16 -564C-6 -556 8 -558 16 -564C8 -570 4 -590 6 -620Z'), dark, 0); cut(c, svg('M-44 -524C-20 -512 20 -512 46 -526C30 -478 -26 -476 -44 -524Z'), '#fff', 0); cut(c, svg('M-44 -524C-20 -496 20 -496 46 -526C30 -478 -26 -476 -44 -524Z'), C.red, 0);
  dot(c, 0, -716, 9, C.red);
  c.save(); c.translate(250, -330); c.rotate(0.3); strip(c, [[0, 0], [-26, -210]], 22, '#cfd6ea', 6); strip(c, [[0, 0], [34, -208]], 22, '#e9edf8', 6); dot(c, 0, -30, 9, C.ink); c.lineWidth = 18; c.strokeStyle = C.leaf; [[-34, 40], [34, 40]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 30, 42, x * 0.006, 0, 7); c.stroke(); }); c.restore();
  cut(c, svg('M170 -190C200 -270 250 -300 300 -290C330 -280 320 -240 296 -232C330 -236 338 -196 306 -190C326 -180 318 -150 290 -152C260 -110 200 -100 170 -190Z'), skin, 9); cut(c, svg('M60 -40C90 -160 150 -210 190 -214L236 -130C200 -100 190 -40 190 0H56Z'), C.pink, 10); cut(c, svg('M176 -222L246 -138L226 -122L160 -206Z'), C.lemon, 5);
}
