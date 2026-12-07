import { SERIES, SELECTED, PRINT, collection, seriesById, photoById, img, yen, printPrice } from './data/series.js';
import { $, $$, mod, pad, small, reducedQuery, initHeader, createViewer, requests } from './common.js';
import { initGrain, initLines, initReveals, reveal, initMagnetic, canMorph, setHint, morphFromRect, morphFromElement } from './cine.js';

const reduced = reducedQuery.matches;
const root = document.documentElement;
initHeader();
initGrain();

/* ------------------------------------------------------------------ */
/* State shared by ring, grid view and viewer                          */
/* ------------------------------------------------------------------ */
const SETS = [SELECTED.id, ...SERIES.map(s => s.id)];
const setTitle = id => (id === SELECTED.id ? SELECTED.title : seriesById(id).title);
const setColor = id => (id === SELECTED.id ? SELECTED.color : seriesById(id).color);
let setId = SELECTED.id;        // the set the visitor chose in the hero
let photos = collection(setId);

// Deep link: #ring/<set>/<photo number>
const deep = (() => {
  const m = location.hash.match(/^#ring\/([a-z-]+)\/(\d+)$/);
  if (!m || !SETS.includes(m[1])) return null;
  const list = collection(m[1]);
  const n = Math.min(Math.max(1, +m[2]), list.length);
  return { set: m[1], index: n - 1 };
})();
if (deep) { setId = deep.set; photos = collection(setId); }

const writeHash = i => {
  const h = `#ring/${setId}/${i + 1}`;
  if (location.hash !== h) history.replaceState(null, '', h);
};

/* ------------------------------------------------------------------ */
/* Chapters: built from the series data                               */
/* ------------------------------------------------------------------ */
{
  const toc = $('[data-toc]');
  const host = $('[data-series-chapters]');
  SERIES.forEach((s, k) => {
    const li = document.createElement('li');
    li.innerHTML = '<a><span class="toc-n"></span><span class="toc-t"></span><span class="toc-p"></span></a>';
    const a = li.firstElementChild;
    a.href = `series.html?id=${s.id}`;
    a.dataset.seriesLink = s.id;
    a.style.setProperty('--accent', s.color);
    a.querySelector('.toc-n').textContent = pad(k + 1);
    a.querySelector('.toc-t').textContent = s.title;
    a.querySelector('.toc-p').textContent = s.place;
    toc.append(li);

    const cover = photoById(s.cover);
    const y = s.years.match(/\d{4}/g) || ['2020'];
    const start = +y[0], end = y[1] ? +y[1] : 2026;
    const art = document.createElement('article');
    art.className = 'ch ch-series';
    art.id = `ch-${s.id}`;
    art.dataset.chapter = 'series';
    art.dataset.k = String(k);
    art.style.setProperty('--accent', s.color);
    art.setAttribute('aria-labelledby', `ch-${s.id}-title`);
    art.innerHTML = `
      <div class="ch-pin">
        <div class="ch-copy">
          <p class="ch-kicker"><span class="ch-dot" aria-hidden="true"></span><span class="ch-num"></span></p>
          <h3 data-lines></h3>
          <p class="ch-summary" data-lines></p>
          <dl class="ch-stats">
            <div><dt>Frames here</dt><dd data-count="${s.photos.length}">${s.photos.length}</dd></div>
            <div><dt>Years on it</dt><dd data-count="${end - start + 1}">${end - start + 1}</dd></div>
            <div><dt>Since</dt><dd data-count="${start}" data-from="1990">${start}</dd></div>
          </dl>
          <p class="ch-now" aria-hidden="true"><span class="ch-now-label">In the light box</span> <span class="ch-now-title" data-now></span></p>
          <a class="btn btn-sodium ch-open"></a>
        </div>
        <figure class="ch-cover">
          <img alt="" width="900" height="1125" loading="lazy" decoding="async">
        </figure>
      </div>`;
    art.querySelector('.ch-num').textContent = `Series ${k + 1} of ${SERIES.length}, ${s.place}`;
    const h3 = art.querySelector('h3');
    h3.id = `ch-${s.id}-title`;
    h3.textContent = s.title;
    art.querySelector('.ch-summary').textContent = s.summary;
    art.querySelector('[data-now]').textContent = `${cover.title}, ${cover.place}`;
    const open = art.querySelector('.ch-open');
    open.href = `series.html?id=${s.id}`;
    open.dataset.seriesLink = s.id;
    open.textContent = `Open ${s.title}`;
    const im = art.querySelector('.ch-cover img');
    im.src = img.ring(cover, small);
    im.alt = cover.alt;
    host.append(art);
  });
}

/* ------------------------------------------------------------------ */
/* Viewer                                                              */
/* ------------------------------------------------------------------ */
let viewerFromRing = false;
const viewer = createViewer({
  onChange: (p, i) => { if (viewerFromRing && ring) ring.goTo(i, false); },
  onRequest: p => { pickPhoto(p.id); $('#prints').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); setTimeout(() => $('[data-pk-photo]').focus({ preventScroll: true }), reduced ? 0 : 500); },
});
const dlg = $('[data-viewer]');
dlg.addEventListener('close', () => { viewerFromRing = false; ring && ring.pause(false); });
function openFromRing(i, from) {
  viewerFromRing = true;
  ring.pause(true);
  viewer.open(photos, i, from);
}

