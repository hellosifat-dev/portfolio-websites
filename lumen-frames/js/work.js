// The archive: filter, search, sort, favourites (light table), two layouts with FLIP transitions, deep-linked lightbox.
import { $, $$, esc, store, params, REDUCE, icon, toast, plates } from './core.js';
import { src, srcset, FRAMES, STORIES, story, frame } from './data.js';
import { openLightbox, favs } from './lightbox.js';

const KINDS = [['all', 'All'], ['travel', 'Travel'], ['portrait', 'Portraits']];
const TAGS = [['mountain', 'Mountains'], ['water', 'Water'], ['city', 'Streets'], ['desert', 'Desert'], ['night', 'After dark']];

// stats
const countries = new Set(FRAMES.map(f => f.country)).size, rolls = STORIES.reduce((s, x) => s + x.rolls, 0);
const dd = $$('.stats dd');
[[FRAMES.length, dd[0]], [countries, dd[1]], [rolls, dd[2]]].forEach(([n, el]) => { el.dataset.count = n; if (el.textContent !== '0') el.textContent = n; });

const saved = store.get('work', {});
const st = {
  kind: saved.kind || 'all', tags: saved.tags || [], q: '', story: params.get('story') || saved.story || '',
  sort: saved.sort || 'new', favs: false, view: saved.view || 'grid',
};
const save = () => store.set('work', { kind: st.kind, tags: st.tags, story: st.story, sort: st.sort, view: st.view });

const kindEl = $('[data-kind]'), tagEl = $('[data-tags]'), q = $('#q'), storySel = $('#story-sel'), sortSel = $('#sort-sel');
const favBtn = $('[data-favs]'), favN = $('[data-favn]'), grid = $('[data-grid]'), empty = $('[data-empty]'), results = $('[data-results]');

storySel.innerHTML = `<option value="">All stories</option>` + STORIES.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join('') + `<option value="none">Between stories</option>`;

function base() { return FRAMES.filter(f => (st.kind === 'all' || f.type === st.kind) && (!st.story || (st.story === 'none' ? !f.story : f.story === st.story))); }
function chips() {
  const b = base();
  kindEl.innerHTML = KINDS.map(([id, l]) => {
    const n = FRAMES.filter(f => (id === 'all' || f.type === id) && (!st.story || (st.story === 'none' ? !f.story : f.story === st.story))).length;
    return `<button type="button" class="chip" aria-pressed="${st.kind === id}" data-k="${id}">${l} <span class="n">${n}</span></button>`;
  }).join('');
  tagEl.innerHTML = TAGS.map(([id, l]) => `<button type="button" class="chip" aria-pressed="${st.tags.includes(id)}" data-t="${id}">${l} <span class="n">${b.filter(f => f.tags.includes(id)).length}</span></button>`).join('');
}

function list() {
  const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
  const fav = favs.all();
  let out = base().filter(f => (!st.tags.length || st.tags.every(t => f.tags.includes(t))) && (!st.favs || fav.includes(f.id)));
  if (words.length) out = out.filter(f => {
    const hay = [f.title, f.place, f.country, f.tags.join(' '), f.story ? story(f.story).title : '', f.exif.film, f.exif.camera, f.code].join(' ').toLowerCase();
    return words.every(w => hay.includes(w));
  });
  const by = { new: (a, b) => b.date.localeCompare(a.date), old: (a, b) => a.date.localeCompare(b.date), north: (a, b) => b.lat - a.lat, east: (a, b) => a.lon - b.lon, az: (a, b) => a.title.localeCompare(b.title) }[st.sort];
  return out.sort(by);
}

function tile(f, i) {
  const s = f.story ? story(f.story) : null, on = favs.has(f.id);
  return `<figure class="tile" data-id="${f.id}" style="--ar:${f.ar}">
    <button class="tile-open plate" type="button" data-af="View" aria-label="Open ${esc(f.title)}, ${esc(f.place)}">
      <img src="${src(f.img, f.ar < 1 ? 600 : 900)}" srcset="${srcset(f.img, [400, 600, 900, 1300])}" sizes="(max-width: 600px) 92vw, (max-width: 1100px) 46vw, 30vw" alt="${esc(f.alt)}" loading="${i < 6 ? 'eager' : 'lazy'}" decoding="async">
    </button>
    <figcaption class="tile-cap">
      <span class="tile-code edge">${esc(f.code)}</span>
      <span class="tile-t">${esc(f.title)}</span>
      <span class="tile-p">${esc(f.place)}, ${f.year}${s ? `. ${esc(s.title)}` : ''}</span>
      <span class="tile-x num">${f.exif.focal}mm f/${f.exif.aperture} ${esc(f.exif.shutter)} ISO ${f.exif.iso}</span>
    </figcaption>
    <button class="fav" type="button" aria-pressed="${on}" aria-label="${on ? 'Remove from' : 'Add to'} light table: ${esc(f.title)}">${icon.heart}</button>
  </figure>`;
}

