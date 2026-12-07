import { $, $$, esc, fmtDate, store, reduce } from './site.js';
import { notes } from './data.js';

const [lead, ...rest] = notes;
$('#featureNote').innerHTML = `<div><div class="nc-meta">Latest, ${fmtDate(lead.date)}, ${lead.minutes} min read</div><h2>${esc(lead.title)}</h2></div><p>${esc(lead.excerpt)}</p>`;
$('#featureNote').setAttribute('href', `note.html?id=${lead.id}`);

const tags = ['All', ...new Set(notes.map(n => n.tag))];
let tag = store.get('noteTag', 'All');
if (!tags.includes(tag)) tag = 'All';
const chips = $('#tagChips'), rows = $('#rows');
chips.innerHTML = tags.map(t => `<button class="chip" type="button" data-t="${esc(t)}" aria-pressed="${t === tag}">${esc(t)}</button>`).join('');

function render() {
  store.set('noteTag', tag);
  const list = notes.filter(n => tag === 'All' || n.tag === tag);
  rows.innerHTML = list.map(n => `<li class="note-row"><a href="note.html?id=${n.id}"><span class="d">${fmtDate(n.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span><h2 class="h-3">${esc(n.title)}</h2><p>${esc(n.excerpt)}</p><span class="m">${esc(n.tag)}, ${n.minutes} min</span></a></li>`).join('');
  $$('.chip', chips).forEach(c => c.setAttribute('aria-pressed', String(c.dataset.t === tag)));
  if (!reduce) $$('li', rows).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { tag = b.dataset.t; render(); } });
render();
