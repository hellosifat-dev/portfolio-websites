// Shared behaviour for every page: header, mobile menu, photo viewer, print request list.
import { img, photoById, PRINT, printPrice } from './data/series.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const mod = (a, n) => ((a % n) + n) % n;
export const pad = n => String(n).padStart(2, '0');
export const small = Math.min(screen.width, screen.height) < 700;
export const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');

/* ------------------------------------------------------------------ */
/* Header: solid background after scrolling, mobile menu              */
/* ------------------------------------------------------------------ */
export function initHeader() {
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-solid', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const btn = $('[data-menu-btn]');
  const nav = $('[data-nav]');
  const label = btn.querySelector('.menu-label');
  const set = open => {
    btn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    label.textContent = open ? 'Close' : 'Menu';
    document.documentElement.classList.toggle('menu-open', open);
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', () => set(false));

  // print request count in the nav
  const counts = $$('[data-req-count]');
  const paint = () => {
    const n = requests.list().reduce((a, r) => a + r.qty, 0);
    counts.forEach(c => { c.textContent = String(n); c.hidden = n === 0; });
  };
  requests.subscribe(paint);
  paint();
}

/* ------------------------------------------------------------------ */
/* Print request list, kept in localStorage                            */
/* ------------------------------------------------------------------ */
const KEY = 'kenzo-arai.print-request';
const listeners = new Set();
function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter(r => r && photoById(r.photo)) : [];
  } catch { return []; }
}
function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full or blocked */ }
  listeners.forEach(fn => fn(list));
}
addEventListener('storage', e => { if (e.key === KEY) listeners.forEach(fn => fn(read())); });

export const requests = {
  list: read,
  subscribe(fn) { listeners.add(fn); },
  add(item) {
    const list = read();
    const same = list.find(r => r.photo === item.photo && r.size === item.size && r.paper === item.paper && r.frame === item.frame);
    if (same) same.qty = Math.min(5, same.qty + item.qty);
    else list.push({ ...item, key: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
    write(list);
  },
  remove(key) { write(read().filter(r => r.key !== key)); },
  clear() { write([]); },
  describe(r) {
    const p = photoById(r.photo);
    const size = PRINT.sizes.find(s => s.id === r.size);
    const paper = PRINT.papers.find(s => s.id === r.paper);
    const frame = PRINT.frames.find(s => s.id === r.frame);
    return { photo: p, size, paper, frame, ...printPrice(r) };
  },
  total() { return read().reduce((a, r) => a + printPrice(r).total, 0); },
};

/* ------------------------------------------------------------------ */
/* Full-screen viewer: arrows, Escape, swipe, focus return             */
/* ------------------------------------------------------------------ */
export function createViewer({ onChange, onRequest } = {}) {
  const dlg = $('[data-viewer]');
  const im = $('[data-viewer-img]', dlg);
  const wrap = $('.viewer-img-wrap', dlg);
  let list = [], index = 0, opener = null;

  function fill(i) {
    index = mod(i, list.length);
    const p = list[index];
    im.classList.remove('is-loaded');
    im.alt = p.alt;
    im.src = img.full(p, small ? 1080 : 1800);
    $('[data-v-count]', dlg).textContent = `${pad(index + 1)} / ${pad(list.length)}`;
    $('[data-v-title]', dlg).textContent = p.title;
    $('[data-v-place]', dlg).textContent = `${p.place}, ${p.year}`;
    $('[data-v-note]', dlg).textContent = p.note || '';
    $('[data-v-camera]', dlg).textContent = p.camera;
    $('[data-v-lens]', dlg).textContent = p.lens;
    $('[data-v-exposure]', dlg).textContent = p.exposure;
    const sLink = $('[data-v-series]', dlg);
    if (sLink) { sLink.href = `series.html?id=${p.series}`; sLink.textContent = `From the series ${p.seriesTitle}`; }
    const rLink = $('[data-v-request]', dlg);
    if (rLink) rLink.href = `index.html?print=${p.id}#prints`;
    if (onChange) onChange(p, index);
  }
  im.addEventListener('load', () => im.classList.add('is-loaded'));
  im.addEventListener('error', () => im.classList.add('is-loaded'));

  const step = d => fill(index + d);
  const close = () => { if (dlg.open) dlg.close(); };
  $('[data-viewer-close]', dlg).addEventListener('click', close);
  $('[data-v-prev]', dlg).addEventListener('click', () => step(-1));
  $('[data-v-next]', dlg).addEventListener('click', () => step(1));
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target === wrap) close(); });
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  });
  const rLink = $('[data-v-request]', dlg);
  if (rLink && onRequest) rLink.addEventListener('click', e => { e.preventDefault(); const p = list[index]; close(); onRequest(p); });

  // swipe left/right on the photo
  let sx = null, sy = 0, sid = null;
  wrap.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; sid = e.pointerId; });
  wrap.addEventListener('pointerup', e => {
    if (sx === null || e.pointerId !== sid) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  });
  wrap.addEventListener('pointercancel', () => { sx = null; });

  return {
    open(photos, i, from) {
      list = photos;
      opener = from || document.activeElement;
      fill(i);
      document.documentElement.classList.add('viewer-open');
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      $('[data-viewer-close]', dlg).focus();
    },
    close,
    get isOpen() { return dlg.open; },
    current: () => list[index],
  };
}
