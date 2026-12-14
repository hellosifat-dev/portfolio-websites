// "A woman locks a shop and walks to her car." One street in dots. The walk is the length of the music,
// the steps fall on the beat, and the mood decides what else is there.
import { REDUCE, clamp, onFrame, onScreen, kick } from './core.js';
import { E } from './engine.js';

const WALK = [['..##..', '..##..', '.####.', '#.##.#', '..##..', '..##..', '.#..#.', '#....#'], ['..##..', '..##..', '.####.', '.####.', '..##..', '..##..', '..##..', '..##..']];
const CAR = ['......########........', '....##..##...##.......', '...##...##....##......', '.####################.', '######################', '######################', '..###...........###...', '...#.............#....'];
const HE = ['..##..', '..##..', '.####.', '.####.', '.####.', '..##..', '.#..#.', '.#..#.'], TOP = ['....#....', '..#####..', '.#######.', '#########', '....#....', '....#....', '....#....'];
export function street(c) {
  const x = c.getContext('2d'); let W, H, g, cols, rows, seen = false, mood = 'Nothing', paint = '#00a56a', t0 = 0, ink = [], hot = [], lite = [];
  const size = () => { const r = Math.min(1.75, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); g = H / 26; cols = Math.ceil(W / g); rows = 26; kick(); }; size(); new ResizeObserver(size).observe(c); onScreen(c, v => { seen = v; kick(); }, '0px');
  const art = (a, cx, cy, to = ink) => a.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === '#') to.push([cx + i, cy + j]); });
  const rect = (x0, y0, w, h, to) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) to.push([x0 + i, y0 + j]); };
  const put = (l, col, s = .46) => { x.fillStyle = col; x.beginPath(); for (const [i, j, k = 1] of l) { const X = (i + .5) * g, Y = (j + .5) * g; x.moveTo(X + g * s * k, Y); x.arc(X, Y, g * s * k, 0, 7); } x.fill(); };
  function draw(t) {
    ink = []; hot = []; lite = []; const G = 23, L = 8 * 16, p = REDUCE ? .45 : (E.pos() % L) / L, beat = Math.floor(E.pos() / 4), k = REDUCE ? 0 : E.env[0], carX = cols - 27, rush = mood === 'Robbery';
    for (let i = 0; i < cols; i++) { ink.push([i, G]); if (i % 3 === 0) ink.push([i, G + 2, .5]); }
    // the shop: shutter, window, door
    rect(0, 5, 17, 2, ink); for (let j = 7; j < G; j++) { ink.push([0, j], [16, j]); if (j > 8 && j < 18) ink.push([10, j]); } for (let i = 2; i < 9; i++) ink.push([i, 9], [i, 17]); for (let j = 9; j < G; j++) ink.push([12, j], [15, j]); ink.push([14, 16]);
    const lit = mood === 'Nothing' || mood === 'Love'; for (let j = 11; j < 16; j++) for (let i = 3; i < 8; i++) if (lit ? p < .16 : rush && Math.hypot(i - 5.5 - Math.sin(t * 2.4) * 2.5, j - 13) < 1.8) lite.push([i, j]);
    // lamps
    for (let i = 26; i < carX - 2; i += 20) { for (let j = 5; j < G; j++) ink.push([i, j]); ink.push([i + 1, 4], [i + 2, 4], [i + 3, 5]); if (!(mood === 'Trouble' && Math.sin(t * 9 + i) + Math.sin(t * 23) > .9)) for (let j = 6; j < G; j += 2) for (let q = -(j - 5) * .45; q <= (j - 5) * .45; q += 2) lite.push([i + 3 + q, j, .5 + k * .3]); }
    // the car, with its lights on once she is there
    art(CAR, carX, G - 8); const inside = p > .84; if (inside || mood === 'Trouble' && Math.sin(t * .9) > -.4) for (let i = 1; i < 7; i++) if (inside) lite.push([carX - i * 1.5, G - 4 + i * .3, .9], [carX - i * 1.5, G - 5 - i * .2, .6]);
    if (mood === 'Trouble' && Math.sin(t * 1.7) > -.7) hot.push([carX + 10, G - 6, .9], [carX + 12, G - 6, .9]);
    if (mood === 'Love') { const i = Math.round(cols * .56); art(HE, i, G - 8); art(TOP, i + 1 - 2, G - 14, hot); if (!REDUCE) for (let n = 0; n < cols * 1.2; n++) { const a = (n * 37.7) % cols, b = (n * 13.3 + t * 22) % rows; if (b < G - 1 && !(Math.abs(a - i - 3) < 5 && b > G - 14)) ink.push([a, b, .28]); } }
    if (rush) { const on = Math.floor(t * 5) % 2; for (let i = 0; i < 4; i++) (on ? hot : lite).push([cols - 3 + (i % 2), 3 + (i >> 1), 1.6]); for (let n = 0; n < 5; n++) (on ? hot : lite).push([cols - 6 - n * 3, 3 + n * .6, .7]); }
    if (!inside) { const a = p < .12 ? 0 : clamp((p - .12) / .72), i = 17 + a * (carX - 22 - (mood === 'Love' ? 0 : 0)), step = p < .12 ? 1 : beat % 2; art(WALK[step], i, G - 8 - (step && p > .12 ? .4 : 0), hot); if (p < .12) ink.push([16, G - 4, .7]); }
    x.clearRect(0, 0, W, H); put(lite, mood === 'Nothing' || mood === 'Love' || mood === 'Trouble' ? '#ffffff' : '#fff6c8'); put(ink, '#00382b'); put(hot, paint, .5);
  }
  onFrame(t => { if (!seen) return false; draw(t / 1000); return !REDUCE; });
  return { mood(k, t) { mood = k; paint = t.paint; kick(); } };
}