/* ------------------------------------------------------------------ */
/* Ring caption                                                        */
/* ------------------------------------------------------------------ */
const stage = $('[data-stage]');
const hint = $('[data-hint]');
const ringStatus = $('[data-ring-status]');
let shown = -1;
let announced = -1;
function announce(i) {
  if (announced === i) return;
  announced = i;
  const p = photos[i];
  ringStatus.textContent = `Photo ${i + 1} of ${photos.length}: ${p.title}, ${p.place}`;
  writeHash(i);
}
function setCaption(i, doAnnounce, force) {
  if (doAnnounce) announce(i);
  if (i === shown && !force) return;
  shown = i;
  const p = photos[i];
  $('[data-cap-set]').textContent = setTitle(setId);
  $('[data-cap-index]').textContent = pad(i + 1);
  $('[data-cap-total]').textContent = pad(photos.length);
  $('[data-cap-title]').textContent = p.title;
  $('[data-cap-place]').textContent = p.place;
}
const hideHint = () => hint.classList.add('is-hidden');

/* ------------------------------------------------------------------ */
/* The world (WebGL) or the still fallback                             */
/* ------------------------------------------------------------------ */
const curtain = $('[data-curtain]');
let ringSet = setId;               // what the 3D ring currently holds
let director = { chapter: 'hero', k: -1 };
let world = null;
try {
  const { createWorld } = await import('./world.js');
  // reduced motion still gets the street, as a single still frame without the scroll film
  world = createWorld({
    canvas: $('[data-canvas]'), small, reduced,
    onFront: i => onFront(i),
    onProgress: (n, total) => preload.textures(n, total),
  });
} catch {
  world = null;
}
root.classList.toggle('has-3d', !!world);
root.classList.toggle('is-still', !world || reduced);
root.classList.toggle('no-webgl', !world);

const ring = world ? world.ring : createFallback();

function onFront(i) {
  if (!world) return;
  if (ringSet === setId && director.chapter === 'hero') {
    const s = world.ring;
    setCaption(i, s.settled() && shown !== i, false);
  } else if (director.chapter === 'series') {
    const p = ring.list[i];
    const el = $(`#ch-${SERIES[director.k].id} [data-now]`);
    if (el && p) el.textContent = `${p.title}, ${p.place}`;
  }
}

/* Preloader: brand mark fills with real progress, then the curtain opens */
const preload = (() => {
  const fill = $('[data-curtain-fill]');
  const pct = $('[data-curtain-pct]');
  const txt = $('[data-curtain-text]');
  let tex = 0, texTotal = photos.length, fonts = 0, compiled = 0, lifted = false;
  const paint = () => {
    const v = Math.round(100 * (fonts * 0.1 + Math.min(1, tex / Math.max(1, texTotal)) * 0.65 + compiled * 0.25));
    fill.style.strokeDashoffset = String(100 - v);
    pct.textContent = `${v}%`;
  };
  return {
    textures(n, total) { if (lifted) return; tex = n; texTotal = total; txt.textContent = `Developing ${n} of ${total} frames`; paint(); },
    fonts() { fonts = 1; paint(); },
    compiled() { compiled = 1; txt.textContent = 'Lights on'; paint(); },
    lift() {
      if (lifted) return;
      lifted = true;
      fill.style.strokeDashoffset = '0'; pct.textContent = '100%';
      root.classList.add('is-ready');
      curtain.classList.add('is-lifted');
      if (world) world.playIntro();
      setTimeout(() => root.classList.add('intro-copy'), reduced ? 0 : 1250);
      setTimeout(() => { curtain.classList.add('is-open'); root.classList.add('intro-done'); }, reduced ? 0 : 2300);
      setTimeout(() => { curtain.hidden = true; }, reduced ? 50 : 3600);
    },
  };
})();

