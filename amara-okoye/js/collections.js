// Collections: four full-width bands of looks, filtered by occasion.
import { $, $$, esc, params, REDUCE, onScreen } from './core.js';
import { COLLECTIONS, LOOKS, estimate, money } from './data.js';
import './end.js';

const uses = ['All', ...new Set(LOOKS.map(l => l.for))];
let use = uses.find(u => u.toLowerCase() === params.get('for')) || 'All';
$('#f-for').innerHTML = uses.map(u => `<button type="button" aria-pressed="${u === use}">${u}</button>`).join('');
$('#bands').innerHTML = COLLECTIONS.map(c => `<section class="band" id="${c.id}" style="--bg:${c.bg};--on:${c.ink}" aria-labelledby="h-${c.id}">
  <div class="band-head wrap"><h2 id="h-${c.id}" class="huge">${c.name}</h2><p>${esc(c.text)}</p></div>
  <div class="band-looks">${LOOKS.filter(l => l.of === c.id).map(l => `<a class="lk" data-for="${l.for}" href="look.html?id=${l.id}"><img src="media/${l.id}.webp" width="820" height="1100" alt="" loading="lazy"><span class="lk-name">${esc(l.name)}</span><span class="lk-price">${l.for}, ${money(estimate(l.spec).total)}</span></a>`).join('')}</div></section>`).join('');

function apply(anim) {
  $$('#f-for button').forEach(b => b.setAttribute('aria-pressed', b.textContent === use));
  const go = () => {
    let n = 0;
    $$('.band').forEach(b => { let k = 0; $$('.lk', b).forEach(a => { const on = use === 'All' || a.dataset.for === use; a.hidden = !on; k += on; }); b.hidden = !k; b.classList.toggle('few', k < 3); b.classList.toggle('whole', use === 'All'); n += k; });
    $('#found').textContent = `${n} looks${use === 'All' ? ', all made to order' : ' for ' + { Day: 'the day', Work: 'work', Party: 'parties', Evening: 'the evening', Ceremony: 'ceremonies' }[use]}`;
  };
  anim && document.startViewTransition && !REDUCE ? document.startViewTransition(go) : go();
}
$('#f-for').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { use = b.textContent; apply(true); } });
apply();
const at = COLLECTIONS.find(c => '#' + c.id === location.hash);
// With every look on show, each collection stands on its own rail: push it, tap a look to turn it round
let gl = false; try { gl = !!document.createElement('canvas').getContext('webgl2'); } catch { /* none */ }
if (gl) $$('.band').forEach(b => { const box = document.createElement('div'); box.className = 'rail band-rail'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Looks you can push along'); b.append(box); b.classList.add('has-rail'); onScreen(b, v => { if (v && !box.dataset.ok) { box.dataset.ok = 1; import('./rail.js').then(m => m.rail(box, LOOKS.filter(l => l.of === b.id), { title: false })).catch(() => { b.classList.remove('has-rail'); box.remove(); }); } }, '60% 0px'); });
if (at) requestAnimationFrame(() => $('#' + at.id).scrollIntoView({ behavior: 'instant' }));
