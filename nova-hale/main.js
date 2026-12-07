// Home page: a scrollable film. The hero gathers sixty thousand points around the
// wordmark; each project is a pinned chapter where the field takes that project's
// form, the camera moves and the grade shifts; the studio sections close it out.
import { projects, projectUrl } from './data/projects.js';
import { services } from './data/studio.js';
import { SHAPES } from './shapes.js';
import { initChrome, initStage, curtainLifted, createDirector, onStepKeys, announce, escapeHtml as e, setAccent, prefs, onPrefsChange } from './site.js';
import { splitAll, countUp, prepareCount } from './craft.js';
import { initBriefForms } from './forms.js';
import { renderServices } from './render.js';

const root = document.documentElement;
initChrome();
initBriefForms();

/* ---------- Content from data ---------- */

// Every project gets a chapter, in the order of the data file.
const chapters = projects;
const list = document.getElementById('chapter-list');
list.innerHTML = chapters.map((p, i) => `
  <article class="chapter ${i % 2 ? 'is-right' : 'is-left'}" id="${p.id}" data-pin data-stop="${p.id}" aria-labelledby="c-${p.id}">
    <div class="chapter-pin">
      <div class="chapter-copy">
        <p class="chapter-kind"><span class="chapter-index" aria-hidden="true">${i + 1}/${chapters.length}</span>${e(p.kind)}, ${p.year}</p>
        <h3 class="chapter-title" id="c-${p.id}" style="view-transition-name: title-${p.id}">${e(p.title)}</h3>
        <p class="chapter-summary" data-split>${e(p.summary)}</p>
        <ul class="chapter-stats">${p.outcomes.map((o) => `
          <li><span class="stat-value" data-count>${e(o.value)}</span><span class="stat-label">${e(o.label)}</span></li>`).join('')}
        </ul>
        <dl class="chapter-meta">
          <div><dt>Client</dt><dd>${e(p.client)}</dd></div>
          <div><dt>Role</dt><dd>${e(p.role)}</dd></div>
        </dl>
        <div class="chapter-actions">
          <a class="button button-solid" href="./${projectUrl(p)}">Read the case study<span class="sr-only">: ${e(p.title)}</span></a>
          <p class="chapter-shape" data-needs-webgl>${e(p.shapeNote)}</p>
        </div>
      </div>
    </div>
  </article>`).join('');

document.getElementById('rail-list').innerHTML = chapters.map((p) => `
  <li><a href="#${p.id}" data-rail="${p.id}"><span class="rail-dot" aria-hidden="true"></span><span class="rail-name">${e(p.title)}</span></a></li>`).join('');

document.getElementById('all-work-link').textContent = `All ${projects.length} projects, with filters`;
renderServices(document.getElementById('services'), services);
const clients = [...new Set(projects.map((p) => p.client.split(',')[0]))].concat(['Studio Brandwerf', 'Ostkreuz Film Archive']);
document.getElementById('client-list').innerHTML = clients.map((c) => `<li>${e(c)}</li>`).join('');

document.querySelectorAll('.stat-value[data-count]').forEach(prepareCount);
splitAll();

/* ---------- Cues: where the camera, form and light sit at each stop ---------- */

// Chapter camera moves, in data order. az/el in radians; side: where the form sits.
const MOVES = {
  wave: { d: 7.4, az: 0.3, el: 0.36, spin: 0, face: 1 },
  knot: { d: 7.8, az: -0.35, el: 0.12, spin: 0.14 },
  bloom: { d: 7.0, az: 0.25, el: 0.46, spin: 0.08 },
  galaxy: { d: 8.2, az: -0.25, el: 0.3, spin: 0.05 },
  helix: { d: 7.8, az: 0.35, el: 0.02, spin: 0.22 },
  rings: { d: 8.0, az: -0.3, el: 0.16, spin: 0.1 },
};

function cuesFor(narrow) {
  const hero = narrow
    ? { shape: 'nova', d: 19, el: 0.04, sy: 0.1, fit: [1.06, 0.8], tilt: 0.4, noise: 0.006, spin: 0.045, word: 1, glowY: 0.55, glowSize: 2.6, glowAmt: 0.8, dust: 0.6, dim: 0.8, dof: 0.05 }
    : { shape: 'nova', d: 21, el: 0.04, sy: 0.07, fit: [0.94, 0.9], tilt: 0.09, noise: 0.006, spin: 0.04, word: 1, glowY: 0.5, glowSize: 4.5, glowAmt: 0.75, bloom: 1, dust: 0.6, dim: 0.72, dof: 0.045 };
  const intro = { shape: 'drift', d: 6.2, az: 0.1, el: 0.06, scale: 1, spin: 0.015, face: 0, word: 0, wordZ: 9.5, dim: 0.7, glowY: 0.45, dust: 0.9, noise: 0.06 };
  const chapterCues = chapters.map((p, i) => {
    const m = MOVES[p.shape] || {};
    const side = i % 2 ? -1 : 1;
    return narrow
      ? { shape: p.shape, ...m, d: (m.d || 8) + 0.6, sx: 0, sy: 0.4, fit: [0.9, 0.42], glowX: 0.5, glowY: 0.72, glowSize: 3.2 }
      : { shape: p.shape, ...m, sx: 0.38 * side, sy: 0.02, fit: [0.5, 0.8], glowX: 0.5 + 0.2 * side, glowY: 0.52, glowSize: 3 };
  });
  const approach = { shape: 'lattice', d: 9.5, az: 0.5, el: 0.32, sx: 0, sy: narrow ? 0.1 : -0.05, fit: [0.9, 0.95], dim: 0.32, bloom: 0.7, spin: 0.035, glowY: 0.4, dust: 0.5 };
  const now = { shape: 'drift', d: 6.6, az: -0.2, el: -0.05, scale: 1, dim: 0.5, spin: 0.01, glowX: 0.7, glowY: 0.55, dust: 0.55, noise: 0.05 };
  const recognition = { shape: 'drift', d: 9, az: 0.45, el: 0.18, scale: 1.1, dim: 0.4, spin: 0.01, glowX: 0.3, glowY: 0.5, dust: 0.5, noise: 0.05 };
  const contact = narrow
    ? { shape: 'sphere', d: 12, sy: 0.42, fit: [0.5, 0.2], dim: 0.2, bloom: 0.4, spin: 0.04, glowY: 0.85, glowAmt: 0.5, dust: 0.4 }
    : { shape: 'sphere', d: 11, sx: 0.46, sy: 0.02, fit: [0.34, 0.62], dim: 0.2, bloom: 0.45, spin: 0.04, glowX: 0.78, glowY: 0.5, glowAmt: 0.5, dust: 0.45 };
  return [hero, intro, ...chapterCues, approach, now, recognition, contact];
}