let shown = [];
function render({ flip = true } = {}) {
  const items = list();
  // FLIP: first
  const first = new Map();
  if (flip && !REDUCE) $$('.tile', grid).forEach(t => first.set(t.dataset.id, t.getBoundingClientRect()));
  grid.className = 'grid ' + (st.view === 'sheet' ? 'is-sheet' : 'is-grid');
  grid.innerHTML = items.map(tile).join('');
  plates(grid);
  shown = items;
  const n = items.length;
  results.textContent = n === FRAMES.length ? `All ${n} frames` : `${n} of ${FRAMES.length} frames`;
  empty.hidden = n > 0;
  if (!n) {
    const favMode = st.favs && !favs.all().length;
    empty.innerHTML = `<svg viewBox="0 0 64 64" fill="none" stroke="#e39b3b" stroke-width="1.4" aria-hidden="true"><rect x="6" y="14" width="52" height="36" rx="2"/><circle cx="32" cy="32" r="10"/><path d="M26 32h12M32 26v12" transform="rotate(45 32 32)"/></svg>
      <h3 class="h3">${favMode ? 'Your light table is empty' : 'No frames match'}</h3>
      <p class="body">${favMode ? 'Press the heart on any photograph, or F in the viewer, to lay it out here. Your picks stay on this device.' : 'Nothing in the archive fits every filter at once. Try fewer filters or a different word.'}</p>
      <button class="btn" type="button" data-reset><span class="btn-in">${favMode ? 'Back to all frames' : 'Clear all filters'}</span></button>`;
    $('[data-reset]', empty).addEventListener('click', reset);
  }
  // FLIP: invert and play
  if (first.size) {
    $$('.tile', grid).forEach((t, i) => {
      const a = first.get(t.dataset.id), b = t.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) return;
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01) return;
        t.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 640, easing: 'cubic-bezier(.16,1,.3,1)' });
      } else t.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: Math.min(i, 12) * 22, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
  }
}

function sync() {
  chips();
  q.value = st.q; storySel.value = st.story; sortSel.value = st.sort;
  favBtn.setAttribute('aria-pressed', st.favs);
  favN.textContent = favs.all().length;
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === st.view));
}
function update(o = {}) { save(); sync(); render(o); }
function reset() { Object.assign(st, { kind: 'all', tags: [], q: '', story: '', favs: false }); update(); }

kindEl.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; st.kind = b.dataset.k; update(); });
tagEl.addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  const t = b.dataset.t; st.tags = st.tags.includes(t) ? st.tags.filter(x => x !== t) : [...st.tags, t]; update();
});
let qt; q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { st.q = q.value; render(); results.textContent += st.q ? ` for "${st.q}"` : ''; }, 160); });
storySel.addEventListener('change', () => { st.story = storySel.value; update(); });
sortSel.addEventListener('change', () => { st.sort = sortSel.value; update(); });
favBtn.addEventListener('click', () => { st.favs = !st.favs; update(); });
$$('[data-view]').forEach(b => b.addEventListener('click', () => { if (st.view === b.dataset.view) return; st.view = b.dataset.view; update(); }));

grid.addEventListener('click', e => {
  const fav = e.target.closest('.fav');
  if (fav) {
    const id = fav.closest('.tile').dataset.id, on = favs.toggle(id);
    fav.setAttribute('aria-pressed', on);
    fav.setAttribute('aria-label', `${on ? 'Remove from' : 'Add to'} light table: ${frame(id).title}`);
    if (!REDUCE) fav.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    toast(on ? `${frame(id).title} is on your light table` : 'Removed from your light table', on ? { label: 'Show', onClick: () => { st.favs = true; update(); scrollTo({ top: grid.getBoundingClientRect().top + scrollY - 200, behavior: REDUCE ? 'auto' : 'smooth' }); } } : null);
    if (st.favs && !on) setTimeout(() => update(), 260);
    return;
  }
  const open = e.target.closest('.tile-open');
  if (open) openAt(shown.findIndex(f => f.id === open.closest('.tile').dataset.id), open.querySelector('img'));
});

function openAt(i, fromEl) {
  if (i < 0) return;
  openLightbox(shown, i, fromEl, f => {
    const u = new URL(location.href);
    if (f) u.searchParams.set('frame', f.id); else u.searchParams.delete('frame');
    history.replaceState(null, '', u);
  });
}
document.addEventListener('favs', () => { favN.textContent = favs.all().length; $$('.tile').forEach(t => { const on = favs.has(t.dataset.id); const b = $('.fav', t); b.setAttribute('aria-pressed', on); }); });

// keyboard shortcut: / focuses search
addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !document.querySelector('.lb.on')) { e.preventDefault(); q.focus(); } });

sync();
render({ flip: false });

// deep link: ?frame=id opens the viewer on that frame
const deep = params.get('frame');
if (deep && frame(deep)) {
  let i = shown.findIndex(f => f.id === deep);
  if (i < 0) { reset(); i = shown.findIndex(f => f.id === deep); }
  setTimeout(() => openAt(i, $(`.tile[data-id="${deep}"] img`)), 300);
}
