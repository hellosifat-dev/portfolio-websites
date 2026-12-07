// Shared behaviour for every page: header, menu, cursor, magnetic buttons, text splitting,
// reveals, counters, scroll scenes, toasts and the shape-kit scene renderer.

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(pointer: fine)').matches;
export const isReel = new URLSearchParams(location.search).has('reel');
const root = document.documentElement;
if (!reduce) root.classList.add('js-motion');
if (isReel) root.classList.add('reel');

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  settle: (t) => 1 - Math.pow(1 - t, 4),
  swing: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

/* ---------------------------------------------------------------- toasts */
let toastBox;
export function toast(msg) {
  if (!toastBox) {
    toastBox = document.createElement('div');
    toastBox.className = 'toasts';
    toastBox.setAttribute('role', 'status');
    toastBox.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastBox);
  }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<i aria-hidden="true"></i><span></span>';
  t.querySelector('span').textContent = msg;
  toastBox.appendChild(t);
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), reduce ? 0 : 260);
  }, 3200);
}

/* ---------------------------------------------------------------- header */
function initHeader() {
  const hdr = document.getElementById('hdr');
  if (!hdr) return;
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('is-solid', y > 60);
    const menuOpen = root.classList.contains('menu-open');
    if (!menuOpen && !isReel) hdr.classList.toggle('is-hidden', y > 420 && y > lastY + 2);
    if (y < lastY - 2) hdr.classList.remove('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  hdr.addEventListener('focusin', () => hdr.classList.remove('is-hidden'));

  // sliding pill behind the hovered nav link
  const nav = hdr.querySelector('.nav');
  const pill = nav && nav.querySelector('.nav-pill');
  if (nav && pill) {
    const links = [...nav.querySelectorAll('a')];
    const light = (a) => {
      links.forEach((l) => l.classList.toggle('is-lit', l === a));
      if (!a) { nav.style.setProperty('--io', 0); return; }
      nav.style.setProperty('--ix', a.offsetLeft + 'px');
      nav.style.setProperty('--iw', a.offsetWidth + 'px');
      nav.style.setProperty('--io', 1);
    };
    links.forEach((a) => {
      a.addEventListener('pointerenter', () => light(a));
      a.addEventListener('focus', () => light(a));
    });
    nav.addEventListener('pointerleave', () => light(null));
    nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) light(null); });
  }

  // full-screen menu
  const burger = hdr.querySelector('.burger');
  const menu = document.getElementById('menu');
  if (burger && menu) {
    const set = (open) => {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) setTimeout(() => menu.querySelector('a')?.focus(), 120);
    };
    burger.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); burger.focus(); }
    });
    matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }
}