const stops = [...document.querySelectorAll('[data-stop]')];
const stopNames = stops.map((s) => s.dataset.stop);
const chapterEls = [...document.querySelectorAll('.chapter')];
const railLinks = [...document.querySelectorAll('[data-rail]')];
const rail = document.getElementById('rail');
const hero = document.getElementById('hero');
const FIRST_CHAPTER = stopNames.indexOf(chapters[0].id);

/* ---------- UI that follows the director ---------- */

let activeStop = -1;
function setActive(i) {
  if (i === activeStop) return;
  activeStop = i;
  stops.forEach((s, k) => s.classList.toggle('is-active', k === i));
  const name = stopNames[i];
  const chapter = chapters.find((p) => p.id === name);
  railLinks.forEach((a) => {
    if (a.dataset.rail === name) a.setAttribute('aria-current', 'step');
    else a.removeAttribute('aria-current');
  });
  rail.classList.toggle('is-shown', !!chapter);
  const shape = chapter ? chapter.shape : cues[i] && cues[i].shape;
  setAccent(SHAPES[shape] && SHAPES[shape].palette);
  if (chapter && !prefs.calm) {
    stops[i].querySelectorAll('.stat-value[data-count]').forEach((el, k) => setTimeout(() => countUp(el), 250 + k * 120));
  }
}

let cues = cuesFor(window.innerWidth < 900);
let director = null;

/* ---------- Stage ---------- */

const stage = await initStage({
  shapes: ['nova', 'drift', 'wave', 'knot', 'bloom', 'galaxy', 'helix', 'rings', 'lattice', 'sphere'],
  wordmark: true,
  onFrame(dt, snap) {
    if (!director) return;
    const { i, t, c } = director.update(dt, snap);
    const a = cues[i];
    const b = cues[Math.min(i + 1, cues.length - 1)];
    stage.setScene(a, b, t);
    setActive(Math.round(c));
    hero.style.setProperty('--out', Math.min(1, c * 1.6).toFixed(3));
  },
});

if (stage) {
  stage.useScrollShapes(true);
  director = createDirector(stops);
  const relayout = () => { cues = cuesFor(stage.narrow); };
  window.addEventListener('resize', relayout);
  relayout();
  if (!prefs.calm) root.classList.add('reveal-on');
  onPrefsChange((p) => root.classList.toggle('reveal-on', !p.calm));
  // Calm mode draws still frames, so redraw when the page scrolls.
  window.addEventListener('scroll', () => { if (stage.calm) stage.invalidate(); }, { passive: true });
  await curtainLifted();
  stage.intro(2.3);
  stage.start();
} else {
  // No WebGL: chapters are plain sections; track the active one for the rail.
  root.classList.remove('reveal-on');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) setActive(stops.indexOf(en.target)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    stops.forEach((s) => io.observe(s));
  }
}

/* ---------- J / K: move between project chapters ---------- */

onStepKeys((dir) => {
  const here = director ? director.nearest() : Math.max(activeStop, 0);
  const firstC = FIRST_CHAPTER;
  const lastC = FIRST_CHAPTER + chapters.length - 1;
  let next;
  if (dir > 0) next = here < firstC ? firstC : Math.min(here + 1, lastC);
  else next = here > lastC ? lastC : here <= firstC ? 0 : here - 1;
  if (next === here && !(here === 0 && dir > 0)) return true;
  const el = stops[next];
  const y = director ? director.anchor(next) : el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: y, behavior: prefs.calm ? 'auto' : 'smooth' });
  const p = chapters.find((c) => c.id === stopNames[next]);
  if (p) {
    announce(`${p.title}, ${p.kind}. The field forms ${SHAPES[p.shape].label}.`);
    el.querySelector('.chapter-actions a').focus({ preventScroll: true });
  } else announce('Top of the page');
  return true;
});

// The rail jumps to the middle of a pinned chapter, not its first pixel.
railLinks.forEach((a) => a.addEventListener('click', (ev) => {
  if (!director) return;
  const i = stopNames.indexOf(a.dataset.rail);
  if (i < 0) return;
  ev.preventDefault();
  window.scrollTo({ top: director.anchor(i), behavior: prefs.calm ? 'auto' : 'smooth' });
  history.replaceState(null, '', `#${a.dataset.rail}`);
  stops[i].querySelector('.chapter-actions a').focus({ preventScroll: true });
}));

