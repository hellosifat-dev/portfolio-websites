// Work index: filter by kind, sort, and slide the cards to their new places.
import { $, $$, artImg, esc, tilt, reduced } from './core.js';
import { WORKS, CATS } from './data.js';
import { SCENES } from './scenes.js';

const grid = $('#grid'), chips = $('#chips'), sort = $('#sort'), count = $('#count');
const q = new URLSearchParams(location.search); let cat = CATS[q.get('kind')] ? q.get('kind') : 'all';
chips.innerHTML = [['all', 'Everything'], ...Object.entries(CATS)].map(([k, l]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === cat}">${l} <small>${k === 'all' ? WORKS.length : WORKS.filter((w) => w.cat === k).length}</small></button>`).join('');
grid.innerHTML = WORKS.map((w, i) => `<li data-id="${w.id}"><a class="card" href="project.html?id=${w.id}" style="--bg:${SCENES[w.id].bg}"><span class="pic" style="view-transition-name:art-${w.id}">${artImg(w.id, w.alt, i < 3 ? 'fetchpriority="high"' : '')}</span><span class="cap"><strong>${esc(w.title)}</strong><span>${CATS[w.cat]}, ${w.year}</span></span><span class="sum">${w.pieces} pieces, ${w.hours} hours at the desk</span></a></li>`).join('');
const items = new Map($$('li', grid).map((e) => [e.dataset.id, e]));
const ORDER = { picked: () => 0, newest: (a, b) => b.year - a.year, pieces: (a, b) => b.pieces - a.pieces, quick: (a, b) => a.hours - b.hours };

function apply(first) {
  const list = WORKS.filter((w) => cat === 'all' || w.cat === cat).sort(ORDER[sort.value]), was = new Map([...items].map(([k, e]) => [k, e.hidden ? null : e.getBoundingClientRect()]));
  items.forEach((e) => (e.hidden = true)); list.forEach((w) => { const e = items.get(w.id); e.hidden = false; grid.append(e); });
  count.textContent = `${list.length} ${list.length === 1 ? 'picture' : 'pictures'}`;
  if (first || reduced) return;
  list.forEach((w, i) => { const e = items.get(w.id), a = was.get(w.id), b = e.getBoundingClientRect(); if (a) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 560, easing: 'cubic-bezier(.2,.9,.25,1.08)' }); else e.animate([{ transform: 'perspective(900px) rotateX(-80deg)', transformOrigin: '50% 100%', opacity: 0 }, { transform: 'none', transformOrigin: '50% 100%', opacity: 1 }], { duration: 480, delay: i * 35, easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'backwards' }); });
}
chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.k; $$('button', chips).forEach((x) => x.setAttribute('aria-pressed', x === b)); history.replaceState(null, '', cat === 'all' ? 'work.html' : `work.html?kind=${cat}`); apply(); });
sort.addEventListener('change', () => apply());
apply(true); tilt($$('.card', grid), 6);
