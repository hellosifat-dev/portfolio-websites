// Home page: the studio film (preloader, chapters, studies, work reel), the
// filterable index of every project and the enquiry form.
import { initHeader, prefersReducedMotion, escapeHtml, initLineReveals, initMagnetic, countUp, initViewTransitionNames } from './common.js';
import { projects, TYPES, yearsOf, photo } from './data/projects.js';

const root = document.documentElement;
const reduced = prefersReducedMotion();
const $ = id => document.getElementById(id);
const stage = $('stage');
const filmEl = $('film');
const chapters = [...filmEl.querySelectorAll('.ch')];
let director = null;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}
const canFilm = hasWebGL();
if (canFilm) root.classList.add('film');
if (canFilm && !reduced) root.classList.add('pinned');

initHeader({
  isSolid: () => (root.classList.contains('film') ? filmEl.getBoundingClientRect().bottom <= 80 : scrollY > 12),
});
initMagnetic();
initViewTransitionNames({
  title: a => {
    const host = a.closest('.reel-item, .obj');
    return host ? host.querySelector('.ri-title, h3') : null;
  },
  media: a => {
    const host = a.closest('.obj');
    return host ? host.querySelector('.obj-media img') : null;
  },
});

/* ---------- Curtain ---------- */
const curtain = { draw: $('curtain-draw'), pct: $('curtain-pct'), bar: $('curtain-bar'), label: $('curtain-label') };
let shownProgress = 0;
function setProgress(p, text) {
  p = Math.max(shownProgress, Math.min(1, p));
  shownProgress = p;
  curtain.pct.textContent = String(Math.round(p * 100));
  curtain.bar.style.setProperty('--p', p.toFixed(3));
  curtain.draw.style.setProperty('--draw', (100 - p * 100).toFixed(1));
  if (text) curtain.label.textContent = text;
}
function liftCurtain() { root.classList.add('curtain-off'); }

// Download the 3D engine ourselves so the meter shows real progress; the module import
// that follows is then served from the HTTP cache.
async function fetchEngine() {
  const TOTAL = 803418;
  try {
    const res = await fetch('./vendor/three.min.js');
    if (!res.ok || !res.body) return;
    const reader = res.body.getReader();
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      got += value.length;
      setProgress(0.04 + 0.5 * Math.min(1, got / TOTAL), 'Opening the studio');
    }
  } catch (e) { /* the import below fetches it anyway */ }
}

/* ---------- Material studies ---------- */
const STUDY_TEXT = {
  glass: {
    name: 'frosted glass',
    note: 'Acid-etched borosilicate with a 4 mm wall. Light arrives without showing where it comes from.',
    id: 'nimbus', linkText: 'Became the Nimbus pendant, 2025',
  },
  ceramic: {
    name: 'glazed ceramic',
    note: 'Stoneware in a pale celadon glaze, fired twice for a surface that asks to be picked up.',
    id: 'hum', linkText: 'Became the Hum vessel speaker, 2024',
  },
  aluminium: {
    name: 'brushed aluminium',
    note: 'Spun, then brushed by hand along the curve so a line of light travels with you as you move.',
    id: 'stem', linkText: 'Became the Stem reading lamp, 2024',
  },
  film: {
    name: 'iridescent film',
    note: 'Dichroic film laminated to glass. Its colour depends on where you stand and the time of day.',
    id: 'halo', linkText: 'Became the Halo light object, 2026',
  },
};
const STORE_KEY = 'iris-vale:study';
const studyButtons = [...document.querySelectorAll('.study')];
const wall = $('wall-label');
const field = name => wall.querySelector(`[data-field="${name}"]`);
const hint = $('hint');
let current = 'glass';
let pendingStudy = null, pendingTimer = 0;

