import { $, $$, esc, onFrame, kick, REDUCE, reveal } from './core.js';
import './end.js';
import { PORTRAIT, CREW, YEARS, ph } from './data.js';
$('#portrait').src = ph(PORTRAIT, 1100, .84, 76);
$('#crew').innerHTML = CREW.map(c => `<figure><img src="${ph(c.img, 700, 1, 72, '&crop=faces')}" alt="${esc(c.name)}" loading="lazy"><figcaption><h3>${esc(c.name)}</h3><p class="role">${esc(c.role)}</p><p>${esc(c.text)}</p></figcaption></figure>`).join('');
const s = $('#years');
s.innerHTML = YEARS.map(([y, t, d]) => `<div class="yr"><b>${y}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('');
// drag with a little throw
let down = false, sx = 0, sl = 0, v = 0, lx = 0;
s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = lx = e.clientX; sl = s.scrollLeft; v = 0; s.setPointerCapture(e.pointerId); s.classList.add('drag'); });
s.addEventListener('pointermove', e => { if (!down) return; s.scrollLeft = sl - (e.clientX - sx); v = lx - e.clientX; lx = e.clientX; });
const up = () => { if (!down) return; down = false; s.classList.remove('drag'); if (!REDUCE) kick(); };
s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
onFrame(() => { if (down || Math.abs(v) < .4) return false; s.scrollLeft += v; v *= .94; return true; });
s.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); s.scrollBy({ left: d * 340, behavior: REDUCE ? 'auto' : 'smooth' }); } });
