// Shared behaviour for every page: header, menu, cart drawer, toasts, reveals, counters,
// magnetic buttons, the AF-point cursor and a single smoothed scroll loop.
import { STORIES, PRINTS, FRAMES, SIZES, PAPERS, FRAMINGS, SHIPPING, frame, print, story, src, printDims, printPrice } from './data.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => 1 - Math.pow(1 - t, 3);
export const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const money = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const eur = n => money.format(n);
export const params = new URLSearchParams(location.search);
export const REEL = params.has('reel');
const root = document.documentElement;
export const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
root.classList.remove('no-js');
root.classList.add('js');
if (REDUCE) root.classList.add('reduce');
if (REEL) root.classList.add('reel');

export const store = {
  get(k, d) { try { const v = localStorage.getItem('lf-' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('lf-' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

export const icon = {
  x: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg>',
  arrow: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M1 7h12M8 2l5 5-5 5"/></svg>',
  left: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M11 3L5 9l6 6"/></svg>',
  right: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M7 3l6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9.5l4 4 8-9"/></svg>',
  heart: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M10 17s-7-4.4-7-9.2A3.8 3.8 0 0 1 10 5.6a3.8 3.8 0 0 1 7 2.2C17 12.6 10 17 10 17z"/></svg>',
  info: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5M10 6v.5"/></svg>',
  bag: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 6h12l-1 11H5L4 6z"/><path d="M7 8V5a3 3 0 0 1 6 0v3"/></svg>',
};

/** Aperture-shaped spinner used while photos load. */
export const spinner = '<svg viewBox="-24 -24 48 48" aria-hidden="true">' + Array.from({ length: 6 }, (_, i) => `<path d="M0 -20 A20 20 0 0 1 17.3 -10 L6 -3.5 Z" fill="none" stroke="#ece6da" stroke-width="1.2" transform="rotate(${i * 60})" opacity="${.35 + i * .1}"/>`).join('') + '</svg>';

// ---------- toasts ----------
let toastWrap;
export function toast(msg, action) {
  if (!toastWrap) { toastWrap = document.createElement('div'); toastWrap.className = 'toasts'; toastWrap.setAttribute('role', 'status'); toastWrap.setAttribute('aria-live', 'polite'); document.body.append(toastWrap); }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = icon.check + `<span>${esc(msg)}</span>` + (action ? (action.href ? `<a href="${action.href}">${esc(action.label)}</a>` : `<button type="button">${esc(action.label)}</button>`) : '');
  if (action && action.onClick) t.querySelector('a, button').addEventListener('click', e => { e.preventDefault(); action.onClick(); });
  toastWrap.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 3600);
}

// ---------- focus trap ----------
export function trap(el, onEsc) {
  const f = () => $$('a[href], button:not([disabled]), input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])', el).filter(x => x.offsetParent !== null || x === document.activeElement);
  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); onEsc && onEsc(); return; }
    if (e.key !== 'Tab') return;
    const items = f(); if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  el.addEventListener('keydown', key);
  return () => el.removeEventListener('keydown', key);
}

// ---------- one smoothed scroll/frame loop ----------
const tasks = new Set();
let running = false;
function loop() {
  let busy = false;
  for (const t of tasks) if (t() === true) busy = true;
  if (busy) requestAnimationFrame(loop); else running = false;
}
export function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }
/** Register a per-frame task; return true from it to keep the loop alive. */
export function onFrame(fn) { tasks.add(fn); kick(); return () => tasks.delete(fn); }
addEventListener('scroll', kick, { passive: true });
addEventListener('resize', kick);

/** Progress of a tall section through the viewport (0 at its top hitting the viewport top, 1 when its bottom reaches the viewport bottom), smoothed. */
export function pinProgress(el, cb, { smooth = .14 } = {}) {
  let cur = -1, visible = true;
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: '20% 0px' });
  io.observe(el);
  onFrame(() => {
    if (!visible) return false;
    const r = el.getBoundingClientRect();
    const target = clamp(-r.top / Math.max(1, r.height - innerHeight));
    if (cur < 0 || REDUCE) cur = target; else cur += (target - cur) * smooth;
    if (Math.abs(target - cur) < .0004) cur = target;
    cb(cur, r);
    return cur !== target;
  });
}

