// Small cinematic touches shared by every page: film grain, line-by-line reveals,
// counting numbers, magnetic buttons and the photo-to-cover page morph.
import { reducedQuery } from './common.js';

const reduced = () => reducedQuery.matches;

/* Film grain: a tile of noise drawn once, shifted in steps by CSS */
export function initGrain() {
  const el = document.querySelector('.grain');
  if (!el) return;
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const g = c.getContext('2d');
  const d = g.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  el.style.backgroundImage = `url(${c.toDataURL('image/png')})`;
}

/* Split a plain-text element into masked lines that slide up in turn */
const splitEls = new Set();
function split(el) {
  const text = el.dataset.text || el.textContent.replace(/[ \t\r\n]+/g, ' ').trim();
  el.dataset.text = text;
  el.textContent = '';
  const words = text.split(' ').map(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; return s; });
  words.forEach((w, i) => { el.append(w); if (i < words.length - 1) el.append(' '); });
  const lines = [];
  let top = null;
  for (const w of words) {
    const t = w.offsetTop;
    if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
    lines[lines.length - 1].push(w.textContent);
  }
  el.textContent = '';
  lines.forEach((ws, i) => {
    const ln = document.createElement('span');
    ln.className = 'ln';
    const inner = document.createElement('span');
    inner.className = 'ln-i';
    inner.style.setProperty('--i', i);
    inner.textContent = ws.join(' ');
    ln.append(inner);
    el.append(ln);
    if (i < lines.length - 1) el.append(' ');
  });
}
export function initLines(root = document) {
  if (reduced()) return;
  const els = [...root.querySelectorAll('[data-lines]')];
  els.forEach(el => { split(el); splitEls.add(el); });
  document.documentElement.classList.add('js-lines');
  // line breaks change once the web fonts arrive
  if (document.fonts) document.fonts.ready.then(() => splitEls.forEach(split));
  let w = innerWidth, t = 0;
  addEventListener('resize', () => {
    if (innerWidth === w) return;
    w = innerWidth;
    clearTimeout(t);
    t = setTimeout(() => splitEls.forEach(split), 160);
  });
}

/* Count a number up when its block is revealed */
export function countUp(el) {
  if (el.dataset.counted) return;
  el.dataset.counted = '1';
  const to = parseFloat(el.dataset.count);
  const from = parseFloat(el.dataset.from || '0');
  if (reduced() || !isFinite(to)) { el.textContent = String(to); return; }
  const t0 = performance.now(), dur = 1300;
  const tick = now => {
    const k = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - k, 4);
    el.textContent = String(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* Reveal blocks as they arrive: lines slide up, numbers count */
export function reveal(el) {
  if (el.classList.contains('is-in')) return;
  el.classList.add('is-in');
  el.querySelectorAll('[data-count]').forEach(countUp);
}
export function initReveals(selector) {
  const els = [...document.querySelectorAll(selector)];
  if (!('IntersectionObserver' in window)) { els.forEach(reveal); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => io.observe(el));
}

/* Buttons lean toward the cursor and spring back */
export function initMagnetic(selector = '.btn, .icon-btn, .viewer-close') {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const bind = el => {
    if (el.dataset.mag) return;
    el.dataset.mag = '1';
    el.addEventListener('pointermove', e => {
      if (reduced()) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      el.style.setProperty('--mx', `${(x * 10).toFixed(2)}px`);
      el.style.setProperty('--my', `${(y * 8).toFixed(2)}px`);
      el.classList.add('is-mag');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); el.classList.remove('is-mag'); });
  };
  document.querySelectorAll(selector).forEach(bind);
  new MutationObserver(() => document.querySelectorAll(selector).forEach(bind)).observe(document.body, { childList: true, subtree: true });
}

/* Cross-document morph: give one element the shared name, then navigate.
   The hint tells the series page which photo (and which cached file) to open on. */
export function setHint(href, photoId, src) {
  try {
    const id = new URL(href, location.href).searchParams.get('id');
    if (id && photoId) sessionStorage.setItem('kenzo.vt', JSON.stringify({ id, photo: photoId, src: src || '' }));
    else sessionStorage.removeItem('kenzo.vt');
  } catch { /* storage blocked */ }
}
export const canMorph = () => !reduced() && 'onpagereveal' in window && CSS.supports('view-transition-name: a');
export function clearMorph() {
  document.querySelectorAll('[data-vt-temp]').forEach(n => n.remove());
  document.querySelectorAll('[style*="view-transition-name"]').forEach(n => { n.style.viewTransitionName = ''; });
}
export async function morphFromRect(href, rect, src) {
  clearMorph();
  document.querySelectorAll('[data-vt-cover]').forEach(n => { n.style.viewTransitionName = 'none'; });
  const im = new Image();
  im.dataset.vtTemp = '1';
  im.alt = '';
  im.className = 'vt-ghost';
  im.src = src;
  Object.assign(im.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  im.style.viewTransitionName = 'series-cover';
  document.body.append(im);
  try { await Promise.race([im.decode(), new Promise(r => setTimeout(r, 400))]); } catch { /* fall through to navigate */ }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  location.href = href;
}
export function morphFromElement(href, el) {
  clearMorph();
  // only one element may carry the shared name: silence the page's own cover
  document.querySelectorAll('[data-vt-cover]').forEach(n => { if (n !== el) n.style.viewTransitionName = 'none'; });
  if (el) el.style.viewTransitionName = 'series-cover';
  location.href = href;
}
addEventListener('pageshow', clearMorph);
