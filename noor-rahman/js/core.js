// Shared by every page: menu, basket, toast, paper edges, reveal-on-scroll, small helpers.
import { taka, SHIP, FREE_SHIP } from './data.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isReel = new URLSearchParams(location.search).has('reel');
export const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } } };
export const artImg = (id, alt = '', extra = '') => `<img src="art/${id}.webp" width="1200" height="825" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>`;

/* ---------- menu ---------- */
const btn = $('.menu-btn'), nav = $('#nav');
const house = matchMedia('(max-width: 960px)'); let cat = null;
/* the phone menu is the house on Road 27: a floor for every page, and Minu at the window you point at */
const floors = () => $$('a', nav), floor = (a, jump) => { floors().forEach((x) => x.classList.toggle('lit', x === a)); if (!cat || !a) return; a.append(cat.el); if (jump && !reduced) cat.el.animate([{ transform: 'translateY(60%) scale(1.1,.7)' }, { transform: 'translateY(-14%) scale(.95,1.1)', offset: 0.6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); };
async function tenant() { if (!house.matches) return; if (!cat) { const { Puppet } = await import('./minu.js'); cat = new Puppet(); } floor($('[aria-current]', nav) || floors()[0]); }
let slid = null;
nav?.addEventListener('pointerdown', (e) => { if (house.matches) slid = { y: e.clientY, moved: false }; });
nav?.addEventListener('touchmove', (e) => { if (!slid) return; e.preventDefault(); const t = e.touches[0]; if (Math.abs(t.clientY - slid.y) > 14) slid.moved = true; const a = document.elementFromPoint(t.clientX, t.clientY)?.closest('#nav a'); if (a && slid.moved && !a.classList.contains('lit')) floor(a, true); }, { passive: false });
nav?.addEventListener('touchend', (e) => { if (slid?.moved) { e.preventDefault(); $('a.lit', nav)?.click(); } slid = null; });
nav?.addEventListener('focusin', (e) => house.matches && btn.getAttribute('aria-expanded') === 'true' && e.target.matches('a') && e.target.matches(':focus-visible') && floor(e.target, true));
const menu = (open) => { if (open) tenant(); btn.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open); };
btn?.addEventListener('click', () => menu(btn.getAttribute('aria-expanded') !== 'true'));
nav?.addEventListener('click', (e) => e.target.closest('a') && menu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn?.getAttribute('aria-expanded') === 'true') { menu(false); btn.focus(); } });

/* ---------- toast ---------- */
const toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); let tt;
export function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); }

