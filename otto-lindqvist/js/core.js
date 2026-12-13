// Shared by every page: menu, toast, forms, drawn words, small helpers.
import { wordSVG, FAMILIES } from './letters.js';

export const $ = (s, r = document) => r.querySelector(s);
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
const menu = (open) => { btn.setAttribute('aria-expanded', open); btn.querySelector('span').textContent = open ? 'Close' : 'Menu'; nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open); };
btn?.addEventListener('click', () => menu(btn.getAttribute('aria-expanded') !== 'true'));
nav?.addEventListener('click', (e) => e.target.closest('a') && menu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn?.getAttribute('aria-expanded') === 'true') { menu(false); btn.focus(); } });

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
export function loop(el, fn) { let on = false, raf = 0, last = 0; const f = (t) => { const dt = Math.min(0.034, (t - last) / 1000); last = t; fn(dt, t / 1000); raf = on ? requestAnimationFrame(f) : 0; }; new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(f); } }, { rootMargin: '60px' }).observe(el); }
if (isReel) document.documentElement.classList.add('reel');

/* ---------- the header takes the two inks of whatever slides under it ---------- */
const headEl = $('.head'); let hq = 0;
function inkHead() { hq = 0; let hit = null; for (const e of $$('section, .row, #tiles a, .foot, .c-next a, .stage')) { const r = e.getBoundingClientRect(); if (r.top <= 62 && r.bottom > 62) hit = e; } if (!hit || document.body.classList.contains('menu-open')) return; const s = getComputedStyle(hit); headEl.style.setProperty('--p', s.backgroundColor); headEl.style.setProperty('--i', s.color); }
addEventListener('scroll', () => { hq ||= requestAnimationFrame(inkHead); }, { passive: true });