// ---------- header ----------
const hdr = $('.hdr');
if (hdr) {
  let lastY = scrollY, acc = 0;
  const solidAt = () => (document.body.dataset.hero === 'dark' ? innerHeight * .7 : 10);
  onFrame(() => {
    const y = scrollY, dy = y - lastY; lastY = y;
    hdr.classList.toggle('is-solid', y > solidAt());
    if (root.classList.contains('menu-open') || REEL) { hdr.classList.remove('is-hidden'); return false; }
    acc = Math.sign(dy) === Math.sign(acc) ? acc + dy : dy;
    if (y < 200 || acc < -40) hdr.classList.remove('is-hidden');
    else if (acc > 60 && !hdr.contains(document.activeElement)) hdr.classList.add('is-hidden');
    return false;
  });
  hdr.addEventListener('focusin', () => hdr.classList.remove('is-hidden'));
}

// ---------- mobile menu ----------
const burger = $('.burger'), menu = $('#menu');
if (burger && menu) {
  const set =(open, focusBack = true) => {
    const r = burger.getBoundingClientRect();
    menu.style.setProperty('--mx', r.left + r.width / 2 + 'px');
    menu.style.setProperty('--my', r.top + r.height / 2 + 'px');
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
    if (open) setTimeout(() => $('a', menu).focus(), 80);
    else if (focusBack) burger.focus();
  };
  menu.setAttribute('aria-hidden', 'true');
  $$('nav a', menu).forEach((a, i) => a.style.setProperty('--i', i));
  burger.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false, false)));
  document.addEventListener('keydown', e => {
    if (!root.classList.contains('menu-open')) return;
    if (e.key === 'Escape') { set(false); return; }
    if (e.key !== 'Tab') return;
    const items = [burger, ...$$('a', menu)], i = items.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && (i === items.length - 1 || i === -1)) { e.preventDefault(); items[0].focus(); }
  });
  matchMedia('(min-width: 921px)').addEventListener('change', e => { if (e.matches && root.classList.contains('menu-open')) set(false, false); });
}

// scroll progress fallback
const prog = $('.progress');
if (prog && !CSS.supports('animation-timeline: scroll()')) onFrame(() => { prog.style.setProperty('--sp', clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))); return false; });

// ---------- images: fade in when decoded ----------
export function plates(scope = document) {
  $$('.plate img', scope).forEach(img => {
    const done = () => { img.classList.add('ok'); img.closest('.plate')?.classList.add('loaded'); };
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => img.closest('.plate')?.classList.add('loaded'), { once: true }); }
  });
}

// ---------- line splitting for headings ----------
export function splitLines(el) {
  if (!el.dataset.src) el.dataset.src = el.innerHTML;
  const html = el.dataset.src;
  el.innerHTML = html;
  // wrap words, keeping inline tags such as <em> or <br>
  const words = [];
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.append(document.createTextNode(' '));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); words.push(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
  // group by offsetTop
  const lines = [];
  let top = null;
  words.forEach(w => { const t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines[lines.length - 1].push(w); });
  const out = lines.map((ws, i) => `<span class="ln" style="--li:${i}"><span>${ws.map(w => w.closest('em') ? `<em>${esc(w.textContent)}</em>` : esc(w.textContent)).join(' ')}</span></span>`).join('');
  el.innerHTML = out;
  el.classList.add('lines');
}

// ---------- reveals and counters ----------
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const t = e.target;
  t.classList.add('in');
  if (t.dataset.count !== undefined) count(t);
  io.unobserve(t);
}), { rootMargin: '0px 0px -10% 0px' }) : null;

