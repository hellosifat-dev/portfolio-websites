// Home page director: maps smoothed scroll to stage cues, runs the products slider and reel mode.
import { createStage } from './js/stage.js';
import { PRODUCTS, SKILLS, productsForSkill } from './js/data.js';
import { initNav, initMagnetic, splitAll, initBrief, countUp } from './js/ui.js';

const html = document.documentElement;
const cine = html.classList.contains('cine');
const reel = html.classList.contains('reel');
const mobile = window.matchMedia('(max-width: 860px)').matches;
const N = PRODUCTS.length;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

initNav();
initMagnetic();
initBrief(document.getElementById('brief'));
initSkills();
if (cine) splitAll();

/* ---------- curtain ---------- */
const curtain = document.getElementById('curtain');
const fill = document.getElementById('curtain-fill');
const pct = document.getElementById('curtain-pct');
let shown = 0;
const progress = (p) => { shown = Math.max(shown, p); fill.style.transform = `scaleX(${shown})`; pct.textContent = String(Math.round(shown * 100)); };
let lifted = false;
function lift() {
  if (lifted) return; lifted = true;
  progress(1);
  curtain.classList.add('lifted');
  setTimeout(() => curtain.classList.add('gone'), 1200);
}

/* ---------- stage ---------- */
const canvas = document.getElementById('stage');
let stage = null;
const safety = setTimeout(lift, 9000);
createStage(canvas, {
  mobile, still: !cine, mode: 'home',
  portrait: 'assets/sifat.webp', portraitSmall: 'assets/sifat-sm.webp',
  onProgress: progress
}).then((s) => {
  stage = s;
  clearTimeout(safety);
  if (!s) { html.classList.add('no-gl'); lift(); revealHero(); return; }
  measure(); direct(true);
  lift();
  setTimeout(() => { s.playIntro(); s.start(); }, cine ? 380 : 0);
  if (!cine) s.start();
  setTimeout(revealHero, cine ? 1150 : 0);
  if (reel) runReel();
}).catch(() => { html.classList.add('no-gl'); lift(); revealHero(); });

function revealHero() { document.getElementById('top').classList.add('in'); }

/* ---------- director ---------- */
const chapters = [...document.querySelectorAll('[data-chapter]')].map((el) => ({ el, name: el.dataset.chapter, top: 0, h: 0 }));
const productsCh = chapters.find((c) => c.name === 'products');
let vh = window.innerHeight;
function measure() {
  vh = window.innerHeight;
  chapters.forEach((c) => { const r = c.el.getBoundingClientRect(); c.top = r.top + window.scrollY; c.h = r.height; });
}
let productIdx = -1;
function productAt(y) {
  if (!cine) return 0;
  const span = Math.max(1, productsCh.h - vh);
  return clamp(Math.floor(((y - productsCh.top) / span) * N), 0, N - 1);
}
const navLinks = [...document.querySelectorAll('.nav-links a')];
let lastChapter = '';
function direct(force) {
  const sy = window.scrollY;
  const pi = productAt(sy);
  if (pi !== productIdx || force) setProduct(pi);
  if (!stage || !cine) return;
  const y = sy + vh * 0.5;
  let i = 0;
  while (i < chapters.length - 1 && y >= chapters[i + 1].top) i++;
  let j = null, t = 0;
  if (i < chapters.length - 1) {
    const nt = chapters[i + 1].top;
    t = (y - (nt - vh * 0.5)) / (vh * 0.5);
    if (t > 0) j = chapters[i + 1].name;
  }
  stage.setTarget(chapters[i].name, pi, j, pi, clamp(t, 0, 1));
  const cur = t > 0.5 && j ? j : chapters[i].name;
  if (cur !== lastChapter) {
    lastChapter = cur;
    navLinks.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + (cur === 'hero' ? 'top' : cur)));
    navLinks.forEach((a) => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
  }
}
let ticking = false;
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; direct(); }); } }, { passive: true });
window.addEventListener('resize', () => { measure(); if (stage) stage.resize(); direct(true); });
window.addEventListener('load', () => { measure(); direct(true); });