ring.setPhotos(photos, deep ? deep.index : 0, false);
setCaption(deep ? deep.index : 0, false, true);

(async () => {
  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1500))]);
  await fontsReady;
  preload.fonts();
  if (!world) { preload.lift(); return; }
  // wait for the hero frames (or give up after a while), compile, draw once, lift
  const t0 = performance.now();
  await new Promise(res => {
    const check = () => {
      if (ring.loaded() >= Math.min(photos.length, small ? 6 : 10) || performance.now() - t0 > 6500) res();
      else setTimeout(check, 120);
    };
    check();
  });
  await world.warm();
  preload.compiled();
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  preload.lift();
})();
setTimeout(() => preload.lift(), 10000);

/* ------------------------------------------------------------------ */
/* Hero ring controls                                                  */
/* ------------------------------------------------------------------ */
$('[data-prev]').addEventListener('click', () => { ring.step(-1); hideHint(); });
$('[data-next]').addEventListener('click', () => { ring.step(1); hideHint(); });
$('[data-open-front]').addEventListener('click', e => openFromRing(ring.front(), e.currentTarget));
stage.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); ring.step(-1); hideHint(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); ring.step(1); hideHint(); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFromRing(ring.front(), stage); }
});
stage.addEventListener('focus', () => { if (stage.matches(':focus-visible')) ring.hold(true); });
stage.addEventListener('blur', () => ring.hold(false));

// Captions follow the photo in front once the ring settles
if (world) {
  const settle = () => {
    if (director.chapter === 'hero' && ringSet === setId) {
      const i = ring.front();
      if (ring.settled()) setCaption(i, true, false);
    }
    setTimeout(settle, 250);
  };
  settle();
}

