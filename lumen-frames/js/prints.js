// Print shop: filter by orientation and story, sort, FLIP-animated grid, shipping table and FAQ.
import { $, $$, esc, eur, store, REDUCE, reveal, plates, magnetic } from './core.js';
import { PRINTS, SIZES, SHIPPING, STORIES, PRINT_FAQ, frame } from './data.js';
import { printCard, faqHTML, setStat } from './ui.js';

setStat($('[data-stat="n"]'), PRINTS.length);
setStat($('[data-stat="left"]'), PRINTS.reduce((s, p) => s + p.edition - p.sold, 0));
setStat($('[data-stat="sizes"]'), SIZES.length);

const ORIENT = [['all', 'All'], ['land', 'Landscape'], ['tall', 'Portrait']];
const saved = store.get('prints', {});
const st = { orient: saved.orient || 'all', story: saved.story || '', sort: saved.sort || 'new' };
const save = () => store.set('prints', st);

const orientEl = $('[data-orient]'), storySel = $('#ps-story'), sortSel = $('#ps-sort');
const grid = $('[data-grid]'), empty = $('[data-empty]'), results = $('[data-results]');
const withStory = STORIES.filter(s => PRINTS.some(p => frame(p.frame).story === s.id));
storySel.innerHTML = `<option value="">From every story</option>` + withStory.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join('');
storySel.value = st.story; sortSel.value = st.sort;
orientEl.innerHTML = ORIENT.map(([k, t]) => `<button class="chip" type="button" data-o="${k}" aria-pressed="${st.orient === k}">${t}</button>`).join('');

// render every card once; filtering hides and reorders them so FLIP can animate positions
grid.innerHTML = PRINTS.map(p => `<div class="pr-cell" data-id="${p.id}">${printCard(p)}</div>`).join('');
const cells = new Map($$('.pr-cell', grid).map(c => [c.dataset.id, c]));

function list() {
  let out = PRINTS.filter(p => {
    const f = frame(p.frame);
    if (st.orient === 'land' && f.ar < 1) return false;
    if (st.orient === 'tall' && f.ar >= 1) return false;
    if (st.story && f.story !== st.story) return false;
    return true;
  });
  const by = {
    new: (a, b) => b.released - a.released || b.sold - a.sold,
    left: (a, b) => (a.edition - a.sold) - (b.edition - b.sold),
    popular: (a, b) => b.sold - a.sold,
    az: (a, b) => frame(a.frame).title.localeCompare(frame(b.frame).title),
  }[st.sort];
  return out.sort(by);
}

function apply(animate = true) {
  const items = list();
  const first = new Map();
  if (animate && !REDUCE) cells.forEach((c, k) => { if (!c.hidden) first.set(k, c.getBoundingClientRect()); });
  const show = new Set(items.map(p => p.id));
  cells.forEach((c, k) => { c.hidden = !show.has(k); });
  items.forEach(p => grid.append(cells.get(p.id)));
  results.textContent = `${items.length} ${items.length === 1 ? 'edition' : 'editions'}${st.story ? ` from ${STORIES.find(s => s.id === st.story).title}` : ''}`;
  empty.hidden = items.length > 0;
  if (!items.length) {
    empty.innerHTML = `<p class="h4">No editions match.</p><p class="body">Try another story or orientation. A few frames are printed on request: <a class="link" href="about.html#contact">ask the studio</a>.</p><button class="btn btn-sm" type="button" data-reset><span class="btn-in">Show every edition</span></button>`;
    $('[data-reset]', empty).addEventListener('click', () => { Object.assign(st, { orient: 'all', story: '' }); sync(); });
  }
  if (!animate || REDUCE) return;
  items.forEach((p, i) => {
    const c = cells.get(p.id), a = first.get(p.id), b = c.getBoundingClientRect();
    if (a) {
      const dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else c.animate([{ opacity: 0, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  });
}
function sync() {
  $$('[data-o]', orientEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.o === st.orient));
  storySel.value = st.story; sortSel.value = st.sort;
  save(); apply();
}
orientEl.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; st.orient = b.dataset.o; sync(); });
storySel.addEventListener('change', () => { st.story = storySel.value; sync(); });
sortSel.addEventListener('change', () => { st.sort = sortSel.value; sync(); });
apply(false);

$('[data-ship] tbody').innerHTML = SHIPPING.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${r.price ? eur(r.price) : 'Free'}</td><td>${esc(r.days)}</td></tr>`).join('');
$('[data-faq]').innerHTML = faqHTML(PRINT_FAQ, 'pfaq');

plates(); reveal(); magnetic();
