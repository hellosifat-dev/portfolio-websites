// Process chapter: five working drawings, drawn in pencil on a 2D canvas, hung on
// wires in the studio. Each sheet stands for one stage of how an object gets made.
import * as THREE from '../vendor/three.min.js';
import { mulberry, canvas, texture } from './util.js';

const INK = '#2b2f35';
const BLUE = '#3a3fd4';
const NOTE = '"Newsreader", Georgia, serif';

function pencilKit(g, seed) {
  const rng = mulberry(seed);
  const k = {
    rng,
    path(pts, { w = 2.2, a = 0.8, j = 1.1, passes = 2, color = INK, dash = null } = {}) {
      g.save();
      g.strokeStyle = color;
      g.lineCap = 'round'; g.lineJoin = 'round';
      if (dash) g.setLineDash(dash);
      for (let p = 0; p < passes; p++) {
        g.globalAlpha = a * (0.55 + 0.45 * rng());
        g.lineWidth = w * (0.7 + 0.5 * rng());
        g.beginPath();
        pts.forEach(([x, y], i) => {
          const jx = (rng() - 0.5) * j, jy = (rng() - 0.5) * j;
          i ? g.lineTo(x + jx, y + jy) : g.moveTo(x + jx, y + jy);
        });
        g.stroke();
      }
      g.restore();
    },
    line(x1, y1, x2, y2, o = {}) {
      const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 40));
      const bow = (rng() - 0.5) * 3;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const b = Math.sin(t * Math.PI) * bow;
        pts.push([x1 + (x2 - x1) * t - (y2 - y1) / Math.hypot(x2 - x1, y2 - y1 || 1) * b, y1 + (y2 - y1) * t + (x2 - x1) / Math.hypot(x2 - x1 || 1, y2 - y1) * b]);
      }
      k.path(pts, o);
    },
    ellipse(cx, cy, rx, ry, rot = 0, o = {}, from = 0, to = Math.PI * 2.04) {
      const pts = [];
      const n = 64;
      const wob = rng() * 6.28;
      for (let i = 0; i <= n; i++) {
        const t = from + (to - from) * (i / n);
        const r = 1 + Math.sin(t * 3 + wob) * 0.008;
        const x = Math.cos(t) * rx * r, y = Math.sin(t) * ry * r;
        pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
      }
      k.path(pts, o);
    },
    hatch(x, y, w, h, angle, gap, o = {}, clip) {
      g.save();
      if (clip) { g.beginPath(); clip(g); g.clip(); }
      const d = Math.hypot(w, h);
      const ca = Math.cos(angle), sa = Math.sin(angle);
      for (let s = -d; s < d; s += gap * (0.8 + rng() * 0.4)) {
        const cx = x + w / 2 + -sa * s, cy = y + h / 2 + ca * s;
        k.line(cx - ca * d, cy - sa * d, cx + ca * d, cy + sa * d, { w: 1.2, a: 0.42, passes: 1, ...o });
      }
      g.restore();
    },
    note(text, x, y, { size = 34, rot = -0.03, color = INK, align = 'left', italic = true } = {}) {
      g.save();
      g.translate(x, y); g.rotate(rot);
      g.font = `${italic ? 'italic ' : ''}300 ${size}px ${NOTE}`;
      g.fillStyle = color; g.globalAlpha = 0.86; g.textAlign = align;
      g.fillText(text, 0, 0);
      g.restore();
    },
    arrow(x1, y1, x2, y2, o = {}) {
      k.line(x1, y1, x2, y2, o);
      const a = Math.atan2(y2 - y1, x2 - x1);
      k.path([[x2 - Math.cos(a - 0.4) * 16, y2 - Math.sin(a - 0.4) * 16], [x2, y2], [x2 - Math.cos(a + 0.4) * 16, y2 - Math.sin(a + 0.4) * 16]], o);
    },
    dim(x1, y1, x2, y2, label, o = {}) {
      k.arrow((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, { w: 1.4, ...o });
      k.arrow((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, { w: 1.4, ...o });
      if (label) k.note(label, (x1 + x2) / 2 + 10, (y1 + y2) / 2 - 12, { size: 28, rot: 0, color: BLUE });
    },
  };
  return k;
}

