// Shared by every page: menu, toast, forms, drawn words, small helpers.
import { wordSVG, FAMILIES } from './letters.js';
import { Board } from './board.js';
import { PAIRS } from './data.js';
import { tick } from './quality.js';

export const $ = (s, r = document) => r.querySelector(s);
/** Where an element sits in the page, measured once and kept until the page changes size. */
// While rows open and close the page changes size every frame: measure again at most five times a second.
const BOX = new Map(); let boxGen = 0, boxAt = 0, boxLate = 0; const renew = () => { const n = performance.now(); clearTimeout(boxLate); if (n - boxAt > 200) { boxAt = n; boxGen++; } else boxLate = setTimeout(renew, 210 - (n - boxAt)); };
export const pageBox = (el) => { let b = BOX.get(el); if (!b || b.g !== boxGen) { const r = el.getBoundingClientRect(); b = { g: boxGen, top: r.top + scrollY, bottom: r.bottom + scrollY, h: r.height }; BOX.set(el, b); } return b; };
new ResizeObserver(renew).observe(document.documentElement); addEventListener('resize', renew); setInterval(renew, 900);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isReel = new URLSearchParams(location.search).has('reel');
export const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => k * k * (3 - 2 * k);
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } } };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const kr = (v) => `${Math.round(v).toLocaleString('sv-SE').replace(/\s/g, ' ')} kr`;

/* ---------- menu ---------- */
const btn = $('.menu-btn'), nav = $('#nav');
const menu = (open) => { if (open) shutters();  btn.setAttribute('aria-expanded', open); btn.querySelector('span').textContent = open ? 'Close' : 'Menu'; nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open); };
btn?.addEventListener('click', () => menu(btn.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn?.getAttribute('aria-expanded') === 'true') { menu(false); btn.focus(); } });

/* The phone menu is a stack of shutters. Slide a thumb over them: the one underneath opens, let go to enter. */
const MP = ['butter', 'forest', 'tomato', 'lilac', 'ice']; let mb = null;
function shutters() {
  if (getComputedStyle(btn).display === 'none') return; const links = $$('a', nav); let hot = -1, raf = 0, last = 0, down = null;
  if (!mb) {
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); nav.prepend(cv); mb = new Board(cv, { gap: 0.045, pad: 16, reach: 0 }); mb.set(links.map((a) => ({ text: a.dataset.w, h: 1 }))); mb.rows.forEach((r, i) => (r.pair = PAIRS[MP[i]]));
    const aim = (i) => { hot = i; mb.rows.forEach((r, j) => (r.aim = i < 0 ? 1 : j === i ? 3.2 : 0.62)); mb.go(); }, at = (e) => { const y = e.clientY - nav.getBoundingClientRect().top, i = mb.rows.findIndex((r) => y < r.y + r.ph + mb.g / 2); return i < 0 ? links.length - 1 : i; };
    nav.addEventListener('pointerdown', (e) => { if (!nav.classList.contains('open')) return; down = [e.clientX, e.clientY, 0]; aim(at(e)); }); nav.addEventListener('pointermove', (e) => { if (!nav.classList.contains('open')) return; if (down) down[2] = Math.max(down[2], Math.hypot(e.clientX - down[0], e.clientY - down[1])); if (down || e.pointerType === 'mouse') { const i = at(e); if (i !== hot) aim(i); } });
    nav.addEventListener('pointerup', (e) => { const d = down; down = null; if (d && d[2] > 12 && nav.classList.contains('open')) links[at(e)].click(); }); nav.addEventListener('pointercancel', () => { down = null; aim(-1); }); links.forEach((a, i) => a.addEventListener('focus', () => aim(i)));
    const frame = (t) => { const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t; const live = reduced ? (mb.settle(), false) : mb.step(dt); mb.draw(); links.forEach((a, i) => { const r = mb.rows[i]; a.style.top = `${r.y - mb.g / 2}px`; a.style.height = `${r.ph + mb.g}px`; a.style.color = r.pair[1]; a.style.setProperty('--mp', r.pair[0]); }); raf = live && nav.classList.contains('open') ? requestAnimationFrame(frame) : 0; };
    mb.go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }; mb.aim = aim; addEventListener('resize', () => nav.classList.contains('open') && (mb.size(innerWidth, innerHeight - 60), mb.go()));
  }
  mb.size(innerWidth, innerHeight - 60); mb.rows.forEach((r, i) => { r.h = i ? 0.02 : 4; r.v = 0; r.L.forEach((l, j) => { l.s = j % 2 ? 0.3 : 1.8; l.v = 0; }); }); mb.aim(-1);
}
addEventListener('pageshow', (e) => { if (e.persisted && btn) menu(false); });

/* ---------- toast ---------- */
const toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); let tt;
export function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2800); }

