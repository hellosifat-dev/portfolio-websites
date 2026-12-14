// The cutting desk: a small paper-collage editor on one canvas. Used by the scene maker page and the
// playground on the home page. Pieces are drawn once to a bitmap, then moved around as if they were paper.
import * as P from './paper.js';
import { reduced, clamp } from './core.js';
const { C } = P;
export const W = 1600, H = 1000;

/* id: [label, tray, draw, colour options, start size] */
export const PIECES = {
  sun: ['Sun', 'Sky', P.sun, [{}, { a: C.pink, b: C.rose }, { a: C.red, b: C.orange }, { a: C.white, b: C.lemon }], 1.2],
  moon: ['Moon', 'Sky', P.moon, [{ r: 90 }, { r: 90, a: '#d9d4ff', b: '#b7b0ee' }, { r: 90, a: C.marigold, b: C.orange }], 1.1],
  cloud: ['Cloud', 'Sky', P.cloud, [{}, { a: C.rose }, { a: '#8fb6dc' }, { a: '#7c7edb' }], 1.2],
  star: ['Star', 'Sky', (c, o) => P.star(c, { r: 34, ...o }), [{}, { a: C.white }, { a: C.pink }], 0.9],
  kite: ['Kite', 'Sky', P.kite, [{}, { a: C.red, b: C.white }, { a: C.leaf, b: C.marigold }, { a: C.violet, b: C.rose }], 1.4],
  bird: ['Bird', 'Sky', P.bird, [{}, { a: C.ink, b: C.indigo }, { a: C.pink, b: C.rose }, { a: C.marigold, b: C.orange, k: C.red }], 1.3],
  lamp: ['Lantern', 'Sky', P.lamp, [{ r: 34 }, { r: 34, a: C.pink }, { r: 34, a: C.leaf }], 1.2],
  bunting: ['Bunting', 'Sky', P.bunting, [{}, { cols: [C.white, C.pink] }, { cols: [C.lemon, C.orange, C.red] }], 1.2],
  palm: ['Palm', 'Plants', P.palm, [{}, { a: C.violet, b: C.plum }, { a: C.teal, b: C.ink }], 1.2],
  tree: ['Flame tree', 'Plants', P.tree, [{ dots: C.red }, { dots: C.white }, {}, { a: C.orange, d: C.red, dots: C.lemon }], 1.4],
  banana: ['Banana plant', 'Plants', P.banana, [{}, { a: C.teal, b: C.aqua }], 1.1],
  mangrove: ['Mangrove', 'Plants', P.mangrove, [{}, { a: '#5b2a7c', d: '#47205f', b: '#8f4fa8', t: '#2c1547' }], 1.2],
  reeds: ['Reeds', 'Plants', P.reeds, [{}, { a: C.lime, b: C.leaf }, { a: C.violet, b: C.plum }], 1.4],
  lotus: ['Lotus', 'Plants', P.lotus, [{}, { a: C.lemon, b: C.white, d: C.orange }, { a: '#c8b6ff', b: C.white, d: '#8f7be0' }], 1.7],
  mango: ['Mango', 'Plants', P.mango, [{}, { a: C.lime, b: C.leaf }, { a: C.orange, b: C.red }], 1.4],
  tiger: ['Tiger', 'Animals', P.tiger, [{}, { a: C.white, b: C.blush }, { a: C.pink, b: C.white }], 1.5],
  cat: ['Cat', 'Animals', P.cat, [{}, { a: C.orange, k: C.white }, { a: C.white, k: C.leaf }], 1.5],
  egret: ['Egret', 'Animals', P.egret, [{}, { a: C.rose }], 1.5],
  fish: ['Hilsa', 'Animals', P.fish, [{}, { a: '#ffe3b0', b: C.teal, f: C.orange }, { a: C.blush, b: C.pink, f: C.red }], 1],
  person: ['Neighbour', 'People', P.person, [{}, { a: C.leaf, b: C.lemon }, { a: C.river, b: C.white }, { a: C.violet, b: C.mint }], 1.5],
  picker: ['Tea picker', 'People', (c, o) => P.person(c, { carry: 'basket', ...o }), [{ a: C.red, b: C.marigold }, { a: C.river, b: C.white }, { a: C.violet, b: C.orange }], 1.5],
  rainy: ['In the rain', 'People', (c, o) => P.person(c, { carry: 'umbrella', ...o }), [{ u: C.river }, { u: C.pink, a: C.leaf, b: C.white }, { u: C.marigold, a: C.violet, b: C.rose }], 1.4],
  umbrella: ['Umbrella', 'People', P.umbrella, [{}, { a: C.river }, { a: C.leaf, b: C.lemon }, { a: C.orange, b: C.lemon }], 1.6],
  rickshaw: ['Rickshaw', 'City', P.rickshaw, [{}, { a: C.river, b: C.lemon, d: C.leaf, seat: C.pink }, { a: C.leaf, b: C.white, d: C.pink }], 1.5],
  cng: ['Auto rickshaw', 'City', P.cng, [{}, { a: C.pink }, { a: C.river }], 1.4],
  boat: ['Sailing boat', 'City', (c, o) => P.boat(c, o), [{ sail: C.teal, hood: C.pink }, { sail: C.red, hood: C.lemon, a: C.plum }, { sail: C.white, hood: C.river }, { hood: C.orange }], 1],
  house: ['Town house', 'City', P.house, [{ a: C.rose }, { a: C.lemon, shut: C.river }, { a: C.aqua, shut: C.pink }, { a: C.violet, shut: C.lemon, lit: 0.6 }], 1.1],
  domed: ['Domed house', 'City', (c, o) => P.house(c, { top: 'dome', h: 260, w: 190, seed: 4, ...o }), [{ a: C.orange }, { a: C.mint, shut: C.pink }, { a: '#5a4fb0', b: '#a79be0', shut: null, lit: 0.6 }], 1.1],
  palace: ['Pink palace', 'City', P.palace, [{}, { a: '#9a62b8', d: C.violet, b: '#e3b7e0' }, { a: C.lemon, d: C.orange }], 0.95],
  hut: ['Hut', 'City', P.hut, [{}, { a: C.orange, b: C.white }, { a: C.pink, r: C.teal }], 1.5],
  books: ['Stack of books', 'City', P.books, [{}], 1.5]
};