/* ---------- paper edges: <div class="edge" data-edge="wave"> takes its colour from CSS ---------- */
export function edgePath(kind, w = 1600, h = 60) {
  const a = [`M0 ${h + 2}V${h * 0.5}`]; let x = 0, i = 0;
  if (kind === 'scallop') while (x < w) { a.push(`a40 34 0 0 1 80 0`); x += 80; }
  else if (kind === 'hills') { a.push(`C200 -20 360 ${h} 560 ${h * 0.5}S900 -10 1100 ${h * 0.5}S1420 ${h} 1600 ${h * 0.3}`); }
  else if (kind === 'torn') while (x < w) { i++; x += 22 + ((i * 37) % 31); a.push(`L${x} ${h * (0.3 + (((i * 53) % 17) / 17) * 0.45)}`); }
  else while (x < w) { a.push(`q50 ${h * 0.7} 100 0`); x += 100; }
  return a.join('') + `V${h + 2}Z`;
}
for (const n of ['pagereveal', 'pageswap']) addEventListener(n, (e) => { const v = e.viewTransition; if (!v) return; v.ready.catch(() => {}); v.finished.catch(() => {}); const a = n === 'pageswap' ? e.activation : window.navigation?.activation; if (a?.navigationType === 'traverse' && a.entry?.index < a.from?.index) v.types?.add('back'); });
document.addEventListener('click', (e) => { const c = e.target.closest?.('a.card'); if (c) $('.pic', c).style.viewTransitionName = `art-${new URL(c.href).searchParams.get('id')}`; });
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><pattern id="pulp" width="420" height="420" patternUnits="userSpaceOnUse"><image href="art/paper.webp" width="420" height="420"/></pattern><linearGradient id="lamp"><stop stop-color="#fffaeb" stop-opacity=".15"/><stop offset=".46" stop-color="#fffaeb" stop-opacity="0"/><stop offset=".461" stop-color="#300e4a" stop-opacity="0"/><stop offset="1" stop-color="#300e4a" stop-opacity=".12"/></linearGradient></svg>');
$$('.edge').forEach((e) => { const k = e.dataset.edge; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<svg viewBox="0 0 1600 62" preserveAspectRatio="none">${`<path d="${edgePath(k)}"/>`.repeat(3)}</svg>`; });

/* ---------- things unfold when they arrive ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
export function watch(root = document) { $$('[data-fold]', root).forEach((e, i) => { if (reduced) return e.classList.add('in'); e.style.setProperty('--d', `${(i % 4) * 70}ms`); io.observe(e); }); }
watch();

/* ---------- basket ---------- */
const KEY = 'noor-basket';
export const basket = {
  all: () => store.get(KEY, []).filter((i) => i && i.key && i.qty > 0 && i.price > 0),
  save(l) { store.set(KEY, l); paint(); },
  add(item) { const l = this.all(), f = l.find((i) => i.key === item.key); if (f) f.qty = Math.min(20, f.qty + 1); else l.push({ ...item, qty: 1 }); this.save(l); $$('.bag-n').forEach((n) => { n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }); },
  sums() { const l = this.all(), sub = l.reduce((s, i) => s + i.price * i.qty, 0), ship = !sub || sub >= FREE_SHIP ? 0 : SHIP; return { sub, ship, total: sub + ship, n: l.reduce((s, i) => s + i.qty, 0) }; }
};
let drawer, back;
function buildDrawer() {
  drawer = document.createElement('dialog'); drawer.className = 'bag'; drawer.setAttribute('aria-labelledby', 'bag-t');
  drawer.innerHTML = '<div class="bag-top"><h2 id="bag-t">Your basket</h2><button class="icon-btn" type="button" data-close aria-label="Close basket">×</button></div><ul class="bag-list"></ul><div class="bag-foot"></div>';
  document.body.append(drawer);
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer || e.target.closest('[data-close]')) return drawer.close();
    const b = e.target.closest('[data-q]'); if (!b) return; const l = basket.all(), it = l.find((i) => i.key === b.dataset.k); if (!it) return;
    it.qty = b.dataset.q === '0' ? 0 : clamp(it.qty + Number(b.dataset.q), 0, 20); basket.save(l.filter((i) => i.qty)); (drawer.querySelector(`[data-q="${b.dataset.q}"][data-k="${CSS.escape(b.dataset.k)}"]`) || drawer.querySelector('[data-close]')).focus();
  });
  drawer.addEventListener('close', () => back?.focus());
}
export function openBag() { back = document.activeElement; paint(); drawer.showModal(); }
function paint() {
  const l = basket.all(), s = basket.sums(); $$('.bag-n').forEach((n) => (n.textContent = s.n)); if (!drawer) return;
  $('.bag-list', drawer).innerHTML = l.length ? l.map((i) => `<li><img src="art/${esc(i.art)}.webp" width="96" height="66" alt=""><div><strong>${esc(i.name)}</strong><span>${esc(i.detail)}</span><div class="qty"><button type="button" data-q="-1" data-k="${esc(i.key)}" aria-label="One less ${esc(i.name)}">−</button><b>${i.qty}</b><button type="button" data-q="1" data-k="${esc(i.key)}" aria-label="One more ${esc(i.name)}">+</button><button type="button" class="rm" data-q="0" data-k="${esc(i.key)}">Remove</button></div></div><em>${taka(i.price * i.qty)}</em></li>`).join('') : '<li class="none">Nothing in here yet. The walls are waiting.</li>';
  $('.bag-foot', drawer).innerHTML = l.length ? `<dl><dt>Prints</dt><dd>${taka(s.sub)}</dd><dt>Delivery in Bangladesh</dt><dd>${s.ship ? taka(s.ship) : 'Free'}</dd><dt>Total</dt><dd>${taka(s.total)}</dd></dl><a class="btn" href="shop.html#order">Go to order</a>` : '<a class="btn" href="shop.html">See the prints</a>';
  document.dispatchEvent(new CustomEvent('basket'));
}
buildDrawer(); paint();
$$('.bag-btn').forEach((b) => b.addEventListener('click', openBag));
drawer.addEventListener('click', (e) => { if (e.target.closest('a')) drawer.close(); });

/* ---------- forms: check, explain, confirm on the page. Nothing is sent anywhere. ---------- */
const RULES = { name: [(v) => v.trim().length > 1, 'Please tell me your name.'], email: [(v) => /^\S+@\S+\.\S{2,}$/.test(v), 'That email address looks incomplete.'], phone: [(v) => v.replace(/\D/g, '').length >= 8, 'Please add a phone number with at least 8 digits.'], address: [(v) => v.trim().length > 7, 'Please add the street, area and city.'], message: [(v) => v.trim().length > 14, 'A sentence or two about the project helps me answer.'] };
export function form(el, done) {
  const check = (f) => { const r = RULES[f.name]; if (!r) return true; const ok = r[0](f.value), m = $(`#${f.id}-e`); f.setAttribute('aria-invalid', !ok); if (m) m.textContent = ok ? '' : r[1]; return ok; };
  $$('input,textarea', el).forEach((f) => { f.addEventListener('blur', () => f.value && check(f)); f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f)); });
  el.addEventListener('submit', (e) => { e.preventDefault(); const bad = $$('input,textarea', el).filter((f) => !check(f)); if (bad.length) return bad[0].focus(); const out = document.createElement('div'); out.className = 'sent'; out.tabIndex = -1; out.setAttribute('role', 'status'); out.innerHTML = done(Object.fromEntries(new FormData(el))); el.replaceWith(out); out.focus(); });
}

/* ---------- tilt: a card follows the pointer like a sheet held at one corner ---------- */
export function tilt(els, max = 7) { if (reduced || !matchMedia('(hover:hover)').matches) return; els.forEach((e) => { e.addEventListener('pointermove', (v) => { const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width - 0.5, y = (v.clientY - r.top) / r.height - 0.5; e.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`); e.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`); e.style.setProperty('--mx', x.toFixed(3)); e.style.setProperty('--my', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--mx', '--my'].forEach((p) => e.style.removeProperty(p))); }); }
if (isReel) document.documentElement.classList.add('reel');
if ($('#street')) import('./street.js');
