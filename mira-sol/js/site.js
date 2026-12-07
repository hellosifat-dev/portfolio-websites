// Shared behaviour for every page: header, menu, reveals, magnetic buttons,
// cursor label, toasts, counters, layout grid overlay and the Lisbon clock.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const params = new URLSearchParams(location.search);
export const reel = params.has('reel');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = { out: t => 1 - Math.pow(1 - t, 3), inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, outQuint: t => 1 - Math.pow(1 - t, 5) };
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const fmtDate = (iso, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', o);
export const store = {
  get(k, d) { try { const v = localStorage.getItem('mirasol:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mirasol:' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
export const ICON = {
  arrow: '<svg class="arw" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  out: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 15L15 5M7 5h8v8"/></svg>',
  check: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>',
};
export const avatar = (q, size = 160) => q.photo
  ? `<img src="https://images.unsplash.com/photo-${q.photo}?auto=format&fit=crop&w=${size}&q=80" alt="" loading="lazy" decoding="async">`
  : `<span class="mono" aria-hidden="true">${q.name.split(' ').map(w => w[0]).join('')}</span>`;

document.documentElement.classList.add('js');
if (reel) document.documentElement.classList.add('reel');

// ---------- header: hide on scroll down, show on scroll up ----------
const header = $('.site-header');
if (header) {
  let last = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 8);
    const menuOpen = document.body.classList.contains('menu-open');
    if (!menuOpen && !reel) header.classList.toggle('is-hidden', y > 240 && y > last + 2);
    if (y < last - 2) header.classList.remove('is-hidden');
    const hb = header.offsetHeight / 2;
    header.classList.toggle('is-dark', y > 8 && $$('[data-dark]').some(el => { const r = el.getBoundingClientRect(); return r.top <= hb && r.bottom >= hb; }));
    last = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}

// ---------- mobile menu ----------
const menuBtn = $('.menu-btn');
if (menuBtn) {
  const panel = $('#' + menuBtn.getAttribute('aria-controls'));
  $$('li', panel).forEach((li, i) => li.firstElementChild.style.setProperty('--i', i));
  const set = open => {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.inert = !open;
    if (open) setTimeout(() => panel.querySelector('a')?.focus({ preventScroll: true }), 300);
  };
  panel.inert = true;
  menuBtn.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  $$('a', panel).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); menuBtn.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) set(false); });
}

// ---------- split headings into lines ----------
export function splitLines(el) {
  if (el.dataset.splitDone) return;
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  el.setAttribute('aria-label', text);
  el.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(' ');
  const words = $$('.w', el);
  const lines = []; let top = null;
  words.forEach(w => { const t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines[lines.length - 1].push(w.textContent); });
  el.innerHTML = lines.map((l, i) => `<span class="line" aria-hidden="true" style="--i:${i}"><span>${l.map(esc).join(' ')}</span></span>`).join('');
  el.classList.add('split');
  el.dataset.splitDone = '1';
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -10% 0px' }) : null;
export function reveal(root = document) {
  const heads = $$('[data-split]', root);
  const run = () => heads.forEach(h => {
    if (h.dataset.splitDone) return;
    splitLines(h);
    if (!reduce && io) { h.classList.add('is-armed'); io.observe(h); }
  });
  document.fonts?.ready ? document.fonts.ready.then(run) : run();
  $$('.clip-in', root).forEach(el => {
    if (reduce || !io) { el.classList.add('is-in'); return; }
    if (CSS.supports('animation-timeline: view()') && el.classList.contains('sd')) return;
    io.observe(el);
  });
  // safety net so nothing stays hidden
  setTimeout(() => $$('.is-armed, .clip-in', root).forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('is-in'); }), 2200);
}

// ---------- counters ----------
export function countUp(el, { dur = 1400 } = {}) {
  const to = +el.dataset.count, dec = +(el.dataset.dec || 0);
  const fmt = v => v.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  if (reduce) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const tick = now => { const t = clamp((now - t0) / dur); el.textContent = fmt(to * ease.outQuint(t)); if (t < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
export function counters(root = document) {
  const els = $$('[data-count]', root);
  if (!io || reduce) { els.forEach(el => countUp(el)); return; }
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); o.unobserve(e.target); } }), { threshold: .6 });
  els.forEach(el => { el.textContent = (0).toFixed(+(el.dataset.dec || 0)); o.observe(el); });
}

