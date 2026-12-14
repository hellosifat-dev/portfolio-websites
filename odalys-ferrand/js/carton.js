// A real folding carton: one printed sheet with hinges. The same net is folded in 3D, painted on a canvas and saved as a cutting line.
import * as THREE from '../vendor/three.min.js';
const { PI, sin, max, min } = Math, part = (t, a, b) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

/** The flat net. Everything in the same unit as L, W and H: front width, depth, front height. */
export function net(L, W, H) {
  const g = min(0.16 * H, W * 0.8, 0.3 * L + 1e-6), t = min(W * 0.62, H * 0.22), f = W * 0.82, x0 = g, y0 = t + W, X = { left: x0, front: x0 + W, right: x0 + W + L, back: x0 + 2 * W + L };
  return { w: x0 + 2 * W + 2 * L, h: 2 * (t + W) + H, g, t, f, P: { glue: [0, y0, g, H], left: [X.left, y0, W, H], front: [X.front, y0, L, H], right: [X.right, y0, W, H], back: [X.back, y0, L, H], top: [X.front, t, L, W], tuckT: [X.front, 0, L, t], bottom: [X.front, y0 + H, L, W], tuckB: [X.front, y0 + H + W, L, t], dLT: [X.left, y0 - f, W, f], dRT: [X.right, y0 - f, W, f], dLB: [X.left, y0 + H, W, f], dRB: [X.right, y0 + H, W, f] } };
}
/** Cutting and folding lines as an SVG file, sizes in millimetres. */
export function dieline(L, W, H, name = 'box') {
  const n = net(L, W, H), P = n.P, m = 10, c = [], f = [], r = (v) => +v.toFixed(2), ln = (a, b, x, y) => `M${r(a)} ${r(b)}L${r(x)} ${r(y)}`; const [lx, y0] = P.left, yb = y0 + H, b = P.back[0] + L, k = min(4, W * 0.12), c1 = n.g * 0.35;
  c.push(`M${r(lx)} ${r(y0)}L0 ${r(y0 + c1)}V${r(yb - c1)}L${r(lx)} ${r(yb)}`, ln(P.back[0], y0, b, y0), ln(b, y0, b, yb), ln(b, yb, P.back[0], yb));
  for (const d of ['dLT', 'dRT']) { const [x, y, w, h] = P[d]; c.push(`M${r(x)} ${r(y0)}L${r(x + k)} ${r(y)}H${r(x + w - k)}L${r(x + w)} ${r(y0)}`); f.push(ln(x, y0, x + w, y0)); void h; } for (const d of ['dLB', 'dRB']) { const [x, , w, h] = P[d]; c.push(`M${r(x)} ${r(yb)}L${r(x + k)} ${r(yb + h)}H${r(x + w - k)}L${r(x + w)} ${r(yb)}`); f.push(ln(x, yb, x + w, yb)); }
  const [fx, , fw] = P.front, q = n.t * 0.45; c.push(`M${r(fx)} ${r(y0)}V${r(n.t)}V${r(q)}Q${r(fx)} 0 ${r(fx + q)} 0H${r(fx + fw - q)}Q${r(fx + fw)} 0 ${r(fx + fw)} ${r(q)}V${r(y0)}`, `M${r(fx)} ${r(yb)}V${r(n.h - q)}Q${r(fx)} ${r(n.h)} ${r(fx + q)} ${r(n.h)}H${r(fx + fw - q)}Q${r(fx + fw)} ${r(n.h)} ${r(fx + fw)} ${r(n.h - q)}V${r(yb)}`);
  f.push(ln(fx, y0, fx + fw, y0), ln(fx, n.t, fx + fw, n.t), ln(fx, yb, fx + fw, yb), ln(fx, yb + W, fx + fw, yb + W)); for (const p of ['left', 'front', 'right', 'back']) f.push(ln(P[p][0], y0, P[p][0], yb));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r(n.w + 2 * m)}mm" height="${r(n.h + 2 * m + 8)}mm" viewBox="${-m} ${-m} ${r(n.w + 2 * m)} ${r(n.h + 2 * m + 8)}"><title>${name}, ${L} x ${W} x ${H} mm</title><g fill="none" stroke-width=".35"><path id="cut" stroke="#e4002b" d="${c.join('')}"/><path id="fold" stroke="#0057ff" stroke-dasharray="3 2" d="${f.join('')}"/></g><text x="0" y="${r(n.h + 8)}" font-family="sans-serif" font-size="4">Front ${L} mm wide, ${H} mm high, ${W} mm deep. Red: cut. Blue, dashed: fold. Print at 100 %.</text></svg>`;
}