function count(el) {
  const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
  const fmt = v => v.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  if (REDUCE) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = +el.dataset.dur || 1400;
  const step = now => { const k = clamp((now - t0) / dur); el.textContent = fmt(to * ease(k)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

export function reveal(scope = document) {
  $$('[data-lines]', scope).forEach(el => { if (!el.classList.contains('lines')) splitLines(el); });
  const els = $$('.lines, .shutter:not(.sd), [data-count], [data-reveal]', scope);
  if (!io || REDUCE || navigator.webdriver && !REEL) { els.forEach(el => { el.classList.add('in'); }); return; }
  els.forEach(el => {
    if (el.dataset.count !== undefined && !el.dataset.armed) { el.dataset.armed = 1; el.textContent = '0'; }
    io.observe(el);
  });
}
let rw = innerWidth;
addEventListener('resize', () => {
  if (Math.abs(innerWidth - rw) < 40) return; rw = innerWidth;
  $$('[data-lines].lines').forEach(el => { const was = el.classList.contains('in'); splitLines(el); if (was) el.classList.add('in'); });
});

// ---------- magnetic buttons ----------
export function magnetic(scope = document) {
  if (!FINE || REDUCE) return;
  $$('.magnetic', scope).forEach(b => {
    if (b.dataset.mag) return; b.dataset.mag = 1;
    const inner = b.querySelector('.btn-in') || b;
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
      if (inner !== b) inner.style.transform = `translate(${x * 6}px, ${y * 4}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; if (inner !== b) inner.style.transform = ''; });
  });
}

// ---------- AF point cursor ----------
let af;
export function afCursor() {
  if (!FINE || REDUCE || REEL || af) return;
  af = document.createElement('div');
  af.className = 'af'; af.setAttribute('aria-hidden', 'true');
  af.innerHTML = '<i></i><i></i><i></i><i></i><span></span>';
  document.body.append(af);
  root.classList.add('has-af');
  let lockT;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    af.style.setProperty('--x', e.clientX + 'px'); af.style.setProperty('--y', e.clientY + 'px');
    const t = e.target.closest && e.target.closest('[data-af]');
    af.classList.toggle('on', !!t);
    if (t) {
      af.querySelector('span').textContent = t.dataset.af || 'View';
      af.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) scale(1)`;
      clearTimeout(lockT); af.classList.remove('lock'); lockT = setTimeout(() => af.classList.add('lock'), 140);
    } else af.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) scale(.6)`;
  }, { passive: true });
  document.addEventListener('pointerleave', () => af.classList.remove('on'));
}

// ---------- forms ----------
const RULES = {
  required: v => v.trim() ? '' : 'This field is required.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.',
  phone: v => !v.trim() || /^[+\d][\d\s()-]{6,}$/.test(v.trim()) ? '' : 'Enter a phone number with digits only, for example +351 912 345 678.',
  min10: v => v.trim().length >= 10 ? '' : 'A sentence or two helps: at least 10 characters.',
};
/** Validate fields with data-rules="required email"; returns true when valid. Shows inline errors. */
export function validate(form) {
  let firstBad = null;
  $$('[data-rules]', form).forEach(input => {
    const field = input.closest('.field');
    const msg = input.dataset.rules.split(' ').map(r => RULES[r] ? RULES[r](input.value) : '').find(Boolean) || '';
    const err = field && field.querySelector('.err');
    if (field) field.classList.toggle('has-error', !!msg);
    if (err) err.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg && !firstBad) firstBad = input;
  });
  if (firstBad) firstBad.focus();
  return !firstBad;
}
export function liveValidate(form) {
  $$('[data-rules]', form).forEach(input => {
    const field = input.closest('.field');
    if (field && !field.querySelector('.err')) { const e = document.createElement('p'); e.className = 'err'; e.id = (input.id || input.name) + '-err'; field.append(e); input.setAttribute('aria-describedby', e.id); }
    input.addEventListener('blur', () => { if (input.value) validateOne(input); });
    input.addEventListener('input', () => { if (field.classList.contains('has-error')) validateOne(input); });
  });
}
function validateOne(input) {
  const field = input.closest('.field');
  const msg = input.dataset.rules.split(' ').map(r => RULES[r] ? RULES[r](input.value) : '').find(Boolean) || '';
  field.classList.toggle('has-error', !!msg);
  field.querySelector('.err').textContent = msg;
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}
export const successHTML = (title, text) => `<div class="success" tabindex="-1"><svg class="tick" viewBox="0 0 56 56" fill="none" stroke="#e39b3b" stroke-width="1.6" aria-hidden="true"><circle cx="28" cy="28" r="25"/><path d="M17 29l7 7 15-16"/></svg><h3 class="h3">${title}</h3><p class="body">${text}</p></div>`;

// newsletter in the footer
$$('form[data-form="newsletter"]').forEach(form => {
  liveValidate(form);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(form)) return;
    form.innerHTML = `<p class="body" role="status">${icon.check.replace('<svg', '<svg style="display:inline;width:16px;vertical-align:-2px;color:#e39b3b"')} You are on the list. The next letter goes out on the first Sunday of the month.</p>`;
  });
});

// ---------- cart ----------
const CART = { items: store.get('cart', []), region: store.get('region', 'eu') };
const saveCart = () => { store.set('cart', CART.items); store.set('region', CART.region); paintCount(); };
export function cartItem(it) {
  if (it.type === 'book') {
    const s = story(it.id); if (!s) return null;
    return { title: `${s.title}, hand-bound book`, opts: `${s.book.pages} pages, ${s.book.binding.toLowerCase()}`, unit: s.book.price, img: frame(s.cover).img, ar: 0.75 };
  }
  const p = print(it.id); if (!p) return null;
  const f = frame(p.frame);
  const [w, h] = printDims(it.size, f.ar);
  return {
    title: f.title, opts: `${w} × ${h} cm, ${PAPERS.find(x => x.id === it.paper).label}, ${FRAMINGS.find(x => x.id === it.framing).label.toLowerCase()}`,
    unit: printPrice(it.size, it.paper, it.framing), img: f.img, ar: f.ar,
  };
}
export const cartTotals = () => {
  const sub = CART.items.reduce((s, it) => { const c = cartItem(it); return s + (c ? c.unit * it.qty : 0); }, 0);
  const reg = SHIPPING.find(s => s.id === CART.region) || SHIPPING[1];
  const ship = CART.items.length ? reg.price : 0;
  return { sub, ship, total: sub + ship, reg, count: CART.items.reduce((n, it) => n + it.qty, 0) };
};
function paintCount() {
  const n = cartTotals().count;
  $$('.cart-count').forEach(c => { c.textContent = n; c.dataset.n = n; });
  $$('.cart-btn').forEach(b => b.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`));
}
export function addToCart(item, fromEl) {
  const key = [item.type, item.id, item.size, item.paper, item.framing].join('|');
  const ex = CART.items.find(i => i.key === key);
  if (ex) ex.qty = Math.min(9, ex.qty + (item.qty || 1)); else CART.items.push({ ...item, key, qty: item.qty || 1 });
  saveCart();
  if (fromEl) flyToCart(fromEl);
  $$('.cart-btn').forEach(b => { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); });
  renderCart();
}
function flyToCart(el) {
  const btn = $$('.cart-btn').find(b => b.offsetParent !== null);
  if (!btn || REDUCE) return;
  const a = el.getBoundingClientRect(), b = btn.getBoundingClientRect();
  const ghost = el.cloneNode(true);
  Object.assign(ghost.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, zIndex: 260, pointerEvents: 'none', objectFit: 'cover' });
  ghost.style.viewTransitionName = 'none';
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * .5}px, ${dy * .5 - 80}px) scale(.45)`, opacity: 1, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.06)`, opacity: .2 },
  ], { duration: 760, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => ghost.remove();
}

