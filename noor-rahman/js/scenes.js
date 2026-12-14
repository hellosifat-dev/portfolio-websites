// Every illustration is a stack of layers. The pop-up book stands the layers up in 3D,
// the work pages slide them apart, and flat() glues them together into a normal picture.
// Layer: w, h = size in art units, base = where its bottom edge sits in the flat picture (1600 x 1100),
// z / phi = where it stands on the book page and how sharply it folds, d(c) draws it, g(c) draws what glows at night.
import { lampLight, C, at, cut, strip, rect, poly, circle, svg, ridge, waves, scallop, arch, sun, moon, cloud, star, palm, tree, banana, mangrove, reeds, lotus, pad, bird, egret, tiger, cat, fish, umbrella, person, boat, rickshaw, cng, train, house, palace, hut, kite, lamp, bunting, mango, books, puff, leafShape, rng, layerCanvas, addGrain } from './paper.js';

export const away = { minu: false }; // true while the live Minu stands in for the drawn one
export const FW = 1600, FH = 1100;
const Z = [-1.08, -0.56, -0.04, 0.5, 1.02], BASE = [800, 875, 950, 1025, 1100], PHI = [101, 100, 99, 98, 97];
const L = (i, w, h, d, more = {}) => ({ w, h, d, z: Z[i], base: BASE[i], phi: PHI[i], ...more });
const half = (r) => { const p = new Path2D(); p.arc(0, 0, r, Math.PI, 0); p.closePath(); return p; };
const sunrise = (c, r, cols) => cols.forEach((col, i) => cut(c, half(r * (1 - i / (cols.length + 0.6))), col, 12));