export const SKIES = {
  dawn: ['Dawn', '#f9a8a0', '#57bccb', (c) => ['#ff7f93', '#ff9b7d', '#ffb75e', '#ffd56a', '#ffeeb0'].forEach((k, i) => P.cut(c, P.circle(800, 760, 660 - i * 118), k, 12)), 'water'],
  morning: ['Morning', '#86d5da', '#c7b5ea', (c) => { c.save(); c.translate(800, 800); P.cut(c, P.scallop(1700, 560, 9), '#d8f3f1', 12); c.restore(); }, 'road'],
  noon: ['Noon', '#ffc73a', '#6bbf57', (c) => [['#3fb3cf', 1500, 800], ['#63c8da', 1180, 640], ['#93dde6', 850, 480]].forEach(([k, w, h]) => { c.save(); c.translate(800, 800); P.cut(c, P.arch(w, h), k, 10); c.restore(); }), 'hills'],
  dusk: ['Dusk', '#ee4f78', '#0f6a74', (c) => ['#8a2f86', '#c43a7e', '#f0576a', '#ff8046', '#ffb437', '#ffe07a'].forEach((k, i) => P.cut(c, P.circle(800, 760, 680 - i * 104), k, 12)), 'water'],
  night: ['Night', '#26246f', '#1d2c78', (c) => { [['#38379b', 1500, 800], ['#4648b4', 1150, 640]].forEach(([k, w, h]) => { c.save(); c.translate(800, 800); P.cut(c, P.arch(w, h), k, 10); c.restore(); }); const q = P.rng(5); for (let i = 0; i < 20; i++) P.at(c, 180 + q() * 1240, 60 + q() * 380, 0.6 + q() * 0.7, (k) => P.star(k, { a: i % 3 ? C.lemon : C.white })); }, 'water'],
  plain: ['Plain paper', '#fffaf1', '#f3d9e6', () => {}, 'hills']
};
function floor(c, kind, col) {
  const shade = (a) => (c.fillStyle = `rgba(20,12,70,${a})`);
  for (let i = 0; i < 3; i++) { c.save(); c.translate(800, 1000); const h = 250 - i * 84; const p = kind === 'water' ? P.waves(1600, h, 18 - i * 3, 12) : kind === 'hills' ? P.scallop(1600, h - 30, 14 - i * 2) : P.rect(-800, -h, 1600, h); P.cut(c, p, col, 10); shade(0.07 * i); c.fill(p); c.restore(); }
}