/* ---------------------------------------------------------------- cursor: an orb that squashes along its velocity */
function initCursor() {
  if (!fine || reduce || isReel) return;
  const c = document.createElement('div');
  c.className = 'cursor';
  c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<b></b>';
  document.body.appendChild(c);
  const label = c.querySelector('b');
  let x = -100, y = -100, tx = -100, ty = -100, raf = 0, shown = false;
  const loop = () => {
    const px = x, py = y;
    x = lerp(x, tx, 0.24);
    y = lerp(y, ty, 0.24);
    const vx = x - px, vy = y - py;
    const v = Math.min(Math.hypot(vx, vy) / 40, 0.45);
    const ang = Math.atan2(vy, vx) * 57.3;
    c.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${ang}deg) scale(${1 + v}, ${1 - v * 0.7})`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(loop);
    else raf = 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    if (!shown) { x = tx; y = ty; shown = true; c.classList.add('on'); }
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { c.classList.remove('on'); shown = false; });
  addEventListener('pointerdown', () => c.classList.add('is-down'));
  addEventListener('pointerup', () => c.classList.remove('is-down'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor], a, button, input, select, textarea, label, summary');
    c.classList.remove('is-link', 'is-label');
    if (!t) return;
    if (t.dataset.cursor) { label.textContent = t.dataset.cursor; c.classList.add('is-label'); }
    else if (!t.matches('input, textarea, select')) c.classList.add('is-link');
  });
}

/* ---------------------------------------------------------------- magnetic buttons */
function initMagnetic() {
  if (!fine || reduce) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.classList.add('is-magnet');
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * r.width * 0.22 + 'px');
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * r.height * 0.35 + 'px');
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-magnet');
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
    });
  });
}

/* ---------------------------------------------------------------- kinetic letters */
export function splitKinetic(el) {
  if (el.dataset.split) return [...el.querySelectorAll('.ch')];
  el.dataset.split = '1';
  const text = el.textContent.replace(/\s+/g, ' ').trim();
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((word) => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.style.display = 'inline-block';
          w.style.whiteSpace = 'nowrap';
          [...word].forEach((ch) => {
            const s = document.createElement('span');
            s.className = 'ch';
            s.style.setProperty('--i', i++);
            s.textContent = ch;
            w.appendChild(s);
          });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('sr')) walk(n);
    });
  };
  walk(el);
  [...el.children].forEach((c) => c.setAttribute('aria-hidden', 'true'));
  const sr = document.createElement('span');
  sr.className = 'sr';
  sr.textContent = text;
  el.prepend(sr);
  return [...el.querySelectorAll('.ch')];
}

export function playKinetic(el, delay = 0) {
  const chars = splitKinetic(el);
  if (reduce) { el.classList.add('kin-done'); return; }
  el.style.setProperty('--d0', delay + 'ms');
  el.classList.add('kin-go');
  const last = chars[chars.length - 1];
  const done = () => { el.classList.add('kin-done'); el.classList.remove('kin-go'); };
  if (last) last.addEventListener('animationend', done, { once: true });
  else done();
  // letters squish when hovered, once the entrance is over
  chars.forEach((ch) => {
    ch.addEventListener('pointerenter', () => {
      if (!el.classList.contains('kin-done')) return;
      ch.classList.remove('boing');
      void ch.offsetWidth;
      ch.classList.add('boing');
    });
    ch.addEventListener('animationend', (e) => { if (e.animationName === 'squish') ch.classList.remove('boing'); });
  });
}

/* ---------------------------------------------------------------- line splitting */
function splitLines(el) {
  if (!el.dataset.text) el.dataset.text = el.textContent.replace(/\s+/g, ' ').trim();
  const words = el.dataset.text.split(' ');
  el.innerHTML = words.map((w) => `<span class="w">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join(' ');
  const spans = [...el.querySelectorAll('.w')];
  const lines = [];
  let top = null;
  spans.forEach((s) => {
    if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
    lines[lines.length - 1].push(s.textContent);
  });
  el.innerHTML = lines.map((l, i) => `<span class="ln" style="--l:${i}"><span>${l.join(' ').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></span>`).join('');
}

/* ---------------------------------------------------------------- reveals */
let io;
export function observeReveals(scope = document) {
  const els = scope.querySelectorAll('.lines, .rv-clip, .rise');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  if (!io) {
    io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  }
  els.forEach((e) => {
    if (e.classList.contains('lines') && !e.dataset.text) splitLines(e);
    if (e.classList.contains('rise')) [...e.children].forEach((c, k) => c.style.setProperty('--k', k));
    io.observe(e);
  });
}
function relineOnResize() {
  let w = innerWidth, t;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (innerWidth === w) return;
      w = innerWidth;
      document.querySelectorAll('.lines[data-text]').forEach(splitLines);
    }, 200);
  });
}

/* ---------------------------------------------------------------- counters */
export function initCounters(scope = document) {
  const els = scope.querySelectorAll('[data-count]');
  const fmt = (el, v) => {
    const dec = +(el.dataset.dec || 0);
    el.textContent = v.toLocaleString('en-IE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };
  if (reduce || !('IntersectionObserver' in window)) return;
  const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    cio.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const tick = (now) => {
      const k = clamp((now - t0) / dur);
      fmt(el, to * ease.settle(k));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight) { fmt(el, 0); cio.observe(el); }
  });
}

/* ---------------------------------------------------------------- scroll scenes
   Progress 0..1 through a tall section (sticky inside). Smoothed with a lerp,
   only computed while the section is near the viewport. */
export function scrollScene(el, cb, { smooth = 0.14 } = {}) {
  let target = 0, cur = 0, raf = 0, active = false;
  const measure = () => {
    const r = el.getBoundingClientRect();
    const range = Math.max(1, r.height - innerHeight);
    target = clamp(-r.top / range);
  };
  const loop = () => {
    measure();
    cur = reduce ? target : lerp(cur, target, smooth);
    if (Math.abs(cur - target) < 0.0004) cur = target;
    cb(cur, target);
    raf = active || cur !== target ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => { active = en.isIntersecting; if (active) start(); }, { rootMargin: '20% 0px' }).observe(el);
  addEventListener('resize', start);
  measure(); cur = target; cb(cur, target);
  return { jump() { measure(); cur = target; cb(cur, target); } };
}

