// The missing page is a cloth too. Pull it, or let it fall.
import { $, clamp, REDUCE, onFrame, kick } from './core.js';
import { writer } from './write.js';
import './end.js';
(async () => {
  const c = $('.lost-gl'); let last = 0; try { await document.fonts.load('600 100px Kalnia'); const { Line } = await import('./line.js'), L = new Line(c, { pegs: 5, nu: 64, nv: 34, cover: .74 }); if (REDUCE) L.breeze = .1;
    L.hang({ fabric: 'oniko', colour: 0, words: writer(['Gone']), gather: 1.1 }, REDUCE); document.documentElement.classList.add('lit'); onFrame(t => { const dt = clamp((t - last) / 1000, 0, .05); last = t; if (c.getBoundingClientRect().bottom < 0) return false; L.render(dt); return !REDUCE || L.sheets.some(s => s.t < 4); }); kick(); } catch { c.hidden = true; }
})();
