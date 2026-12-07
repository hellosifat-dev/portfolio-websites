import { $, $$, esc, reduce, store, params, cursorLabels, lights } from './site.js';
import { projects, sectors } from './data.js';
import { cardHTML, mountCards } from './cards.js';

const grid = $('#grid'), empty = $('#empty'), count = $('#count'), qIn = $('#q'), sortSel = $('#sort'), chipsEl = $('#chips');
const saved = store.get('work', {});
const state = { sector: params.get('sector') || saved.sector || 'All', q: saved.q || '', sort: saved.sort || 'new', view: saved.view || 'grid' };
if (!['All', ...sectors].includes(state.sector)) state.sector = 'All';

// build every card once, so their prototypes stay mounted while filtering
const tmp = document.createElement('div');
tmp.innerHTML = projects.map(p => cardHTML(p)).join('');
const cards = Object.fromEntries([...tmp.children].map(el => [el.dataset.id, el]));
grid.innerHTML = '';
let mounted = false;

chipsEl.innerHTML = ['All', ...sectors].map(s => {
  const n = s === 'All' ? projects.length : projects.filter(p => p.sector === s).length;
  return `<button class="chip" type="button" data-sector="${esc(s)}" aria-pressed="${s === state.sector}">${esc(s)} <span class="ct">${n}</span></button>`;
}).join('');
qIn.value = state.q; sortSel.value = state.sort;

function list() {
  const q = state.q.trim().toLowerCase();
  let out = projects.filter(p => (state.sector === 'All' || p.sector === state.sector) &&
    (!q || [p.name, p.client, p.summary, p.sector, p.device, ...p.platform].join(' ').toLowerCase().includes(q)));
  const by = { new: (a, b) => b.year - a.year, old: (a, b) => a.year - b.year, az: (a, b) => a.name.localeCompare(b.name), impact: (a, b) => b.impact - a.impact }[state.sort];
  return out.sort(by);
}

function render() {
  store.set('work', state);
  const next = list();
  const first = new Map();
  [...grid.children].forEach(el => first.set(el.dataset.id, el.getBoundingClientRect()));
  const keep = new Set(next.map(p => p.id));
  // leaving
  [...grid.children].forEach(el => {
    if (keep.has(el.dataset.id)) return;
    if (reduce) { el.remove(); return; }
    const r = el.getBoundingClientRect();
    el.classList.add('is-leaving');
    el._proto?.pause();
    const ghost = el; ghost.style.position = 'fixed'; ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px'; ghost.style.width = r.width + 'px'; ghost.style.zIndex = 1;
    document.body.appendChild(ghost);
    ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)' }).finished.then(() => { if (ghost.parentNode === document.body) { ghost.remove(); ghost.removeAttribute('style'); ghost.classList.remove('is-leaving'); } });
  });
  // order
  next.forEach(p => { const el = cards[p.id]; if (el.parentNode === document.body) { el.getAnimations().forEach(a => a.cancel()); el.removeAttribute('style'); el.classList.remove('is-leaving'); } grid.appendChild(el); });
  grid.classList.toggle('is-list', state.view === 'list');
  if (!mounted) { mountCards(grid, projects); mounted = true; cursorLabels(grid); lights(grid); }
  // FLIP the ones that stayed, fade in the new ones
  if (!reduce) next.forEach((p, i) => {
    const el = cards[p.id], last = el.getBoundingClientRect(), f = first.get(p.id);
    if (f) {
      const dx = f.left - last.left, dy = f.top - last.top, sx = f.width / last.width;
      if (Math.abs(dx) + Math.abs(dy) > 1 || Math.abs(sx - 1) > .01) el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 60 + i * 50, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  });
  count.textContent = `${next.length} ${next.length === 1 ? 'project' : 'projects'}${state.sector !== 'All' ? ` in ${state.sector.toLowerCase()}` : ''}${state.q ? ` matching “${state.q}”` : ''}`;
  empty.classList.toggle('show', next.length === 0);
  $$('.chip', chipsEl).forEach(c => c.setAttribute('aria-pressed', String(c.dataset.sector === state.sector)));
  $$('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
  moveThumb();
}
function moveThumb() {
  const on = $('.seg button[aria-pressed="true"]'), seg = $('.seg'), th = $('.seg .thumb');
  th.style.left = on.offsetLeft + 'px'; th.style.width = on.offsetWidth + 'px';
}

chipsEl.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; state.sector = b.dataset.sector; render(); });
let qt; qIn.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { state.q = qIn.value; render(); }, 140); });
sortSel.addEventListener('change', () => { state.sort = sortSel.value; render(); });
$$('.seg button').forEach(b => b.addEventListener('click', () => { state.view = b.dataset.view; render(); }));
$('#clear').addEventListener('click', () => { state.sector = 'All'; state.q = ''; qIn.value = ''; render(); qIn.focus(); });

render();
addEventListener('resize', moveThumb);
document.fonts?.ready.then(moveThumb);
