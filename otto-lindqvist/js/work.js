// Work: every logo on one page, all driven by one slider.
import { $, $$, reduced, loop, isReel } from './core.js';
import { CASES, SMALL, PAIRS } from './data.js';
import { live } from './marks.js';

$('#tiles').innerHTML = CASES.map((k) => `<li><a class="p-${k.pair}" href="project.html?id=${k.id}"><canvas role="img" aria-label="${k.name} logo"></canvas><span class="tile-t"><b>${k.name}: ${k.line}</b><span data-v></span></span></a></li>`).join('');
$('#small').innerHTML = SMALL.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
const T = $$('#tiles a').map((el, i) => ({ el, k: CASES[i], out: $('[data-v]', el), m: live($('canvas', el), CASES[i].id, PAIRS[CASES[i].pair][1], { pad: 0, v: 0.5 }) })), all = $('#all'), out = $('#all-o'); let hover = null, mine = false;
const set = () => { const v = all.value / 100; out.textContent = v < 0.03 ? 'at rest' : v > 0.97 ? 'flat out' : `${all.value} %`; T.forEach((t) => { if (t !== hover) t.m.to(v); }); };
all.addEventListener('input', () => { mine = true; set(); }); set(); out.textContent = 'halfway';
T.forEach((t) => { t.el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; hover = t; const r = t.el.getBoundingClientRect(); t.m.to((e.clientX - r.left) / r.width); }); t.el.addEventListener('pointerleave', () => { hover = null; t.m.to(all.value / 100); }); });
const PHONE = innerWidth < 900; let n = 0; const seen = new Set(), eye = new IntersectionObserver((E) => E.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))), { rootMargin: '60px' }); T.forEach((x) => eye.observe(x.el));
loop($('#main'), (dt, t) => { n++; T.forEach((x, i) => { if (!seen.has(x.el) || (PHONE && (n + i) % 2)) return; if (!mine && !reduced && x !== hover) x.m.to(0.5 + 0.42 * Math.sin(t * 0.7 + i * 1.1)); x.m.frame(PHONE ? Math.min(0.033, dt * 2) : dt, reduced ? 0 : t); if (n % 8 > 1) return; const s = `${x.k.part}: ${x.k.unit(x.m.v)}`; if (x.out.textContent !== s) x.out.textContent = s; }); });
