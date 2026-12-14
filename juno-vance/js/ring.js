// The round sequencer. Four rings, the inner two with eight places, the outer two with sixteen.
// A tap lets a drop of paint fall on the plate and the arm plays it when it comes past.
import { $, $$, REDUCE, clamp } from './core.js';
import { E } from './engine.js';

const LANES = [[0, 'Kick', 8], [1, 'Clap', 8], [2, 'Hat', 16], [7, 'Bell', 16]], NOTE = ['off', 'note 1', 'note 2', 'note 3', 'note 4', 'note 5'];
export function ring(el, g, S, { change, first }) {
  const cells = [], lv = new Float32Array(64), vel = new Float32Array(64), lit = new Float32Array(64);
  el.insertAdjacentHTML('beforeend', LANES.map(([k, n, c], r) => Array.from({ length: c }, (_, i) => { const a = i / c * Math.PI * 2, q = (.3 + r * .2) * 50; return `<button type="button" data-r="${r}" data-i="${i * 16 / c}" data-k="${k}" style="left:${50 + Math.sin(a) * q}%;top:${50 - Math.cos(a) * q}%"></button>`; }).join('')).join(''));
  cells.push(...$$('button[data-r]', el));
  const paint = () => cells.forEach(b => { const k = +b.dataset.k, i = +b.dataset.i, v = g.rows[k][i]; b.setAttribute('aria-pressed', !!v); b.setAttribute('aria-label', `${LANES[b.dataset.r][1]}, step ${i + 1}${k === 7 ? ', ' + NOTE[v] : ''}`); });
  const put = (b, v) => { const k = +b.dataset.k, i = +b.dataset.i; if (g.rows[k][i] === v) return; g.rows[k][i] = v; const r = +b.dataset.r; vel[r * 16 + i] = v ? 14 : -6; if (v && S.disc) { const c = r < 2 ? 8 : 16, a = i / 16 * Math.PI * 2, q = .3 + r * .2; S.disc.poke(Math.sin(a) * q, -Math.cos(a) * q, .5); } paint(); change?.(); };
  let draw = null;
  el.addEventListener('pointerdown', e => { const b = e.target.closest('button[data-r]'); if (!b || e.pointerType !== 'mouse') { draw = null; return; } draw = { r: b.dataset.r, v: g.rows[+b.dataset.k][+b.dataset.i] ? 0 : 1, b, did: false }; });
  el.addEventListener('pointerover', e => { const b = e.target.closest('button[data-r]'); if (!draw || !e.buttons || !b || b === draw.b || b.dataset.r !== draw.r) return; if (!draw.did) { draw.did = true; put(draw.b, draw.v); } put(b, draw.v); });
  addEventListener('pointerup', () => { if (draw?.did) setTimeout(() => { draw = null; }); });
  el.addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (!b || draw?.did) { draw = null; return; } draw = null; const k = +b.dataset.k, v = g.rows[k][+b.dataset.i]; put(b, k < 5 ? +!v : (v + 1) % 6); first?.(); });
  const arm = $('.arm', el); let was = -1; paint();
  // keep only the steps that have a place on the rings
  const clean = () => { for (const k of [0, 1]) g.rows[k] = g.rows[k].map((v, i) => i % 2 ? 0 : v); };
  clean();
  return {
    paint, set(n) { Object.assign(g, n); clean(); paint(); change?.(); },
    // on: the rings are in place. mine: my beat is the one that runs
    frame(on, mine, dt) {
      const D = S.disc, step = mine ? E.now & 15 : -1; if (mine) arm.style.transform = `rotate(${(E.pos() % 16) * 22.5}deg)`;
      if (step !== was) { was = step; cells.forEach(b => b.classList.toggle('now', +b.dataset.i === step)); for (let r = 0; r < 4; r++) if (step >= 0 && g.rows[LANES[r][0]][step]) lit[r * 16 + step] = 1; }
      if (!D) return; D.cells = clamp(D.cells + (on ? dt : -dt) * 2.6); if (REDUCE) D.cells = +on; if (D.cells < .01) return;
      for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const j = r * 16 + i, v = g.rows[LANES[r][0]][i], to = v ? (r === 3 ? .55 + v * .12 : 1) : 0; vel[j] += ((to - lv[j]) * 260 - vel[j] * 17) * dt; lv[j] = clamp(lv[j] + vel[j] * dt, 0, 1.6); if (REDUCE) lv[j] = to; lit[j] *= Math.exp(-dt * 5); D.cell[j * 4] = lv[j]; D.cell[j * 4 + 1] = lit[j] * 1.4; }
    },
  };
}
