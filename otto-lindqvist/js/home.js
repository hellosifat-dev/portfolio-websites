// Home: the board of giant letters, the case shutters, type rows, example posters, quotes and the pile.
import { $, $$, reduced, isReel, clamp, lerp, ease, loop, wait } from './core.js';
import { Board } from './board.js';
import { live } from './marks.js';
import { Pile } from './pile.js';
import { FAMILIES } from './letters.js';
import { CASES, PAIRS, TYPES } from './data.js';

/* ---------- the board ---------- */
const story = $('#story'), stage = $('#stage'), cv = $('#board'), cap = $('#cap'), link = $('#cap-a'), head = $('.head'), strip = $('#strip');
const WORDS = ['OTTO', 'LINDQVIST', 'MAKES', 'LETTERS', 'THAT', 'MOVE'], THIN = 0.16;
const ACTS = [
  { h: [5, 3.1, THIN, THIN, THIN, THIN], pair: 'ice', text: 'Brand and type designer in Stockholm. Push the letters, they make room.', a: ['work.html', 'See the work'] },
  { h: [THIN, THIN, 3, 4.6, THIN, THIN], pair: 'forest', text: 'Three typefaces, drawn from scratch and free to test.', a: ['type.html', 'Test the typefaces'] },
  { h: [THIN, THIN, THIN, THIN, 2.4, 5.6], pair: 'butter', text: 'Every logo gets one moving part, tied to something real.', a: ['#cases', 'Watch six logos move'] },
  { h: [1, 1, 1, 1, 1, 1], pair: 'moss', text: 'Twelve weeks, one person, two inks at a time.', a: ['price.html', 'Get a price'] }
];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(' ')})`; };
const board = new Board(cv, { lines: WORDS.map((text, i) => ({ text, h: ACTS[0].h[i] })) }); let act = -1, was = scrollY, swing = 0;
const fit = () => { const r = cv.getBoundingClientRect(); board.pad = Math.max(10, Math.min(40, innerWidth * 0.022)); board.size(r.width, r.height); if (reduced) { board.settle(); } paintStage(); };
function progress() { const r = story.getBoundingClientRect(); return reduced ? 0 : clamp(-(r.top - 64) / (r.height - innerHeight + 64)) * (ACTS.length - 1 + 0.28); }
function paintStage() {
  const T = Math.min(ACTS.length - 1, progress()), i = Math.min(ACTS.length - 2, Math.floor(T)), k = ease(clamp((T - i - 0.22) / 0.56)), A = ACTS[i], B = ACTS[i + 1];
  board.rows.forEach((r, j) => (r.aim = lerp(A.h[j], B.h[j], k))); const c = ease(clamp((k - 0.3) / 0.4)), a = PAIRS[A.pair], b = PAIRS[B.pair]; board.paper = mix(a[0], b[0], c); board.ink = mix(a[1], b[1], c);
  stage.style.setProperty('--p', board.paper); stage.style.setProperty('--i', board.ink); stage.style.background = board.paper; stage.style.color = board.ink; strip.style.setProperty('--t', clamp(T / (ACTS.length - 1)).toFixed(3)); const over = story.getBoundingClientRect().bottom > 66; if (over) { head.style.setProperty('--p', board.paper); head.style.setProperty('--i', board.ink); } else { head.style.removeProperty('--p'); head.style.removeProperty('--i'); }
  const n = k > 0.5 ? i + 1 : i; if (n !== act) { act = n; cap.textContent = ACTS[n].text; link.textContent = ACTS[n].a[1]; link.href = ACTS[n].a[0]; }
  board.draw();
}
new ResizeObserver(fit).observe(cv);
if (!reduced) {
  loop(stage, (dt, t) => { const v = scrollY - was; was = scrollY; swing += (clamp(v / 60, -1, 1) - swing) * Math.min(1, dt * 6); board.rows.forEach((r, i) => r.L.forEach((l, j) => (l.wave = 0.1 * Math.sin(t * 0.9 + j * 1.3 + i) + swing * 0.75 * Math.sin(j * 2.1 + i * 1.7 + t * 3)))); paintStage(); board.step(dt); });
  let lt = 0; const move = (e) => { const r = cv.getBoundingClientRect(), n = performance.now(); board.point(e.clientX - r.left, e.clientY - r.top, Math.max(0.008, (n - lt) / 1000)); lt = n; };
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move); cv.addEventListener('pointerleave', () => board.leave()); addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && board.leave()); addEventListener('pointercancel', () => board.leave());
}
addEventListener('scroll', () => { if (story.getBoundingClientRect().bottom <= 70) { head.style.removeProperty('--p'); head.style.removeProperty('--i'); } }, { passive: true });

/* ---------- six shutters ---------- */
const rows = $('#rows'); rows.innerHTML = CASES.map((k) => `<li><a class="row p-${k.pair}" href="project.html?id=${k.id}"><canvas aria-hidden="true"></canvas><span class="row-t"><b>${k.name}</b><span>${k.what}, ${k.year}</span><em><i>${k.line}</i></em></span></a></li>`).join('');
const R = $$('.row', rows).map((el, i) => ({ el, m: live($('canvas', el), CASES[i].id, PAIRS[CASES[i].pair][1], { pad: 0, v: 0.08 }) })); let over = null;
const openRow = (r) => { R.forEach((x) => { const on = x === r; x.el.classList.toggle('on', on); if (!on) x.m.to(0.08); }); over = r; };
if (matchMedia('(hover: hover)').matches) R.forEach((r) => { r.el.addEventListener('pointerenter', () => openRow(r)); r.el.addEventListener('focus', () => openRow(r)); r.el.addEventListener('pointermove', (e) => { const b = r.el.getBoundingClientRect(); r.m.to(clamp((e.clientX - b.left) / b.width * 1.25)); }); });
else { const pick = () => { const mid = innerHeight * 0.5; let best = null, d = 1e9; R.forEach((r) => { const b = r.el.getBoundingClientRect(), q = Math.abs(b.top + b.height / 2 - mid); if (q < d) { d = q; best = r; } }); if (best !== over) openRow(best); }; new IntersectionObserver(([e]) => (e.isIntersecting ? (addEventListener('scroll', pick, { passive: true }), pick()) : removeEventListener('scroll', pick))).observe(rows); }
openRow(R[0]); loop(rows, (dt, t) => { if (over && !matchMedia('(hover: hover)').matches) over.m.to(0.5 + 0.48 * Math.sin(t * 1.3)); else if (over && !over.el.matches(':hover')) over.m.to(0.55 + 0.4 * Math.sin(t * 0.9)); R.forEach((r) => r.m.frame(dt, reduced ? 0 : t)); });

/* ---------- typefaces ---------- */
$('#faces').innerHTML = TYPES.map((t) => `<li><a class="face" href="type.html?face=${t.id}"><canvas aria-hidden="true"></canvas><span><b>${t.name}</b><p>${t.note}</p></span></a></li>`).join('');
const F = $$('.face canvas').map((c, i) => { const b = new Board(c, { lines: [{ text: TYPES[i].sample, h: 1 }], fam: FAMILIES[TYPES[i].id], paper: PAIRS.mint[0], ink: PAIRS.mint[1], weight: [1, 1.35, 0.8][i] }); const f = () => { const r = c.getBoundingClientRect(); b.size(r.width, r.height); if (reduced) b.settle(); b.draw(); }; new ResizeObserver(f).observe(c); const m = (e) => { const r = c.getBoundingClientRect(); b.point(e.clientX - r.left, r.height / 2); }; c.closest('a').addEventListener('pointermove', m); c.closest('a').addEventListener('pointerleave', () => b.leave()); return b; });
if (!reduced) loop($('#faces'), (dt, t) => F.forEach((b, i) => { b.rows[0].L.forEach((l, j) => (l.wave = 0.34 * Math.sin(t * 0.8 + j * 0.9 + i * 2))); b.step(dt); b.draw(); }));

/* ---------- three posters ---------- */
const P = [[['NO', 2], ['MEETING', 1], ['BEFORE', 1], ['COFFEE', 3]], [['ISBAD', 1], ['KL', 4], ['06', 5]], [['SNÖ', 5], ['SNÖ', 2.4], ['SNÖ', 1], ['SNÖ', 0.4]]], PF = ['brygga', 'platt', 'rulle'], PP = ['tomato', 'ice', 'plum'];
$('#minis').innerHTML = P.map((l, i) => `<li><a href="poster.html?lines=${encodeURIComponent(l.map((x) => x[0]).join('/'))}&amp;ink=${['ox', 'ice', 'plum'][i]}&amp;face=${PF[i]}" aria-label="Open a poster that says ${l.map((x) => x[0]).join(' ').toLowerCase()}"><canvas aria-hidden="true"></canvas></a></li>`).join('');
const M = $$('#minis canvas').map((c, i) => { const [a, b] = PAIRS[['ox', 'ice', 'plum'][i]], q = new Board(c, { lines: P[i].map(([text, h]) => ({ text, h })), fam: FAMILIES[PF[i]], paper: a, ink: b, gap: 0.02 }); new ResizeObserver(() => { const r = c.getBoundingClientRect(); q.pad = r.width * 0.06; q.size(r.width, r.height); if (reduced) q.settle(); q.draw(); }).observe(c); return q; });
if (!reduced) loop($('#minis'), (dt, t) => M.forEach((q, i) => { q.rows.forEach((r, j) => { r.aim = P[i][j][1] * (1 + 0.55 * Math.sin(t * 0.7 + j * 1.6 + i)); r.L.forEach((l, n) => (l.wave = 0.3 * Math.sin(t * 0.9 + n * 1.4 + j * 2))); }); q.step(dt); q.draw(); }));

/* ---------- quotes ---------- */
const Q = ['farja', 'midvinter', 'talt', 'kanel'].map((id) => CASES.find((k) => k.id === id)); $('#q-nav').innerHTML = Q.map((k, i) => `<button type="button" aria-pressed="${!i}">${k.name}</button>`).join('');
const say = (i) => { $('#quote blockquote').textContent = Q[i].quote; $('#quote figcaption').textContent = Q[i].by; $$('#q-nav button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); if (!reduced) $('#quote blockquote').animate([{ transform: 'scaleX(.72)', transformOrigin: '0 50%' }, { transform: 'scaleX(1.05)', transformOrigin: '0 50%', offset: 0.5 }, { transform: 'none', transformOrigin: '0 50%' }], { duration: 520, easing: 'ease-out' }); };
$('#q-nav').addEventListener('click', (e) => { const i = $$('#q-nav button').indexOf(e.target.closest('button')); if (i >= 0) say(i); }); $('#quote blockquote').textContent = Q[0].quote; $('#quote figcaption').textContent = Q[0].by;

/* ---------- the pile ---------- */
const pc = $('#pile'), pile = new Pile(pc, { ink: PAIRS.ox[1] }); let dropped = false;
const psize = () => { const r = pc.getBoundingClientRect(); pile.unit = Math.max(58, Math.min(150, r.width * 0.1)); pile.size(r.width, r.height); if (reduced && dropped) { pile.tidy(); for (let i = 0; i < 200; i++) pile.step(0.016); pile.draw(); } }; new ResizeObserver(psize).observe(pc);
const drop = () => { const v = $('#pile-in').value; pile.fill(v.trim() ? v : 'Hej'); dropped = true; if (reduced) psize(); };
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); drop(); } }, { threshold: 0.35 }).observe(pc);
if (!reduced) loop(pc, (dt) => { if (!dropped || pile.still > 0.7) return; pile.step(Math.min(dt, 0.022)); pile.draw(); });
$('#pile-drop').addEventListener('click', drop); $('#pile-in').addEventListener('keydown', (e) => e.key === 'Enter' && drop()); $('#pile-shake').addEventListener('click', () => (reduced ? drop() : pile.shake())); $('#pile-tidy').addEventListener('click', () => { pile.tidy(); if (reduced) psize(); });
const at = (e) => { const r = pc.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
pc.addEventListener('pointerdown', (e) => { if (reduced || !pile.take(...at(e))) return; pc.setPointerCapture(e.pointerId); pc.classList.add('held'); }); pc.addEventListener('pointermove', (e) => pile.drag(...at(e))); pc.addEventListener('touchmove', (e) => pile.grab && e.preventDefault(), { passive: false }); ['pointerup', 'pointercancel'].forEach((n) => pc.addEventListener(n, () => { pile.drop(); pc.classList.remove('held'); }));

/* ---------- ?reel: an unattended tour ---------- */
if (isReel) addEventListener('load', async () => {
  document.documentElement.style.scrollBehavior = 'auto'; const glide = (to, ms) => new Promise((res) => { const a = scrollY, t0 = performance.now(); const f = (t) => { const k = clamp((t - t0) / ms); scrollTo(0, lerp(a, to, ease(k))); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const sweep = async (ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { const k = (performance.now() - t0) / ms; board.point(board.W * (0.5 + 0.46 * Math.sin(k * 9)), board.H * (0.45 + 0.3 * Math.cos(k * 6)), 0.016); await wait(16); } board.leave(); }; const y = (s) => $(s).getBoundingClientRect().top + scrollY, len = story.offsetHeight - innerHeight;
  await wait(900); await sweep(3600); for (const k of [0.33, 0.66, 0.98]) { await glide(len * k, 1500); await sweep(1500); }
  await glide(y('#cases') - 40, 1600); for (const r of R) { openRow(r); await wait(1150); } await glide(y('#faces') - 120, 1500); await wait(1800); await glide(y('#minis') - 90, 1300); await wait(2200); await glide(y('#pile') - 160, 1600); await wait(2600); pile.shake(); await wait(2200); pile.tidy();
});