// ---------- toasts ----------
let toastHost;
export function toast(msg) {
  if (!toastHost) { toastHost = document.createElement('div'); toastHost.className = 'toasts'; toastHost.setAttribute('role', 'status'); toastHost.setAttribute('aria-live', 'polite'); document.body.appendChild(toastHost); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="t-dot">${ICON.check}</span><span></span>`;
  t.lastElementChild.textContent = msg;
  toastHost.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 2800);
}

// ---------- magnetic buttons ----------
export function magnetic(root = document) {
  if (!fine || reduce) return;
  $$('.magnetic', root).forEach(b => {
    if (b.dataset.mag) return; b.dataset.mag = '1';
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * .22, y = (e.clientY - r.top - r.height / 2) * .3;
      b.style.transition = 'transform 120ms linear';
      b.style.transform = `translate(${x}px, ${y}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = ''; b.style.transform = ''; });
  });
}

// ---------- contextual cursor label ----------
let cl, clx = -100, cly = -100, tx = -100, ty = -100, clRun = false;
export function cursorLabels(root = document) {
  if (!fine || reduce || reel) return;
  if (!cl) {
    cl = document.createElement('div'); cl.className = 'cursor-label'; cl.setAttribute('aria-hidden', 'true'); cl.innerHTML = '<span class="cl-in"></span>';
    document.body.appendChild(cl);
    addEventListener('pointermove', e => { tx = e.clientX + 18; ty = e.clientY + 18; if (!clRun) { clRun = true; requestAnimationFrame(loop); } }, { passive: true });
  }
  function loop() {
    clx = lerp(clx, tx, .22); cly = lerp(cly, ty, .22);
    cl.style.setProperty('--cx', clx.toFixed(1) + 'px'); cl.style.setProperty('--cy', cly.toFixed(1) + 'px');
    if (Math.abs(clx - tx) + Math.abs(cly - ty) > .4) requestAnimationFrame(loop); else clRun = false;
  }
  $$('[data-cursor]', root).forEach(el => {
    if (el.dataset.cur) return; el.dataset.cur = '1';
    el.addEventListener('pointerenter', e => { clx = e.clientX + 18; cly = e.clientY + 18; cl.firstElementChild.textContent = el.dataset.cursor; cl.classList.add('is-on'); cl.style.scale = '1'; });
    el.addEventListener('pointerleave', () => { cl.classList.remove('is-on'); cl.style.scale = ''; });
  });
}

// ---------- cursor-follow light on cards ----------
export function lights(root = document) {
  if (!fine || reduce) return;
  $$('[data-light]', root).filter(el => !el.dataset.lit && (el.dataset.lit = '1')).forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }));
}

// ---------- layout grid overlay ----------
const gridBtn = $('[data-grid-toggle]');
function toggleGrid(force) {
  let ov = $('.grid-overlay');
  if (!ov) {
    ov = document.createElement('div'); ov.className = 'grid-overlay'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = `<div class="wrap"><div class="grid12">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div></div>`;
    document.body.appendChild(ov); void ov.offsetWidth;
  }
  const on = force ?? !document.documentElement.classList.contains('grid-on');
  document.documentElement.classList.toggle('grid-on', on);
  gridBtn?.setAttribute('aria-pressed', String(on));
}
gridBtn?.addEventListener('click', () => toggleGrid());
addEventListener('keydown', e => {
  if ((e.key === 'g' || e.key === 'G') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(document.activeElement?.tagName)) toggleGrid();
});

// ---------- Lisbon clock in the footer ----------
const clock = $('[data-clock]');
if (clock) {
  const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' });
  const tick = () => { clock.textContent = f.format(new Date()); };
  tick(); setInterval(tick, 20000);
}

// ---------- defaults for every page ----------
reveal(); magnetic(); cursorLabels(); lights(); counters();
