import { $, reduced, loop } from './core.js';
import { Board } from './board.js';
import { PAIRS, } from './data.js';
const cv = $('#lost'), b = new Board(cv, { lines: [{ text: '404', h: 3 }, { text: 'NOTHING', h: 1 }, { text: 'HERE', h: 1.4 }], paper: PAIRS.tomato[0], ink: PAIRS.tomato[1] }); new ResizeObserver(() => { const r = cv.getBoundingClientRect(); b.pad = Math.max(10, Math.min(40, innerWidth * 0.022)); b.size(r.width, r.height); if (reduced) b.settle(); b.draw(); }).observe(cv);
if (!reduced) { loop(cv, (dt, t) => { b.rows.forEach((r, i) => r.L.forEach((l, j) => (l.wave = 0.2 * Math.sin(t * 1.1 + j * 1.4 + i)))); b.step(dt); b.draw(); }); cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); b.point(e.clientX - r.left, e.clientY - r.top); }); cv.addEventListener('pointerleave', () => b.leave()); }