/* ---------- products slider ---------- */
const articles = [...document.querySelectorAll('.product')];
const indexBtns = [...document.querySelectorAll('[data-go]')];
const cur = document.getElementById('p-cur');
document.getElementById('p-tot').textContent = String(N).padStart(2, '0');
function setProduct(i) {
  const prev = productIdx;
  productIdx = i;
  if (!cine) return;
  articles.forEach((a, k) => {
    a.classList.toggle('is-active', k === i);
    if (k === prev && prev !== i) { a.classList.add('is-leaving'); setTimeout(() => a.classList.remove('is-leaving'), 420); }
    else if (k !== prev) a.classList.remove('is-leaving');
  });
  indexBtns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  cur.textContent = String(i + 1).padStart(2, '0');
}
function productScroll(i) { const span = productsCh.h - vh; return productsCh.top + ((i + 0.5) / N) * span; }
function goProduct(i, dur) {
  i = (i + N) % N;
  if (!cine) { document.getElementById('p-' + PRODUCTS[i].slug).scrollIntoView(); return; }
  scrollTween(productScroll(i), dur || 700);
}
document.getElementById('p-prev').addEventListener('click', () => goProduct(productIdx - 1));
document.getElementById('p-next').addEventListener('click', () => goProduct(productIdx + 1));
indexBtns.forEach((b) => b.addEventListener('click', () => goProduct(+b.dataset.go)));
document.addEventListener('keydown', (e) => {
  if (!cine || /input|textarea|select/i.test(e.target.tagName)) return;
  const y = window.scrollY;
  if (y < productsCh.top - 10 || y > productsCh.top + productsCh.h - vh + 10) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); goProduct(productIdx + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); goProduct(productIdx - 1); }
});

/* ---------- smooth scrolling for in-page links (native scroll stays in charge) ---------- */
let tween = 0;
function scrollTween(to, dur = 1000) {
  cancelAnimationFrame(tween);
  const from = window.scrollY, d = to - from, t0 = performance.now();
  if (Math.abs(d) < 2) return Promise.resolve();
  return new Promise((res) => {
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, from + d * e);
      if (t < 1) tween = requestAnimationFrame(step); else res();
    };
    tween = requestAnimationFrame(step);
  });
}
['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, (e) => { if (ev !== 'keydown' || /Arrow|Page|Home|End|Space/.test(e.code)) cancelAnimationFrame(tween); }, { passive: true }));
if (cine) {
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const el = id === 'main' ? null : document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    measure();
    const top = el.getBoundingClientRect().top + window.scrollY;
    const dist = Math.abs(top - window.scrollY);
    scrollTween(top, clamp(dist / 3, 600, 1700)).then(() => {
      history.replaceState(null, '', '#' + id);
      const h = el.querySelector('h1, h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    });
  }));
}

/* ---------- chapter reveals and counters ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    en.target.querySelectorAll('[data-count]').forEach((c) => { if (!c.dataset.done) { c.dataset.done = '1'; countUp(c); } });
    io.unobserve(en.target);
  }), { threshold: 0, rootMargin: '-30% 0px -30% 0px' });
  chapters.filter((c) => c.name !== 'hero').forEach((c) => io.observe(c.el));
} else chapters.forEach((c) => c.el.classList.add('in'));

/* ---------- pointer and visibility ---------- */
window.addEventListener('pointermove', (e) => {
  if (!stage || e.pointerType === 'touch') return;
  stage.pointerMove((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
}, { passive: true });
document.addEventListener('pointerleave', () => stage && stage.pointerLeave());
document.addEventListener('visibilitychange', () => { if (!stage || !cine) return; if (document.hidden) stage.stop(); else stage.start(); });

/* ---------- skills filter ---------- */
function initSkills() {
  const box = document.getElementById('skills');
  const out = document.getElementById('skill-result');
  if (!box || !out) return;
  const btns = [...box.querySelectorAll('.skill')];
  btns.forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b && on)));
    out.textContent = '';
    if (!on) { const p = document.createElement('p'); p.className = 'skill-result-empty'; p.textContent = 'Eleven tools, eight products. Choose one above.'; out.append(p); return; }
    const skill = SKILLS[+b.dataset.skill];
    const list = productsForSkill(skill);
    const h = document.createElement('h3'); h.textContent = `${skill.name} runs in ${list.length} ${list.length === 1 ? 'product' : 'products'}`;
    const ul = document.createElement('ul');
    list.forEach((p, i) => {
      const li = document.createElement('li'); const a = document.createElement('a');
      a.href = `project.html?id=${encodeURIComponent(p.id)}`; a.textContent = p.name;
      a.style.setProperty('--field', p.art.field); a.style.setProperty('--glow', p.art.glow); a.style.setProperty('--i', i);
      li.append(a); ul.append(li);
    });
    out.append(h, ul);
  }));
}

/* ---------- reel mode: an unattended demo for screen recording ---------- */
async function runReel() {
  await wait(cine ? 4200 : 1500);
  measure();
  const about = chapters.find((c) => c.name === 'about');
  await scrollTween(about.top, 1300); await wait(1500);
  await scrollTween(productScroll(0), 1300); await wait(2400);
  for (let i = 1; i < N; i++) { await scrollTween(productScroll(i), 650); await wait(1750); }
  for (const name of ['stack', 'services', 'contact']) {
    const c = chapters.find((x) => x.name === name);
    await scrollTween(c.top, 1300); await wait(2000);
  }
}