function studyFromHash() {
  const m = location.hash.match(/^#study=([a-z]+)$/);
  return m && STUDY_TEXT[m[1]] ? m[1] : null;
}
function storedStudy() {
  try { const v = localStorage.getItem(STORE_KEY); return STUDY_TEXT[v] ? v : null; } catch (e) { return null; }
}
function showStudy(key, { remember = false, instant = false } = {}) {
  const s = STUDY_TEXT[key];
  if (!s) return;
  current = key;
  root.dataset.study = key;
  studyButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.study === key)));
  field('name').textContent = s.name;
  field('note').textContent = s.note;
  const link = field('link');
  link.href = `./project.html?id=${s.id}`;
  link.textContent = s.linkText;
  if (director) director.setStudy(key, { instant });
  if (remember) {
    try { localStorage.setItem(STORE_KEY, key); } catch (e) { /* private mode */ }
    history.replaceState(null, '', `${location.pathname}${location.search}#study=${key}`);
  }
}
// In the pinned film the scroll position chooses the study, so a button moves the
// scroll to that study's part of the chapter; other studies passed on the way are ignored.
function chooseStudy(key, { jump = true } = {}) {
  showStudy(key, { remember: true });
  if (director && root.classList.contains('pinned') && jump) {
    pendingStudy = key;
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { pendingStudy = null; }, 2600);
    scrollTo({ top: director.scrollForStudy(key), behavior: 'instant' });
  }
}
function onStudyScroll(key) {
  if (pendingStudy) {
    if (key === pendingStudy) { pendingStudy = null; clearTimeout(pendingTimer); }
    return;
  }
  if (key !== current) showStudy(key);
}
studyButtons.forEach(b => b.addEventListener('click', () => chooseStudy(b.dataset.study)));
addEventListener('hashchange', () => { const k = studyFromHash(); if (k && k !== current) chooseStudy(k); });
const hashStudy = studyFromHash();
showStudy(hashStudy || storedStudy() || 'glass', { instant: true });

/* ---------- Work reel ---------- */
const reel = $('reel');
const reelPrev = $('reel-prev'), reelNext = $('reel-next'), reelCount = $('reel-count');
reel.innerHTML = projects.map((p, i) => {
  const href = `./project.html?id=${p.id}`;
  return `<li class="reel-item" data-i="${i}">
    <p class="ri-kind">${TYPES[p.type]}, ${p.year}</p>
    <h3 class="ri-title"><a href="${href}">${escapeHtml(p.title)}</a></h3>
    <p class="ri-meta">${escapeHtml(p.material)} for ${escapeHtml(p.client)}</p>
    <a class="ri-more" href="${href}">Read the case study<span class="sr-only">: ${escapeHtml(p.title)}</span></a>
  </li>`;
}).join('');
const reelItems = [...reel.children];
let reelIndex = -1;
function setReel(i) {
  if (i === reelIndex) return;
  reelIndex = i;
  reelItems.forEach((li, k) => li.classList.toggle('is-current', k === i));
  reelCount.textContent = `${i + 1} of ${reelItems.length}`;
  reelPrev.disabled = i <= 0;
  reelNext.disabled = i >= reelItems.length - 1;
}
setReel(0);
const goItem = (n, behavior = 'smooth') => {
  if (!director) return;
  scrollTo({ top: director.scrollForItem(Math.max(0, Math.min(reelItems.length - 1, n))), behavior: reduced ? 'instant' : behavior });
};
reelPrev.addEventListener('click', () => goItem(reelIndex - 1));
reelNext.addEventListener('click', () => goItem(reelIndex + 1));
reel.addEventListener('focusin', e => {
  const li = e.target.closest('.reel-item');
  if (li && root.classList.contains('pinned') && +li.dataset.i !== reelIndex) goItem(+li.dataset.i, 'instant');
});

/* ---------- Chapter state driven by the film ---------- */
const filmNavLinks = [...document.querySelectorAll('#film-nav a')];
const steps = [...document.querySelectorAll('#steps .step')];
const ticks = [...document.querySelectorAll('.step-ticks span')];
const layerItems = [...document.querySelectorAll('#layers li')];
const insideCh = $('inside');
const printLayer = $('print-layer');
let active = -1, stepIndex = -1, lastPrint = -1, counted = false, heroReady = reduced, lastU = 0;

function setActive(i) {
  if (i === active) return;
  active = i;
  chapters.forEach((c, k) => c.classList.toggle('is-active', k === i));
  filmNavLinks.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  if (i === 1 && !counted) { counted = true; document.querySelectorAll('[data-count]').forEach(el => countUp(el)); }
}
function setStep(i) {
  if (i === stepIndex) return;
  stepIndex = i;
  steps.forEach((s, k) => s.classList.toggle('is-current', k === i));
  ticks.forEach((t, k) => { t.classList.toggle('is-on', k < i); t.classList.toggle('is-current', k === i); });
}
setStep(0);

function onFrame(f) {
  const u = f.u;
  lastU = u;
  if (heroReady || u > 0.3) setActive(Math.min(chapters.length - 1, Math.floor(u + 0.08)));
  root.classList.toggle('scrolled', u > 0.12);
  root.classList.toggle('past-film', u > 6.9);
  setStep(Math.round(f.step));
  setReel(Math.round(f.reel));
  const pl = Math.max(1, Math.round(f.print * 1280));
  if (pl !== lastPrint) { lastPrint = pl; printLayer.textContent = pl.toLocaleString('en-US'); }
  insideCh.classList.toggle('is-exploded', f.explode > 0.6);
  if (labelsOn && f.explode > 0.01) {
    layerItems.forEach((li, k) => {
      const a = f.anchors[k];
      li.style.setProperty('--x', `${Math.round(a.x - 56)}px`);
      li.style.setProperty('--y', `${Math.round(a.y)}px`);
    });
  }
}

