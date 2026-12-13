// The step grid, used small on the home page and full size on the machine page.
import { $$, esc } from './core.js';
import { degree } from './synth.js';
import { E } from './engine.js';

export const ROWS = [['kick', 'Kick'], ['clap', 'Clap'], ['hat', 'Hat'], ['open', 'Open hat'], ['rim', 'Wood'], ['bass', 'Bass'], ['chords', 'Chords'], ['bell', 'Bell']];
const MEL = { bass: [0, 2, 3, 4, 6], chords: [0, 3, 4, 5, 6], bell: [0, 2, 4, 6, 7] };
export const KEYS = [['A minor', 45, 'minor'], ['C major', 48, 'major'], ['E minor', 40, 'minor'], ['G dorian', 43, 'dorian'], ['F phrygian', 41, 'phrygian']];
const r = (s, o = {}) => s.split('').map(c => +(o[c] ?? (c === '.' ? 0 : c === 'x' ? 1 : c)));
export const PRESETS = {
  House: { bpm: 124, swing: 14, key: 0, rows: ['x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.xx', '..x...x...x...x.', '......x..x......', '1..1..2.1..4.2..', '..1..1....3..3..', '....3....4....2.'] },
  Techno: { bpm: 134, swing: 0, key: 4, rows: ['x...x...x...x...', '............x...', 'xxxxxxxxxxxxxxxx', '..x...x...x...x.', 'x..x..x...x..x..', '.11..11..11..12.', '1...............', '......3.......5.'] },
  Electro: { bpm: 108, swing: 10, key: 3, rows: ['x..x..x...x.....', '....x.......x...', 'x.xxx.x.x.xxx.x.', '..............x.', '...x.....x....x.', '1.....1.3.4...5.', '1.......2.......', '..4..3..1.......'] },
  Kitchen: { bpm: 82, swing: 22, key: 1, rows: ['x.......x.......', '....x.......x...', '..x...x...x...x.', '................', '......x.......x.', '1.......4.......', '1...............', '2..3..4...3.5...'] },
};
export const preset = n => { const p = PRESETS[n]; return { ...p, rows: p.rows.map(x => r(x)) }; };
export const blank = () => ({ bpm: 120, swing: 0, key: 0, rows: ROWS.map(() => Array(16).fill(0)) });
const rnd = p => Math.random() < p;
export function surprise(g) {
  const bass = [1, 1, 1, 2, 3, 4], bell = [1, 2, 3, 4, 5];
  return { ...g, rows: [Array.from({ length: 16 }, (_, i) => +(i % 4 === 0 || rnd(i % 2 ? .04 : .12))), Array.from({ length: 16 }, (_, i) => +(i % 8 === 4 || rnd(.05))), Array.from({ length: 16 }, (_, i) => +rnd(i % 2 ? .35 : .85)), Array.from({ length: 16 }, (_, i) => +(i % 4 === 2 && rnd(.75))), Array.from({ length: 16 }, () => +rnd(.16)), Array.from({ length: 16 }, (_, i) => rnd(i % 4 ? .34 : .6) ? bass[Math.random() * 6 | 0] : 0), Array.from({ length: 16 }, (_, i) => rnd(i === 0 ? .9 : .1) ? 1 + (Math.random() * 4 | 0) : 0), Array.from({ length: 16 }, () => rnd(.24) ? bell[Math.random() * 5 | 0] : 0)] };
}
export function toSource(g, id = 'mine') {
  return {
    id, steps: 64, get bpm() { return g.bpm; }, get swing() { return g.swing / 100; },
    at(s) {
      const i = s & 15, [, root, scale] = KEYS[g.key], out = [];
      ROWS.forEach(([v], k) => { const x = g.rows[k][i]; if (!x) return; if (!MEL[v]) { out.push({ v, a: v === 'hat' && i % 4 ? .65 : .95 }); return; } const n = MEL[v][x - 1]; let gap = 1; while (gap < 16 && !g.rows[k][(i + gap) & 15]) gap++; out.push(v === 'bass' ? { v, n: degree(root - 12, scale, n), a: .9, len: Math.min(gap, 3), c: .55 } : v === 'chords' ? { v, n: [0, 2, 4, 6].map(q => degree(root + 12, scale, n + q)), a: .9, len: Math.min(gap, 14) * .9, c: .5 } : { v, n: degree(root + 24, scale, n), a: .7, len: 1.4, c: .4 }); });
      return out;
    },
  };
}
// A loop fits in a link: tempo.swing.key.drums.notes
export const encode = g => [g.bpm, g.swing, g.key, g.rows.slice(0, 5).map(x => parseInt(x.map(v => v ? 1 : 0).join(''), 2).toString(16).padStart(4, '0')).join(''), g.rows.slice(5).flat().join('')].join('.');
export function decode(s) {
  const m = /^(\d{2,3})\.(\d{1,2})\.([0-4])\.([0-9a-f]{20})\.([0-5]{48})$/.exec(s); if (!m) return null;
  return { bpm: Math.min(160, Math.max(70, +m[1])), swing: Math.min(40, +m[2]), key: +m[3], rows: [...[0, 1, 2, 3, 4].map(i => parseInt(m[4].slice(i * 4, i * 4 + 4), 16).toString(2).padStart(16, '0').split('').map(Number)), ...[0, 1, 2].map(i => m[5].slice(i * 16, i * 16 + 16).split('').map(Number))] };
}

