import { $, $$, esc, REDUCE } from './core.js';
import { FILMS, KINDS, ph } from './data.js';
const list = $('#list'), kinds = $('#kinds'), sort = $('#sort');
let kind = 'All';
kinds.innerHTML = ['All', ...KINDS].map(k => `<button type="button" aria-pressed="${k === 'All'}">${k}</button>`).join('');
const card = f => `<article class="film-card" data-id="${f.id}" style="--wall:${f.wall};--paint:${f.paint};--slab:${f.slab};--r:${f.ratio}">
  <a href="film.html?id=${f.id}"><div class="fc-wall"><div class="fc-still" style="view-transition-name:still-${f.id}">${f.shots.slice(0, 3).map((s, i) => `<img src="${ph(s.img, 1100, f.ratio)}" alt="" loading="lazy" style="--k:${i}">`).join('')}</div></div>
  <div class="fc-txt"><h2>${esc(f.title)}</h2><p>${esc(f.logline)}</p><p class="facts"><span>${f.kind}</span><span>${f.year}</span><span>${f.min} min</span><span>${f.ratio}:1</span></p></div></a></article>`;
list.innerHTML = FILMS.map(card).join('');
const cards = $$('.film-card', list);
function apply() {
  const by = { new: (a, b) => b.year - a.year, old: (a, b) => a.year - b.year, long: (a, b) => b.min - a.min, wide: (a, b) => b.ratio - a.ratio || b.year - a.year }[sort.value];
  const order = [...FILMS].sort(by), first = new Map(cards.map(c => [c, c.hidden ? null : c.getBoundingClientRect()]));
  let n = 0;
  order.forEach(f => { const c = cards.find(x => x.dataset.id === f.id); c.hidden = kind !== 'All' && f.kind !== kind; if (!c.hidden) n++; list.append(c); });
  $('#found').textContent = `${n} ${n === 1 ? 'film' : 'films'}`;
  if (REDUCE) return;
  cards.forEach(c => { if (c.hidden) return; const a = first.get(c), b = c.getBoundingClientRect();
    if (a) c.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    else c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
}
kinds.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; kind = b.textContent; $$('button', kinds).forEach(x => x.setAttribute('aria-pressed', x === b)); apply(); });
sort.addEventListener('change', apply); apply();
