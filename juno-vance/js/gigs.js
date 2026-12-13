// Dates: all, by kind, or the ones that are over.
import { $, $$, REDUCE } from './core.js';
import { GIGS } from './data.js';
import { gigRow, wireGigs } from './gigrow.js';
import './sound.js';

const over = g => new Date(g.date + 'T23:59') < new Date(), F = { 'Coming up': g => !over(g), Berlin: g => !over(g) && g.city === 'Berlin', 'With the disc': g => !over(g) && /disc/.test(g.what), 'Tickets left': g => !over(g) && !g.full, Past: over };
let f = 'Coming up'; $('#filter').innerHTML = Object.keys(F).map(k => `<button type="button" aria-pressed="${k === f}">${k}</button>`).join('');
const draw = () => { const l = GIGS.filter(F[f]); if (f === 'Past') l.reverse(); $('#list').innerHTML = l.map(g => gigRow(g, 0, 0, 'h2')).join('') || '<li class="none">Nothing here yet. New dates come in spring.</li>'; $('#found').textContent = `${l.length} ${l.length === 1 ? 'date' : 'dates'}`; };
$('#filter').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; f = b.textContent; $$('#filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); document.startViewTransition && !REDUCE ? document.startViewTransition(draw) : draw(); });
draw(); wireGigs($('#list'));