/* one bitmap per piece and colour, with its outline box and a coarse alpha map for picking */
const cache = new Map(), S = 1.5;
export function bitmap(id, col) {
  const key = id + col; if (cache.has(key)) return cache.get(key);
  const [, , draw, cols] = PIECES[id], big = document.createElement('canvas'); big.width = 720 * S; big.height = 760 * S;
  const c = big.getContext('2d', { willReadFrequently: true }); c.setTransform(S, 0, 0, S, 360 * S, 540 * S); draw(c, cols[col % cols.length]); P.addGrain(c, big.width, big.height);
  const d = c.getImageData(0, 0, big.width, big.height).data; let x0 = 1e4, y0 = 1e4, x1 = 0, y1 = 0;
  for (let y = 0; y < big.height; y += 3) for (let x = 0; x < big.width; x += 3) if (d[(y * big.width + x) * 4 + 3] > 170) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 18); y0 = Math.max(0, y0 - 18); x1 = Math.min(big.width, x1 + 30); y1 = Math.min(big.height, y1 + 34);
  const cv = document.createElement('canvas'); cv.width = x1 - x0; cv.height = y1 - y0; cv.getContext('2d').drawImage(big, -x0, -y0);
  const solid = (px, py) => { const x = Math.round(px * S + cv.width / 2 + x0), y = Math.round(py * S + cv.height / 2 + y0); return x >= 0 && y >= 0 && x < big.width && y < big.height && alpha[y * big.width + x] > 170; };
  const alpha = new Uint8Array(big.width * big.height); for (let i = 0; i < alpha.length; i++) alpha[i] = d[i * 4 + 3];
  const out = { cv, w: cv.width / S, h: cv.height / S, solid }; cache.set(key, out); return out;
}
export function thumb(id, col = 0, size = 108) { const b = bitmap(id, col), cv = document.createElement('canvas'); cv.width = cv.height = size; const k = Math.min((size - 8) / b.cv.width, (size - 8) / b.cv.height); const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(b.cv, (size - b.cv.width * k) / 2, (size - b.cv.height * k) / 2, b.cv.width * k, b.cv.height * k); return cv; }