/* ---------------------------------------------------------------- scroll progress fallback */
function initProgress() {
  const bar = document.querySelector('.progress');
  if (!bar || CSS.supports('animation-timeline: scroll()') && !reduce) return;
  const set = () => bar.style.setProperty('--sp', clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
  addEventListener('scroll', set, { passive: true });
  set();
}

/* ---------------------------------------------------------------- Lisbon clock in the footer */
function initClock() {
  const el = document.querySelector('[data-clock]');
  if (!el) return;
  const dot = document.querySelector('[data-clock-dot]');
  const state = document.querySelector('[data-clock-state]');
  const tick = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(now);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value;
    const h = +get('hour'), m = get('minute'), wd = get('weekday');
    el.textContent = `${String(h).padStart(2, '0')}:${m}`;
    const open = !['Sat', 'Sun'].includes(wd) && h >= 9 && h < 19;
    dot?.classList.toggle('closed', !open);
    if (state) state.textContent = open ? 'in the studio, replies today' : 'studio closed, replies next working day';
  };
  tick();
  setInterval(tick, 20000);
}

/* ---------------------------------------------------------------- the shape kit */
const SPARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M20 0c1.6 10.6 8.8 18 20 20-11.2 2-18.4 9.4-20 20-1.6-10.6-8.8-18-20-20C11.2 18 18.4 10.6 20 0z"/></svg>';
const SQUIGGLE = '<svg viewBox="0 0 320 200" fill="none" aria-hidden="true"><path d="M30 140 C 70 40, 120 40, 150 110 S 240 180, 290 60" stroke="#000" stroke-opacity=".22" stroke-width="44" stroke-linecap="round" transform="translate(5 12)"/><path d="M30 140 C 70 40, 120 40, 150 110 S 240 180, 290 60" stroke="currentColor" stroke-width="44" stroke-linecap="round"/><path d="M30 140 C 70 40, 120 40, 150 110 S 240 180, 290 60" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round" transform="translate(-3 -11)"/></svg>';
const WAVE = '<svg viewBox="0 0 600 160" aria-hidden="true"><path fill="currentColor" opacity=".35" d="M0 60 Q 75 20 150 60 T 300 60 T 450 60 T 600 60 V160 H0z"/><path fill="currentColor" opacity=".6" d="M0 90 Q 75 50 150 90 T 300 90 T 450 90 T 600 90 V160 H0z"/><path fill="currentColor" d="M0 120 Q 75 84 150 120 T 300 120 T 450 120 T 600 120 V160 H0z"/></svg>';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function shapeHTML(s, i = 0) {
  const vars = `--x:${s.x};--y:${s.y};--w:${s.w};--r:${s.r || 0};--d:${s.d || 0};--z:${s.z || i + 1}${s.tilt != null ? `;--tilt:${s.tilt}` : ''}`;
  const t = s.t === 'bead' ? 'orb' : s.t;
  const cls = `sh sh-${t} ${s.c ? 'c-' + s.c : ''} ${s.a ? 'a-' + s.a : ''} ${s.shape || ''}`;
  let inner = '';
  if (t === 'spark') inner = SPARK;
  else if (t === 'squiggle') inner = SQUIGGLE;
  else if (t === 'wave') inner = WAVE;
  else if (t === 'ring') inner = '<i></i>';
  else if (t === 'can') inner = `<b>${esc(s.label || '')}</b>`;
  else if (t === 'face') inner = '<i class="eye"></i><i class="eye"></i><i class="cheek l"></i><i class="cheek r"></i><i class="mouth"></i>';
  return `<div class="${cls}" style="${vars}">${inner}</div>`;
}

export function sceneHTML(scene, { cam = '', extra = '', alt = '' } = {}) {
  const photo = scene.photo ? `<img class="scene-photo" src="${scene.photo}" alt="${esc(alt)}" loading="lazy" decoding="async">` : '';
  return `<div class="scene" style="--bg1:${scene.bg[0]};--bg2:${scene.bg[1]}">${photo}<div class="scene-cam" ${cam ? `style="${cam}"` : ''}>${scene.shapes.map(shapeHTML).join('')}</div>${extra}</div>`;
}

// Plays a scene's loops while it is on screen, pauses them off-screen.
export function playWhenVisible(el) {
  if (reduce) return;
  new IntersectionObserver(([en]) => el.style.setProperty('--play', en.isIntersecting ? 'running' : 'paused')).observe(el);
}

/* ---------------------------------------------------------------- boot */
export function boot() {
  initHeader();
  initCursor();
  initMagnetic();
  initProgress();
  initClock();
  relineOnResize();
  document.querySelectorAll('.kin[data-auto]').forEach((el) => playKinetic(el, +(el.dataset.delay || 0)));
  observeReveals();
  initCounters();
  // line breaks depend on the display font: re-split once it has loaded
  document.fonts?.ready.then(() => document.querySelectorAll('.lines[data-text]').forEach(splitLines));
  addEventListener('beforeprint', () => document.querySelectorAll('.lines, .rv-clip, .rise').forEach((e) => e.classList.add('in')));
}
