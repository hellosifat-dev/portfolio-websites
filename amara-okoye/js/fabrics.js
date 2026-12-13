// Every cloth on this site is drawn here, thread by thread, on a canvas.
// One repeat is 64 cm wide. paint() returns the colour, a height map for the weave, and holes for lace.
export const REPEAT = 64;
const S = 1024, CM = S / REPEAT;

export const FABRICS = [
  {
    id: 'eleko', name: 'Adire eleko', from: 'Abeokuta', fibre: 'Cotton, natural indigo', gsm: 140, width: 114, price: 24, drape: .55, stiff: .5, rough: .86, sheen: .15,
    text: 'Patterns are painted on with cassava paste and a feather. The cloth goes into the indigo pot up to nine times, then the paste is scraped away and the lines stay white.',
    care: 'Cold hand wash, alone, for the first three washes. Indigo fades kindly.', good: 'Shirts, wrappers, full skirts',
    colours: [['Deep indigo', '#16246b', '#c9d8f2', '#2f4aa8'], ['Third dip', '#3b62b5', '#e6eefc', '#6488cf'], ['Kola brown', '#5a2413', '#f1d3ad', '#8c4522']],
  },
  {
    id: 'oniko', name: 'Adire oniko', from: 'Osogbo', fibre: 'Cotton, natural indigo', gsm: 130, width: 114, price: 21, drape: .6, stiff: .45, rough: .88, sheen: .12,
    text: 'Seeds and pebbles are tied into the cloth with raffia before it is dyed. Every knot leaves a ring, and no two rings match.',
    care: 'Cold hand wash. Dry in shade.', good: 'Kaftans, gathered skirts',
    colours: [['Night indigo', '#141f5c', '#dbe6fb', '#3654b8'], ['Leaf green', '#0f4a38', '#d9efd2', '#2b8262'], ['Camwood red', '#7c1730', '#ffd5cf', '#b43a4f']],
  },
  {
    id: 'asooke', name: 'Aso-oke', from: 'Iseyin', fibre: 'Cotton and silk, hand-woven', gsm: 290, width: 11, price: 46, drape: .25, stiff: .85, rough: .7, sheen: .5,
    text: 'Woven by men on narrow looms in strips eleven centimetres wide, then sewn edge to edge. It holds a shape like no other cloth we use.',
    care: 'Dry clean only. Store rolled.', good: 'Structured bodices, coats, trumpet skirts',
    colours: [['Marigold', '#eca012', '#7c1533', '#fbe2a2'], ['Alaari red', '#a3142c', '#f0b43c', '#4a0a1e'], ['Etu blue', '#131d4c', '#8fb0e8', '#33499d'], ['Lilac', '#a98bd8', '#f4e7ff', '#4c2a80']],
  },
  {
    id: 'akwete', name: 'Akwete', from: 'Akwete, Abia', fibre: 'Cotton and raffia, hand-woven', gsm: 260, width: 120, price: 52, drape: .3, stiff: .8, rough: .82, sheen: .25,
    text: 'Woven by Igbo women on wide upright looms. The motifs are added by hand while the cloth grows, so the weaver can change her mind halfway.',
    care: 'Dry clean only.', good: 'Wrappers, coats, column dresses',
    colours: [['Coral and ink', '#e5492f', '#1f1240', '#ffd9a0'], ['Palm', '#0f6b4b', '#f7d34f', '#e8f4dc'], ['Ivory', '#f2e8d8', '#7a1835', '#e09a1c']],
  },
  {
    id: 'silk', name: 'Silk charmeuse', from: 'Como, finished in Lagos', fibre: 'Silk', gsm: 92, width: 135, price: 68, drape: .95, stiff: .12, rough: .37, sheen: .4,
    text: 'The only cloth we import. We dye it ourselves in small baths, and cut it on the bias so it slides instead of hangs.',
    care: 'Dry clean, or very gentle cold hand wash.', good: 'Slip dresses, bias skirts, linings',
    colours: [['Lagoon', '#05704f', '#0a8f67', '#034a36'], ['Agbalumo', '#ee6320', '#ff8d4b', '#b5400b'], ['Plum', '#5a1a57', '#83307d', '#35093a'], ['Oyster', '#e7dcd9', '#fbf4f1', '#c2b1ae']],
  },
  {
    id: 'lace', name: 'Corded lace', from: 'Lagos Island', fibre: 'Cotton on tulle', gsm: 180, width: 125, price: 74, drape: .5, stiff: .5, rough: .75, sheen: .3, holes: true,
    text: 'Sunday cloth. Petals are outlined in cord by machine, then every edge is cut free by hand so the seams can disappear between flowers.',
    care: 'Dry clean. Keep away from jewellery.', good: 'Iro and buba, overlays, sleeves',
    colours: [['Thanksgiving white', '#fbf7f2', '#ffffff', '#d9cfc8'], ['Butter', '#f7d98a', '#fff0c4', '#cf9f3d'], ['Coral bead', '#ec5a4c', '#ff9587', '#ab2a20']],
  },
  {
    id: 'brocade', name: 'Guinea brocade', from: 'Kano', fibre: 'Cotton damask, hand-beaten', gsm: 165, width: 150, price: 33, drape: .35, stiff: .75, rough: .42, sheen: .35,
    text: 'Starched, folded and beaten with wooden clubs until it shines like paper. It crackles when you walk, and that is the point.',
    care: 'Hand wash, starch, and find somebody with a club.', good: 'Boubous, agbada, full skirts',
    colours: [['Dye-pit blue', '#1d3fb0', '#4a6fe0', '#122a7c'], ['Violet', '#6b2fb3', '#9a62de', '#471b7e'], ['Lime', '#9dbb1a', '#c9e24f', '#6e860a'], ['Rose', '#d8447f', '#f27fa9', '#a32659']],
  },
  {
    id: 'organza', name: 'Silk organza', from: 'Como, finished in Lagos', fibre: 'Silk', gsm: 45, width: 140, price: 58, drape: .3, stiff: .6, rough: .45, sheen: .6, sheer: .62,
    text: 'So light that a whole skirt fits in a fist. We stack two or three colours, and the third colour happens in the air between them.',
    care: 'Dry clean only. Steam, never iron.', good: 'Sleeves, overskirts, boubous',
    colours: [['Harmattan', '#cdb8ea', '#f1e7ff', '#a48bcf'], ['Guava', '#f58d86', '#ffd2cc', '#d15c58'], ['Palm wine', '#eee6bd', '#fffbe2', '#c6b97c']],
  },
];
export const fabric = id => FABRICS.find(f => f.id === id) || FABRICS[0];