/** An item is {t: piece, x, y: centre, s: size, r: turn, f: flip, c: colour}. */
export class Desk {
  constructor(canvas, { sky = 'dawn', items = [], onChange = () => {}, onSelect = () => {} } = {}) {
    Object.assign(this, { cv: canvas, c: canvas.getContext('2d'), sky, items, sel: -1, onChange, onSelect, back: null, lift: 0 });
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', (e) => this.down(e)); canvas.addEventListener('pointermove', (e) => this.move(e));
    ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => this.up()));
    canvas.addEventListener('touchstart', (e) => { const p = this.pos(e.touches[0]); if (e.touches.length === 1 && (this.hit(p) >= 0 || this.onHandle(p))) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('keydown', (e) => this.key(e));
    new ResizeObserver(() => this.fit()).observe(canvas); this.fit();
  }
  fit() { const w = Math.round(this.cv.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (!w) return; this.cv.width = w; this.cv.height = Math.round((w * H) / W); this.back = null; this.draw(); }
  pos(e) { const r = this.cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; }
  local(it, p) { const dx = p.x - it.x, dy = p.y - it.y, a = -it.r, x = (dx * Math.cos(a) - dy * Math.sin(a)) / it.s, y = (dx * Math.sin(a) + dy * Math.cos(a)) / it.s; return [x * it.f, y]; }
  hit(p) { for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i], b = bitmap(it.t, it.c); if (b.solid(...this.local(it, p))) return i; } return -1; }
  handle(it) { const b = bitmap(it.t, it.c), x = (b.w / 2) * it.s + 14, y = (b.h / 2) * it.s + 14, c = Math.cos(it.r), s = Math.sin(it.r); return { x: clamp(it.x + x * c - y * s, 30, W - 30), y: clamp(it.y + x * s + y * c, 30, H - 30) }; }
  onHandle(p) { const it = this.items[this.sel]; if (!it) return false; const h = this.handle(it), k = W / this.cv.clientWidth; return Math.hypot(h.x - p.x, h.y - p.y) < 24 * k; }
  down(e) {
    const p = this.pos(e);
    if (this.onHandle(p)) { const it = this.items[this.sel]; this.drag = { mode: 'turn', a: Math.atan2(p.y - it.y, p.x - it.x) - it.r, d: Math.hypot(p.x - it.x, p.y - it.y) / it.s }; } else {
      const i = this.hit(p); this.select(i); if (i < 0) return; const it = this.items[i]; this.drag = { mode: 'move', dx: it.x - p.x, dy: it.y - p.y, r: it.r }; this.lastX = p.x;
    }
    this.moved = false; this.cv.setPointerCapture(e.pointerId); this.raise(1);
  }
  move(e) {
    const p = this.pos(e); if (!this.drag) { this.cv.style.cursor = this.onHandle(p) ? 'nwse-resize' : this.hit(p) >= 0 ? 'grab' : 'default'; return; }
    const it = this.items[this.sel], d = this.drag; this.moved = true; this.cv.style.cursor = 'grabbing';
    if (d.mode === 'move') { it.x = clamp(p.x + d.dx, -60, W + 60); it.y = clamp(p.y + d.dy, -60, H + 60); if (!reduced) this.swing = clamp((this.swing || 0) * 0.8 + (p.x - this.lastX) * 0.0016, -0.16, 0.16); this.lastX = p.x; } else { it.r = Math.atan2(p.y - it.y, p.x - it.x) - d.a; it.s = clamp(Math.hypot(p.x - it.x, p.y - it.y) / d.d, 0.35, 3); }
    this.draw();
  }
  up() { if (!this.drag) return; this.drag = null; this.raise(0); if (this.moved) this.onChange(); }
  raise(to) { this.to = to; if (reduced) { this.lift = to; this.swing = 0; return this.draw(); } if (this.run) return; const step = () => { this.lift += (this.to - this.lift) * 0.28; this.swing = (this.swing || 0) * 0.86; this.draw(); if (this.drag || Math.abs(this.to - this.lift) > 0.01 || Math.abs(this.swing) > 0.002) this.run = requestAnimationFrame(step); else { this.run = 0; this.lift = this.to; this.swing = 0; this.draw(); } }; this.run = requestAnimationFrame(step); }
  select(i) { this.sel = i; this.draw(); this.onSelect(this.items[i], i); }
  add(t, x = W / 2, y = 560, c = 0) { const k = PIECES[t]; this.items.push({ t, x, y, s: k[4], r: 0, f: 1, c }); this.select(this.items.length - 1); this.lift = 1; this.raise(0); this.onChange(); }
  edit(fn) { const it = this.items[this.sel]; if (!it) return; fn(it); this.draw(); this.onChange(); this.onSelect(it, this.sel); }
  order(d) { const i = this.sel, j = clamp(i + d, 0, this.items.length - 1); if (i < 0 || i === j) return; const [it] = this.items.splice(i, 1); this.items.splice(j, 0, it); this.sel = j; this.draw(); this.onChange(); this.onSelect(it, j); }
  remove() { if (this.sel < 0) return; this.items.splice(this.sel, 1); this.select(-1); this.onChange(); }
  copy() { const it = this.items[this.sel]; if (!it) return; this.items.push({ ...it, x: it.x + 70, y: it.y + 24 }); this.select(this.items.length - 1); this.onChange(); }
  setSky(s) { this.sky = s; this.back = null; this.draw(); this.onChange(); }
  load(s) { this.sky = SKIES[s.sky] ? s.sky : 'dawn'; this.items = (s.items || []).filter((i) => PIECES[i.t]).map((i) => ({ ...i })); this.back = null; this.select(-1); }
  key(e) {
    const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (m && this.sel >= 0) { e.preventDefault(); this.edit((i) => { i.x = clamp(i.x + m[0], 0, W); i.y = clamp(i.y + m[1], 0, H); }); } else if ((e.key === 'Delete' || e.key === 'Backspace') && this.sel >= 0) { e.preventDefault(); this.remove(); } else if (e.key === 'Escape') this.select(-1); else if ((e.key === '+' || e.key === '=') && this.sel >= 0) this.edit((i) => (i.s = clamp(i.s * 1.08, 0.35, 3))); else if (e.key === '-' && this.sel >= 0) this.edit((i) => (i.s = clamp(i.s / 1.08, 0.35, 3)));
  }
  backdrop(w, h) { const b = document.createElement('canvas'); b.width = w; b.height = h; const c = b.getContext('2d'), k = w / W, s = SKIES[this.sky]; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = s[1]; c.fillRect(0, 0, W, H); s[3](c); floor(c, s[4], s[2]); P.addGrain(c, w, h); P.lampLight(c, w, h); return b; }
  paint(c, w, h, plain) {
    const k = w / W; c.setTransform(1, 0, 0, 1, 0, 0); if (!plain) { if (!this.back) this.back = this.backdrop(w, h); c.drawImage(this.back, 0, 0); } else c.drawImage(this.backdrop(w, h), 0, 0);
    this.items.forEach((it, i) => { const b = bitmap(it.t, it.c), on = !plain && i === this.sel, l = on ? this.lift : 0, s = it.s * (1 + l * 0.05); c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.translate(it.x, it.y - l * 10); c.rotate(it.r + (on ? this.swing || 0 : 0)); c.scale(s * it.f, s); c.shadowColor = 'rgba(20,10,60,.4)'; c.shadowBlur = (9 + l * 26) * k; c.shadowOffsetX = (3 + l * 10) * k; c.shadowOffsetY = (6 + l * 26) * k; c.imageSmoothingQuality = 'high'; c.drawImage(b.cv, -b.w / 2, -b.h / 2, b.w, b.h); c.restore(); });
  }
  draw() {
    const { c, cv } = this; if (!cv.width) return; this.paint(c, cv.width, cv.height);
    const it = this.items[this.sel]; if (!it || this.quiet) return; const k = cv.width / W, b = bitmap(it.t, it.c), u = W / cv.clientWidth, h = this.handle(it);
    c.setTransform(k, 0, 0, k, 0, 0); c.save(); c.translate(it.x, it.y); c.rotate(it.r); c.lineWidth = 2 * u; c.setLineDash([7 * u, 6 * u]); const bw = b.w * it.s + 16, bh = b.h * it.s + 16; c.strokeStyle = 'rgba(29,27,76,.55)'; c.strokeRect(-bw / 2 + u, -bh / 2 + u, bw, bh); c.strokeStyle = '#fff'; c.strokeRect(-bw / 2, -bh / 2, bw, bh); c.restore();
    c.fillStyle = '#ef3f74'; c.strokeStyle = '#fff'; c.lineWidth = 3 * u; c.beginPath(); c.arc(h.x, h.y, 12 * u, 0, 7); c.fill(); c.stroke();
  }
  png(w = 2400) { const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round((w * H) / W); this.paint(cv.getContext('2d'), cv.width, cv.height, true); return new Promise((r) => cv.toBlob(r, 'image/png')); }
}