// Pointer: horizontal drag turns the ring, vertical drag scrolls the page (touch-action: pan-y)
{
  let id = null, x0 = 0, y0 = 0, t0 = 0, dragging = false, moved = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || id !== null) return;
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); dragging = false; moved = 0;
  });
  stage.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    moved = Math.max(moved, Math.hypot(dx, dy));
    if (!dragging && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      dragging = true;
      try { stage.setPointerCapture(id); } catch { /* pointer already released */ }
      stage.classList.add('is-dragging');
      ring.dragStart(e.clientX);
      hideHint();
    }
    if (dragging) ring.dragMove(e.clientX);
  });
  const end = e => {
    if (e.pointerId !== id) return;
    if (dragging) ring.dragEnd();
    else if (e.type === 'pointerup' && moved < 8 && performance.now() - t0 < 600) {
      const hit = ring.pick(e.clientX, e.clientY);
      if (hit !== null) {
        hideHint();
        if (hit === ring.front() && ring.settled()) openFromRing(hit, stage);
        else ring.goTo(hit, true);
      }
    }
    id = null; dragging = false; stage.classList.remove('is-dragging');
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
}
// The cursor leans the whole street a little
if (world && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  addEventListener('pointermove', e => world.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
  document.addEventListener('pointerleave', () => world.setPointer(0, 0));
}

/* Copy a deep link to the photo in front */
$('[data-copy-link]').addEventListener('click', async () => {
  const note = $('[data-copy-note]');
  writeHash(ring.front());
  try {
    await navigator.clipboard.writeText(location.href);
    note.textContent = 'Link to this photo copied.';
  } catch {
    note.textContent = location.href;
  }
  clearTimeout(note._t);
  note._t = setTimeout(() => { note.textContent = ''; }, 4000);
});

/* ------------------------------------------------------------------ */
/* Series switch and grid toggle                                       */
/* ------------------------------------------------------------------ */
const hero = $('[data-hero]');
const gridWrap = $('[data-ring-grid]');
const gridList = $('[data-ring-grid-list]');
function renderGrid() {
  gridList.innerHTML = '';
  photos.forEach((p, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" class="grid-item"><img src="${img.crop(p, 600, 750)}" alt="" width="600" height="750" loading="lazy" decoding="async"><span class="gi-title"></span><span class="gi-place"></span></button>`;
    const b = li.firstElementChild;
    b.querySelector('.gi-title').textContent = p.title;
    b.querySelector('.gi-place').textContent = p.place;
    b.setAttribute('aria-label', `${p.title}, ${p.place}. Open full size`);
    b.addEventListener('click', () => { viewerFromRing = false; viewer.open(photos, i, b); });
    gridList.append(li);
  });
}

function chooseSet(id, user) {
  if (id === setId && user) return;
  setId = id;
  photos = collection(id);
  $$('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === id)));
  announced = -1;
  if (!world || director.chapter === 'hero') { ring.setPhotos(photos, 0, user && !reduced); ringSet = id; }
  setCaption(0, user, true);
  if (user) ringStatus.textContent = `${setTitle(id)}: ${photos.length} photos. Photo 1: ${photos[0].title}, ${photos[0].place}`;
  renderGrid();
  steer();
}
$$('[data-set]').forEach(b => b.addEventListener('click', () => { chooseSet(b.dataset.set, true); hideHint(); }));
$$('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === setId)));

const VIEW_KEY = 'kenzo-arai.view';
let gridView = false;
function setView(v, user) {
  gridView = v === 'grid';
  hero.classList.toggle('is-grid', gridView);
  stage.hidden = gridView;
  gridWrap.hidden = !gridView;
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  ring.pause(gridView);
  if (user) {
    try { localStorage.setItem(VIEW_KEY, v); } catch { /* private mode */ }
    ringStatus.textContent = gridView ? 'Showing the photos as a grid.' : 'Showing the photo ring.';
  }
  steer();
}
$$('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view, true)));
renderGrid();
try { if (localStorage.getItem(VIEW_KEY) === 'grid') setView('grid', false); } catch { /* private mode */ }

/* ------------------------------------------------------------------ */
/* Scroll director: one place maps scroll to camera, colour and ring   */
/* ------------------------------------------------------------------ */
const veilEl = $('[data-veil]');
const chapters = $$('[data-chapter]');
let layout = [];
function measure() {
  layout = chapters.map(el => {
    const r = el.getBoundingClientRect();
    return { el, type: el.dataset.chapter, k: el.dataset.k ? +el.dataset.k : -1, top: r.top + scrollY, h: el.offsetHeight };
  });
}
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const easeIO = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
let THREE_ = null;
if (world) THREE_ = await import('./vendor/three.min.js');
const V = (x, y, z) => new THREE_.Vector3(x, y, z);
const C = hex => new THREE_.Color(hex);
const VEIL = { hero: 0, through: 0, series: 0, about: 0.8, clients: 0.86, prints: 0, booking: 0.9, contact: 0.93 };
let lastActive = null;

function wantSet(id, startIndex = 0) {
  if (ringSet === id) return;
  ringSet = id;
  ring.setPhotos(collection(id), startIndex, true);
}
let heroFront = deep ? deep.index : 0;

function steer() {
  if (!layout.length) measure();
  const vh = innerHeight, y = scrollY;
  let cur = layout[0];
  for (const c of layout) if (c.top <= y + vh * 0.5) cur = c;
  const pinned = cur.type === 'through' || cur.type === 'series';
  const p = pinned ? Math.min(1, Math.max(0, (y - cur.top) / Math.max(1, cur.h - vh))) : Math.min(1, Math.max(0, (y + vh - cur.top) / (cur.h + vh)));

  if (cur !== lastActive) {
    if (lastActive && lastActive.type === 'hero' && world) heroFront = ring.front();
    lastActive = cur;
    chapters.forEach(el => el.classList.toggle('is-active', el === cur.el));
    if (cur.type === 'through' || cur.type === 'series') reveal(cur.el);
  }
  director = { chapter: cur.type, k: cur.k };
  if (pinned) cur.el.style.setProperty('--p', p.toFixed(3));

  let v = VEIL[cur.type] ?? 0.9;
  if (cur.type === 'hero' && gridView) v = 1;
  if (root.classList.contains('is-still')) v = 0;
  veilEl.style.opacity = String(v);
  if (!world || reduced) return;
  world.setVeil(v);

  const P = world.poses;
  const userCol = C(setColor(setId));
  const pr = $('#prints').getBoundingClientRect();
  const printOn = pr.top < vh * 0.8 && pr.bottom > vh * 0.2 ? 1 : 0;
  const t = { print: printOn, dim: 1, part: 0, rain: 1, mist: 1, fog: 0.024 };

  if (cur.type === 'hero') {
    wantSet(setId, heroFront);
    ring.setMode('user');
    const h = P.hero();
    h.cam.z -= p * 1.2; h.cam.y += p * 0.3;
    Object.assign(t, h, { tint: userCol, tintAmt: setId === SELECTED.id ? 0.15 : 0.6 });
  } else if (cur.type === 'through') {
    const e = easeIO(Math.min(1, p * 1.05));
    const h = P.hero(), inn = P.inside(0, 0);
    if (p < 0.6) { wantSet(setId, heroFront); ring.setMode(p > 0.02 ? 'gap' : 'user'); }
    else { wantSet(SERIES[0].id, 0); ring.setMode('scrub', 0); }
    const cam = h.cam.clone().lerp(inn.cam, e);
    cam.y -= Math.sin(e * Math.PI) * 0.45;
    const look = h.look.clone().lerp(inn.look, smooth(0.2, 0.85, p));
    const s0 = C(SERIES[0].color);
    Object.assign(t, { cam, look, part: smooth(0.22, 0.42, p) * (1 - smooth(0.55, 0.72, p)), tint: userCol.clone().lerp(s0, smooth(0.45, 0.85, p)), tintAmt: lerp(0.2, 0.78, smooth(0.45, 0.85, p)) });
  } else if (cur.type === 'series') {
    const s = SERIES[cur.k];
    wantSet(s.id, 0);
    const n = s.photos.length;
    const coverAt = Math.max(0, s.photos.findIndex(ph => ph.id === s.cover));
    // linger on the cover first, then walk the rest of the sequence
    const x = coverAt + Math.min(n - 1, p * (n - 0.6));
    ring.setMode('scrub', x);
    const inn = P.inside(p, cur.k);
    Object.assign(t, inn, { tint: C(s.color), tintAmt: 0.8 });
    // prefetch the next series while this one plays
    if (SERIES[cur.k + 1]) ring.prefetch(collection(SERIES[cur.k + 1].id));
  } else {
    const R = P.radius();
    const poses = {
      about: [V(0, 7.6 - p * 2, R + 19), V(0, 7.2, -24)],
      clients: [V(-6 + p * 3, 3.4, 13), V(5, 6, -24)],
      prints: [V(9, 0.6, 16), V(17.6, 2.4, 5)],
      booking: [V(0, 13, 33), V(0, 3, -10)],
      contact: [V(0, 2.2, 32 - p * 4), V(0, 6, -24)],
    };
    const [cam, look] = poses[cur.type] || poses.contact;
    Object.assign(t, { cam, look, tint: cur.type === 'prints' ? C('#f2a33a') : C('#8fb8ff'), tintAmt: cur.type === 'prints' ? 0.45 : 0.3, dim: cur.type === 'prints' ? 0.42 : 1, rain: cur.type === 'prints' ? 0.6 : 1 });
    ring.setMode('scrub', ring.front());
  }
  world.setTarget(t);
}

if (world && !reduced) {
  let queued = false;
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; steer(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); steer(); });
  new ResizeObserver(() => { measure(); steer(); }).observe($('main'));
  measure();
  steer();
  const h = world.poses.hero();
  world.setTarget({ ...h, snap: true, tint: C(setColor(setId)), tintAmt: setId === SELECTED.id ? 0.15 : 0.6 });
  steer();
  world.print.setSlot($('[data-pk-slot]'));
} else if (world) {
  // still frame: the hero pose only
  const h = world.poses.hero();
  world.setTarget({ ...h, snap: true, tint: C(setColor(setId)), tintAmt: 0.15 });
  addEventListener('resize', () => world.setTarget({ ...world.poses.hero(), snap: true }));
  measure();
  addEventListener('scroll', () => steer(), { passive: true });
} else {
  measure();
  addEventListener('scroll', () => steer(), { passive: true });
}

/* ------------------------------------------------------------------ */
/* Series links morph the photo in view into the series cover          */
/* ------------------------------------------------------------------ */
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-series-link]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const s = seriesById(a.dataset.seriesLink);
  if (!s) return;
  const art = a.closest('.ch-series');
  // in the film, the photo lit in the ring becomes the cover of the series page
  if (world && !root.classList.contains('is-still') && art && art.classList.contains('is-active') && ringSet === s.id) {
    const f = world.projectFocus();
    if (f && f.photo && f.width > 20) {
      const src = ring.isCached(f.photo) ? ring.url(f.photo) : '';
      setHint(a.href, f.photo.id, src);
      if (canMorph() && src) { e.preventDefault(); morphFromRect(a.href, f, src); }
      return;
    }
  }
  const im = art ? art.querySelector('.ch-cover img') : null;
  const cover = photoById(s.cover);
  if (im && im.offsetWidth && im.complete) {
    setHint(a.href, cover.id, im.currentSrc || im.src);
    if (canMorph()) { e.preventDefault(); morphFromElement(a.href, im); }
    return;
  }
  setHint(a.href, cover.id, world && ring.isCached(cover) ? ring.url(cover) : '');
});
// From the viewer, the open photo becomes the cover
{
  const sLink = $('[data-v-series]');
  sLink.addEventListener('click', e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const im = $('[data-viewer-img]');
    const p = viewer.current ? viewer.current() : null;
    const src = im.complete && im.naturalWidth ? (im.currentSrc || im.src) : '';
    setHint(sLink.href, p ? p.id : null, src);
    if (!canMorph() || !src) return;
    e.preventDefault();
    const r = im.getBoundingClientRect();
    const href = sLink.href;
    dlg.close();
    morphFromRect(href, r, src);
  });
}

