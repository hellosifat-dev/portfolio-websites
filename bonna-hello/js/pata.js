// The gallery is one long painted cloth. Scrolling the page winds it from the right rod onto the left one.
const $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const GROUND = { grishmo: '#3c4a12', borsha: '#101f42', shorot: '#14406e', hemonto: '#43170a', sheet: '#37304c', boshonto: '#5b1230' };
const pata = $('.pata'), win = $('.window'), cloth = $('.cloth'), seasons = $$('.season'), tabs = $$('.seasons a'), one = $('.rod.one'), two = $('.rod.two');
const phone = matchMedia('(max-width: 760px)'), low = matchMedia('(max-height: 540px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const PULL = 1.8; // how far the cloth runs for each pixel of scroll
let flat = true, travel = 1, p = 0, goal = 0, raf = 0, at = '';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function name(id) { if (id === at) return; at = id; pata.style.setProperty('--ground', GROUND[id]); tabs.forEach((a) => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
function measure() {
  flat = phone.matches || low.matches || calm.matches || document.body.classList.contains('paused'); document.body.classList.toggle('flat', flat); if (flat) { cloth.style.transform = ''; pata.style.height = ''; }
  for (const r of [one, two]) r.style.setProperty('--fat', flat ? .3 : 0);
  if (!flat) { win.scrollLeft = 0; one.style.setProperty('--fat', .5); two.style.setProperty('--fat', .5); travel = Math.max(1, cloth.offsetWidth - win.clientWidth); pata.style.height = innerHeight + travel / PULL + 'px'; }
  follow(); if (!flat) { p = goal; paint(); } }
function follow() { const top = pata.getBoundingClientRect().top;
  if (phone.matches) { const y = innerHeight * .4; let id = seasons[0].id; for (const s of seasons) if (s.getBoundingClientRect().top < y) id = s.id; name(id); one.style.setProperty('--turn', top * .25 + 'px'); two.style.setProperty('--turn', top * .25 + 'px'); return; }
  if (flat) { const m = win.scrollLeft + win.clientWidth * .4; let id = seasons[0].id; for (const s of seasons) if (s.offsetLeft < m) id = s.id; name(id); return; }
  goal = clamp(-top * PULL, 0, travel); if (!raf && Math.abs(goal - p) > .1) raf = requestAnimationFrame(step); }
function paint() { cloth.style.transform = `translate3d(${-p}px,0,0)`; const u = p / travel; one.style.setProperty('--fat', Math.sqrt(u).toFixed(3)); two.style.setProperty('--fat', Math.sqrt(1 - u).toFixed(3)); one.style.setProperty('--turn', -p * .5 + 'px'); two.style.setProperty('--turn', -p * .5 + 'px');
  const m = p + win.clientWidth * .42; let id = seasons[0].id; for (const s of seasons) if (s.offsetLeft < m) id = s.id; name(id); }
let last = 0; function step(ms) { const dt = last ? Math.min(.05, (ms - last) / 1000) : .016; last = ms; p += (goal - p) * (1 - Math.exp(-dt * 11)); if (Math.abs(goal - p) < .4) p = goal; paint(); raf = p === goal ? 0 : requestAnimationFrame(step); if (!raf) last = 0; }
function reveal(x, smooth = true) { if (flat) win.scrollTo({ left: x, behavior: 'auto' }); else scrollTo({ top: pata.offsetTop + clamp(x, 0, travel) / PULL, behavior: smooth ? 'smooth' : 'instant' }); }
tabs.forEach((a) => a.addEventListener('click', (e) => { if (phone.matches) return; e.preventDefault(); reveal($(a.hash).offsetLeft); }));
// a keyboard user brings the painting to them
cloth.addEventListener('focusin', (e) => { if (flat || !e.target.matches(':focus-visible')) return; win.scrollLeft = 0; const a = e.target.closest('article'); reveal(a.offsetLeft + a.offsetParent.offsetLeft * (a.offsetParent !== cloth) - (win.clientWidth - a.offsetWidth) / 2, false); });
// or pull the cloth by hand
let hold = null, moved = false;
cloth.addEventListener('pointerdown', (e) => { moved = false; if (flat || e.pointerType === 'touch' || e.button) return; hold = { x: e.clientX, y: scrollY }; });
addEventListener('pointermove', (e) => { if (!hold) return; const dx = e.clientX - hold.x; if (Math.abs(dx) > 6) { moved = true; cloth.classList.add('held'); } if (moved) scrollTo({ top: clamp(hold.y - dx / PULL, pata.offsetTop, pata.offsetTop + travel / PULL), behavior: 'instant' }); });
addEventListener('pointerup', () => { hold = null; cloth.classList.remove('held'); }); cloth.addEventListener('dragstart', (e) => e.preventDefault());
cloth.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
addEventListener('scroll', follow, { passive: true }); win.addEventListener('scroll', follow, { passive: true });
new ResizeObserver(measure).observe(win); addEventListener('resize', measure); let was = document.body.classList.contains('paused');
new MutationObserver(() => { const now = document.body.classList.contains('paused'); if (now !== was) { was = now; measure(); } }).observe(document.body, { attributeFilter: ['class'] });
measure(); if (seasons.some((s) => '#' + s.id === location.hash) && !phone.matches) reveal($(location.hash).offsetLeft, false);
