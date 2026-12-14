// Shared by every page: helpers, the menu that opens like a carton, forms and page transitions.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isReel = new URLSearchParams(location.search).has('reel');
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } } };
export const euro = (v) => `€${Math.round(v).toLocaleString('en-GB')}`;
export const first = (() => { try { const f = !sessionStorage.getItem('odalys'); sessionStorage.setItem('odalys', '1'); return f; } catch { return false; } })();
/** An element's place on the table, in table units. */
export const spot = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2) / 100, z: (r.top + scrollY + r.height / 2) / 100, w: r.width / 100, d: r.height / 100, top: (r.top + scrollY) / 100, left: r.left / 100 }; };

/* ---------- phone menu: four flaps open and the pages are inside ---------- */
const btn = $('.menu-btn'), nav = $('#nav'); let t0;
export function menu(open) { if (!btn) return; clearTimeout(t0); btn.setAttribute('aria-expanded', open); $('span', btn).textContent = open ? 'Close' : 'Menu'; if (open) { nav.classList.add('there'); void nav.offsetWidth; nav.classList.add('open'); } else { nav.classList.remove('open'); t0 = setTimeout(() => nav.classList.remove('there'), reduced ? 0 : 480); } document.body.classList.toggle('menu-open', open); }
btn?.addEventListener('click', () => menu(btn.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn?.getAttribute('aria-expanded') === 'true') { menu(false); btn.focus(); } });
if (nav) { let hot = null; const at = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('#nav a'); nav.addEventListener('touchmove', (e) => { if (!nav.classList.contains('open')) return; const t = e.touches[0], a = document.elementFromPoint(t.clientX, t.clientY)?.closest('#nav a'); if (a !== hot) { hot?.classList.remove('lit'); (hot = a)?.classList.add('lit'); } }, { passive: true }); nav.addEventListener('touchend', () => { if (hot) { const h = hot; hot = null; h.click(); } }); void at; nav.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a.hash && a.pathname === location.pathname) menu(false); }); }
addEventListener('pageshow', (e) => { if (e.persisted) menu(false); });
for (const n of ['pagereveal', 'pageswap']) addEventListener(n, (e) => { e.viewTransition?.ready.catch(() => {}); e.viewTransition?.finished.catch(() => {}); });

/* ---------- shaking the phone ---------- */
export function shaker(fn) { let on = false; return async () => { if (on || !('DeviceMotionEvent' in window)) return; on = true; try { if (DeviceMotionEvent.requestPermission && (await DeviceMotionEvent.requestPermission()) !== 'granted') return; } catch { return; } let last = 0; addEventListener('devicemotion', (e) => { const a = e.acceleration; if (!a || a.x === null) return; const m = Math.hypot(a.x, a.y, a.z), n = performance.now(); if (m > 13 && n - last > 450) { last = n; fn(Math.min(1.5, m / 18)); } }); }; }

/* ---------- forms: check, explain, confirm on the page. Nothing is sent anywhere. ---------- */
const RULES = { name: [(v) => v.trim().length > 1, 'Who is it from?'], email: [(v) => /^\S+@\S+\.\S{2,}$/.test(v), 'That email address looks incomplete.'], message: [(v) => v.trim().length > 9, 'A sentence about what is inside, please.'] };
export function form(el, done) {
  const all = () => $$('input,textarea', el), check = (f) => { const r = RULES[f.name]; if (!r) return true; const ok = r[0](f.value), m = $(`#${f.id}-e`); f.setAttribute('aria-invalid', !ok); if (m) m.textContent = ok ? '' : r[1]; return ok; };
  all().forEach((f) => { f.addEventListener('blur', () => f.value && check(f)); f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f)); });
  el.addEventListener('submit', (e) => { e.preventDefault(); const bad = all().filter((f) => !check(f)); if (bad.length) return bad[0].focus(); done(Object.fromEntries(new FormData(el)), el); });
}
export function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
export const seg = (root, fn) => { const b = $$('button', root); b.forEach((x) => x.addEventListener('click', () => { b.forEach((y) => y.setAttribute('aria-pressed', y === x)); fn(x.dataset.v, x); })); };
