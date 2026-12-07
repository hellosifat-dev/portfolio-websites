// Work index: filter by discipline and year, kept in the URL (?tag=&year=).
import { projects, DISCIPLINES, projectUrl } from './data/projects.js';
import { SHAPES } from './shapes.js';
import { initChrome, initPageStage, onStepKeys, announce, setAccent, escapeHtml as e } from './site.js';

initChrome();

const years = [...new Set(projects.map((p) => p.year))].sort((a, b) => b - a);
const tagEl = document.getElementById('filter-tag');
const yearEl = document.getElementById('filter-year');
const grid = document.getElementById('project-grid');
const countEl = document.getElementById('filter-count');
const empty = document.getElementById('empty-state');

const chip = (group, value, label) =>
  `<button type="button" class="chip" data-group="${group}" data-value="${value}" aria-pressed="false">${e(label)}</button>`;

tagEl.innerHTML = chip('tag', '', 'All') + Object.entries(DISCIPLINES).map(([k, v]) => chip('tag', k, v)).join('');
yearEl.innerHTML = chip('year', '', 'Any year') + years.map((y) => chip('year', String(y), String(y))).join('');

grid.innerHTML = projects.map((p) => `
  <li class="project-card" data-id="${p.id}">
    <a class="project-card-link" href="./${projectUrl(p)}">
      <span class="project-card-media"><img src="./${p.gallery[0].src}" alt="" width="1200" height="800" loading="lazy" decoding="async"></span>
      <span class="project-card-top"><span>${e(p.kind)}</span><span>${p.year}</span></span>
      <h2 class="project-card-title" style="view-transition-name: title-${p.id}">${e(p.title)}</h2>
      <span class="project-card-client">${e(p.client)}</span>
      <span class="project-card-summary">${e(p.summary)}</span>
      <span class="project-card-tags">${p.tags.map((t) => `<span>${e(DISCIPLINES[t])}</span>`).join('')}</span>
    </a>
  </li>`).join('');

const cards = [...grid.querySelectorAll('.project-card')];
let field = null;
let section = 'head';
let focusIndex = 0;

function readFilters() {
  const q = new URLSearchParams(location.search);
  const tag = q.get('tag') || '';
  const year = q.get('year') || '';
  return { tag: DISCIPLINES[tag] ? tag : '', year: years.includes(Number(year)) ? year : '' };
}

function visibleProjects(f) {
  return projects.filter((p) => (!f.tag || p.tags.includes(f.tag)) && (!f.year || String(p.year) === f.year));
}

function apply(f, speak) {
  const shown = visibleProjects(f);
  cards.forEach((c) => { c.hidden = !shown.some((p) => p.id === c.dataset.id); });
  document.querySelectorAll('.chip[data-group]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.value === f[b.dataset.group]));
  });
  const label = [f.tag ? DISCIPLINES[f.tag].toLowerCase() : '', f.year ? `from ${f.year}` : ''].filter(Boolean).join(' ');
  countEl.textContent = shown.length === projects.length
    ? `Showing all ${projects.length} projects`
    : `Showing ${shown.length} of ${projects.length} projects${label ? `: ${label}` : ''}`;
  empty.hidden = shown.length > 0;
  document.title = f.tag || f.year ? `Work: ${[f.tag && DISCIPLINES[f.tag], f.year].filter(Boolean).join(', ')}, Nova Hale` : 'Work, Nova Hale';
  focusIndex = 0;
  if (shown[0]) showShape(shown[0].shape);
  if (speak) announce(countEl.textContent);
}

function setFilters(f) {
  const q = new URLSearchParams();
  if (f.tag) q.set('tag', f.tag);
  if (f.year) q.set('year', f.year);
  const url = `${location.pathname}${q.toString() ? `?${q}` : ''}`;
  history.pushState(f, '', url);
  apply(f, true);
}

document.querySelector('.filters').addEventListener('click', (ev) => {
  const b = ev.target.closest('.chip[data-group]');
  if (!b) return;
  const f = readFilters();
  f[b.dataset.group] = b.dataset.value;
  setFilters(f);
});
document.getElementById('clear-filters').addEventListener('click', () => setFilters({ tag: '', year: '' }));
window.addEventListener('popstate', () => apply(readFilters(), true));

// Hovering or focusing a card shows its shape.
cards.forEach((c) => {
  const p = projects.find((x) => x.id === c.dataset.id);
  const show = () => showShape(p.shape);
  c.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') show(); });
  c.querySelector('a').addEventListener('focus', show);
});

// J / K step the field through the visible projects and focus each card.
onStepKeys((dir) => {
  const shown = cards.filter((c) => !c.hidden);
  if (!shown.length) return false;
  focusIndex = (focusIndex + dir + shown.length) % shown.length;
  const card = shown[focusIndex];
  const p = projects.find((x) => x.id === card.dataset.id);
  card.querySelector('a').focus({ preventScroll: section === 'head' });
  if (section !== 'head') card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  announce(`${p.title}. The field forms ${SHAPES[p.shape].label}.`);
  return true;
});

function showShape(key) {
  setAccent(SHAPES[key].palette);
  if (field) field.setShape(key);
}

const first = visibleProjects(readFilters())[0] || projects[0];
apply(readFilters(), false);

field = await initPageStage({
  shapes: [first.shape, ...new Set(projects.map((p) => p.shape))].filter((k, i, a) => a.indexOf(k) === i),
  cues: (narrow) => (narrow
    ? {
      head: { d: 9, el: 0.2, sy: 0.4, fit: [0.9, 0.38], spin: 0.08, glowY: 0.75, glowSize: 3 },
      list: { d: 10, el: 0.2, fit: [1, 0.8], dim: 0.24, dust: 0.4, glowAmt: 0.5 },
    }
    : {
      head: { d: 8, az: 0.25, el: 0.38, sx: 0.4, sy: 0.04, fit: [0.46, 0.8], spin: 0.08, glowX: 0.72, glowSize: 3 },
      list: { d: 9.5, az: 0.25, el: 0.38, sx: 0.5, fit: [0.44, 0.8], dim: 0.3, dust: 0.45, glowX: 0.78, glowAmt: 0.6 },
    }),
  onSection(name) { section = name; },
});