export function gridView(el, g, which, change) {
  const NOTE = ['off', 'note 1', 'note 2', 'note 3', 'note 4', 'note 5'];
  el.innerHTML = which.map(k => `<div class="lane" data-v="${ROWS[k][0]}"><span class="lane-n">${esc(ROWS[k][1])}</span>${Array.from({ length: 16 }, (_, i) => `<button type="button" data-k="${k}" data-i="${i}" class="${i % 4 ? '' : 'beat'}"><i></i></button>`).join('')}</div>`).join('');
  const cells = $$('button', el), paint = () => cells.forEach(b => { const k = +b.dataset.k, v = g.rows[k][+b.dataset.i], drum = k < 5; b.dataset.on = v ? 1 : 0; b.style.setProperty('--h', drum ? 1 : .25 + v * .15); b.setAttribute('aria-pressed', !!v); b.setAttribute('aria-label', `${ROWS[k][1]}, step ${+b.dataset.i + 1}${drum ? '' : ', ' + NOTE[v]}`); });
  let draw = null;
  const put = (b, v) => { const k = +b.dataset.k, i = +b.dataset.i; if (g.rows[k][i] === v) return; g.rows[k][i] = v; paint(); change?.(); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || (draw && draw.did)) { draw = null; return; } const k = +b.dataset.k, v = g.rows[k][+b.dataset.i]; put(b, k < 5 ? +!v : (v + 1) % 6); draw = null; });
  // with a mouse, drag across a lane to draw
  el.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.pointerType !== 'mouse') { draw = null; return; } const k = +b.dataset.k, v = g.rows[k][+b.dataset.i]; draw = { k, v: v ? 0 : 1, b, did: false }; });
  el.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (!draw || !e.buttons || !b || b === draw.b || +b.dataset.k !== draw.k) return; if (!draw.did) { draw.did = true; put(draw.b, draw.v); } put(b, draw.v); });
  addEventListener('pointerup', () => { if (draw && draw.did) setTimeout(() => { draw = null; }); });
  paint(); let lit = -1;
  return { paint, set(n) { Object.assign(g, n); paint(); change?.(); }, light(step) { const i = step === null ? -1 : step & 15; if (i === lit) return; lit = i; cells.forEach(b => b.classList.toggle('now', +b.dataset.i === i)); } };
}
export const isMine = () => E.src && E.src.id === 'mine';
