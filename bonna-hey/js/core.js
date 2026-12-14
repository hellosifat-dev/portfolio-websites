import { SEASONS } from './data.js';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const qs = new URLSearchParams(location.search);
export const REEL = qs.has('reel');
if (REEL) document.documentElement.classList.add('reel');

// the whole page wears the current season
export function wear(s) { const st = document.documentElement.style;
  st.setProperty('--accent', s.accent); st.setProperty('--deep', s.deep); st.setProperty('--season-ink', s.ink);
  s.swatches.forEach((c, i) => st.setProperty('--sw' + i, c)); }

// a strip of the picture cut across her eyes
export function eyeStrip(el, s, zoom = 1) {
  el.style.backgroundImage = `url(${s.img})`;
  const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!h) return;
    const e = s.eyes || s.focus, ratio = 3 / 2;
    const H = Math.max(h / ((s.rad || .2) * 1.15), w / ratio) * zoom, W = H * ratio;
    const offset = (box, image, point) => Math.max(box - image, Math.min(0, box / 2 - point * image));
    el.style.backgroundSize = `${W}px ${H}px`;
    el.style.backgroundPosition = `${offset(w,W,e[0])}px ${offset(h,H,e[1])}px`; };
  fit(); new ResizeObserver(fit).observe(el); return fit; }

// menu
const burger = $('.burger'), menu = $('#menu');
if (burger && menu) {
  const set = (open) => { burger.setAttribute('aria-expanded', open); if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); }
    else { menu.classList.remove('open'); setTimeout(() => { if (burger.getAttribute('aria-expanded') === 'false') menu.hidden = true; }, reduce ? 0 : 520); }
    document.documentElement.classList.toggle('locked', open); };
  burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { set(false); burger.focus(); } });
  $$('a', menu).forEach((a, i) => { a.style.setProperty('--i', i); a.style.setProperty('--c', SEASONS[i % 6].swatches[i % 2 ? 1 : 0]); a.addEventListener('click', () => set(false)); });
}

// moving between pages: six bands of paint cross the screen
const curtain = $('#curtain');
if (curtain) {
  $$('i', curtain).forEach((b, i) => { b.style.setProperty('--i', i); b.style.background = SEASONS[i].swatches[i === 2 ? 0 : 1]; });
  if (sessionStorage.getItem('bonna-cross') && !reduce) { curtain.classList.add('leave'); setTimeout(() => curtain.classList.remove('leave'), 900); }
  sessionStorage.removeItem('bonna-cross');
  addEventListener('click', (e) => { const a = e.target.closest('a[href]'); if (!a || reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); sessionStorage.setItem('bonna-cross', '1'); curtain.classList.add('enter'); setTimeout(() => { location.href = a.href; }, 520); });
  addEventListener('pageshow', (e) => { if (e.persisted) curtain.classList.remove('enter', 'leave'); });
}

// forms never go anywhere: they check themselves and answer in place
export function wireForm(form, onOk) {
  form.addEventListener('submit', (e) => { e.preventDefault(); let bad = null;
    for (const f of $$('input,textarea,select', form)) { const box = f.closest('label,.field') || f.parentElement; let msg = '';
      if (f.required && !f.value.trim()) msg = 'This one is needed.'; else if (f.type === 'email' && f.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)) msg = 'That email does not look right.';
      else if (f.minLength > 0 && f.value && f.value.trim().length < f.minLength) msg = `A little more, please (${f.minLength} letters or more).`;
      let m = $('.err', box); if (!m) { m = document.createElement('span'); m.className = 'err'; m.id = 'e-' + (f.id || f.name); box.appendChild(m); f.setAttribute('aria-describedby', m.id); }
      m.textContent = msg; f.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg && !bad) bad = f; }
    if (bad) { bad.focus(); return; }
    onOk(new FormData(form)); });
}
export const fitWord = (el, maxVw = 94, maxVh = 36) => { el.style.fontSize = '100px'; el.style.width='max-content'; const w = el.getBoundingClientRect().width || 1; el.style.width=''; el.style.fontSize = Math.min(100 * (innerWidth * maxVw / 100) / w, innerHeight * maxVh / 100) + 'px'; };