/* ---------- patterns anyone can put on a box ---------- */
export const PATTERNS = {
  waves(x, w, h, s, [, b, c]) { x.lineWidth = s * 0.3; for (let y = -s, i = 0; y < h + s; y += s * 0.72, i++) { x.strokeStyle = i % 2 ? b : c; x.beginPath(); for (let u = -s; u < w + s; u += 4) x.lineTo(u, y + sin((u / s) * PI * 1.1) * s * 0.26); x.stroke(); } },
  fish(x, w, h, s, [, b, c]) { for (let r = 0, y = s * 0.5; y < h + s; y += s * 0.86, r++) for (let u = r % 2 ? 0 : -s * 0.8, i = 0; u < w + s; u += s * 1.6, i++) { x.save(); x.translate(u, y); x.scale(r % 2 ? -s / 150 : s / 150, s / 150); x.fillStyle = (r + i) % 2 ? b : c; x.fill(new Path2D('M-100 0C-70-34-10-36 46-6L86-30C78-8 78 8 86 30L46 6C-10 36-70 34-100 0Z')); x.restore(); } },
  moons(x, w, h, s, [a, b, c]) { for (let r = 0, y = s * 0.5; y < h + s; y += s, r++) for (let u = s * 0.5, i = 0; u < w + s; u += s, i++) { const k = ((i + r) % 5) - 2; x.fillStyle = (i + r) % 2 ? b : c; x.beginPath(); x.arc(u, y, s * 0.32, 0, 7); x.fill(); if (k) { x.fillStyle = a; x.beginPath(); x.arc(u + k * s * 0.15, y, s * 0.31, 0, 7); x.fill(); } } },
  suns(x, w, h, s, [, b, c]) { const z = s * 1.15; for (let r = 0, y = z * 0.5; y < h + z; y += z, r++) for (let u = r % 2 ? 0 : z * 0.5, i = 0; u < w + z; u += z, i++) { x.save(); x.translate(u, y); x.fillStyle = (r + i) % 2 ? b : c; for (let k = 0; k < 12; k++) { x.rotate(PI / 6); x.beginPath(); x.moveTo(-s * 0.07, -s * 0.26); x.lineTo(0, -s * 0.48); x.lineTo(s * 0.07, -s * 0.26); x.fill(); } x.beginPath(); x.arc(0, 0, s * 0.24, 0, 7); x.fill(); x.restore(); } },
  awning(x, w, h, s, [, b, c]) { const n = Math.round(w / (s * 0.62)) || 1, z = w / n; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : c; x.fillRect(i * z, 0, z + 1, h); } },
  roofs(x, w, h, s, [, b, c]) { for (let r = 0, y = 0; y < h + s; y += s * 0.62, r++) for (let u = r % 2 ? -s * 0.5 : 0, i = 0; u < w + s; u += s, i++) { x.fillStyle = (r + i) % 2 ? b : c; x.beginPath(); x.moveTo(u, y + s * 0.5); x.lineTo(u + s / 2, y); x.lineTo(u + s, y + s * 0.5); x.lineTo(u + s, y + s * 1.2); x.lineTo(u, y + s * 1.2); x.fill(); } },
};
export const INKS = [['Sardine', '#1747d1', '#ffb7d5', '#ffd23f'], ['Match', '#ff4b1f', '#ffd23f', '#fff3e0'], ['Midnight', '#2a1463', '#ffe2a8', '#ff5d8f'], ['Lemonade', '#fffbe6', '#0b7cff', '#ffd400'], ['Rosa', '#ff8fb8', '#d3001f', '#ffe08a'], ['Garden', '#128a4b', '#c9f2cf', '#ffb800']];

