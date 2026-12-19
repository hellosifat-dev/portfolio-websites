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
  // The line, the dyed cloth and its shaders are made ahead, in a quiet moment, and the cloth is hung when the box comes into view
  let made = null; const keyed = () => ({ ...words(), key: 'end ' + name() });
  const make = () => made ||= (async () => { await document.fonts.load('600 100px Kalnia', name()); const { Line } = await import('./line.js'); line = new Line(c, { pegs: 6, nu: 64, nv: 36 }); if (REDUCE) line.breeze = .12; line.ready(keyed()); await line.r.warm(line.scene, line.cam, () => new Promise(r => setTimeout(r, 16))); })();
  const idle = window.requestIdleCallback || (f => setTimeout(f, 50)); const soon = () => setTimeout(() => idle(() => make().catch(() => {}), { timeout: 5000 }), 3000); document.readyState === 'complete' ? soon() : addEventListener('load', soon);
  const PHONE = innerWidth < 820; let half = false;
  onScreen(box, async v => {
    seen = v; kick(); if (!v || asked) return; asked = true;
    try { await make(); line.hang(keyed(), REDUCE); } catch { flat(); return; }
    onFrame(t => { if (!seen) { last = t; return false; } if (PHONE && (half = !half)) return true; const dt = clamp((t - last) / 1000, 0, .05); last = t; line.gust += (1 - line.gust) * dt; line.render(dt); return !REDUCE || line.sheets.some(s => s.t < 4 || s.gone); }); // a phone draws the cloth every other frame, like the line at the top
  }, '25% 0px');
}
