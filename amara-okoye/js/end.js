// The ending, on every page: the line again, with the last cloth you touched on it. Write your name and it is printed on the cloth.
import { $, clamp, REDUCE, store, onFrame, onScreen, kick } from './core.js';
import { swatch } from './fabrics.js';
import { writer } from './write.js';

const box = $('.end'), c = box && $('.end-gl', box), input = box && $('#cloth-name');
let line = null, seen = false, asked = false, last = 0, id = store.get('cloth', 'eleko'), timer = 0;
const name = () => (input.value.trim() || 'Yours').slice(0, 14), words = () => { const w = name(); return { fabric: id, colour: 0, words: writer([w[0].toUpperCase() + w.slice(1)]), gather: 1.09, cover: innerWidth < 700 ? .62 : .72 }; };
const flat = () => { box.classList.add('end-flat'); swatch(c, id, 0, 120); };
if (box) {
  input.value = store.get('name', ''); input.addEventListener('input', () => { store.set('name', input.value.trim()); clearTimeout(timer); timer = setTimeout(() => { if (line) { line.print(words()); line.gust = 2; kick(); } }, 260); });
  $('form', box).addEventListener('submit', e => { e.preventDefault(); if (line) { line.print(words()); line.gust = 3; kick(); } if (e.isTrusted) $('a', box).focus(); });
  addEventListener('cloth', e => { id = e.detail; if (line) { line.hang(words(), true); kick(); } });
  onScreen(box, async v => {
    seen = v; kick(); if (!v || asked) return; asked = true;
    try { await document.fonts.load('600 100px Kalnia', name()); const { Line } = await import('./line.js'); line = new Line(c, { pegs: 6, nu: 64, nv: 36 }); if (REDUCE) line.breeze = .12; line.hang(words(), REDUCE); } catch { flat(); return; }
    onFrame(t => { const dt = clamp((t - last) / 1000, 0, .05); last = t; if (!seen) return false; line.gust += (1 - line.gust) * dt; line.render(dt); return !REDUCE || line.sheets.some(s => s.t < 4 || s.gone); });
  }, '25% 0px');
}