/** Paint the whole net on one canvas: pattern everywhere, name on front, back and one side. */
export function paint(cv, L, W, H, { pattern = 'fish', inks = INKS[0], name = 'Odalys' } = {}, px = 1500) {
  const n = net(L, W, H), k = px / max(n.w, n.h); cv.width = Math.round(n.w * k); cv.height = Math.round(n.h * k); const x = cv.getContext('2d'), [, a, b, c] = inks; x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = a; x.fillRect(0, 0, n.w, n.h); const s = min(L, H) * 0.3; PATTERNS[pattern](x, n.w, n.h, s, [a, b, c]);
  const text = (t, w, h) => { x.font = '100px Caprasimo, serif'; const m = x.measureText(t).width || 1; let f = min((w / m) * 100, h); x.font = `${f}px Caprasimo, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; return f; }; const words = (name.trim() || 'Your name').split(/\s+/).slice(0, 2);
  for (const p of ['front', 'back']) { const [u, v, w, h] = n.P[p]; x.save(); x.translate(u + w / 2, v + h / 2); let f = min(...words.map((t) => text(t, w * 0.74, h * 0.3))); const bh = f * 1.02 * words.length + f * 0.5; x.fillStyle = c; x.beginPath(); x.roundRect(-w * 0.45, -bh / 2, w * 0.9, bh, min(w, h) * 0.07); x.fill(); x.fillStyle = a === '#fffbe6' ? '#04357a' : a; x.font = `${f}px Caprasimo, serif`; words.forEach((t, i) => x.fillText(t, 0, (i - (words.length - 1) / 2) * f * 1.02 + f * 0.02)); x.restore(); }
  for (const p of ['left', 'right']) { const [u, v, w, h] = n.P[p]; x.save(); x.translate(u + w / 2, v + h / 2); x.rotate(-PI / 2); const t = words.join(' '), f = min(text(t, h * 0.74, w * 0.5), w * 0.5); x.font = `${f}px Caprasimo, serif`; const m = x.measureText(t).width; x.fillStyle = c; x.beginPath(); x.roundRect(-m / 2 - f * 0.4, -f * 0.75, m + f * 0.8, f * 1.5, f * 0.3); x.fill(); x.fillStyle = a === '#fffbe6' ? '#04357a' : a; x.fillText(t, 0, f * 0.03); x.restore(); }
  return n;
}

export class Carton {
  constructor(L, W, H, look) { this.g = new THREE.Group(); this.root = new THREE.Group(); this.g.add(this.root); this.cv = document.createElement('canvas'); this.look = { ...look }; this.t = 0; this.tex = null; this.make(L, W, H); }
  make(L, W, H) {
    Object.assign(this, { L, W, H }); this.root.clear(); this.paint(); const n = (this.n = net(L, W, H)), front = new THREE.MeshLambertMaterial({ map: this.tex }), back = new THREE.MeshLambertMaterial({ color: '#e7cfa8', side: THREE.BackSide }); this.mats = [front, back];
    const panel = (key, ox, oz, shape) => { const [x, y, w, h] = n.P[key], g = new THREE.Group(), k = { dust: min(W * 0.12, 0.08), tuck: 0.03 }[shape] || 0, pts = shape === 'up' || shape === 'dustT' ? null : null; void pts; void k; const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (x + uv.getX(i) * w) / n.w, 1 - (y + (1 - uv.getY(i)) * h) / n.h); geo.rotateX(-PI / 2); for (const m of [front, back]) { const o = new THREE.Mesh(geo, m); o.position.set(ox, 0, oz); o.castShadow = m === front; o.receiveShadow = true; g.add(o); } return g; };
    const F = panel('front', 0, 0), J = (this.J = {}); const join = (parent, key, px, pz, ox, oz) => { const g = panel(key, ox, oz); g.position.set(px, 0, pz); parent.add(g); J[key] = g; return g; };
    const R = join(F, 'right', L / 2, 0, W / 2, 0), B = join(R, 'back', W, 0, L / 2, 0), Lf = join(F, 'left', -L / 2, 0, -W / 2, 0); join(Lf, 'glue', -W, 0, -n.g / 2, 0); void B; const T = join(F, 'top', 0, -H / 2, 0, -W / 2), Bt = join(F, 'bottom', 0, H / 2, 0, W / 2); join(T, 'tuckT', 0, -W, 0, -n.t / 2); join(Bt, 'tuckB', 0, W, 0, n.t / 2); join(Lf, 'dLT', -W / 2, -H / 2, 0, -n.f / 2); join(R, 'dRT', W / 2, -H / 2, 0, -n.f / 2); join(Lf, 'dLB', -W / 2, H / 2, 0, n.f / 2); join(R, 'dRB', W / 2, H / 2, 0, n.f / 2); this.root.add(F); this.F = F; this.fold(this.t);
  }
  paint() { paint(this.cv, this.L, this.W, this.H, this.look); if (this.tex) this.tex.dispose(); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; if (this.mats) { this.mats[0].map = this.tex; this.mats[0].needsUpdate = true; } }
  dress(look) { Object.assign(this.look, look); this.paint(); }
  fold(t) {
    this.t = t; const J = this.J, q = PI / 2, a = part(t, 0, 0.42) * q, b = part(t, 0.06, 0.52) * q, d = part(t, 0.44, 0.66) * q, l = part(t, 0.58, 0.86), k = part(t, 0.74, 0.96); J.right.rotation.z = -a; J.back.rotation.z = -b; J.left.rotation.z = a; J.glue.rotation.z = b * 0.98; J.dLT.rotation.x = J.dRT.rotation.x = -d; J.dLB.rotation.x = J.dRB.rotation.x = d; J.top.rotation.x = -l * q; J.bottom.rotation.x = l * q; J.tuckT.rotation.x = -k * q * 0.99; J.tuckB.rotation.x = k * q * 0.99;
    const { W, L } = this; this.F.position.set((-(1 - part(t, 0, 0.6)) * L) / 2, max(0.012, W * sin(a), W * sin(a) + L * sin(a + b), W * sin(a)) + 0.004, 0);
  }
  get flat() { return [this.n.w, this.n.h]; }
}
