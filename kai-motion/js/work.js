// Work index: discipline filters, search and sort, with FLIP reordering and a saved state.
import { projects, disciplines } from './data.js';
import { boot, reduce, playWhenVisible, observeReveals } from './site.js';
import { cardHTML, bindTilt } from './cards.js';

const KEY = 'km-work';
const grid = document.getElementById('wkGrid');
const chipsEl = document.getElementById('wkChips');
const q = document.getElementById('wkQ');
const sortEl = document.getElementById('wkSort');
const countEl = document.getElementById('wkCount');
const empty = document.getElementById('wkEmpty');
const emptyQ = document.getElementById('wkEmptyQ');

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const state = { f: 'all', q: '', sort: 'new', ...load() };
const urlD = new URLSearchParams(location.search).get('d');
if (urlD && disciplines.some((d) => d.id === urlD)) state.f = urlD;
if (!['all', ...disciplines.map((d) => d.id)].includes(state.f)) state.f = 'all';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };

// chips with live counts
const chipList = [{ id: 'all', label: 'All work' }, ...disciplines];
chipsEl.innerHTML = chipList.map((d) => {
  const n = d.id === 'all' ? projects.length : projects.filter((p) => p.discipline === d.id).length;
  return `<button type="button" class="chip" data-f="${d.id}" aria-pressed="${state.f === d.id}">${d.label} <span class="n">${n}</span></button>`;
}).join('');
q.value = state.q;
sortEl.value = state.sort;

const sorters = {
  new: (a, b) => b.year - a.year || b.month - a.month,
  old: (a, b) => a.year - b.year || a.month - b.month,
  az: (a, b) => a.title.localeCompare(b.title),
  long: (a, b) => b.runtime - a.runtime,
};
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function visibleList() {
  const term = norm(state.q.trim());
  return projects
    .filter((p) => state.f === 'all' || p.discipline === state.f)
    .filter((p) => !term || norm(`${p.title} ${p.client} ${p.summary}`).includes(term))
    .sort(sorters[state.sort] || sorters.new);
}

let cards = new Map();
function firstRender() {
  grid.innerHTML = projects.map((p) => cardHTML(p)).join('');
  grid.querySelectorAll('.pcard').forEach((el) => cards.set(el.dataset.id, el));
  grid.setAttribute('aria-busy', 'false');
  bindTilt(grid);
  apply(false);
}

function apply(animate = true) {
  const list = visibleList();
  const ids = new Set(list.map((p) => p.id));
  const before = new Map();
  if (animate && !reduce) cards.forEach((el, id) => { if (!el.hidden) before.set(id, el.getBoundingClientRect()); });

  cards.forEach((el, id) => { el.hidden = !ids.has(id); });
  list.forEach((p) => grid.appendChild(cards.get(p.id)));

  const n = list.length;
  const fLabel = state.f === 'all' ? 'projects' : `${(disciplines.find((d) => d.id === state.f) || {}).label.toLowerCase()} projects`;
  countEl.textContent = n ? `Showing ${n} of ${projects.length} ${n === projects.length ? 'projects' : fLabel}` : 'No matches';
  empty.hidden = n > 0;
  emptyQ.textContent = state.q.trim() ? `“${state.q.trim()}”` : 'that filter';

  if (animate) {
    // keep the results in view when the list gets shorter
    const top = countEl.getBoundingClientRect().top + scrollY - 190;
    if (scrollY > top) scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }
  if (!animate || reduce) return;
  list.forEach((p, i) => {
    const el = cards.get(p.id);
    const now = el.getBoundingClientRect();
    const was = before.get(p.id);
    if (was) {
      const dx = was.left - now.left, dy = was.top - now.top;
      if (Math.abs(dx) + Math.abs(dy) < 1) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    } else {
      el.querySelector('.pcard-media').classList.add('in');
      el.animate([
        { opacity: 0, transform: 'translateY(40px) scale(.92, 1.06)' },
        { opacity: 1, transform: 'translateY(-6px) scale(1.02, .98)', offset: 0.6 },
        { opacity: 1, transform: 'none' },
      ], { duration: 640, delay: i * 50, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
    }
  });
  if (n === 0) empty.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34, 1.56, .64, 1)' });
}

chipsEl.addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b || b.dataset.f === state.f) return;
  state.f = b.dataset.f;
  chipsEl.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === b));
  save(); apply();
});
let t;
q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = q.value; save(); apply(); }, 140); });
sortEl.addEventListener('change', () => { state.sort = sortEl.value; save(); apply(); });
document.getElementById('wkClear').addEventListener('click', () => {
  state.f = 'all'; state.q = ''; q.value = '';
  chipsEl.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.f === 'all'));
  save(); apply(); q.focus();
});

boot();
playWhenVisible(document.querySelector('.phead-scene'));
grid.setAttribute('aria-busy', 'true');
// The skeleton shows for a beat while cards (and their scenes) are built.
setTimeout(() => {
  firstRender();
  observeReveals(grid);
}, reduce ? 0 : 260);

// the filter bar gets a backdrop once it sticks under the header
const bar = document.querySelector('.wk-bar');
const stick = () => bar.classList.toggle('stuck', bar.getBoundingClientRect().top < 100 && scrollY > 200);
addEventListener('scroll', stick, { passive: true });
stick();