export const SCENES = {
  /* ---------- the five spreads of the pop-up book ---------- */
  dawn: {
    bg: '#f9a8a0', ground: '#57bccb', ground2: '#3ba4bd',
    layers: [
      L(0, 1500, 800, (c) => { sunrise(c, 742, ['#ff7f93', '#ff9b7d', '#ffb75e', '#ffd56a', '#ffeeb0']); [[-420, -420, 0.8], [400, -520, 0.95], [-180, -640, 0.5]].forEach(([x, y, s]) => at(c, x, y, s, (k) => cloud(k, { a: '#fff3ea', b: '#ffd9cf' }))); [[120, -420, 0.5], [210, -460, 0.36], [40, -480, 0.32]].forEach(([x, y, s]) => at(c, x, y, s, (k) => bird(k, { a: C.ink, b: C.indigo, k: C.ink }))); }),
      L(1, 1540, 520, (c) => { [[-640, 250, 1, '#9a62b8'], [-500, 320, 3, '#b26fc0'], [520, 300, 5, '#b26fc0'], [665, 230, 8, '#9a62b8']].forEach(([x, h, s, a]) => at(c, x, -40, 1, (k) => house(k, { w: 150, h, a, b: '#e3b7e0', win: C.plum, shut: null, seed: s }))); at(c, 0, -40, 1.06, (k) => palace(k)); at(c, -400, -36, 1.1, (k) => palm(k, { h: 260, lean: -26 })); at(c, 408, -36, 1, (k) => palm(k, { h: 290 })); cut(c, waves(1540, 62, 22, 9), '#8ad3db', 8); }),
      L(2, 1540, 430, (c) => { at(c, -380, -66, 0.98, (k) => boat(k, { sail: C.teal, hood: C.pink })); at(c, 470, -70, 0.74, (k) => boat(k, { sail: C.red, hood: C.lemon, a: C.plum }), 0, -1); cut(c, waves(1540, 72, 18, 11), '#5cc0d2', 9); cut(c, waves(1540, 34, 20, 8), '#48b2c9', 5); }),
      L(3, 1540, 300, (c) => { at(c, 150, -58, 0.92, (k) => boat(k, { hood: C.orange })); cut(c, waves(1540, 66, 15, 12), '#2f9dc0', 9); cut(c, waves(1540, 30, 17, 8), '#278fb5', 5); [[-520, -54], [-600, -40], [620, -50]].forEach(([x, y]) => at(c, x, y, 1, (k) => pad(k, { r: 60 }))); at(c, -530, -58, 1.15, (k) => lotus(k)); at(c, 610, -54, 1, (k) => lotus(k, { b: C.blush })); }),
      L(4, 1520, 190, (c) => { at(c, -640, -20, 1.1, (k) => reeds(k, { w: 190, h: 140 })); at(c, 655, -20, 1, (k) => reeds(k, { w: 170, h: 120, seed: 8 })); at(c, 530, -36, 1.05, (k) => egret(k)); cut(c, waves(1520, 46, 13, 13), '#1f7fa8', 9); at(c, -380, -32, 1, (k) => pad(k, { r: 66 })); at(c, -360, -38, 1.1, (k) => lotus(k, { a: C.pink, b: C.rose })); at(c, 330, -24, 0.9, (k) => pad(k, { r: 56 })); })
    ]
  },
  morning: {
    bg: '#86d5da', ground: '#c7b5ea', ground2: '#a994d8',
    layers: [
      L(0, 1460, 860, (c) => { cut(c, scallop(1440, 600, 9), '#d8f3f1', 12); at(c, -330, -590, 1.05, (k) => sun(k, { r: 82 })); at(c, 280, -600, 1.1, (k) => cloud(k, { b: '#c8ecec' })); at(c, 540, -470, 0.8, (k) => cloud(k, { b: '#c8ecec' })); at(c, -40, -680, 0.7, (k) => cloud(k)); }),
      L(1, 1540, 660, (c) => { [[-655, 480, 200, C.marigold, C.white, C.river, 2, 'flat'], [-430, 590, 220, C.rose, C.white, C.leaf, 5, 'dome'], [-215, 420, 190, C.aqua, C.white, C.pink, 9, 'flat'], [-15, 560, 200, '#f7e3c0', C.brick, C.teal, 12, 'flat'], [205, 450, 220, C.orange, C.white, C.river, 4, 'dome'], [425, 600, 210, C.mint, C.white, C.pink, 7, 'flat'], [655, 500, 200, C.violet, C.lemon, C.rose, 11, 'flat']].forEach(([x, h, w, a, b, shut, seed, top]) => at(c, x, 0, 1, (k) => house(k, { w, h, a, b, shut, seed, top, win: C.ink }))); }),
      L(2, 1540, 500, (c) => { [[-640, 330, 230, C.pink, C.lemon, C.white, 21], [-395, 400, 200, C.lemon, C.white, C.leaf, 33], [620, 380, 240, C.river, C.white, C.lemon, 14], [385, 300, 190, C.white, C.pink, C.river, 25]].forEach(([x, h, w, a, b, shut, seed]) => at(c, x, 0, 1, (k) => house(k, { w, h, a, b, shut, seed }))); at(c, -6, -420, 1, (k) => bunting(k, { w: 620, sag: 70, n: 15 })); at(c, 0, -330, 1, (k) => bunting(k, { w: 590, sag: 52, n: 14, cols: [C.white, C.orange, C.river, C.pink] })); at(c, -205, 0, 0.94, (k) => tree(k, { dots: C.red, h: 130, r: 84 })); at(c, 220, 0, 0.9, (k) => palm(k, { h: 260 })); at(c, 384, -308, 0.5, (k) => cat(k)); }),
      L(3, 1540, 330, (c) => { at(c, -390, -20, 1.14, (k) => rickshaw(k)); at(c, 40, -20, 1.04, (k) => cng(k)); at(c, 400, -20, 1.1, (k) => rickshaw(k, { a: C.river, b: C.lemon, d: C.leaf, seat: C.pink })); at(c, 660, -20, 1, (k) => person(k, { a: C.leaf, b: C.lemon, carry: 'umbrella', u: C.pink })); at(c, -670, -20, 1, (k) => person(k, { a: C.river, b: C.white })); cut(c, rect(-770, -24, 1540, 24), '#8f78c9', 7); }),
      L(4, 1520, 250, (c) => { at(c, -600, -20, 1.1, (k) => person(k, { a: C.red, b: C.marigold, carry: 'basket' })); at(c, -520, -20, 1, (k) => person(k, { a: C.marigold, b: C.pink, carry: 'basket' })); at(c, 590, -18, 0.98, (k) => cat(k)); at(c, 470, -18, 1.1, (k) => books(k)); [[-700, 0.5], [690, 0.55]].forEach(([x, s]) => at(c, x, -14, s * 1.2, (k) => banana(k))); cut(c, rect(-760, -26, 1520, 26), '#6f58b0', 8); for (let i = 0; i < 16; i++) cut(c, rect(-740 + i * 96, -17, 54, 7, 2), '#cbb9ee', 0); })
    ]
  },
  noon: {
    bg: '#ffc73a', ground: '#8cc25a', ground2: '#6bab48',
    layers: [
      L(0, 1480, 860, (c) => { cut(c, arch(1460, 770), '#3fb3cf', 12); cut(c, arch(1180, 630), '#63c8da', 8); cut(c, arch(860, 520), '#93dde6', 8); at(c, 0, -440, 1.1, (k) => sun(k, { r: 92 })); at(c, -470, -380, 0.9, (k) => cloud(k)); at(c, 480, -440, 0.95, (k) => cloud(k)); [[-330, -610, C.pink, C.lemon, -0.3, 1.15], [330, -610, C.red, C.white, 0.35, 1.2], [-560, -560, C.leaf, C.marigold, 0.2, 0.8], [560, -600, C.violet, C.rose, -0.2, 0.85], [40, -650, C.white, C.orange, 0.1, 0.8]].forEach(([x, y, a, b, r, s]) => at(c, x, y, s, (k) => kite(k, { a, b }), r)); }),
      L(1, 1540, 520, (c) => { cut(c, ridge(1540, 430, 5, 4), '#2f9a7d', 9); cut(c, ridge(1540, 330, 12, 5), '#45b07a', 9); [[-560, -190, 0.72], [-180, -210, 0.6], [250, -190, 0.64], [600, -200, 0.74]].forEach(([x, y, s], i) => at(c, x, y, s, (k) => (i % 2 ? palm(k, { h: 240 }) : tree(k, { dots: C.red, seed: i + 3 })))); cut(c, scallop(1540, 150, 22), '#5bbf6b', 7); }),
      L(2, 1540, 440, (c) => { at(c, -480, -60, 1.18, (k) => hut(k, { a: C.orange, b: C.white })); at(c, -630, -50, 1.1, (k) => tree(k, { dots: C.red, h: 170 })); at(c, 520, -60, 1.1, (k) => hut(k, { a: C.pink, b: C.lemon, r: C.teal })); at(c, 650, -50, 1, (k) => palm(k, { h: 290, lean: -30 })); at(c, -240, -56, 0.86, (k) => banana(k)); at(c, 300, -56, 0.8, (k) => banana(k)); cut(c, scallop(1540, 92, 17), '#7dcb57', 8); }),
      L(3, 1540, 290, (c) => { [[-420, C.pink, C.lemon], [-120, C.river, C.orange], [210, C.marigold, C.pink], [500, C.violet, C.mint]].forEach(([x, a, b], i) => at(c, x, -78, 1, (k) => person(k, { a, b, carry: 'basket', hair: i % 2 ? C.ink : C.bark }))); for (let r = 0; r < 2; r++) cut(c, scallop(1540, 84 - r * 46, 15 + r), r ? '#1f9360' : '#36a864', 8); for (let i = 0; i < 26; i++) at(c, -740 + i * 59, -58 + (i % 3) * 12, 0.9, (k) => cut(k, leafShape(26, 8), C.lime, 3), ((i % 5) - 2) * 0.3); }),
      L(4, 1520, 200, (c) => { at(c, -600, -12, 1.2, (k) => reeds(k, { w: 240, h: 130, a: C.moss, b: C.lime })); at(c, 620, -12, 1.2, (k) => reeds(k, { w: 220, h: 120, seed: 9, a: C.leaf, b: C.lime })); at(c, 400, -30, 1.05, (k) => mango(k)); at(c, 480, -28, 0.86, (k) => mango(k, { a: C.lime, b: C.leaf }), 0.2); at(c, -380, -30, 0.9, (k) => egret(k)); cut(c, scallop(1520, 34, 22), C.leaf, 8); [-250, -90, 80, 240].forEach((x, i) => at(c, x, -34, 0.8, (k) => lotus(k, { a: [C.white, C.rose, C.lemon, C.white][i], b: C.white, d: [C.lemon, C.pink, C.orange, C.rose][i] }))); })
    ]
  },
  dusk: {
    bg: '#ee4f78', ground: '#0f6a74', ground2: '#0b5561',
    layers: [
      L(0, 1500, 800, (c) => { sunrise(c, 744, ['#8a2f86', '#c43a7e', '#f0576a', '#ff8046', '#ffb437', '#ffe07a']); [[-380, -440, 0.62], [-300, -500, 0.5], [-460, -510, 0.44], [330, -560, 0.56], [420, -500, 0.4]].forEach(([x, y, s]) => at(c, x, y, s, (k) => bird(k, { a: C.plum, b: C.ink, k: C.plum }))); }),
      L(1, 1560, 600, (c) => { for (let i = 0; i < 9; i++) at(c, -620 + i * 155, -46, 1 + ((i * 5) % 3) * 0.14, (k) => mangrove(k, { a: '#5b2a7c', d: '#47205f', b: '#8f4fa8', t: '#2c1547', seed: i + 2, h: 200 + ((i * 37) % 60) })); cut(c, waves(1540, 60, 24, 8), '#b8437f', 7); }),
      L(2, 1560, 600, (c) => { [[-600, 1.22, 4], [-390, 1.04, 7], [395, 1.1, 5], [605, 1.26, 9]].forEach(([x, s, seed]) => at(c, x, -50, s, (k) => mangrove(k, { seed, h: 220 }))); at(c, 60, -40, 0.5, (k) => boat(k, { hood: C.marigold })); cut(c, waves(1540, 60, 20, 10), '#1d8a8e', 8); }),
      L(3, 1540, 330, (c) => { at(c, 40, -44, 1.32, (k) => tiger(k)); cut(c, ridge(1540, 92, 21, 6), '#7a4a3a', 9); cut(c, waves(1540, 34, 17, 9), '#15767d', 6); at(c, -560, -36, 1.06, (k) => reeds(k, { w: 190, h: 150 })); at(c, 560, -36, 1, (k) => reeds(k, { w: 200, h: 140, seed: 7 })); }),
      L(4, 1520, 250, (c) => { [[-680, 1, 1], [690, 1.05, -1]].forEach(([x, s, f]) => at(c, x, -10, s, (k) => banana(k, { a: '#0f7d68', b: C.mint, l: 170 }), 0, f)); at(c, -420, -30, 1.02, (k) => egret(k)); at(c, 420, -22, 0.9, (k) => pad(k, { r: 64 })); at(c, 430, -28, 1, (k) => lotus(k, { a: C.marigold, b: C.lemon, d: C.orange })); cut(c, waves(1520, 44, 14, 12), '#0c5c68', 8); })
    ]
  },
  night: {
    bg: '#26246f', ground: '#1d2c78', ground2: '#17225f',
    layers: [
      L(0, 1460, 870, (c) => { cut(c, arch(1440, 750), '#38379b', 12); cut(c, arch(1140, 620), '#4648b4', 9); at(c, 200, -500, 1, (k) => { cut(k, circle(0, 0, 170), '#5f60c9', 8); moon(k, { r: 120 }); }); const q = rng(5); for (let i = 0; i < 26; i++) { const x = (q() - 0.5) * 1200, y = -330 - q() * 340; if (Math.hypot(x - 200, y + 500) < 210 || Math.abs(x) > 640 + (y + 330) * 0.5) continue; at(c, x, y, 0.55 + q() * 0.75, (k) => star(k, { a: i % 4 ? C.lemon : C.white })); } at(c, -330, -430, 0.95, (k) => cloud(k, { a: '#7c7edb', b: '#9a9cea' })); at(c, 480, -360, 0.75, (k) => cloud(k, { a: '#7c7edb' })); }, { g: (c) => { c.fillStyle = '#fff1c9'; c.beginPath(); c.arc(200, -500, 120, 0, 7); c.fill(); } }),
      ...(() => {
        const rowA = [[-650, 430, 210, '#5a4fb0', 41, 'flat'], [-425, 540, 220, '#7a4fb4', 45, 'dome'], [-205, 380, 200, '#4c6cc0', 52, 'flat'], [15, 500, 210, '#8c4b9e', 57, 'flat'], [235, 400, 210, '#5a4fb0', 63, 'dome'], [450, 520, 210, '#4660b8', 66, 'flat'], [665, 440, 200, '#7a4fb4', 71, 'flat']];
        const rowB = [[-620, 250, 260, '#353a96', 81], [-330, 310, 260, '#433a94', 85], [0, 220, 320, '#2f4596', 92], [330, 290, 250, '#433a94', 95], [625, 240, 280, '#353a96', 99]];
        const A = (c, glowOnly) => rowA.forEach(([x, h, w, a, seed, top]) => at(c, x, 0, 1, (k) => house(k, { w, h, a, b: '#a79be0', shut: C.teal, seed, top, lit: 0.5, glowOnly, win: '#1b1a52' })));
        const B = (c, glowOnly) => rowB.forEach(([x, h, w, a, seed]) => at(c, x, 0, 1, (k) => house(k, { w, h, a, b: '#8f86d2', shut: null, seed, lit: 0.62, cols: 4, glowOnly, win: '#15144a' })));
        const lamps = [[-170, -334], [-90, -318], [-10, -312], [70, -318], [150, -334]];
        return [
          L(1, 1540, 640, (c) => A(c), { g: (c) => A(c, true) }),
          L(2, 1540, 460, (c) => { B(c); strip(c, [[-250, -392], [-170, -376], [-90, -362], [-10, -356], [70, -362], [150, -376], [250, -396]], 3, C.ink, 0); lamps.forEach(([x, y], i) => at(c, x, y + 22, 0.9, (k) => lamp(k, { a: [C.orange, C.pink, C.marigold][i % 3] }))); at(c, -90, -228, 0.62, (k) => person(k, { a: C.pink, b: C.lemon })); at(c, -40, -228, 0.6, (k) => person(k, { a: C.mint, b: C.white })); at(c, 70, -228, 0.6, (k) => cat(k)); at(c, 340, -298, 0.6, (k) => person(k, { a: C.marigold, b: C.rose })); }, { g: (c) => { B(c, true); lamps.forEach(([x, y]) => { c.fillStyle = '#ffb648'; c.beginPath(); c.arc(x, y + 22, 24, 0, 7); c.fill(); }); } }),
          L(3, 1540, 300, (c) => { at(c, -300, -56, 1, (k) => boat(k, { hood: C.pink, a: '#2b1a4a' })); at(c, 370, -56, 0.86, (k) => boat(k, { hood: C.teal, a: '#2b1a4a' }), 0, -1); at(c, -252, -128, 0.8, (k) => lamp(k)); cut(c, waves(1540, 66, 16, 11), '#2f4cae', 9); cut(c, waves(1540, 32, 18, 8), '#27409a', 5); for (let i = 0; i < 9; i++) cut(c, rect(120 + (i % 3) * 22 - i * 4, -52 + i * 5, 80 - i * 6, 3, 2), '#ffe6a8', 0); }, { g: (c) => { c.fillStyle = '#ffb648'; c.beginPath(); c.arc(-252, -128, 20, 0, 7); c.fill(); } }),
          L(4, 1520, 260, (c) => { [[-660, 1.12, 1], [650, 1.16, -1]].forEach(([x, s, f]) => at(c, x, -10, s, (k) => banana(k, { a: '#14606e', b: '#5fb8ae', l: 170 }), 0, f)); at(c, -450, -10, 1, (k) => reeds(k, { w: 200, h: 120, a: '#0f4a5e', b: '#1a7078' })); at(c, 430, -10, 1, (k) => reeds(k, { w: 190, h: 110, a: '#0f4a5e', b: '#1a7078', seed: 12 })); at(c, 60, -30, 1.1, (k) => lotus(k, { a: '#c8b6ff', b: C.white, d: '#8f7be0' })); cut(c, waves(1520, 42, 14, 12), '#1c2f7d', 8); })
        ];
      })()
    ]
  },

  /* ---------- single commissions ---------- */
  monsoon: {
    bg: '#2d6fb8', ground: '#174a86', layers: [
      L(0, 1600, 900, (c) => { [[-560, -640, 1.9], [0, -700, 2.2], [560, -630, 2]].forEach(([x, y, s]) => at(c, x, y, s, (k) => cloud(k, { a: '#8fb6dc', b: '#b3d0ea' }))); const q = rng(8); for (let i = 0; i < 70; i++) { const x = (q() - 0.5) * 1560, y = -620 + q() * 560; strip(c, [[x, y], [x - 14, y + 46]], 5, i % 4 ? '#a9cdef' : C.white, 2); } }),
      L(1, 1600, 620, (c) => { [[-690, 420, C.teal, 3], [-470, 330, '#3a7fc0', 6], [480, 350, '#3a7fc0', 9], [700, 440, C.teal, 11]].forEach(([x, h, a, seed]) => at(c, x, 0, 1, (k) => house(k, { w: 210, h, a, b: '#9cc6e6', shut: C.lemon, seed, lit: 0.3 }))); }),
      L(2, 1600, 520, (c) => { [[-560, C.lemon, C.white], [-330, C.leaf, C.mint], [-90, C.white, C.river], [150, C.violet, C.rose], [390, C.orange, C.lemon], [620, C.teal, C.aqua]].forEach(([x, a, b], i) => { at(c, x, -10, 1.3, (k) => person(k, { a: b, b: a })); at(c, x, -250 - (i % 2) * 24, 1.6, (k) => umbrella(k, { a, b }), (i % 3 - 1) * 0.08); }); }),
      L(3, 1600, 460, (c) => { [[-660, C.river, C.white], [-420, C.rose, C.white], [-170, C.orange, C.marigold], [380, C.leaf, C.lemon], [650, C.white, C.pink]].forEach(([x, a, b], i) => { at(c, x, 0, 1.4, (k) => person(k, { a: b, b: a })); at(c, x, -248 - (i % 2) * 30, 1.9, (k) => umbrella(k, { a, b, n: 8 }), (i % 3 - 1) * 0.09); }); at(c, 110, 0, 1.6, (k) => person(k, { a: C.pink, b: C.lemon })); at(c, 110, -300, 2.35, (k) => umbrella(k, { a: C.pink, b: C.lemon, n: 8 }), -0.06); }),
      L(4, 1600, 110, (c) => { cut(c, waves(1600, 70, 20, 12), '#1f5da3', 9); cut(c, waves(1600, 34, 16, 10), '#17508f', 6); [[-500, 1], [-100, 0.8], [330, 1.1], [620, 0.8]].forEach(([x, s]) => at(c, x, -22, s, (k) => { k.strokeStyle = '#a9cdef'; k.lineWidth = 4; [40, 64].forEach((r) => { k.beginPath(); k.ellipse(0, 0, r, r * 0.24, 0, 0, 7); k.stroke(); }); })); })
    ]
  },
  tea: {
    bg: '#f7b7c8', ground: '#0f7a56', layers: [
      L(0, 1600, 860, (c) => { at(c, 320, -560, 1.5, (k) => sun(k, { r: 100, a: C.pink, b: '#ff7d9e', rays: false })); cut(c, ridge(1600, 520, 9, 3), '#b98bcb', 9); cut(c, ridge(1600, 400, 14, 4), '#8f7fc8', 9); at(c, -420, -640, 1.2, (k) => cloud(k, { a: '#fff2f4' })); }),
      L(1, 1600, 520, (c) => { cut(c, ridge(1600, 440, 17, 3), '#4f9f9a', 9); for (let r = 0; r < 4; r++) for (let i = 0; i < 30; i++) at(c, -790 + i * 55 + r * 18, -40 - r * 52, 0.9, (k) => cut(k, puff(24, 8), r % 2 ? '#3d8f84' : '#5fb39c', 3)); }),
      L(2, 1600, 480, (c) => { at(c, -600, -60, 1.3, (k) => tree(k, { h: 200, r: 96 })); at(c, 600, -90, 1.2, (k) => tree(k, { h: 220, r: 92, a: C.moss, d: '#084c43' })); for (let r = 0; r < 3; r++) cut(c, scallop(1600, 150 - r * 48, 18 + r * 2), ['#2fa56b', '#1f9360', '#168556'][r], 8); }),
      L(3, 1600, 420, (c) => { [[-430, C.pink, C.lemon, 1.5], [-120, C.marigold, C.red, 1.6], [230, C.river, C.white, 1.5], [520, C.orange, C.violet, 1.42]].forEach(([x, a, b, s]) => at(c, x, -80, s, (k) => person(k, { a, b, carry: 'basket' }))); cut(c, scallop(1600, 120, 12), '#0f8a5c', 10); }),
      L(4, 1600, 190, (c) => { cut(c, scallop(1600, 70, 9), '#0b6f4d', 10); const q = rng(3); for (let i = 0; i < 46; i++) at(c, -780 + i * 35, -60 - q() * 60, 1.5 + q() * 0.5, (k) => { cut(k, leafShape(44, 14), i % 3 ? C.lime : C.mint, 5); strip(k, [[0, -4], [0, -38]], 2, 'rgba(11,97,80,.5)', 0); }, (q() - 0.5) * 1.6); })
    ]
  },
  ilish: {
    bg: '#ff5a5f', ground: '#ff5a5f', layers: [
      L(0, 1600, 1040, (c) => { [520, 430, 330].forEach((r, i) => cut(c, circle(0, -330, r), [C.lemon, '#ff8a4c', C.white][i], 12)); }, { base: 880 }),
      L(1, 1600, 800, (c) => { for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.283; c.save(); c.translate(0, -330); c.rotate(t); c.translate(0, -420); c.rotate(0.12); at(c, 0, 0, 0.86, (k) => fish(k, { a: i % 2 ? '#d7e8f2' : '#ffe3b0', b: i % 2 ? C.river : C.teal, f: i % 2 ? C.rose : C.orange })); c.restore(); } }, { base: 880, h: 960 }),
      L(2, 1600, 660, (c) => { for (let i = 0; i < 12; i++) at(c, 0, -330, 1, (k) => { k.translate(0, -175); cut(k, leafShape(92, 24), i % 2 ? C.leaf : C.lime, 6); }, (i / 12) * 6.283); }, { base: 880 }),
      L(3, 1600, 640, (c) => { cut(c, circle(0, -330, 214), '#1f3f8f', 12); cut(c, circle(0, -330, 186), '#2a56b0', 6); at(c, 6, -330, 1.02, (k) => fish(k)); [[-60, -440, 0.3], [70, -226, 0.26]].forEach(([x, y, s]) => at(c, x, y, s, (k) => lotus(k))); }, { base: 880 }),
      L(4, 1600, 1060, (c) => { [[-660, -900, 2.5], [660, -900, -2.5], [-660, -70, 0.7], [660, -70, -0.7]].forEach(([x, y, r]) => at(c, x, y, 1.5, (k) => { for (let i = -2; i < 3; i++) at(k, 0, 0, 1, (m) => cut(m, leafShape(150 - Math.abs(i) * 20, 22), [C.teal, C.leaf, C.moss][Math.abs(i)], 6), i * 0.42); cut(k, circle(0, 0, 18), C.marigold, 5); }, r)); }, { base: 1080 })
    ]
  },
  train: {
    bg: '#ffd05c', ground: '#2f8f63', layers: [
      L(0, 1600, 880, (c) => { at(c, -420, -560, 1.5, (k) => sun(k, { r: 84, a: C.orange, b: C.white })); [[140, -640, 1.1], [520, -520, 1.4]].forEach(([x, y, s]) => at(c, x, y, s, (k) => cloud(k, { b: '#ffeab5' }))); cut(c, ridge(1600, 430, 31, 3), '#ff9f45', 9); }),
      L(1, 1600, 560, (c) => { cut(c, ridge(1600, 400, 35, 4), '#ef6f4a', 9); [[-600, 0.9], [-300, 0.8], [380, 0.86], [640, 1]].forEach(([x, s], i) => at(c, x, -190, s, (k) => palm(k, { h: 260, lean: i % 2 ? 28 : -28 }))); cut(c, ridge(1600, 250, 41, 5), '#47a568', 9); }),
      L(2, 1600, 480, (c) => { at(c, 480, -112, 1.6, (k) => train(k, { n: 4 })); cut(c, rect(-800, -116, 1600, 18), C.ink, 5); for (let i = 0; i < 16; i++) { const x = -780 + i * 104; cut(c, svg(`M${x} 0V-58A42 42 0 0 1 ${x + 84} -58V0H${x + 104}V-102H${x - 20}V0Z`), C.brick, 6); } }),
      L(3, 1600, 300, (c) => { cut(c, waves(1600, 96, 18, 13), '#4fbcc4', 9); at(c, -340, -70, 0.9, (k) => boat(k, { hood: C.pink })); cut(c, waves(1600, 50, 16, 11), '#33a3b4', 7); }),
      L(4, 1600, 320, (c) => { cut(c, scallop(1600, 50, 14), C.leaf, 9); at(c, -600, -40, 1.6, (k) => person(k, { a: C.pink, b: C.white })); at(c, -490, -40, 1.3, (k) => person(k, { a: C.river, b: C.lemon })); at(c, 560, -30, 1.4, (k) => banana(k)); at(c, 700, -30, 1.2, (k) => reeds(k, { w: 170 })); })
    ]
  },
  rooftop: {
    bg: '#f0567a', ground: '#4a1f5e', layers: [
      L(0, 1600, 900, (c) => { at(c, 0, -470, 1, (k) => { [430, 350, 270].forEach((r, i) => cut(k, circle(0, 0, r), ['#ff7d7f', '#ffa06a', '#ffd067'][i], 11)); }); [[-560, -640, 1], [580, -560, 1.2]].forEach(([x, y, s]) => at(c, x, y, s, (k) => cloud(k, { a: '#ffc4c4' }))); }),
      L(1, 1600, 620, (c) => { [[-680, 470, 12, 'flat'], [-450, 380, 15, 'dome'], [-230, 300, 18, 'flat'], [240, 320, 20, 'flat'], [470, 430, 23, 'dome'], [690, 500, 26, 'flat']].forEach(([x, h, seed, top], i) => at(c, x, 0, 1, (k) => house(k, { w: 220, h, seed, top, a: i % 2 ? '#8e3b86' : '#a5478c', b: '#e58bb0', lit: 0.45, shut: null, win: '#4a1f5e' }))); }),
      L(2, 1600, 720, (c) => { strip(c, [[-640, -40], [-640, -470]], 9, C.ink, 5); strip(c, [[640, -40], [640, -500]], 9, C.ink, 5); strip(c, [[-640, -450], [-320, -390], [0, -372], [320, -396], [640, -480]], 4, C.ink, 0); [[-500, -424, C.lemon], [-350, -396, C.white], [300, -394, C.aqua], [450, -426, C.marigold]].forEach(([x, y, a], i) => cut(c, svg(`M${x} ${y}h110c-8 60 10 110 0 ${150 + i * 14}c-40 -12 -70 12 -106 0c6 -60 -10 -100 -4 ${-150 - i * 14}Z`), a, 8)); }),
      L(3, 1600, 640, (c) => { if (!away.minu) at(c, 0, -60, 3, (k) => cat(k)); cut(c, rect(-800, -76, 1600, 76), '#6b2d7a', 10); for (let i = 0; i < 20; i++) cut(c, rect(-790 + i * 82, -62, 70, 22, 3), i % 2 ? '#7d3a8c' : '#84408f', 0); }),
      L(4, 1600, 360, (c) => { [[-640, C.orange], [-500, C.river], [560, C.leaf], [690, C.pink]].forEach(([x, a], i) => at(c, x, 0, 1.2, (k) => { at(k, 0, -62, 0.9, (m) => (i % 2 ? reeds(m, { w: 90, h: 130, n: 7, seed: i + 2, a: C.leaf, b: C.lime }) : banana(m, { l: 130, n: 5 }))); cut(k, svg('M-52-74H52L38 0H-38Z'), a, 8); cut(k, rect(-58, -82, 116, 17, 4), C.white, 4); })); })
    ]
  },
  mango: {
    bg: '#0f8f74', ground: '#0f8f74', layers: [
      L(0, 1600, 1040, (c) => { for (let i = 0; i < 26; i++) { const t = (i / 26) * 6.283; cut(c, poly([[0, -330], [Math.cos(t) * 1100, -330 + Math.sin(t) * 1100], [Math.cos(t + 0.12) * 1100, -330 + Math.sin(t + 0.12) * 1100]]), '#17a584', 3); } cut(c, circle(0, -330, 440), C.lemon, 12); cut(c, circle(0, -330, 396), '#ffe99c', 6); }, { base: 880 }),
      L(1, 1600, 900, (c) => { for (let i = 0; i < 14; i++) at(c, 0, -330, 1, (k) => { k.translate(0, -300); cut(k, leafShape(190, 48), i % 2 ? C.moss : C.leaf, 8); strip(k, [[0, -10], [0, -168]], 4, C.mint, 0); }, (i / 14) * 6.283 + 0.2); }, { base: 880 }),
      L(2, 1600, 800, (c) => { at(c, -190, -240, 2.7, (k) => mango(k, { a: C.orange, b: C.red }), -0.35); at(c, 200, -240, 2.7, (k) => mango(k, { a: C.lime, b: C.leaf }), 0.35); }, { base: 880 }),
      L(3, 1600, 760, (c) => { at(c, 0, -130, 3.6, (k) => mango(k)); }, { base: 880 }),
      L(4, 1600, 420, (c) => { cut(c, svg('M-620-250L-470-190V-70L-620-20L-570-135Z'), '#b81f4d', 8); cut(c, svg('M620-250L470-190V-70L620-20L570-135Z'), '#b81f4d', 8); cut(c, svg('M-510-236C-200-290 200-290 510-236V-60C200-114-200-114-510-60Z'), C.pink, 12); c.fillStyle = C.white; c.font = '800 118px "Baloo Da 2"'; c.textAlign = 'center'; c.shadowColor = 'rgba(60,0,40,.45)'; c.shadowBlur = 7; c.shadowOffsetY = 5; c.fillText('Aam Bagan', 0, -134); }, { base: 1040 })
    ]
  },
  library: {
    bg: '#b9a5ee', ground: '#2b63b5', layers: [
      L(0, 1600, 880, (c) => { [[-520, -600, 1.6], [0, -690, 1.2], [520, -580, 1.8]].forEach(([x, y, s]) => at(c, x, y, s, (k) => cloud(k, { b: '#e5dbff' }))); cut(c, ridge(1600, 330, 51, 4), '#8f7bdc', 9); }),
      L(1, 1600, 520, (c) => { cut(c, ridge(1600, 250, 55, 5), '#3aa58a', 9); [[-640, 1.1], [-420, 0.9], [430, 0.9], [650, 1.12]].forEach(([x, s], i) => at(c, x, -120, s, (k) => (i % 2 ? hut(k, { a: C.orange }) : palm(k, { h: 280, lean: i ? 30 : -30 })))); cut(c, waves(1600, 90, 22, 10), '#7cc6ea', 8); }),
      L(2, 1600, 700, (c) => { at(c, 0, -110, 1.95, (k) => { cut(k, rect(-118, -186, 236, 170, 4), C.white, 8); cut(k, svg('M-146-178C-90-232 90-232 146-178Z'), C.pink, 8); for (let r = 0; r < 3; r++) { for (let i = 0; i < 14; i++) { const h = 26 + ((i * 7 + r * 5) % 5) * 3; cut(k, rect(-104 + i * 15, -52 - r * 44 - h, 12, h, 1), [C.red, C.river, C.lemon, C.leaf, C.violet, C.orange][(i + r * 2) % 6], 2); } cut(k, rect(-110, -52 - r * 44, 220, 6), C.bark, 2); } boat(k, { hood: null, man: false, a: C.teal }); }); at(c, -300, -190, 1.5, (k) => person(k, { a: C.marigold, b: C.pink })); at(c, 310, -200, 1.3, (k) => person(k, { a: C.red, b: C.white })); cut(c, waves(1600, 120, 18, 13), '#4a9ad8', 9); }),
      L(3, 1600, 360, (c) => { at(c, -440, -70, 0.9, (k) => { at(k, 40, -20, 1, (m) => person(m, { a: C.river, b: C.lemon })); boat(k, { hood: null, a: C.plum }); }); at(c, 500, -66, 0.8, (k) => { at(k, 0, -20, 1.1, (m) => person(m, { a: C.leaf, b: C.white })); boat(k, { hood: null, a: C.bark }); }, 0, -1); cut(c, waves(1600, 90, 15, 14), '#357fc6', 9); }),
      L(4, 1600, 190, (c) => { at(c, -660, -20, 1.2, (k) => reeds(k, { w: 200 })); cut(c, waves(1600, 54, 12, 14), '#2868ae', 9); [[-200, 1], [180, 1.2], [640, 1.3]].forEach(([x, s]) => { at(c, x, -32, s, (k) => pad(k, { r: 58 })); at(c, x + 8, -38, s, (k) => lotus(k)); }); })
    ]
  }
};

