// The footer is a street in Dhanmondi. Every house is a page; the lights are on where you are, and Minu
// walks to the roof you point at.
import { $, $$, reduced, clamp } from './core.js';
import { C, at, house, hut, palm, lamp, layerCanvas } from './paper.js';
import { Puppet } from './minu.js';

const row = $('#street'), L = $$('li', row), K = innerWidth < 720 ? 1.1 : 1.4;
const LOOK = [{ h: 300, a: C.rose, seed: 4, top: 'flat' }, { h: 372, a: C.aqua, seed: 9, top: 'dome' }, { h: 270, a: C.marigold, seed: 14, top: 'flat' }, { h: 340, a: '#8f7bdc', seed: 21, top: 'flat' }, { h: 300, a: C.orange, seed: 27, top: 'dome' }];
const sit = []; L.forEach((li, i) => {
  const o = { w: 232, cols: 3, shut: C.leaf, ...LOOK[i] }, a = $('a', li), mk = (extra) => layerCanvas((c) => { if (!extra.glowOnly) at(c, i % 2 ? 140 : -142, 0, 0.82, (k) => (i % 2 ? palm(k, { h: 250 }) : lamp(k, {}))); house(c, { ...o, ...extra }); }, 330, 520, K, !extra.glowOnly), base = mk({ lit: 0 }), glow = mk({ lit: 0.85, glowOnly: true });
  [[base, { lit: 0 }], [glow, { lit: 0.85, glowOnly: true }]].forEach(([cv, x]) => cv.addEventListener('contextrestored', () => cv.getContext('2d').drawImage(mk(x), 0, 0))); base.className = 'hs'; glow.className = 'hs glow'; a.prepend(base, glow); li.style.setProperty('--i', i); const p = document.createElement('i'); p.className = 'perch p-roof2'; p.style.bottom = `${((o.h + 6 + (o.top === 'dome' ? 0 : 0)) / 520) * 100}%`; p.style.left = o.top === 'dome' ? '20%' : '34%'; a.append(p); sit.push(p);
});
row.classList.add('built'); if (reduced) row.classList.add('up'); else new IntersectionObserver(([e]) => row.classList.toggle('up', e.isIntersecting), { threshold: 0.22 }).observe(row);
const home = Math.max(0, L.findIndex((l) => $('[aria-current]', l))), minu = new Puppet(); let on = home; sit[home].append(minu.el);
function go(i) {
  if (i === on || i < 0) return; const a = minu.el.getBoundingClientRect(); on = i; sit[i].append(minu.el); if (reduced) return; const b = minu.el.getBoundingClientRect(), dx = a.left - b.left, dy = a.bottom - b.bottom;
  minu.el.getAnimations().forEach((x) => x.cancel()); minu.el.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.1,.8)` }, { transform: `translate(${dx / 2}px,${Math.min(dy, 0) - 70}px) rotate(${clamp(-dx / 20, -14, 14)}deg) scale(.94,1.12)`, offset: 0.5 }, { transform: 'scale(1.14,.8)', offset: 0.86 }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' });
}
L.forEach((l, i) => { l.addEventListener('pointerenter', () => go(i)); l.addEventListener('focusin', () => go(i)); }); row.addEventListener('pointerleave', () => go(home));
