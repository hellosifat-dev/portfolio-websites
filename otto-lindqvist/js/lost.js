// The 404 stands until somebody leans on it. Then it is a pile of letters, until you put it back.
import { $, reduced, loop } from './core.js';
import { Board } from './board.js';
import { Pile, hands, tilt } from './pile.js';
import { PAIRS } from './data.js';
const cv = $('#lost'), [P, I] = PAIRS.tomato, b = new Board(cv, { lines: [{ text: '404', h: 3 }, { text: 'NOTHING', h: 1 }, { text: 'HERE', h: 1.4 }], paper: P, ink: I }), btn = $('#push'); let pile = null, back = 0;
const size = () => { const r = cv.getBoundingClientRect(); b.pad = Math.max(10, Math.min(40, innerWidth * 0.022)); b.size(r.width, r.height); pile?.size(r.width, r.height); if (reduced) { b.settle(); b.draw(); } }; new ResizeObserver(size).observe(cv);
const fall = (x) => { if (!pile) { pile = new Pile(cv, { ink: I, paper: P }); hands(cv, pile); } pile.size(b.W, b.H); pile.b = []; pile.home = null; b.rows.forEach((r, i) => r.L.forEach((l, j) => { const [tv, th] = b.stems(r, l), m = l.x + l.w / 2, o = pile.add({ ch: l.ch, w: l.w * 0.86, h: r.ph * 0.86, tv, th, x: m, y: r.y + r.ph / 2, vx: (m - x) * 2.2 + 260 * (((i * 5 + j * 3) % 5) - 2), vy: -700 - 260 * ((i + j) % 3), spin: (((j * 7 + i * 3) % 5) - 2) * 3 }); o.at = [m, r.y + r.ph / 2]; })); on = true; back = 0; btn.textContent = 'Put it back'; };
let on = false; const mend = () => { pile.home = new Map(pile.b.map((o) => [o, o.at])); pile.wake(); back = 0.01; btn.textContent = 'Push it over'; };
if (reduced) btn.remove(); else {
  btn.addEventListener('click', () => { if (on && !back) mend(); else if (!on) { fall(b.W * 0.3); tilt(pile); } });
  loop(cv, (dt, t) => { if (on) { pile.step(Math.min(dt, 0.02)); pile.draw(); if (back && (back += dt) > 0.9) { on = false; back = 0; b.rows.forEach((r) => r.L.forEach((l) => (l.v = 0))); } return; } b.rows.forEach((r, i) => r.L.forEach((l, j) => (l.wave = 0.2 * Math.sin(t * 1.1 + j * 1.4 + i)))); b.step(dt); b.draw(); });
  cv.addEventListener('pointermove', (e) => { if (on) return; const r = cv.getBoundingClientRect(); b.point(e.clientX - r.left, e.clientY - r.top); }); cv.addEventListener('pointerleave', () => b.leave()); cv.addEventListener('pointerdown', (e) => { if (!on) { const r = cv.getBoundingClientRect(); fall(e.clientX - r.left); } });
}