/* ready-made scenes to start from */
const I = (t, x, y, s, c = 0, f = 1, r = 0) => ({ t, x, y, s, c, f, r });
export const STARTS = {
  river: { name: 'Quiet river', sky: 'dawn', items: [I('palace', 800, 590, 0.85), I('palm', 250, 560, 1.15), I('palm', 1370, 560, 1.1, 0, -1), I('cloud', 420, 190, 1), I('cloud', 1230, 130, 1.2, 1), I('boat', 470, 690, 0.95), I('boat', 1180, 750, 0.72, 1, -1), I('reeds', 120, 890, 1.4), I('egret', 1420, 830, 1.5, 0, -1), I('lotus', 760, 920, 1.5), I('bird', 900, 170, 0.8, 1)] },
  street: { name: 'Busy street', sky: 'morning', items: [I('sun', 300, 170, 0.9), I('house', 190, 560, 1.35, 1), I('domed', 450, 560, 1.4), I('house', 720, 590, 1.2, 2), I('house', 980, 550, 1.4), I('domed', 1240, 580, 1.25, 1), I('house', 1460, 560, 1.35, 3), I('bunting', 860, 330, 1.6), I('rickshaw', 380, 800, 1.35), I('cng', 840, 850, 1.2), I('rainy', 1180, 780, 1.2, 1), I('cat', 1440, 860, 1.1)] },
  roof: { name: 'Roof party', sky: 'night', items: [I('moon', 1180, 220, 1.4), I('cloud', 420, 260, 1.1, 3), I('domed', 260, 590, 1.5, 2), I('house', 560, 640, 1.3, 3), I('domed', 1320, 610, 1.5, 2), I('house', 1010, 660, 1.25, 3), I('lamp', 640, 320, 1.1), I('lamp', 780, 350, 1.1, 1), I('lamp', 920, 320, 1.1), I('cat', 780, 780, 1.9), I('banana', 130, 860, 1.2, 1), I('lotus', 1180, 920, 1.5, 2)] },
  wild: { name: 'Tiger’s garden', sky: 'dusk', items: [I('mangrove', 260, 560, 1.4, 1), I('mangrove', 1340, 560, 1.5, 1), I('mangrove', 560, 540, 1.1), I('mangrove', 1080, 530, 1.15), I('tiger', 800, 740, 1.8), I('banana', 130, 830, 1.4), I('reeds', 1440, 880, 1.5), I('egret', 420, 850, 1.3), I('lotus', 1140, 920, 1.6, 1), I('bird', 720, 180, 0.9, 1), I('bird', 880, 130, 0.7, 1)] }
};
export function surprise() {
  const r = Math.random, pick = (a) => a[Math.floor(r() * a.length)], col = (t) => Math.floor(r() * PIECES[t][3].length), items = [], put = (t, x, y, k = 1) => items.push(I(t, x, y, PIECES[t][4] * k * (0.85 + r() * 0.3), col(t), r() < 0.5 ? 1 : -1));
  const sky = pick(['dawn', 'morning', 'noon', 'dusk', 'night']); put(sky === 'night' ? 'moon' : 'sun', 250 + r() * 1100, 170); [1, 2].forEach((i) => put('cloud', i * 520 + r() * 200, 130 + r() * 130, 0.8));
  const back = pick([['house', 'domed'], ['palm', 'tree'], ['mangrove'], ['hut', 'palm', 'tree']]); for (let i = 0; i < 5; i++) put(pick(back), 170 + i * 315 + r() * 60, 560 + r() * 40, 0.95);
  put(pick(['tiger', 'rickshaw', 'cat', 'boat', 'cng']), 620 + r() * 360, 770, 1.1); [200, 1330].forEach((x) => put(pick(['person', 'picker', 'egret', 'rainy']), x + r() * 120, 800, 0.9)); [0, 1, 2].forEach((i) => put(pick(['reeds', 'lotus', 'banana', 'mango', 'books']), 260 + i * 500 + r() * 120, 905, 0.8)); put(pick(['kite', 'bird', 'lamp']), 300 + r() * 1000, 260, 0.8);
  return { sky, items };
}