/* ---------- gluing layers together ---------- */
export function groundPaint(c, s) { // the sheet everything stands on, seen from the front
  c.fillStyle = s.bg; c.fillRect(0, 0, FW, FH);
  if (s.ground !== s.bg) { c.fillStyle = s.ground; c.fillRect(0, 780, FW, FH - 780); }
}
export function drawLayer(c, layer, glow) { c.save(); c.translate(FW / 2, layer.base); if (layer.w < FW) c.scale(1.055, 1.055); (glow ? layer.g : layer.d)(c); c.restore(); }
export function flat(canvas, id) {
  const s = SCENES[id], c = canvas.getContext('2d'), k = canvas.width / FW;
  const w = canvas.width, h = canvas.height;
  c.setTransform(k, 0, 0, k, 0, 0); groundPaint(c, s); addGrain(c, w, h, 1);
  s.layers.forEach((l, i) => { // each sheet stands on foam pads, so it throws a wide shadow on the one behind
    const a = document.createElement('canvas'); a.width = w; a.height = h; const x = a.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); drawLayer(x, l);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = 'rgba(20,6,44,.5)'; c.shadowBlur = (34 + i * 3) * k; c.shadowOffsetX = 12 * k; c.shadowOffsetY = 18 * k; c.drawImage(a, 0, 0); c.shadowColor = 'transparent'; c.restore();
  });
  lampLight(c, w, h);
}
/** One canvas per layer, each the size of the whole picture, so they can be slid apart. */
export function layerJobs(id, width) {
  const s = SCENES[id], k = width / FW;
  const make = (fn) => () => { const cv = document.createElement('canvas'); cv.width = width; cv.height = Math.round(FH * k); const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); fn(c); addGrain(c, cv.width, cv.height); return cv; };
  return [make((c) => groundPaint(c, s)), ...s.layers.map((l) => make((c) => drawLayer(c, l)))];
}
export const layerSheets = (id, width) => layerJobs(id, width).map((f) => f());
export { layerCanvas };