let drawer, scrim, releaseDrawer, view = 'cart', lastFocus;
function buildDrawer() {
  scrim = document.createElement('div'); scrim.className = 'scrim';
  drawer = document.createElement('aside');
  drawer.className = 'drawer'; drawer.id = 'cart'; drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-labelledby', 'cart-title');
  drawer.innerHTML = `<div class="drawer-head"><h2 id="cart-title">Your cart</h2><button class="x" type="button" data-close aria-label="Close cart">${icon.x}</button></div><div class="drawer-body"></div><div class="drawer-foot"></div>`;
  document.body.append(scrim, drawer);
  scrim.addEventListener('click', closeCart);
  drawer.querySelector('[data-close]').addEventListener('click', closeCart);
  drawer.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const it = CART.items.find(i => i.key === b.dataset.key);
    if (b.dataset.act === 'inc' && it) it.qty = Math.min(9, it.qty + 1);
    if (b.dataset.act === 'dec' && it) it.qty = Math.max(1, it.qty - 1);
    if (b.dataset.act === 'rm' && it) { CART.items = CART.items.filter(i => i !== it); toast('Removed from your cart.'); }
    if (b.dataset.act === 'checkout') { view = 'checkout'; }
    if (b.dataset.act === 'back') { view = 'cart'; }
    saveCart(); renderCart();
    if (b.dataset.act === 'checkout' || b.dataset.act === 'back') setTimeout(() => drawer.querySelector('.drawer-body input, .drawer-body button, .drawer-foot button')?.focus(), 30);
  });
  drawer.addEventListener('change', e => { if (e.target.name === 'region') { CART.region = e.target.value; saveCart(); renderCart(true); } });
}
export function renderCart(keepFocus) {
  if (!drawer) return;
  const body = drawer.querySelector('.drawer-body'), foot = drawer.querySelector('.drawer-foot');
  const t = cartTotals();
  const regionSel = `<div class="field"><label for="region">Ship to</label><select class="select" id="region" name="region">${SHIPPING.map(s => `<option value="${s.id}"${s.id === CART.region ? ' selected' : ''}>${s.label}, ${s.price ? eur(s.price) : 'free'}, ${s.days}</option>`).join('')}</select></div>`;
  const sums = `<div class="sum" aria-live="polite"><div><span>Subtotal</span><span class="num">${eur(t.sub)}</span></div><div><span>Shipping in a flat crate</span><span class="num">${t.ship ? eur(t.ship) : 'Free'}</span></div><div class="total"><span>Total</span><span class="num">${eur(t.total)}</span></div></div>`;
  drawer.querySelector('#cart-title').textContent = view === 'checkout' ? 'Checkout' : view === 'done' ? 'Reserved' : 'Your cart';
  if (view === 'done') return;
  if (!CART.items.length) {
    view = 'cart';
    body.innerHTML = `<div class="empty"><svg viewBox="0 0 64 64" fill="none" stroke="#e39b3b" stroke-width="1.2" aria-hidden="true"><rect x="8" y="14" width="48" height="36"/><path d="M8 20h48M8 44h48"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${11 + i * 7}" y="16" width="3" height="2"/><rect x="${11 + i * 7}" y="46" width="3" height="2"/>`).join('')}</svg><h3>Nothing on the light table yet</h3><p>Prints are made to order in editions of 25, and each series has a small hand-bound book.</p><a class="btn btn-solid" href="prints.html">Browse the prints</a></div>`;
    foot.innerHTML = '';
    return;
  }
  if (view === 'checkout') {
    body.innerHTML = `<form class="co" data-form="checkout" novalidate><p class="small" style="margin:16px 0 20px">Prints are made to order and ship in about ten working days. This reserves your edition numbers; a payment link follows by email.</p>
      <div class="form-grid">
        <div class="field full"><label for="co-name">Full name</label><input class="input" id="co-name" name="name" autocomplete="name" data-rules="required"></div>
        <div class="field full"><label for="co-email">Email</label><input class="input" id="co-email" name="email" type="email" autocomplete="email" data-rules="required email"></div>
        <div class="field full"><label for="co-addr">Street address</label><input class="input" id="co-addr" name="address" autocomplete="street-address" data-rules="required"></div>
        <div class="field"><label for="co-city">City</label><input class="input" id="co-city" name="city" autocomplete="address-level2" data-rules="required"></div>
        <div class="field"><label for="co-post">Postcode</label><input class="input" id="co-post" name="postcode" autocomplete="postal-code" data-rules="required"></div>
        <div class="full">${regionSel}</div>
      </div><button class="sr-only" type="submit" tabindex="-1">Reserve</button></form>`;
    const form = body.querySelector('form');
    liveValidate(form);
    form.addEventListener('submit', e => { e.preventDefault(); submitCheckout(form); });
    foot.innerHTML = sums + `<button class="btn btn-edge" type="button" data-submit>Reserve and get a payment link</button><button class="textbtn" type="button" data-act="back" style="justify-self:start">Back to cart</button>`;
    foot.querySelector('[data-submit]').addEventListener('click', () => form.requestSubmit());
    return;
  }
  body.innerHTML = CART.items.map(it => {
    const c = cartItem(it); if (!c) return '';
    return `<div class="line-item"><div class="th"><img src="${src(c.img, 200)}" alt="" style="aspect-ratio:${c.ar}"></div><div><h3>${esc(c.title)}</h3><p class="opts-txt">${esc(c.opts)}</p>
      <div class="qty"><button type="button" data-act="dec" data-key="${it.key}" aria-label="One fewer">−</button><output class="num" aria-label="Quantity">${it.qty}</output><button type="button" data-act="inc" data-key="${it.key}" aria-label="One more">+</button></div></div>
      <div class="pr"><span class="num">${eur(c.unit * it.qty)}</span><br><button class="rm" type="button" data-act="rm" data-key="${it.key}">Remove</button></div></div>`;
  }).join('') + `<div style="margin-top:20px">${regionSel}</div>`;
  foot.innerHTML = sums + `<button class="btn btn-solid" type="button" data-act="checkout">Checkout</button>`;
  if (keepFocus) drawer.querySelector('#region')?.focus();
}
function submitCheckout(form) {
  if (!validate(form)) return;
  const name = form.name.value.trim().split(' ')[0];
  const ref = 'LF-' + String(Math.floor(2000 + Math.random() * 7000));
  const t = cartTotals();
  view = 'done';
  CART.items = []; saveCart();
  drawer.querySelector('#cart-title').textContent = 'Reserved';
  drawer.querySelector('.drawer-body').innerHTML = successHTML(`Thank you, ${esc(name)}.`, `Order <b class="num">${ref}</b> is reserved, ${eur(t.total)} including shipping. Teo signs every print by hand; you will get a payment link at the address you gave within one working day. Nothing has been charged.`);
  drawer.querySelector('.drawer-foot').innerHTML = `<button class="btn" type="button" data-close-done>Close</button>`;
  drawer.querySelector('[data-close-done]').addEventListener('click', () => { closeCart(); view = 'cart'; });
  drawer.querySelector('.success').focus();
}
export function openCart() {
  if (!drawer) buildDrawer();
  lastFocus = document.activeElement;
  if (view === 'done') view = 'cart';
  renderCart();
  drawer.classList.add('on'); scrim.classList.add('on');
  $$('.cart-btn').forEach(b => b.setAttribute('aria-expanded', 'true'));
  document.body.style.overflow = 'hidden';
  releaseDrawer = trap(drawer, closeCart);
  setTimeout(() => drawer.querySelector('.x').focus(), 60);
}
export function closeCart() {
  drawer.classList.remove('on'); scrim.classList.remove('on');
  $$('.cart-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
  document.body.style.overflow = '';
  releaseDrawer && releaseDrawer();
  lastFocus && lastFocus.focus && lastFocus.focus();
}
$$('.cart-btn').forEach(b => b.addEventListener('click', openCart));
buildDrawer();
renderCart();
paintCount();
if (params.has('cart')) openCart();

// boot common pieces
plates();
reveal();
magnetic();
afCursor();

export { STORIES, PRINTS, FRAMES, SIZES, PAPERS, FRAMINGS, SHIPPING, frame, print, story, src };
