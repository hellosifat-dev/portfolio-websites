// Shared page chrome: header, mobile menu, theme and motion preferences,
// keyboard shortcuts, the stage boot sequence and the scroll director.
import { magnetic } from './craft.js';

const root = document.documentElement;
const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const KEYS = { theme: 'nh-theme', motion: 'nh-motion' };

function read(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* storage may be blocked */ }
}

export const prefs = {
  get light() { return root.dataset.theme === 'light'; },
  get calm() {
    const stored = read(KEYS.motion);
    return stored ? stored === 'calm' : reducedQuery.matches;
  },
};

const listeners = new Set();
export function onPrefsChange(fn) { listeners.add(fn); }
function emit() { listeners.forEach((fn) => fn(prefs)); }

function applyPrefs() {
  root.dataset.motion = prefs.calm ? 'calm' : 'full';
  document.querySelectorAll('[data-pref="theme"]').forEach((b) => {
    b.setAttribute('aria-pressed', String(prefs.light));
  });
  document.querySelectorAll('[data-pref="motion"]').forEach((b) => {
    b.setAttribute('aria-pressed', String(prefs.calm));
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', prefs.light ? '#eceef7' : '#0a0b1d');
}

export function initChrome() {
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    menuButton.querySelector('.menu-toggle-label').textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('menu-open', open);
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  document.querySelectorAll('[data-pref="theme"]').forEach((b) => b.addEventListener('click', () => {
    const light = !prefs.light;
    root.dataset.theme = light ? 'light' : 'dark';
    write(KEYS.theme, root.dataset.theme);
    applyPrefs();
    emit();
  }));
  document.querySelectorAll('[data-pref="motion"]').forEach((b) => b.addEventListener('click', () => {
    write(KEYS.motion, prefs.calm ? 'full' : 'calm');
    applyPrefs();
    emit();
  }));
  reducedQuery.addEventListener('change', () => { applyPrefs(); emit(); });
  applyPrefs();
  magnetic(document.querySelectorAll('.button, .nav-cta'), () => prefs.calm);
}

/* ---------- Stage boot ---------- */

const progress = (p) => { if (window.__nhLoad) window.__nhLoad(p); };

function fontsReady(timeout) {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const faces = ["300 100px 'Newsreader'", "italic 300 100px 'Newsreader'", "italic 400 280px 'Newsreader'"];
  const all = Promise.all(faces.map((f) => document.fonts.load(f))).catch(() => {});
  return Promise.race([all, new Promise((r) => setTimeout(r, timeout))]);
}

/**
 * Loads three.js, builds the stage and resolves once every shader is compiled and
 * the first frame is drawn. Resolves to null when WebGL is not available.
 * @param {{ shapes: string[], wordmark?: boolean, onFrame?: Function }} options
 */
export async function initStage(options) {
  const canvas = document.getElementById('field-canvas');
  if (!canvas) { progress(1); return null; }
  progress(0.12);
  await fontsReady(2600);
  progress(0.34);
  let mod;
  try {
    mod = await import('./field.js');
  } catch (e) {
    root.classList.add('no-webgl');
    progress(1);
    return null;
  }
  progress(0.62);
  const stage = mod.createStage(canvas, { ...options, calm: prefs.calm, light: prefs.light });
  if (!stage) {
    root.classList.add('no-webgl');
    progress(1);
    return null;
  }
  progress(0.78);
  mod.bindPointer(stage);
  onPrefsChange((p) => { stage.setCalm(p.calm); stage.setLight(p.light); });
  await stage.ready;
  progress(1);
  root.classList.add('field-ready', 'stage-on');
  return stage;
}

/** Resolves when the loading curtain starts to lift (immediately on pages without one). */
export function curtainLifted() {
  return window.__nhCurtain || Promise.resolve();
}

/* ---------- Scroll director ---------- */

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Maps native scroll to a smoothed position along a list of stops (sections).
 * A pinned stop is "fully formed" in the middle of its pinned stretch; other stops
 * when their top reaches 30% of the viewport. Between stops the value holds, then
 * eases across, so each form stays put while you read.
 * @param {HTMLElement[]} stops
 */
export function createDirector(stops, { hold = [0.2, 0.8] } = {}) {
  let anchors = [];
  let c = 0;
  let target = 0;
  let first = true;

  function measure() {
    const vh = window.innerHeight;
    const pinned = !prefs.calm && !root.classList.contains('no-webgl');
    anchors = stops.map((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (pinned && el.hasAttribute('data-pin')) return top + Math.max(0, (el.offsetHeight - vh) / 2);
      return Math.max(0, top - vh * 0.3);
    });
    anchors[0] = Math.min(anchors[0], 0);
    for (let i = 1; i < anchors.length; i++) anchors[i] = Math.max(anchors[i], anchors[i - 1] + 1);
  }

  function raw() {
    const y = window.scrollY;
    if (y <= anchors[0]) return 0;
    for (let i = 0; i < anchors.length - 1; i++) {
      if (y < anchors[i + 1]) {
        const t = (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
        return i + smoothstep(hold[0], hold[1], t);
      }
    }
    return anchors.length - 1;
  }

  measure();
  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe(document.body);
  onPrefsChange(measure);

  return {
    measure,
    /** Advance the smoothed position. Returns { i, t, c } with t the mix to stop i + 1. */
    update(dt, snap) {
      target = raw();
      if (first || snap) { c = target; first = false; }
      else c += (target - c) * (1 - Math.exp(-dt * 5.5));
      if (Math.abs(target - c) < 0.0004) c = target;
      const i = Math.min(Math.floor(c), stops.length - 1);
      return { i, t: c - i, c };
    },
    get position() { return raw(); },
    anchor(i) { return anchors[i]; },
    nearest() {
      const y = window.scrollY;
      let best = 0;
      anchors.forEach((a, i) => { if (Math.abs(a - y) < Math.abs(anchors[best] - y)) best = i; });
      return best;
    },
  };
}

/* ---------- Small helpers ---------- */

/** J / right arrow = next, K / left arrow = previous. Ignored while typing. */
export function onStepKeys(handler) {
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    let dir = 0;
    if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowRight') dir = 1;
    else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowLeft') dir = -1;
    if (!dir) return;
    if (handler(dir, e) !== false) e.preventDefault();
  });
}

const statusEl = () => document.getElementById('field-status');
export function announce(text) {
  const el = statusEl();
  if (!el) return;
  el.textContent = '';
  window.setTimeout(() => { el.textContent = text; }, 40);
}

export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Sets the accent colours used by the page chrome to the current grade. */
export function setAccent(palette) {
  if (!palette) return;
  root.style.setProperty('--accent', palette.c3);
  root.style.setProperty('--accent-1', palette.c1);
  root.style.setProperty('--accent-2', palette.c2);
}

/**
 * Inner pages: the field follows the page's [data-field] sections. Each section
 * name maps to a cue (camera, framing, light); the form itself is picked with
 * stage.setShape, so hover and keys can change it independently of scroll.
 * @param {{ shapes: string[], cues: (narrow: boolean) => Object, onSection?: Function }} options
 */
export async function initPageStage({ shapes, cues, onSection }) {
  const els = [...document.querySelectorAll('[data-field]')];
  if (!els.length) return null;
  let director = null;
  let set = null;
  let last = -1;
  let narrowNow = null;
  const stage = await initStage({
    shapes,
    onFrame(dt, snap) {
      if (!director) return;
      if (stage.narrow !== narrowNow) { narrowNow = stage.narrow; set = cues(narrowNow); }
      const { i, t, c } = director.update(dt, snap);
      const a = set[els[i].dataset.field] || {};
      const b = set[els[Math.min(i + 1, els.length - 1)].dataset.field] || a;
      stage.setScene(a, b, t);
      const k = Math.min(Math.round(c), els.length - 1);
      if (k !== last) { last = k; if (onSection) onSection(els[k].dataset.field, k); }
    },
  });
  if (!stage) return null;
  director = createDirector(els);
  window.addEventListener('scroll', () => { if (stage.calm) stage.invalidate(); }, { passive: true });
  stage.intro(1.4);
  stage.start();
  return stage;
}