function paper(g, W, H, seed, grid) {
  const rng = mulberry(seed + 99);
  g.fillStyle = '#f7f5f0';
  g.fillRect(0, 0, W, H);
  if (grid) {
    g.fillStyle = 'rgba(58, 98, 160, 0.16)';
    for (let x = 30; x < W; x += 30) for (let y = 30; y < H; y += 30) g.fillRect(x - 1, y - 1, 2, 2);
  }
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(80, 70, 55, ${0.018 + rng() * 0.03})`;
    g.fillRect(rng() * W, rng() * H, 1 + rng() * 1.5, 1 + rng() * 1.5);
  }
  // a soft edge shading so the sheet reads as paper under light
  const grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, 'rgba(255,255,255,0.0)');
  grd.addColorStop(1, 'rgba(120,110,90,0.06)');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
}

const DRAW = [
  // 1 Listening: a kitchen plan seen from above, with the light it needs.
  (g, k, W, H) => {
    k.note('Listening', 70, 110, { size: 52 });
    k.note('the Nørrebro kitchen, visit 2', 72, 160, { size: 28, color: '#5a6268' });
    const x = 130, y = 260, w = 640, h = 640;
    k.path([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], { w: 4.2, a: 0.85 });
    k.path([[x + 14, y + 14], [x + w - 14, y + 14], [x + w - 14, y + h - 14], [x + 14, y + h - 14], [x + 14, y + 14]], { w: 1.5, a: 0.5 });
    k.line(x + w - 230, y, x + w - 90, y, { w: 7, a: 0.9, color: '#f7f5f0', passes: 1 });
    k.ellipse(x + w - 90, y, 140, 140, 0, { w: 1.4, a: 0.5, dash: [8, 8] }, Math.PI / 2, Math.PI);
    k.ellipse(x + w / 2, y + h / 2 + 30, 150, 150, 0, { w: 2.6 });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      const cx = x + w / 2 + Math.cos(a) * 215, cy = y + h / 2 + 30 + Math.sin(a) * 215;
      k.path([[cx - 38, cy - 30], [cx + 38, cy - 30], [cx + 38, cy + 30], [cx - 38, cy + 30], [cx - 38, cy - 30]], { w: 2 });
    }
    k.ellipse(x + w / 2, y + h / 2 + 30, 250, 250, 0, { w: 1.6, a: 0.55, dash: [4, 10], color: BLUE });
    k.line(x + w / 2 - 22, y + h / 2 + 8, x + w / 2 + 22, y + h / 2 + 52, { color: BLUE, w: 2.4 });
    k.line(x + w / 2 + 22, y + h / 2 + 8, x + w / 2 - 22, y + h / 2 + 52, { color: BLUE, w: 2.4 });
    k.hatch(x, y + h - 140, 140, 140, 0.8, 16, {}, c => c.rect(x + 14, y + h - 130, 120, 116));
    k.note('pendant over the table', x + w / 2 + 70, y + h / 2 - 110, { color: BLUE, size: 30 });
    k.arrow(x + w / 2 + 120, y + h / 2 - 98, x + w / 2 + 26, y + h / 2 + 14, { color: BLUE, w: 1.6 });
    k.note('2.4 m to the ceiling', 130, y + h + 90, { size: 32 });
    k.note('eye height seated, 1.2 m', 130, y + h + 140, { size: 32 });
    k.note('north light, mornings only', 470, y + h + 200, { size: 30, color: '#5a6268' });
  },
  // 2 Sketch and foam: the twisted ring drawn again and again.
  (g, k, W, H) => {
    k.note('Sketch and foam', 70, 110, { size: 52 });
    const cx = W / 2 + 10, cy = 470;
    k.line(cx - 330, cy, cx + 330, cy, { w: 1, a: 0.35, dash: [10, 12] });
    k.line(cx, cy - 300, cx, cy + 300, { w: 1, a: 0.35, dash: [10, 12] });
    k.ellipse(cx, cy, 300, 230, -0.25, { w: 3.2 });
    k.ellipse(cx, cy, 300, 230, -0.25, { w: 1.4, a: 0.5 });
    k.ellipse(cx + 8, cy + 4, 140, 96, -0.4, { w: 3 });
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      const px = cx + Math.cos(a) * 222 * Math.cos(-0.25) - Math.sin(a) * 165 * Math.sin(-0.25);
      const py = cy + Math.cos(a) * 222 * Math.sin(-0.25) + Math.sin(a) * 165 * Math.cos(-0.25);
      k.ellipse(px, py, 78, 30, a * 1.5 + 0.3, { w: 1.6, a: 0.55 });
    }
    k.hatch(cx - 300, cy + 40, 600, 220, -0.9, 13, {}, c => { c.ellipse(cx, cy, 300, 230, -0.25, 0.15, Math.PI - 0.6); c.ellipse(cx + 8, cy + 4, 140, 96, -0.4, Math.PI - 0.4, 0.2, true); });
    k.note('three half turns', cx + 150, cy - 270, { color: BLUE, size: 32 });
    k.arrow(cx + 170, cy - 255, cx + 110, cy - 205, { color: BLUE, w: 1.5 });
    const ty = 900;
    [[200, 0.1], [450, -0.5], [700, 0.35]].forEach(([tx, r], i) => {
      k.ellipse(tx, ty, 95, 64, r, { w: 2.2 });
      k.ellipse(tx + 4, ty + 2, 44 + i * 6, 26 + i * 4, r - 0.2, { w: 2 });
    });
    k.note('softer section?', 120, 1030, { size: 32 });
    k.note('foam, 1 : 1', 560, 1030, { size: 32 });
    k.path([[530, 1040], [700, 1046]], { w: 1.6, a: 0.6 });
  },
  // 3 Material studies: four swatches, four textures.
  (g, k, W, H) => {
    k.note('Material studies', 70, 110, { size: 52 });
    const cells = [[250, 380, 'etched glass'], [640, 380, 'celadon glaze'], [250, 790, 'brushed aluminium'], [640, 790, 'dichroic film']];
    cells.forEach(([x, y, label], i) => {
      const r = 150;
      k.ellipse(x, y, r, r, 0, { w: 2.8 });
      const clip = c => c.arc(x, y, r - 4, 0, Math.PI * 2);
      if (i === 0) { k.ellipse(x - 40, y - 50, 70, 40, -0.6, { w: 1.4, a: 0.45 }, 3.4, 4.6); k.ellipse(x + 30, y + 40, 90, 60, -0.6, { w: 1.4, a: 0.35 }, 0.1, 1.2); for (let s = 0; s < 260; s++) { const a = k.rng() * 6.28, d = Math.sqrt(k.rng()) * (r - 10); g.fillStyle = 'rgba(43,47,53,.35)'; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6, 1.6); } }
      if (i === 1) { k.hatch(x - r, y - r, r * 2, r * 2, 0.5, 18, { a: 0.3 }, clip); for (let s = 0; s < 9; s++) { const a = k.rng() * 6.28, d = k.rng() * r * 0.8; k.line(x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * d + 30 * (k.rng() - 0.5), y + Math.sin(a) * d + 30 * (k.rng() - 0.5), { w: 1.2, a: 0.5 }); } }
      if (i === 2) k.hatch(x - r, y - r, r * 2, r * 2, -0.05, 7, { a: 0.4, j: 0.4 }, clip);
      if (i === 3) for (let s = 1; s < 6; s++) k.ellipse(x - 30, y + 20, s * 32, s * 28, 0.4, { w: 1.4, a: 0.45, color: s % 2 ? BLUE : INK }, 3.6, 5.8);
      k.note(label, x - r + 10, y + r + 54, { size: 32 });
    });
    k.note('same form, four times', 330, 1110, { size: 30, color: BLUE });
  },
  // 4 Prototype with makers: a section through the Nimbus shade, with dimensions.
  (g, k, W, H) => {
    k.note('Prototype with makers', 70, 110, { size: 52 });
    const cx = 450, top = 280;
    k.line(cx, top - 60, cx, 900, { w: 1, a: 0.5, dash: [16, 8, 3, 8] });
    const prof = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24; prof.push([cx + 40 + Math.sin(t * Math.PI / 2) * 300, top + 40 + Math.pow(t, 1.4) * 520]); }
    const inner = prof.map(([x, y], i) => [x - 18 * (1 - i / 30), y + 6]);
    k.path(prof, { w: 3.2 });
    k.path(inner, { w: 1.8, a: 0.7 });
    k.path(prof.map(([x, y]) => [2 * cx - x, y]), { w: 3.2 });
    k.path(inner.map(([x, y]) => [2 * cx - x, y]), { w: 1.8, a: 0.7 });
    k.path([[cx - 40, top + 40], [cx - 40, top], [cx + 40, top], [cx + 40, top + 40]], { w: 2.6 });
    k.hatch(cx + 40, top, 330, 580, 0.78, 10, { a: 0.5 }, c => { c.moveTo(prof[0][0], prof[0][1]); prof.forEach(([x, y]) => c.lineTo(x, y)); inner.slice().reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); });
    k.dim(cx - 340, 880, cx + 340, 880, 'Ø 420');
    k.dim(cx + 380, top + 40, cx + 380, top + 560, '');
    k.note('260', cx + 396, top + 320, { size: 28, rot: -Math.PI / 2, color: BLUE });
    k.note('4 mm wall, etched inside', 540, 230, { size: 30, color: BLUE });
    k.arrow(600, 240, cx + 300, top + 380, { color: BLUE, w: 1.4 });
    k.note('canopy 48', 140, 250, { size: 30 });
    k.note('check with Henrik at the', 120, 1010, { size: 30 });
    k.note('furnace before Friday', 120, 1052, { size: 30 });
  },
  // 5 Production and care: an exploded view for the repair guide.
  (g, k, W, H) => {
    k.note('Production and care', 70, 110, { size: 52 });
    const cx = 420;
    k.line(cx, 200, cx, 1000, { w: 1, a: 0.45, dash: [14, 10] });
    const parts = [[300, 220, 50], [430, 190, 38], [560, 160, 26], [700, 230, 44], [860, 120, 22]];
    parts.forEach(([y, rx, ry], i) => {
      k.ellipse(cx, y, rx, ry, 0, { w: 2.6 });
      k.ellipse(cx, y + 18, rx, ry, 0, { w: 1.6, a: 0.6 }, 0.05, Math.PI - 0.05);
      k.line(cx - rx, y, cx - rx, y + 18, { w: 1.6 });
      k.line(cx + rx, y, cx + rx, y + 18, { w: 1.6 });
      const lx = cx + rx + 60;
      k.line(cx + rx * 0.7, y + 4, lx + 70, y - 30, { w: 1.2, a: 0.6 });
      k.ellipse(lx + 96, y - 34, 24, 24, 0, { w: 1.8, color: BLUE });
      k.note(String(i + 1), lx + 87, y - 22, { size: 30, rot: 0, color: BLUE, italic: false });
    });
    k.path([[170, 940], [330, 870]], { w: 6, a: 0.85 });
    k.path([[330, 870], [420, 830]], { w: 2.4 });
    k.note('four screws, no glue', 470, 960, { size: 34 });
    k.note('spare parts for ten years', 470, 1010, { size: 30, color: '#5a6268' });
  },
];

export function createSketches(scene, { small }) {
  const W = small ? 600 : 900, H = small ? 800 : 1200;
  const S = W / 900;
  const group = new THREE.Group();
  scene.add(group);
  const sheets = [];
  const backMat = new THREE.MeshStandardMaterial({ color: '#efece6', roughness: 0.95 });
  const wireMat = new THREE.MeshStandardMaterial({ color: '#30353b', roughness: 0.4, metalness: 0.6 });
  const clipMat = new THREE.MeshStandardMaterial({ color: '#1d2024', roughness: 0.3, metalness: 0.8 });
  const sw = 1.5, sh = 2.0;
  const geo = new THREE.PlaneGeometry(sw, sh, 16, 1);
  { // a gentle curl, as paper hangs
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, -x * x * 0.06); }
    geo.computeVertexNormals();
  }
  const wireGeo = new THREE.CylinderGeometry(0.006, 0.006, 12, 6);
  const clipGeo = new THREE.BoxGeometry(0.1, 0.07, 0.04);

  DRAW.forEach((draw, i) => {
    const c = canvas(W, H);
    const g = c.getContext('2d');
    g.scale(S, S);
    paper(g, 900, 1200, i, i >= 3);
    draw(g, pencilKit(g, 11 + i * 17), 900, 1200);
    const map = texture(c, { aniso: 8 });
    const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.88 }));
    const back = new THREE.Mesh(geo, backMat);
    back.rotation.y = Math.PI;
    back.position.z = -0.004;
    front.castShadow = true; front.receiveShadow = true;
    const holder = new THREE.Group();
    holder.add(front, back);
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(wireGeo, wireMat);
      w.position.set(sx * (sw / 2 - 0.12), sh / 2 + 6, 0);
      const cl = new THREE.Mesh(clipGeo, clipMat);
      cl.position.set(sx * (sw / 2 - 0.12), sh / 2 - 0.01, 0.01);
      holder.add(w, cl);
    }
    const x = i % 2 === 0 ? -1.6 : 1.6;
    const z = 12.2 - i * 2.4;
    const base = new THREE.Vector3(x, 1.95, z);
    holder.position.copy(base);
    holder.rotation.y = -x * 0.1;
    group.add(holder);
    sheets.push({ holder, base, ph: i * 1.7, center: base.clone() });
  });

  function update(drops, time, still) {
    let any = false;
    sheets.forEach((s, i) => {
      const d = drops[i];
      s.holder.visible = d > 0.001;
      if (d > 0.001) any = true;
      s.holder.position.y = s.base.y + (1 - d) * 9;
      const sway = still ? 0 : 1;
      s.holder.rotation.z = Math.sin(time * 0.6 + s.ph) * 0.012 * sway + (1 - d) * 0.08;
      s.holder.rotation.y = -s.base.x * 0.1 + Math.sin(time * 0.37 + s.ph) * 0.05 * sway;
    });
    group.visible = any;
  }
  return { group, sheets, update };
}