const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const cnv = (w = S, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join()})`; };

// A slightly unsteady hand.
function hand(g, pts, w, r, close) {
  g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  pts.forEach(([x, y], i) => { const a = x + (r() - .5) * w * .7, b = y + (r() - .5) * w * .7; i ? g.lineTo(a, b) : g.moveTo(a, b); });
  if (close) g.closePath();
  g.stroke();
}
const arc = (x, y, rad, a0, a1, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * rad, y + Math.sin(a) * rad]; });

const DRAW = {
  eleko(g, [bg, fg, mid], r) {
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { g.globalAlpha = .07; g.fillStyle = r() > .5 ? mid : '#000'; g.beginPath(); g.ellipse(r() * S, r() * S, 20 + r() * 90, 10 + r() * 40, r() * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = g.fillStyle = fg;
    const n = 4, q = S / n, T = Math.PI * 2;
    for (let i = 0; i <= n; i++) { for (const o of [-7, 7]) { hand(g, Array.from({ length: 40 }, (_, k) => [i * q + o, k * S / 39]), 4, r); hand(g, Array.from({ length: 40 }, (_, k) => [k * S / 39, i * q + o]), 4, r); } }
    const motif = [
      (x, y) => { for (let k = 1; k < 8; k++) hand(g, arc(x, y, k * 14, 0, T, 34), 5, r, true); },
      (x, y) => { for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let k = 1; k < 8; k++) hand(g, arc(x + sx * 106, y + sy * 106, k * 14, 0, T / 4).map(([a, b]) => [x + sx * 106 - sx * Math.abs(a - x - sx * 106), y + sy * 106 - sy * Math.abs(b - y - sy * 106)]), 5, r); },
      (x, y) => { for (let k = 0; k < 8; k++) { const a = k * T / 8; g.save(); g.translate(x, y); g.rotate(a); hand(g, [[16, 0], [46, -17], [98, 0], [46, 17]], 5, r, true); hand(g, [[26, 0], [84, 0]], 4, r); g.restore(); } g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); },
      (x, y) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { g.beginPath(); g.arc(x + a * 23 + (r() - .5) * 4, y + b * 23 + (r() - .5) * 4, (a + b) % 2 ? 4 : 7.5, 0, 7); g.fill(); } },
      (x, y) => { for (let k = -5; k <= 5; k++) hand(g, [[x - 104, y + k * 19], [x - 52, y + k * 19 - 24], [x, y + k * 19], [x + 52, y + k * 19 - 24], [x + 104, y + k * 19]].filter(p => Math.abs(p[1] - y) < 108), 5, r); },
      (x, y) => { // a fish, for Yemoja
        for (const s of [-1, 1]) { const Y = y + s * 50; hand(g, [...arc(x - 14, Y + 46, 78, -2.5, -.64), ...arc(x - 14, Y - 46, 78, .64, 2.5)], 5, r, true); hand(g, [[x + 50, Y], [x + 92, Y - 26], [x + 84, Y], [x + 92, Y + 26]], 5, r, true); for (let k = 0; k < 4; k++) hand(g, arc(x - 34 + k * 22, Y, 22, -1, 1, 8), 4, r); g.beginPath(); g.arc(x - 58, Y - 5, 5, 0, 7); g.fill(); }
      },
      (x, y) => { hand(g, Array.from({ length: 90 }, (_, i) => { const a = i * .21, d = 4 + i * 1.12; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), 6, r); },
      (x, y) => { for (let k = 0; k < 6; k++) { const d = 18 + k * 17; hand(g, [[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d]], 5, r, true); } },
    ];
    const order = [0, 4, 2, 7, 5, 3, 1, 6, 2, 6, 0, 4, 1, 7, 5, 3];
    for (let i = 0; i < n * n; i++) motif[order[i]](q * (i % n + .5), q * ((i / n | 0) + .5));
  },
  oniko(g, [bg, fg, mid], r) {
    g.fillStyle = bg; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 200; i++) { g.globalAlpha = .1; g.fillStyle = mid; g.beginPath(); g.arc(r() * S, r() * S, 30 + r() * 70, 0, 7); g.fill(); }
    const q = S / 4;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) for (const big of [1, 0]) {
      const x = (i + (j % 2 ? .5 : 0) + (big ? 0 : .5)) * q, y = (j + (big ? 0 : 0)) * q, R = big ? 94 : 30, rings = big ? 4 : 1;
      for (let k = 0; k < rings; k++) { const rr = R * (1 - k * .24); for (let a = 0; a < 70; a++) { const A = a / 70 * 6.283, l = (big ? 7 : 8) * (.5 + r()); g.globalAlpha = .45 + r() * .55; g.strokeStyle = r() > .25 ? fg : mid; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x + Math.cos(A) * (rr - l), y + Math.sin(A) * (rr - l)); g.lineTo(x + Math.cos(A + .03) * (rr + l), y + Math.sin(A + .03) * (rr + l)); g.stroke(); } }
      g.globalAlpha = .9; g.fillStyle = fg; g.beginPath(); g.arc(x, y, big ? 8 : 5, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  },
  asooke(g, [a, b, c], r, h) {
    const strips = 6, w = S / strips;
    for (let s = 0; s < strips; s++) {
      const x = s * w, kind = s % 3;
      g.fillStyle = kind === 1 ? b : a; g.fillRect(x, 0, w + 1, S);
      const bars = kind === 0 ? [[.12, .05, b], [.2, .02, c], [.46, .08, b], [.49, .02, c], [.78, .02, c], [.83, .05, b]] : kind === 1 ? [[.08, .03, a], [.15, .03, a], [.36, .28, a], [.47, .06, c], [.82, .03, a], [.89, .03, a]] : [[.3, .02, b], [.36, .02, b], [.42, .16, c], [.48, .04, b], [.62, .02, b], [.68, .02, b]];
      for (const [p, q, col] of bars) { g.fillStyle = col; g.fillRect(x + p * w, 0, q * w, S); }
      if (kind === 2) for (let y = 0; y < S; y += 128) { g.fillStyle = b; for (let k = 0; k < 8; k++) g.fillRect(x + w * .5 - (k < 4 ? k + 1 : 8 - k) * 8, y + 30 + k * 8, (k < 4 ? k + 1 : 8 - k) * 16, 7); }
      if (kind === 0) for (let y = 64; y < S; y += 128) { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.fillRect(x + w * .27 + k * 5, y + k * 6, 10, 5); g.fillRect(x + w * .7 - k * 5, y + k * 6, 10, 5); } }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 1, 0, 3, S);
      h.fillStyle = '#000'; h.fillRect(x - 2, 0, 4, S);
    }
    g.globalAlpha = .16; for (let y = 0; y < S; y += 4) { g.fillStyle = r() > .5 ? '#fff' : '#000'; g.fillRect(0, y, S, 2); } g.globalAlpha = 1;
    for (let y = 0; y < S; y += 8) { h.fillStyle = `rgba(255,255,255,${.25 + r() * .3})`; h.fillRect(0, y, S, 4); }
  },
  akwete(g, [a, b, c], r, h) {
    g.fillStyle = a; g.fillRect(0, 0, S, S);
    const u = 16, dia = (x, y, n, col) => { g.fillStyle = col; for (let k = -n; k <= n; k++) g.fillRect(x - (n - Math.abs(k)) * u / 2 - u / 2, y + k * u / 2, (n - Math.abs(k)) * u + u, u / 2 - 1); };
    for (let band = 0; band < 4; band++) {
      const y = band * 256;
      g.fillStyle = b; g.fillRect(0, y, S, 14); g.fillRect(0, y + 118, S, 14); g.fillStyle = c; g.fillRect(0, y + 18, S, 5); g.fillRect(0, y + 109, S, 5);
      if (band % 2) for (let x = 32; x < S; x += 64) { dia(x, y + 66, 3, b); dia(x, y + 66, 1, c); }
      else for (let x = 64; x < S + 64; x += 128) { dia(x, y + 66, 5, b); dia(x, y + 66, 3, c); dia(x, y + 66, 1, a); dia(x - 64, y + 66, 2, c); }
      for (let x = 0; x < S; x += 64) for (let k = 0; k < 8; k++) { g.fillStyle = band % 2 ? c : b; g.fillRect(x + k * 8, y + 168 + (k < 4 ? k : 7 - k) * 12, 8, 12); g.fillRect(x + k * 8, y + 192 + (k < 4 ? k : 7 - k) * 12, 8, 5); }
    }
    g.globalAlpha = .13; for (let y = 0; y < S; y += 3) { g.fillStyle = r() > .5 ? '#fff' : '#000'; g.fillRect(0, y, S, 1.5); } g.globalAlpha = 1;
    for (let y = 0; y < S; y += 8) { h.fillStyle = `rgba(255,255,255,${.25 + r() * .25})`; h.fillRect(0, y, S, 4); }
  },
  silk(g, [a]) { g.fillStyle = a; g.fillRect(0, 0, S, S); },
  organza(g, [a, b], r) { g.fillStyle = a; g.fillRect(0, 0, S, S); g.globalAlpha = .25; g.fillStyle = b; for (let i = 0; i < S; i += 4) { g.fillRect(i, 0, 1, S); g.fillRect(0, i, S, 1); } g.globalAlpha = 1; },
  brocade(g, [a, b, c], r, h) {
    g.fillStyle = a; g.fillRect(0, 0, S, S);
    for (const [t, col, al] of [[g, b, .55], [h, '#fff', .9]]) {
      t.globalAlpha = al; t.strokeStyle = t.fillStyle = col;
      const q = S / 4;
      for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) {
        t.save(); t.translate((i + (j & 1 ? .5 : 0)) * q + q / 2, j * q + q / 2);
        for (let k = 0; k < 6; k++) { t.rotate(Math.PI / 3); t.beginPath(); t.moveTo(0, -18); t.bezierCurveTo(34, -40, 26, -78, 0, -104); t.bezierCurveTo(-26, -78, -34, -40, 0, -18); t.fill(); }
        t.lineWidth = 8; for (const s of [-1, 1]) { t.beginPath(); t.arc(s * 92, 92, 34, 0, 5); t.stroke(); } t.restore();
      }
      t.globalAlpha = 1;
    }
    g.globalAlpha = .3; g.fillStyle = c; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 128, j * 128 + 64, 5, 0, 7); g.fill(); } g.globalAlpha = 1;
  },
  lace(g, [a, b, c], r, h, k) {
    g.fillStyle = a; g.fillRect(0, 0, S, S);
    k.fillStyle = '#000'; k.fillRect(0, 0, S, S); k.strokeStyle = '#fff'; k.lineWidth = 2.6;
    const d = 32 / 1.5;
    k.globalAlpha = .9; k.beginPath(); for (let i = -S; i < S * 2; i += d) { k.moveTo(i, 0); k.lineTo(i + S, S); k.moveTo(i, 0); k.lineTo(i - S, S); } k.stroke(); k.globalAlpha = 1;
    const flower = (x, y, R, n, rot) => {
      for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
        if (Math.abs(x + ox - S / 2) > S / 2 + R * 1.2 || Math.abs(y + oy - S / 2) > S / 2 + R * 1.2) continue;
        for (const t of [k, g, h]) {
          t.save(); t.translate(x + ox, y + oy); t.rotate(rot);
          for (let i = 0; i < n; i++) {
            t.rotate(Math.PI * 2 / n); t.beginPath(); t.moveTo(0, -R * .12); t.bezierCurveTo(R * .5, -R * .4, R * .34, -R * .98, 0, -R); t.bezierCurveTo(-R * .34, -R * .98, -R * .5, -R * .4, 0, -R * .12);
            if (t === k) { t.fillStyle = '#fff'; t.fill(); t.lineWidth = 9; t.stroke(); t.fillStyle = '#000'; for (let q = 0; q < 3; q++) { t.beginPath(); t.ellipse(0, -R * (.42 + q * .17), R * .035, R * .055, 0, 0, 7); t.fill(); } }
            else if (t === g) { t.strokeStyle = c; t.globalAlpha = .8; t.lineWidth = 3; t.stroke(); t.globalAlpha = 1; }
            else { t.fillStyle = 'rgba(255,255,255,.45)'; t.fill(); t.strokeStyle = '#fff'; t.lineWidth = 9; t.stroke(); }
          }
          t.restore();
        }
      }
    };
    const q = S / 3;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { flower((i + .5) * q, (j + .5) * q, 128, 8, i + j); flower(i * q, j * q, 84, 6, i * 2 + j); flower((i + .5) * q, j * q, 46, 5, j); flower(i * q, (j + .5) * q, 46, 5, i); }
  },
};

const cache = new Map();
/** Draws one repeat. Returns { map, height, holes } as canvases. */
export function paint(id, c = 0) {
  const key = id + c; if (cache.has(key)) return cache.get(key);
  const f = fabric(id), col = f.colours[c] || f.colours[0];
  const map = cnv(), height = cnv(), holes = f.holes ? cnv() : null, g = map.getContext('2d'), h = height.getContext('2d'), k = holes && holes.getContext('2d'), r = rnd(7 + id.length * 31);
  h.fillStyle = '#555'; h.fillRect(0, 0, S, S);
  DRAW[id](g, col.slice(1), r, h, k);
  // plain weave over everything except silk
  if (id !== 'silk' && id !== 'lace') { h.globalAlpha = .22; h.fillStyle = '#000'; for (let i = 0; i < S; i += 4) { h.fillRect(i, 0, 1.6, S); h.fillRect(0, i, S, 1.6); } h.globalAlpha = 1; }
  const out = { map, height, holes }; cache.set(key, out); return out;
}

/** A flat swatch for buttons and lists. cm = how much cloth the image shows across. */
export function swatch(el, id, c = 0, cm = 32) {
  const g = el.getContext('2d'), { map, holes } = paint(id, c), w = el.width, h = el.height, k = w / (cm * CM);
  g.clearRect(0, 0, w, h); g.save(); g.scale(k, k);
  if (holes) {
    const t = cnv(), q = t.getContext('2d'), m = holes.getContext('2d').getImageData(0, 0, S, S), d = map.getContext('2d').getImageData(0, 0, S, S);
    for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = m.data[i];
    q.putImageData(d, 0, 0); g.fillStyle = mix(fabric(id).colours[c][3], '#24103a', .45); g.fillRect(0, 0, w / k, h / k); g.fillStyle = g.createPattern(t, 'repeat');
  } else g.fillStyle = g.createPattern(map, 'repeat');
  g.fillRect(0, 0, w / k, h / k); g.restore();
  if (id === 'silk' || id === 'organza') { const s = g.createLinearGradient(0, 0, w, h * .6); for (let i = 0; i < 7; i++) s.addColorStop(i / 6, i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.16)'); g.fillStyle = s; g.fillRect(0, 0, w, h); }
}

/** Cloth with words in it. Letters are kept back from the dye, woven in, or left solid in the lace. */
export function lettered(id, c, cmW, cmH, draw, W = 2048) {
  const H = Math.round(W * cmH / cmW), k = W / (cmW * CM), src = paint(id, c), f = fabric(id), col = f.colours[c], out = {};
  const ink = { eleko: '#f3f6ff', asooke: col[2], silk: '#7fe0b4', lace: '#8c1c2e' }[id] || col[2];
  const word = cnv(W, H), w = word.getContext('2d'); w.fillStyle = '#fff'; const band = draw(w, W, H);
  for (const [n, s] of Object.entries(src)) {
    if (!s) continue;
    const t = cnv(W, H), g = t.getContext('2d');
    g.save(); g.scale(k, k); g.fillStyle = g.createPattern(s, 'repeat'); g.fillRect(0, 0, W / k, H / k); g.restore();
    if (band && n !== 'holes') { const [y, b] = band, B = n === 'map' ? { asooke: col[3], lace: col[1] }[id] || col[1] : '#555'; g.fillStyle = B; g.fillRect(0, y, W, b); if (n === 'map') { g.fillStyle = id === 'asooke' ? col[2] : col[id === 'lace' ? 3 : 2]; for (const q of [0, b - W * .004]) g.fillRect(0, y + q, W, W * .004); } }
    if (band && n === 'holes') { g.fillStyle = '#fff'; g.fillRect(0, band[0], W, band[1]); }
    const tint = cnv(W, H), q = tint.getContext('2d'); q.drawImage(word, 0, 0); q.globalCompositeOperation = 'source-in';
    q.fillStyle = n === 'map' ? ink : n === 'holes' ? '#fff' : '#999'; q.fillRect(0, 0, W, H);
    if (n === 'map' && !band && id !== 'silk') { // a margin of plain cloth around the letters
      g.save(); g.shadowColor = id === 'lace' ? col[3] : col[1]; g.shadowBlur = W * .006; for (let i = 0; i < 4; i++) g.drawImage(word, 0, 0); g.restore();
      g.globalAlpha = 1;
    }
    g.drawImage(tint, 0, 0); out[n] = t;
  }
  return out;
}