/* ------------------------------------------------------------------ */
/* Print picker and request list                                       */
/* ------------------------------------------------------------------ */
const picker = $('[data-picker]');
const pkPhoto = $('[data-pk-photo]');
const pkQty = $('[data-pk-qty]');
{
  for (const s of SERIES) {
    const g = document.createElement('optgroup');
    g.label = s.title;
    s.photos.forEach(p => { const o = new Option(`${p.title}, ${p.place.split(',').pop().trim()}`, p.id); g.append(o); });
    pkPhoto.append(g);
  }
  const radios = (box, name, items, label) => {
    items.forEach((it, i) => {
      const id = `pk-${name}-${it.id}`;
      const wrap = document.createElement('div');
      wrap.className = 'choice-opt';
      wrap.innerHTML = `<input type="radio" name="${name}" id="${id}" value="${it.id}"${i === 0 ? ' checked' : ''}><label for="${id}">${label(it)}</label>`;
      box.append(wrap);
    });
  };
  radios($('[data-pk-sizes]'), 'size', PRINT.sizes, s => `<span class="co-main">${s.label}</span><span class="co-sub">from ${yen(s.price)}, edition of ${s.edition}</span>`);
  radios($('[data-pk-papers]'), 'paper', PRINT.papers, p => `<span class="co-main">${p.label}${p.factor > 1 ? ` <span class="co-tag">+${Math.round((p.factor - 1) * 100)}%</span>` : ''}</span><span class="co-sub">${p.note}</span>`);
  radios($('[data-pk-frames]'), 'frame', PRINT.frames, f => `<span class="co-main">${f.label}</span>`);
}
const pickState = () => ({
  photo: pkPhoto.value,
  size: picker.elements.size.value,
  paper: picker.elements.paper.value,
  frame: picker.elements.frame.value,
  qty: Math.min(5, Math.max(1, parseInt(pkQty.value, 10) || 1)),
});
let shownTotal = null;
function tweenTotal(el, to) {
  if (reduced || shownTotal === null) { el.textContent = yen(to); shownTotal = to; return; }
  const from = shownTotal, t0 = performance.now();
  shownTotal = to;
  cancelAnimationFrame(el._raf);
  const tick = now => {
    const k = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - k, 3);
    el.textContent = yen(Math.round((from + (to - from) * e) / 100) * 100);
    if (k < 1) el._raf = requestAnimationFrame(tick); else el.textContent = yen(to);
  };
  el._raf = requestAnimationFrame(tick);
}
function updatePicker() {
  const st = pickState();
  const p = photoById(st.photo);
  const { unit, total } = printPrice(st);
  tweenTotal($('[data-pk-total]'), total);
  const size = PRINT.sizes.find(s => s.id === st.size);
  const frameAdd = st.frame !== 'none' ? `, frame ${yen(size.frame)}` : '';
  $('[data-pk-breakdown]').textContent = `${yen(unit)} each${frameAdd ? ' incl.' + frameAdd.slice(1) : ''}${st.qty > 1 ? ` × ${st.qty}` : ''}`;
  const im = $('[data-pk-img]');
  const src = img.crop(p, 640, 800);
  if (im.getAttribute('src') !== src) { im.src = src; im.alt = p.alt; }
  $('[data-pk-title]').textContent = p.title;
  $('[data-pk-place]').textContent = `${p.place}, ${p.year}`;
  const fr = $('[data-pk-frame]');
  fr.dataset.frame = st.frame; fr.dataset.size = st.size; fr.dataset.paper = st.paper;
  if (world && !reduced) world.print.set({ photo: p, size: st.size, paper: st.paper, frame: st.frame });
}
function pickPhoto(id) { if (photoById(id)) { pkPhoto.value = id; updatePicker(); } }
picker.addEventListener('input', updatePicker);
picker.addEventListener('change', updatePicker);
$$('[data-qty]', picker).forEach(b => b.addEventListener('click', () => {
  pkQty.value = String(Math.min(5, Math.max(1, (parseInt(pkQty.value, 10) || 1) + +b.dataset.qty)));
  updatePicker();
}));
pkQty.addEventListener('blur', () => { pkQty.value = String(pickState().qty); updatePicker(); });
picker.addEventListener('submit', e => {
  e.preventDefault();
  const st = pickState();
  requests.add(st);
  const d = requests.describe(st);
  const note = $('[data-pk-note]');
  note.textContent = `Added ${st.qty > 1 ? st.qty + ' prints of ' : ''}“${d.photo.title}”, ${d.size.label}, to your request.`;
  note.className = 'form-note is-ok';
});
{
  const q = new URLSearchParams(location.search).get('print');
  pkPhoto.value = q && photoById(q) ? q : SELECTED.photos[0];
  updatePicker();
}