/* ---------- <h1 data-word="WORK"> is drawn with Otto's own letters and follows the pointer ---------- */
$$('[data-word]').forEach((el) => {
  const text = el.dataset.word, fam = FAMILIES[el.dataset.fam || 'brygga'], ratio = Number(el.dataset.ratio || 0.2), wt = Number(el.dataset.weight || 1); const s = document.createElement('span'); s.className = 'sr'; s.textContent = el.textContent; const box = document.createElement('span'); box.className = 'drawn'; box.setAttribute('aria-hidden', 'true'); el.textContent = ''; el.append(s, box);
  const N = [...text].length, cur = Array(N).fill(1), aim = Array(N).fill(1), vel = Array(N).fill(0); let raf = 0, last = 0;
  const R = () => (innerWidth < 700 ? Math.min(0.62, ratio * 1.7) : ratio); const draw = () => { box.innerHTML = wordSVG(text, 1000, 1000 * R(), { fam, weight: wt, widths: cur, label: false }); };
  const step = (t) => { const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t; let live = false; for (let i = 0; i < N; i++) { vel[i] += ((aim[i] - cur[i]) * 150 - vel[i] * 13) * dt; cur[i] = Math.max(0.2, cur[i] + vel[i] * dt); if (Math.abs(vel[i]) > 0.004 || Math.abs(aim[i] - cur[i]) > 0.003) live = true; } draw(); raf = live ? requestAnimationFrame(step) : 0; };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  draw(); addEventListener('resize', draw); if (reduced) return;
  for (let i = 0; i < N; i++) { cur[i] = i % 2 ? 0.35 : 1.9; } go();
  el.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * N; for (let i = 0; i < N; i++) aim[i] = 0.62 + 1.9 * Math.exp(-((i + 0.5 - x) ** 2) / 1.3); go(); });
  el.addEventListener('pointerleave', () => { aim.fill(1); go(); });
});

/* ---------- forms: check, explain, confirm on the page. Nothing is sent anywhere. ---------- */
const RULES = { name: [(v) => v.trim().length > 1, 'Please write your name.'], email: [(v) => /^\S+@\S+\.\S{2,}$/.test(v), 'That email address looks incomplete.'], company: [(v) => v.trim().length > 1, 'What is the company or project called?'], message: [(v) => v.trim().length > 14, 'One or two sentences about the project, please.'] };
export function form(el, done) {
  const all = () => $$('input,textarea,select', el), check = (f) => { const r = RULES[f.name]; if (!r) return true; const ok = r[0](f.value), m = $(`#${f.id}-e`); f.setAttribute('aria-invalid', !ok); if (m) m.textContent = ok ? '' : r[1]; return ok; };
  all().forEach((f) => { f.addEventListener('blur', () => f.value && check(f)); f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f)); });
  el.addEventListener('submit', (e) => { e.preventDefault(); const bad = all().filter((f) => !check(f)); if (bad.length) return bad[0].focus(); const out = document.createElement('div'); out.className = 'sent'; out.tabIndex = -1; out.setAttribute('role', 'status'); out.innerHTML = done(Object.fromEntries(new FormData(el))); el.replaceWith(out); out.focus(); });
}
export function saveFile(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
/** Run fn every frame, only while el is on screen. */
export function loop(el, fn) { let on = false, raf = 0, last = 0; const f = (t) => { const dt = Math.min(0.034, (t - last) / 1000); last = t; tick(t); fn(dt, t / 1000); raf = on ? requestAnimationFrame(f) : 0; }; new IntersectionObserver((E) => { on = E.at(-1).isIntersecting; /* the newest entry: a fast scroll can bring in and out in one batch */ if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(f); } }, { rootMargin: '60px' }).observe(el); }
if (isReel) document.documentElement.classList.add('reel');

/* ---------- the header takes the two inks of whatever slides under it ---------- */
const headEl = $('.head'); let hq = 0, lastHit = null;
function inkHead() { hq = 0; let hit = null; if (document.body.classList.contains('menu-open')) return; for (const e of $$('section, .row, #tiles a, .foot, .c-next a, .stage')) { const r = e.getBoundingClientRect(); if (r.top <= 62 && r.bottom > 62) hit = e; } if (!hit || document.body.classList.contains('menu-open')) return; if (hit === lastHit && !hit.matches('.stage')) return; lastHit = hit; const s = getComputedStyle(hit); headEl.style.setProperty('--p', s.backgroundColor); headEl.style.setProperty('--i', s.color); }
let hl = 0; const headSoon = () => { hq ||= requestAnimationFrame((t) => { if (t - hl < 120) { hq = setTimeout(() => { hq = 0; headSoon(); }, 120 - (t - hl)); return; } hl = t; inkHead(); }); }; /* reads the layout: at most every 120 ms */ addEventListener('scroll', headSoon, { passive: true });

for (const n of ['pagereveal', 'pageswap']) addEventListener(n, (e) => { const v = e.viewTransition; v?.ready.catch(() => {}); v?.finished.catch(() => {}); });

/* ---------- going to a case: the logo you press travels to the next page ---------- */
const named = (on) => $$('[data-vt]').forEach((e) => { e.style.viewTransitionName = ''; if (!on) e.removeAttribute('data-vt'); });
document.addEventListener('click', (e) => { const a = e.target.closest?.('.row, #tiles a, .c-next a'), cv = a?.querySelector('canvas'); if (!cv || e.defaultPrevented) return; const m = $('#c-mark'); if (m) { m.style.viewTransitionName = 'none'; } cv.style.viewTransitionName = 'mark'; cv.dataset.vt = ''; }); addEventListener('pageshow', () => { named(false); const m = $('#c-mark'); if (m) m.style.viewTransitionName = ''; });

/* ---------- every page ends in the same box of loose words ---------- */
const box = $('#foot-pile'); if (box) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); import('./foot.js').then((m) => m.foot(box)); } }, { rootMargin: '1200px' }).observe(box);