let labelsOn = false;
function checkLabels() {
  labelsOn = root.classList.contains('pinned') && innerWidth >= 1000 && innerWidth / innerHeight > 1.15;
  root.classList.toggle('labels', labelsOn);
}
checkLabels();
addEventListener('resize', checkLabels);

/* ---------- Line reveals ---------- */
if (root.classList.contains('pinned')) {
  const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  fontsReady.then(() => initLineReveals(filmEl));
}

/* ---------- Grain ---------- */
function grainUrl() {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  const img = g.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

/* ---------- Start the film ---------- */
const stillBtn = $('still-btn');
function fallback() {
  root.classList.remove('film', 'pinned', 'labels');
  labelsOn = false;
  stillBtn.hidden = true;
  hint.textContent = 'Choose a material to see each study.';
  chapters.forEach(c => c.classList.add('is-active'));
  liftCurtain();
}

async function startFilm() {
  setProgress(0.02, 'Opening the studio');
  await fetchEngine();
  const { createFilm } = await import('./film/film.js');
  stage.style.setProperty('--grain', `url(${grainUrl()})`);
  director = await createFilm({
    stage, chapters, projects, reduced, study: current,
    onFrame, onStudyScroll,
    onProgress: (p, text) => setProgress(0.55 + 0.45 * p, text),
  });
  stillBtn.hidden = false;
  setProgress(1, 'Ready');
  director.layout();
  new IntersectionObserver(([e]) => director.setRunning(e.isIntersecting), { rootMargin: '10% 0px' }).observe(filmEl);
  await new Promise(r => setTimeout(r, reduced ? 0 : 260));
  liftCurtain();
  director.startIntro();
  stage.dataset.ready = '1';
  if (reduced) { heroReady = true; }
  else setTimeout(() => { heroReady = true; setActive(Math.min(chapters.length - 1, Math.floor(lastU + 0.08))); }, 900);
  // Arriving from a case page with a study in the address: go to that study.
  if (hashStudy && !reduced) setTimeout(() => chooseStudy(hashStudy), 1200);
  else if (hashStudy) document.getElementById('studies').scrollIntoView();
}

if (canFilm) {
  startFilm().catch(() => fallback());
} else {
  fallback();
}

stillBtn.addEventListener('click', async () => {
  if (!director) return;
  stillBtn.disabled = true;
  try {
    const blob = await director.capture();
    if (!blob) throw new Error('empty');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iris-vale-form-study-${current}.png`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) {
    hint.textContent = 'The still could not be saved in this browser.';
  } finally {
    stillBtn.disabled = false;
  }
});

/* ---------- Work index with filters ---------- */
const list = $('objects');
const empty = $('objects-empty');
const count = $('filter-count');
const chipsType = document.querySelector('[data-filter="type"]');
const chipsYear = document.querySelector('[data-filter="year"]');
const years = yearsOf(projects);
const filter = { type: 'all', year: 'all' };

function readFilters() {
  const q = new URLSearchParams(location.search);
  const t = q.get('kind');
  const y = q.get('year');
  filter.type = t && TYPES[t] ? t : 'all';
  filter.year = y && years.includes(+y) ? y : 'all';
}
function writeFilters() {
  const q = new URLSearchParams(location.search);
  filter.type === 'all' ? q.delete('kind') : q.set('kind', filter.type);
  filter.year === 'all' ? q.delete('year') : q.set('year', filter.year);
  const qs = q.toString();
  history.replaceState(null, '', `${location.pathname}${qs ? '?' + qs : ''}${location.hash}`);
}

function chip(group, value, text) {
  const pressed = String(filter[group]) === String(value);
  return `<button class="fchip" type="button" data-group="${group}" data-value="${value}" aria-pressed="${pressed}">${escapeHtml(text)}</button>`;
}
function renderChips() {
  chipsType.innerHTML = chip('type', 'all', 'All') + Object.entries(TYPES).map(([k, v]) => chip('type', k, v)).join('');
  chipsYear.innerHTML = chip('year', 'all', 'Any year') + years.map(y => chip('year', y, y)).join('');
}

const VARIANTS = ['wide', 'tall', 'tall', 'wide'];
function card(p, i) {
  const v = VARIANTS[i % 4];
  const href = `./project.html?id=${p.id}`;
  const w = v === 'wide' ? 1400 : 1000;
  return `<article class="obj obj-${v}" id="${p.id}" aria-labelledby="${p.id}-title">
    <a class="obj-media" href="${href}" tabindex="-1" aria-hidden="true">
      <img src="${photo(p.image.id, w)}" alt="" width="${w}" height="${v === 'wide' ? Math.round(w * 0.75) : Math.round(w * 1.25)}" loading="lazy" decoding="async">
    </a>
    <div class="obj-text">
      <p class="obj-kind">${TYPES[p.type]}, ${p.year}</p>
      <h3 id="${p.id}-title"><a href="${href}">${escapeHtml(p.title)}</a></h3>
      <dl class="obj-meta">
        <div><dt>Client</dt><dd>${escapeHtml(p.client)}</dd></div>
        <div><dt>Material</dt><dd>${escapeHtml(p.material)}</dd></div>
      </dl>
      <p class="obj-summary">${escapeHtml(p.summary)}</p>
      <a class="obj-more" href="${href}">Read the case study<span class="sr-only">: ${escapeHtml(p.title)}</span></a>
    </div>
  </article>`;
}

function renderList() {
  const shown = projects.filter(p => (filter.type === 'all' || p.type === filter.type) && (filter.year === 'all' || String(p.year) === String(filter.year)));
  list.innerHTML = shown.map(card).join('');
  empty.hidden = shown.length > 0;
  count.textContent = shown.length === projects.length
    ? `Showing all ${projects.length} projects`
    : `Showing ${shown.length} of ${projects.length} projects`;
}

document.querySelector('.filters').addEventListener('click', e => {
  const b = e.target.closest('.fchip');
  if (!b) return;
  filter[b.dataset.group] = b.dataset.value;
  writeFilters();
  renderChips();
  renderList();
  const again = document.querySelector(`.fchip[data-group="${b.dataset.group}"][data-value="${b.dataset.value}"]`);
  if (again) again.focus();
});
$('clear-filters').addEventListener('click', () => {
  filter.type = 'all'; filter.year = 'all';
  writeFilters(); renderChips(); renderList();
  chipsType.querySelector('.fchip').focus();
});
addEventListener('popstate', () => { readFilters(); renderChips(); renderList(); });

readFilters();
renderChips();
renderList();

/* ---------- Enquiry form (demo only: nothing is sent) ---------- */
const MESSAGES = {
  name: { valueMissing: 'Please tell us your name.' },
  email: { valueMissing: 'We need an email address to reply.', typeMismatch: 'That email address looks incomplete, for example name@studio.dk.' },
  type: { valueMissing: 'Choose the kind of project, or “Something else”.' },
  message: { valueMissing: 'A few words about the project helps us reply properly.', tooShort: 'Could you add a little more? At least 20 characters.' },
};

document.querySelectorAll('form[data-form]').forEach(form => {
  const status = form.querySelector('.form-status');
  const success = $('form-success');
  const inputs = [...form.querySelectorAll('[required]')];

  function check(input) {
    const err = document.getElementById(`${input.id}-err`);
    const msgs = MESSAGES[input.name] || {};
    const v = input.validity;
    let msg = '';
    const val = input.value.trim();
    if (!val) msg = msgs.valueMissing || 'This field is required.';
    else if (input.type === 'email' && (v.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))) msg = msgs.typeMismatch;
    else if (input.minLength > 0 && val.length < input.minLength) msg = msgs.tooShort;
    input.setAttribute('aria-invalid', String(!!msg));
    if (err) err.textContent = msg;
    return !msg;
  }

  // Fields are checked on submit, then re-checked live once marked invalid. (Checking on
  // blur would insert messages that push the submit button away mid-click.)
  inputs.forEach(input => {
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') check(input); });
    input.addEventListener('change', () => { if (input.getAttribute('aria-invalid') === 'true') check(input); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = inputs.filter(i => !check(i));
    if (bad.length) {
      status.textContent = bad.length === 1 ? 'One field needs attention.' : `${bad.length} fields need attention.`;
      status.classList.add('is-error');
      bad[0].focus();
      return;
    }
    status.textContent = '';
    status.classList.remove('is-error');
    const first = form.elements.name.value.trim().split(/\s+/)[0];
    success.querySelector('[data-success-name]').textContent = first ? `, ${first}` : '';
    form.reset();
    inputs.forEach(i => i.removeAttribute('aria-invalid'));
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  $('form-again').addEventListener('click', () => {
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
});