function renderRequests() {
  const list = requests.list();
  const ul = $('[data-req-list]');
  ul.innerHTML = '';
  list.forEach(r => {
    const d = requests.describe(r);
    const li = document.createElement('li');
    li.innerHTML = `<img src="${img.crop(d.photo, 160, 200, 65)}" alt="" width="80" height="100" loading="lazy">
      <div class="rq-body"><p class="rq-title"></p><p class="rq-spec"></p><p class="rq-price"></p></div>
      <button type="button" class="rq-remove"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    li.querySelector('.rq-title').textContent = d.photo.title;
    li.querySelector('.rq-spec').textContent = `${d.size.label}, ${d.paper.label}, ${d.frame.label.toLowerCase()}`;
    li.querySelector('.rq-price').textContent = `${r.qty} × ${yen(d.unit)}`;
    const rm = li.querySelector('.rq-remove');
    rm.setAttribute('aria-label', `Remove ${d.photo.title}, ${d.size.label}, from your request`);
    rm.addEventListener('click', () => {
      const next = rm.closest('li').nextElementSibling || rm.closest('li').previousElementSibling;
      requests.remove(r.key);
      const focusTarget = next ? next.querySelector('.rq-remove') : $('[data-pk-photo]');
      if (focusTarget) focusTarget.focus();
    });
    ul.append(li);
  });
  const n = list.reduce((a, r) => a + r.qty, 0);
  $('[data-req-empty]').hidden = list.length > 0;
  $('[data-req-foot]').hidden = list.length === 0;
  $('[data-req-total]').textContent = yen(requests.total());
  $('[data-form-request]').hidden = list.length === 0;
  $('[data-form-request-summary]').textContent = `${n} ${n === 1 ? 'print' : 'prints'}, ${yen(requests.total())}`;
}
requests.subscribe(renderRequests);
renderRequests();
$('.req-foot .btn').addEventListener('click', () => {
  const t = $('#f-type');
  if (!t.value) t.value = 'Print request';
});

/* ------------------------------------------------------------------ */
/* Contact form: per-field validation and success state                */
/* ------------------------------------------------------------------ */
{
  const form = $('[data-contact]');
  const success = $('[data-form-success]');
  const note = $('[data-form-note]');
  const rules = {
    name: v => (v.length >= 2 ? '' : 'Please tell me your name.'),
    email: v => (!v ? 'Please enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That email address looks incomplete, for example name@studio.jp.'),
    type: v => (v ? '' : 'Please choose the type of work.'),
    message: v => (v.length >= 20 ? '' : v ? `A little more, please: at least 20 characters (${v.length} so far).` : 'Please add a few words about the story.'),
  };
  const touched = new Set();
  const check = el => {
    const rule = rules[el.name];
    if (!rule) return true;
    const msg = rule(el.value.trim());
    const err = $(`#${el.id}-err`);
    err.textContent = msg;
    err.hidden = !msg;
    el.setAttribute('aria-invalid', String(!!msg));
    el.closest('.field').classList.toggle('has-error', !!msg);
    return !msg;
  };
  for (const name of Object.keys(rules)) {
    const el = form.elements[name];
    el.addEventListener('blur', () => { if (el.value.trim() || touched.has(name)) { touched.add(name); check(el); } });
    el.addEventListener('input', () => { if (touched.has(name)) check(el); });
    el.addEventListener('change', () => { if (touched.has(name)) check(el); });
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(rules).map(n => form.elements[n]).filter(el => { touched.add(el.name); return !check(el); });
    note.className = 'form-note';
    if (bad.length) {
      note.textContent = bad.length === 1 ? 'One field needs attention.' : `${bad.length} fields need attention.`;
      note.classList.add('is-err');
      bad[0].focus();
      return;
    }
    note.textContent = '';
    const name = form.elements.name.value.trim().split(/\s+/)[0];
    const type = form.elements.type.value.toLowerCase();
    const includePrints = form.elements.include_prints.checked && requests.list().length > 0;
    $('[data-success-title]').textContent = `Thank you, ${name}.`;
    $('[data-success-text]').textContent = `Your enquiry about ${type === 'print request' ? 'prints' : 'a ' + type} is in. I reply within two working days, usually from the studio in Nakazaki.${includePrints ? ' Your print request is attached:' : ''}`;
    const sl = $('[data-success-list]');
    sl.innerHTML = '';
    if (includePrints) {
      requests.list().forEach(r => {
        const d = requests.describe(r);
        const li = document.createElement('li');
        li.textContent = `${r.qty} × ${d.photo.title}, ${d.size.label}, ${d.paper.label}: ${yen(d.total)}`;
        sl.append(li);
      });
      requests.clear();
    }
    sl.hidden = !includePrints;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
  $('[data-form-again]').addEventListener('click', () => {
    form.reset();
    touched.clear();
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field-error').forEach(el => { el.hidden = true; });
    form.querySelectorAll('.has-error').forEach(el => el.classList.remove('has-error'));
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
}

/* ------------------------------------------------------------------ */
/* Micro-craft: line reveals, counters, magnetic buttons               */
/* ------------------------------------------------------------------ */
initLines();
initReveals('.ch, .section-head, .about-text, .booking-intro, .booking-steps, .contact-intro, .quote, .record-col');
if (root.classList.contains('is-still')) $$('.ch').forEach(reveal);
initMagnetic();
// the hero copy waits for the curtain
if (reduced) root.classList.add('intro-copy', 'intro-done');

// Content above the prints section is built by script; re-align a #prints arrival
if (location.hash === '#prints') requestAnimationFrame(() => $('#prints').scrollIntoView());

/* ================================================================== */
/* Without WebGL: three photos in CSS perspective                      */
/* ================================================================== */
function createFallback() {
  const box = $('[data-fallback]');
  box.hidden = false;
  $('[data-canvas]').hidden = true;
  hint.textContent = 'Swipe or use the arrows to browse. Tap the middle photo to open it.';
  const imgs = { prev: $('[data-fb="prev"]', box), cur: $('[data-fb="cur"]', box), next: $('[data-fb="next"]', box) };
  let list = [], index = 0, dragX = 0, lastX = 0;
  const render = announceIt => {
    const set = (el, i) => { const p = list[mod(i, list.length)]; el.src = img.crop(p, 640, 800); el.alt = el === imgs.cur ? p.alt : ''; };
    set(imgs.prev, index - 1); set(imgs.cur, index); set(imgs.next, index + 1);
    setCaption(index, announceIt, true);
  };
  return {
    setPhotos(l, i) { list = l; index = i; render(false); },
    get list() { return list; },
    front: () => index,
    settled: () => true,
    loaded: () => list.length,
    step(d) { index = mod(index + d, list.length); render(true); },
    goTo(i, user) { index = mod(i, list.length); render(user); },
    dragStart(x) { dragX = x; lastX = x; },
    dragMove(x) { lastX = x; },
    dragEnd() { const dx = lastX - dragX; if (Math.abs(dx) > 40) this.step(dx < 0 ? 1 : -1); },
    pick(cx, cy) {
      for (const [k, el] of Object.entries(imgs)) {
        const r = el.getBoundingClientRect();
        if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) return mod(index + (k === 'prev' ? -1 : k === 'next' ? 1 : 0), list.length);
      }
      return null;
    },
    hold() {},
    pause() {},
    setMode() {},
    isCached: () => false,
    prefetch() {},
    url: p => img.ring(p, small),
  };
}
