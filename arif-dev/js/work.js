// Work index: filter by sector and kind, search, sort, grid or list. State lives in the URL and localStorage.
import { $, $$, esc, still, fine, cover, interactive, revealAll } from './core.js';
import { projects } from './data.js';

const KEY = 'arif:work';
const grid = $('#grid'), count = $('#count'), empty = $('#empty');
const sectors = ['All', ...new Set(projects.map((p) => p.sector))];
const kinds = ['All kinds', 'Client', 'In-house', 'Open source'];

let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { saved = {}; }
const url = new URLSearchParams(location.search);
const state = {
  sector: url.get('sector') || saved.sector || 'All',
  kind: url.get('kind') || saved.kind || 'All kinds',
  q: url.get('q') ?? saved.q ?? '',
  sort: url.get('sort') || saved.sort || 'new',
  view: saved.view || 'grid',
};
if (!sectors.includes(state.sector)) state.sector = 'All';
if (!kinds.includes(state.kind)) state.kind = 'All kinds';

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  const u = new URLSearchParams();
  if (state.sector !== 'All') u.set('sector', state.sector);
  if (state.kind !== 'All kinds') u.set('kind', state.kind);
  if (state.q) u.set('q', state.q);
  if (state.sort !== 'new') u.set('sort', state.sort);
  history.replaceState(null, '', u.toString() ? `?${u}` : location.pathname);
}

/* cards are built once and reordered, so FLIP can animate them */
const els = new Map(projects.map((p) => {
  const a = document.createElement('article');
  a.className = 'card';
  a.dataset.id = p.id;
  const m = p.metrics[0];
  a.innerHTML = `${cover(p).replace('class="cover', `style="view-transition-name:v-${p.id}" class="cover`)}
  <div class="card-b">
    <div class="card-top"><h2 style="view-transition-name:t-${p.id}"><a class="stretch" href="project.html?id=${p.id}">${esc(p.name)}</a></h2><span class="yr">${p.year}, ${esc(p.sector.toLowerCase())}</span></div>
    <p>${esc(p.summary)}</p>
    <span class="metric">${m.pre || ''}${m.dec ? m.to.toFixed(m.dec) : m.to.toLocaleString('en-US')}${m.suf || ''} ${esc(m.label)}</span>
    <div class="tags">${p.stack.slice(0, 4).map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
  </div>`;
  return [p.id, a];
}));

function chipRow(el, list, key, counts) {
  el.innerHTML = list.map((v) => `<button type="button" class="chip" aria-pressed="${state[key] === v}" data-v="${esc(v)}">${esc(v)}${counts ? `<span class="n">${counts(v)}</span>` : ''}</button>`).join('');
  el.onclick = (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state[key] = b.dataset.v;
    $$('.chip', el).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    apply();
  };
}
chipRow($('#sectors'), sectors, 'sector', (v) => (v === 'All' ? projects.length : projects.filter((p) => p.sector === v).length));
chipRow($('#kinds'), kinds, 'kind');

const q = $('#q'), sort = $('#sort');
q.value = state.q;
sort.value = state.sort;
let qt;
q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { state.q = q.value.trim(); apply(); }, 120); });
sort.addEventListener('change', () => { state.sort = sort.value; apply(); });
$('#reset').addEventListener('click', () => {
  Object.assign(state, { sector: 'All', kind: 'All kinds', q: '', sort: 'new' });
  q.value = ''; sort.value = 'new';
  $$('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === 'All' || c.dataset.v === 'All kinds')));
  apply();
  q.focus();
});

/* grid / list toggle with a sliding thumb */
const seg = $('.seg'), thumb = $('.thumb', seg);
function placeThumb() {
  const on = $(`[data-view="${state.view}"]`, seg);
  thumb.style.transform = `translateX(${on.offsetLeft}px)`;
  thumb.style.width = `${on.offsetWidth}px`;
}
function setView(v, animate = true) {
  state.view = v;
  $$('button', seg).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  placeThumb();
  const swap = () => { grid.className = v === 'list' ? 'list-w' : 'grid-w'; };
  if (animate && !still && document.startViewTransition) document.startViewTransition(swap);
  else swap();
  persist();
}
seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); });

function compute() {
  const s = state.q.toLowerCase();
  const list = projects.filter((p) => (state.sector === 'All' || p.sector === state.sector)
    && (state.kind === 'All kinds' || p.kind === state.kind)
    && (!s || [p.name, p.client, p.sector, p.kind, p.summary, ...p.stack].join(' ').toLowerCase().includes(s)));
  const by = { new: (a, b) => b.year - a.year, old: (a, b) => a.year - b.year, impact: (a, b) => b.impact - a.impact, az: (a, b) => a.name.localeCompare(b.name) }[state.sort];
  return list.sort(by);
}

function apply(first = false) {
  const list = compute();
  const before = new Map();
  if (!first && !still) els.forEach((el, id) => { if (el.isConnected) before.set(id, el.getBoundingClientRect()); });
  const gr = grid.getBoundingClientRect();
  const keep = new Set(list.map((p) => p.id));
  // ghosts for cards that leave
  if (!first && !still) before.forEach((r, id) => {
    if (keep.has(id)) return;
    const g = els.get(id).cloneNode(true);
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    Object.assign(g.style, { position: 'absolute', left: `${r.left - gr.left}px`, top: `${r.top - gr.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: 0, pointerEvents: 'none', zIndex: 0 });
    grid.style.position = 'relative';
    grid.appendChild(g);
    g.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 220, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).onfinish = () => g.remove();
  });
  const ghosts = $$(':scope > [aria-hidden="true"]', grid);
  grid.replaceChildren(...list.map((p) => els.get(p.id)), ...ghosts);
  if (!first && !still) list.forEach((p, i) => {
    const el = els.get(p.id), b = before.get(p.id), a = el.getBoundingClientRect();
    if (b) {
      const dx = b.left - a.left, dy = b.top - a.top;
      if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else el.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + i * 30, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  });
  count.innerHTML = `Showing <b>${list.length}</b> of ${projects.length} projects`;
  empty.hidden = list.length > 0;
  $('#eq').textContent = state.q || [state.sector, state.kind].filter((v) => !v.startsWith('All')).join(' ') || '*';
  persist();
}

/* list view: a preview follows the cursor */
const peek = $('#peek');
if (fine && !still) {
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const loop = () => { x += (tx - x) * 0.18; y += (ty - y) * 0.18; peek.style.translate = `${x}px ${y}px`; raf = requestAnimationFrame(loop); };
  grid.addEventListener('pointermove', (e) => {
    if (state.view !== 'list') return;
    const card = e.target.closest('.card');
    if (!card) { peek.classList.remove('on'); return; }
    if (peek.dataset.id !== card.dataset.id) { peek.dataset.id = card.dataset.id; peek.innerHTML = $('.cover', card).outerHTML.replace(/view-transition-name:[^;"]+;?/, ''); }
    tx = e.clientX + 28; ty = e.clientY - 120;
    if (!peek.classList.contains('on')) { x = tx; y = ty; peek.classList.add('on'); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  });
  grid.addEventListener('pointerleave', () => { peek.classList.remove('on'); cancelAnimationFrame(raf); });
}

grid.className = state.view === 'list' ? 'list-w' : 'grid-w';
apply(true);
requestAnimationFrame(placeThumb);
if (document.fonts) document.fonts.ready.then(placeThumb);
addEventListener('resize', placeThumb);
revealAll();
interactive();
