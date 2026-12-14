// Pictures that open: the flat image is swapped for its real paper layers, which rise out of the frame
// under the pointer. On a phone the picture nearest the middle of the screen opens by itself.
import { $, reduced, clamp } from './core.js';

/* The six sheets of every picture are drawn by js/scenes.js and saved as files, so a phone only has to load them. */
const sheet = (id, i, empty) => { const m = new Image(960, 660); m.alt = ''; m.decoding = 'async'; m.src = `art/l/${id}-${i}${empty ? 'e' : ''}.webp`; return m; };
export const sheetsOf = (id, noCat) => Promise.all([0, 1, 2, 3, 4, 5].map((i) => { const m = sheet(id, i, noCat && i === 4); return m.decode().then(() => m, () => m); }));

export function opening(cards) {
  if (reduced) return; const hover = matchMedia('(hover:hover)').matches, list = cards.map((el) => ({ el, pic: $('.pic', el), id: new URL(el.href).searchParams.get('id'), state: 0 }));
  const build = (k) => { if (k.state) return; k.state = 1; const box = document.createElement('span'); box.className = 'lys'; box.setAttribute('aria-hidden', 'true'); sheetsOf(k.id).then((l) => { l.forEach((m, i) => { m.className = 'ly'; m.style.setProperty('--k', i); box.append(m); }); k.pic.append(box); k.state = 2; requestAnimationFrame(() => k.want && open(k, true)); }); };
  const open = (k, yes) => { k.want = yes; if (k.state === 2) k.el.classList.toggle('open', yes); };
  const aim = (k, x, y) => { k.pic.style.setProperty('--rx', `${(-y * 13).toFixed(1)}deg`); k.pic.style.setProperty('--ry', `${(x * 17).toFixed(1)}deg`); };
  let due = 0, lean = 0, rest = 0, wasY = 0, wasT = 0;
  const eye = new IntersectionObserver((es) => es.forEach((e) => { const k = list.find((i) => i.el === e.target); k.near = e.isIntersecting; if (k.near && hover) build(k); if (!hover) due ||= requestAnimationFrame(pick); }), { rootMargin: hover ? '100px' : '200px' }); list.forEach((k) => eye.observe(k.el));
  list.forEach((k) => {
    if (hover) { k.el.addEventListener('pointerenter', () => { build(k); open(k, true); }); k.el.addEventListener('pointermove', (e) => { const r = k.el.getBoundingClientRect(), p = k.pic.offsetHeight; aim(k, clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5), clamp((e.clientY - r.top) / p - 0.5, -0.5, 0.5)); }); k.el.addEventListener('pointerleave', () => { open(k, false); aim(k, 0, 0); }); }
    k.el.addEventListener('focus', () => { build(k); open(k, true); aim(k, -0.3, -0.2); }); k.el.addEventListener('blur', () => { open(k, false); aim(k, 0, 0); });
  });
  if (hover) return;
  function pick() { // while the thumb flicks past, leave the pictures shut; open one when the page slows down
    const now = performance.now(), fast = Math.abs(scrollY - wasY) / Math.max(1, now - wasT) > 1.1; wasY = scrollY; wasT = now; if (fast) { due = 0; clearTimeout(rest); rest = setTimeout(() => (due ||= requestAnimationFrame(pick)), 130); return; }
    due = 0; let best = null, far = innerHeight * 0.3; list.forEach((k) => { if (!k.near || k.el.offsetParent === null) return; const r = k.pic.getBoundingClientRect(); k.c = r.top + r.height / 2 - innerHeight * 0.48; if (Math.abs(k.c) < far) { far = Math.abs(k.c); best = k; } }); list.forEach((k) => { if (k.want !== (k === best)) { open(k, k === best); if (k !== best) aim(k, 0, 0); } }); if (best) build(best); if (best) aim(best, clamp(best.c / innerHeight + lean, -0.5, 0.5) * 1.6, clamp(best.c / innerHeight, -0.5, 0.5)); }
  addEventListener('scroll', () => { due ||= requestAnimationFrame(pick); }, { passive: true }); addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; const v = clamp(e.gamma / 60, -0.5, 0.5); if (Math.abs(v - lean) < 0.02) return; lean = v; due ||= requestAnimationFrame(pick); }); pick();
}
