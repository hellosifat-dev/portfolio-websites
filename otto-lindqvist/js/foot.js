// The end of every page: the menu as loose bars you can throw, or click.
import { loop, reduced } from './core.js';
import { Pile, hands, tilt } from './pile.js';
export const PLANKS = [['WORK', 'work.html'], ['TYPEFACES', 'type.html'], ['POSTERS', 'poster.html'], ['STUDIO', 'studio.html'], ['PRICE', 'price.html']];
export function foot(cv) {
  const s = getComputedStyle(cv.closest('.foot')), p = new Pile(cv, { ink: s.color, paper: s.backgroundColor }), settle = () => { p.tidy(); for (let i = 0; i < 200; i++) p.step(0.016); p.draw(); };
  const size = () => { const r = cv.getBoundingClientRect(); p.unit = Math.max(50, Math.min(120, r.width * 0.085)); p.size(r.width, r.height); if (!p.b.length) { p.fill(cv.dataset.word || 'Hej'); p.planks(PLANKS, Math.max(44, Math.min(92, r.width * 0.062))); const list = p.b; p.ready(() => (p.b = list.slice())); } if (reduced) settle(); }; new ResizeObserver(size).observe(cv);
  hands(cv, p, { still: reduced }); cv.addEventListener('pointerup', () => tilt(p)); if (!reduced) loop(cv, (dt) => { if (p.still > 0.7) return; p.step(Math.min(dt, 0.022)); p.draw(); }); else cv.addEventListener('pointerup', settle);
}
