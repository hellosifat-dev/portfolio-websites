// Home: the board of giant letters, the case shutters, type rows, example posters, quotes and the pile.
import { $, $$, pageBox, reduced, isReel, clamp, lerp, ease, loop, wait } from './core.js';
import { Board } from './board.js';
import { live } from './marks.js';
import { Pile, hands, tilt } from './pile.js';
import { PLANKS } from './foot.js';
import { Pad } from './pads.js';
import { Roller, spotAt } from './o.js';
import { tick } from './quality.js';
import { FAMILIES, stem } from './letters.js';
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
const board = new Board(cv, { lines: WORDS.map((text, i) => ({ text, h: ACTS[0].h[i] })) }); const oh = board.rows[5].L[1]; let tone = '', wasT = -1, act = -1, was = scrollY, swing = 0;
const fit = () => { const r = cv.getBoundingClientRect(); board.pad = Math.max(10, Math.min(40, innerWidth * 0.022)); board.size(r.width, r.height); if (reduced) { board.settle(); } board.rest = false; paintStage(); };
function progress() { const b = pageBox(story), r = { top: b.top - scrollY, height: b.h }; return reduced ? 0 : clamp(-(r.top - 64) / (r.height - innerHeight + 64)) * (ACTS.length - 1 + 0.28); }
function paintStage() {
  const T = Math.min(ACTS.length - 1, progress()), i = Math.min(ACTS.length - 2, Math.floor(T)), k = ease(clamp((T - i - 0.22) / 0.56)), A = ACTS[i], B = ACTS[i + 1];
  board.rows.forEach((r, j) => (r.aim = lerp(A.h[j], B.h[j], k))); const c = ease(clamp((k - 0.3) / 0.4)), a = PAIRS[A.pair], b = PAIRS[B.pair]; board.paper = mix(a[0], b[0], c); board.ink = mix(a[1], b[1], c);
  if (tone !== board.paper) { tone = board.paper; stage.style.setProperty('--p', board.paper); stage.style.setProperty('--i', board.ink); stage.style.background = board.paper; stage.style.color = board.ink; if (story.getBoundingClientRect().bottom > 66) { head.style.setProperty('--p', board.paper); head.style.setProperty('--i', board.ink); } } if (T !== wasT) { wasT = T; $('i', strip).style.transform = `scaleX(${clamp(T / (ACTS.length - 1)).toFixed(3)})`; }
  const n = k > 0.5 ? i + 1 : i; if (n !== act) { act = n; cap.textContent = ACTS[n].text; link.textContent = ACTS[n].a[1]; link.href = ACTS[n].a[0]; }
  if (!board.rest) board.draw();
}
/* First visit: one O fills the sheet, then the others push their way in. */
let hold = 0; if (!reduced && !isReel && scrollY < 10) { let first = true; try { first = !sessionStorage.getItem('otto'); sessionStorage.setItem('otto', 1); } catch { /* private window */ } if (first) { hold = performance.now() + 340; board.rows.forEach((r, i) => { r.h = i ? 0.004 : 9; r.L.forEach((l, j) => (l.s = i ? 0.2 : j ? 0.12 : 60)); }); document.body.classList.add('intro'); setTimeout(() => document.body.classList.remove('intro'), 360); } }
new ResizeObserver(fit).observe(cv);
// With a mouse the letters breathe; on a phone they rest when nothing moves them, and the sheet is not repainted.
const IDLE = matchMedia('(hover: hover)').matches ? 0.1 : 0; let busy = true, restT = -1;
if (!reduced) {
  loop(stage, (dt, t) => { const v = scrollY - was; was = scrollY; swing += (clamp(v / 60, -1, 1) - swing) * Math.min(1, dt * 6); board.rows.forEach((r, i) => r.L.forEach((l, j) => (l.wave = IDLE * Math.sin(t * 0.9 + j * 1.3 + i) + swing * 0.75 * Math.sin(j * 2.1 + i * 1.7 + t * 3)))); const T = progress(); board.rest = !IDLE && !busy && Math.abs(swing) < 0.003 && T === restT; restT = T; paintStage(); busy = performance.now() > hold ? board.step(dt) : true; });
  let lt = 0; const move = (e) => { const r = cv.getBoundingClientRect(), n = performance.now(); board.point(e.clientX - r.left, e.clientY - r.top, Math.max(0.008, (n - lt) / 1000)); lt = n; };
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move); cv.addEventListener('pointerleave', () => board.leave()); addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && board.leave()); addEventListener('pointercancel', () => board.leave());
}

/* ---------- the sentence: each line gets narrower to let the O through ---------- */
const big = $('#say-big'); big.innerHTML = big.textContent.split(' ').map((x) => `<span>${x}</span>`).join(' '); const WD = $$('span', big).map((el) => ({ el, dx: 0, vx: 0, s: 1, vs: 0 })); let LN = [], bw = 0, gap = 0;
const measure = () => { const m = new Map(); bw = big.offsetWidth; WD.forEach((q) => { q.x = q.el.offsetLeft; q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; const y = q.el.offsetTop; m.has(y) || m.set(y, []); m.get(y).push(q); }); LN = [...m].map(([y, W]) => ({ y: y + W[0].h / 2, h: W[0].h, W })); const l = LN[0]?.W; gap = l?.[1] ? l[1].x - l[0].x - l[0].w : 10; }; new ResizeObserver(measure).observe(big); document.fonts?.ready.then(measure);
/** Squeeze words into the space between a and b, starting at their own places when there is room. */
const pack = (W, a, b, right) => { if (!W.length) return; const x0 = W[0].x, z = W.at(-1), full = z.x + z.w - x0, k = Math.max(0.2, Math.min(1, (b - a) / full)), from = right ? Math.max(a, Math.min(x0, b - full * k)) : a; W.forEach((q) => { q.ts = k; q.tx = from + (q.x - x0) * k; }); };
const part = (dt) => {
  const b = big.getBoundingClientRect(), o = roller.shown && roller.q, ox = o ? o.x - b.left : 0, oy = o ? o.y - b.top : 0, rad = o ? Math.max(o.w, o.h) / 2 + 6 : 0;
  for (const l of LN) { const d = Math.max(0, Math.abs(l.y - oy) - l.h * 0.3); if (!o || d >= rad) l.W.forEach((q) => { q.tx = q.x; q.ts = 1; }); else { const c = rad * Math.sqrt(1 - (d / rad) ** 2) + gap * 0.5, A = clamp(ox - c, 0, bw), B = clamp(ox + c, 0, bw), free = A + bw - B, sum = l.W.at(-1).x + l.W.at(-1).w, cut = sum <= A ? sum : (A / free) * Math.max(sum, A + 1); const n = l.W.findIndex((q) => q.x + q.w / 2 > cut), m = n < 0 ? l.W.length : n; pack(l.W.slice(0, m), 0, A); pack(l.W.slice(m), B, bw, true); } }
  for (const q of WD) { q.vx += ((q.tx - q.x - q.dx) * 260 - q.vx * 24) * dt; q.vs += ((q.ts - q.s) * 260 - q.vs * 22) * dt; q.dx += q.vx * dt; q.s += q.vs * dt; const m = Math.abs(q.dx) > 0.2 || Math.abs(q.s - 1) > 0.003; if (m || q.on) q.el.style.transform = m ? `translateX(${q.dx.toFixed(1)}px) scaleX(${q.s.toFixed(3)})` : ''; q.on = m; }
};

/* ---------- six shutters ---------- */
const rows = $('#rows'); rows.innerHTML = CASES.map((k) => `<li><a class="row p-${k.pair}" href="project.html?id=${k.id}"><canvas aria-hidden="true"></canvas><span class="row-t"><i class="o-spot"></i><b>${k.name}</b><span>${k.what}, ${k.year}</span><em><i>${k.line}</i></em></span></a></li>`).join('');
const R = $$('.row', rows).map((el, i) => ({ el, m: live($('canvas', el), CASES[i].id, PAIRS[CASES[i].pair][1], { pad: 0, v: 0.08 }) })); let over = null, moved = 0;
const openRow = (r) => { R.forEach((x) => { const on = x === r; x.el.classList.toggle('on', on); if (!on) x.m.to(0.08); }); over = r; };
if (matchMedia('(hover: hover)').matches) R.forEach((r) => { r.el.addEventListener('pointerenter', () => openRow(r)); r.el.addEventListener('focus', () => openRow(r)); r.el.addEventListener('pointermove', (e) => { const b = r.el.getBoundingClientRect(); r.m.to(clamp((e.clientX - b.left) / b.width * 1.25)); }); });
{ const hov = matchMedia('(hover: hover)').matches, pick = () => { if (hov && rows.matches(':hover') && scrollY === moved) return; const mid = innerHeight * 0.5; let best = null, d = 1e9; R.forEach((r) => { const b = r.el.getBoundingClientRect(), q = Math.abs(b.top + b.height / 2 - mid); if (q < d) { d = q; best = r; } }); if (best !== over) openRow(best); moved = scrollY; }; let pq = 0, pl = 0; const soon = () => { if (!pq) pq = requestAnimationFrame((t) => { pq = 0; if (t - pl < 120) return setTimeout(soon, 120 - (t - pl)); pl = t; pick(); }); }; /* reads the layout: at most every 120 ms */ new IntersectionObserver((E) => (E.at(-1).isIntersecting ? (addEventListener('scroll', soon, { passive: true }), pick()) : removeEventListener('scroll', soon))).observe(rows); }
const SMALL = innerWidth < 900; let turnNo = 0, hand = 0, hv = 0.5; const turn = (dx) => { hand = performance.now() + 1600; hv = clamp(over.m.v + dx / 260); over.m.to(hv); };
openRow(R[0]); loop(rows, (dt, t) => { if (performance.now() < hand) over?.m.to(hv); else if (over && !matchMedia('(hover: hover)').matches) over.m.to(0.5 + 0.48 * Math.sin(t * 1.3)); else if (over && !over.el.matches(':hover')) over.m.to(0.55 + 0.4 * Math.sin(t * 0.9)); turnNo++; R.forEach((r, i) => (r === over || !SMALL || (turnNo + i) % 3 === 0) && r.m.frame(r === over || !SMALL ? dt : Math.min(0.033, dt * 3), reduced ? 0 : t)); });

/* ---------- three typefaces to pull about ---------- */
$('#faces').innerHTML = TYPES.map((t, i) => `<li class="face"><canvas role="img" aria-label="${t.sample} in ${t.name}. Drag a letter sideways to widen it."></canvas><div class="face-t"><b>${t.name}</b><p>${t.note}</p><div class="slide"><label for="w-${t.id}">Weight</label><output id="w-${t.id}-o" for="w-${t.id}"></output><input id="w-${t.id}" type="range" min="25" max="170" value="${[100, 135, 80][i]}"></div><a href="type.html?face=${t.id}">Test ${t.name}</a></div></li>`).join('');
const F = $$('.face').map((li, i) => {
  const c = $('canvas', li), b = new Board(c, { lines: [{ text: TYPES[i].sample, h: 1 }], fam: FAMILIES[TYPES[i].id], paper: PAIRS.mint[0], ink: PAIRS.mint[1], reach: 0.25 }), r = $('input', li), o = $('output', li), L = b.rows[0].L, size = () => { const q = c.getBoundingClientRect(); b.size(q.width, q.height); if (reduced) b.settle(); b.draw(); }; const heavy = (v) => { b.weight = v; r.value = Math.round(v * 100); o.textContent = r.value; if (reduced) b.draw(); }; heavy(r.value / 100); r.addEventListener('input', () => heavy(r.value / 100)); new ResizeObserver(size).observe(c);
  const at = (e) => { const q = c.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; }; let d = null; const f = { b, L, touched: 0 };
  c.addEventListener('pointerdown', (e) => { const [x, y] = at(e), h = b.hit(x, clamp(y, 0, b.H)); if (!h) return; const l = L[h.col]; d = { l, x, y, from: l.pin, w: l.w, wt: b.weight, side: 0 }; f.touched = 1; b.leave(); c.setPointerCapture(e.pointerId); c.classList.add('held'); });
  c.addEventListener('pointermove', (e) => { const [x, y] = at(e); if (!d) { if (e.pointerType === 'mouse') b.point(x, b.H / 2); return; } if (!d.side && Math.abs(x - d.x) > 5) d.side = Math.sign(x - d.x); d.l.pin = clamp(d.from * Math.exp((((x - d.x) * d.side) / Math.max(60, d.w)) * 1.1), 0.15, 9); if (e.pointerType === 'mouse') heavy(clamp(d.wt + (d.y - y) / 260, 0.25, 1.7)); if (reduced) size(); });
  ['pointerup', 'pointercancel'].forEach((n) => c.addEventListener(n, () => { d = null; c.classList.remove('held'); })); c.addEventListener('pointerleave', () => b.leave()); c.addEventListener('dblclick', () => { L.forEach((l) => (l.pin = 1)); if (reduced) size(); });
  // On a phone a sample that nobody has touched sways at half the frame rate: the movement is slow enough.
  let odd = 0; if (!reduced) loop(c, (dt, t) => { L.forEach((l, j) => (l.wave = (f.touched ? 0.05 : 0.34) * Math.sin(t * 0.8 + j * 0.9 + i * 2))); b.step(dt); if (!SMALL || f.touched || d || (odd ^= 1)) b.draw(); }); return f;
});

/* ---------- pads of posters ---------- */
const P = [
  [{ lines: [['NO', 2], ['MEETING', 1], ['BEFORE', 1], ['COFFEE', 3]], ink: 'ox', fam: 'brygga' }, { lines: [['FIKA', 3], ['AT', 1], ['3', 5]], ink: 'butter', fam: 'rulle' }, { lines: [['SLOW', 1], ['TRAIN', 3], ['HOME', 2]], ink: 'forest', fam: 'brygga' }],
  [{ lines: [['ISBAD', 1], ['KL', 4], ['06', 5]], ink: 'ice', fam: 'platt' }, { lines: [['LESS', 1], ['BUT', 2], ['BIGGER', 5]], ink: 'moss', fam: 'brygga' }, { lines: [['MIND', 2], ['THE', 1], ['GAP', 4]], ink: 'pink', fam: 'platt' }],
  [{ lines: [['SNÖ', 5], ['SNÖ', 2.4], ['SNÖ', 1], ['SNÖ', 0.4]], ink: 'plum', fam: 'rulle' }, { lines: [['LOUD', 4], ['QUIET', 1], ['LOUD', 4]], ink: 'lilac', fam: 'platt' }, { lines: [['YES', 1], ['NO', 5], ['YES', 1]], ink: 'mint', fam: 'rulle' }]
];
const to = (o) => `poster.html?lines=${encodeURIComponent(o.lines.map((x) => x[0]).join('/'))}&ink=${o.ink}&face=${o.fam}`, words = (o) => o.lines.map((x) => x[0]).join(' ').toLowerCase();
$('#minis').innerHTML = P.map(() => '<li><canvas aria-hidden="true"></canvas><i class="peel"></i><a></a></li>').join(''); const M = $$('#minis li').map((li, i) => { let n = 0; const a = $('a', li), tag = (p) => { a.href = to(p.A.o); a.textContent = 'Edit this one'; a.setAttribute('aria-label', `Edit the poster that says ${words(p.A.o)}`); }; const p = new Pad($('canvas', li), $('.peel', li), () => P[i][n++ % 3], (o) => (location.href = to(o))); p.t = i * 2; p.torn = () => tag(p); tag(p); return p; });
const tearAll = () => M.forEach((p, i) => (reduced ? ((p.A = p.B), (p.B = p.sheet()), (p.rw = 0), p.paint(), p.torn()) : setTimeout(() => { p.side = i % 2 ? -1 : 1; p.tear(); }, i * 130))); $('#tear').addEventListener('click', tearAll);

/* ---------- quotes ---------- */
const Q = ['farja', 'midvinter', 'talt', 'kanel'].map((id) => CASES.find((k) => k.id === id)); $('#q-nav').innerHTML = Q.map((k, i) => `<button type="button" aria-pressed="${!i}">${k.name}</button>`).join('');
let mouth = 0, mt = []; const speak = (i) => { const b = $('#quote blockquote'); mt.forEach(clearTimeout); mt = []; b.innerHTML = Q[i].quote.split(' ').map((x) => `<span>${x}</span>`).join(' '); if (reduced) return; const m = $('#mouth').getBoundingClientRect(), mx = m.left + m.width / 2, my = m.top + m.height / 2; const S = $$('span', b), RS = S.map((el) => el.getBoundingClientRect()); /* every place is read before the first animation starts */ S.forEach((el, n) => { const r = RS[n], d = 120 + n * 105; el.animate([{ transform: `translate(${mx - r.left - r.width / 2}px,${my - r.top - r.height / 2}px) scale(.1)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'scaleX(1.12)', offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: d, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }); mt.push(setTimeout(() => (mouth = 0.55 + ((n * 37) % 10) / 22), d - 30), setTimeout(() => (mouth = 0.12), d + 62)); }); };
const say = (i) => { speak(i); $('#quote figcaption').textContent = Q[i].by; $$('#q-nav button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); };
$('#q-nav').addEventListener('click', (e) => { const i = $$('#q-nav button').indexOf(e.target.closest('button')); if (i >= 0) say(i); }); $('#quote blockquote').textContent = Q[0].quote; $('#quote figcaption').textContent = Q[0].by; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); speak(0); } }, { threshold: 0.6 }).observe($('#quote'));

/* ---------- the pile ---------- */
const pc = $('#pile'), pile = new Pile(pc, { ink: PAIRS.ox[1], paper: PAIRS.ox[0] }); let dropped = false;
const psize = () => { const r = pc.getBoundingClientRect(); pile.unit = Math.max(58, Math.min(150, r.width * 0.084)); pile.size(r.width, r.height); if (!pile.pre && !dropped) { pile.pre = true; pile.ready(() => { const v = $('#pile-in').value; pile.fill(v.trim() ? v : 'Hej'); pile.planks(PLANKS, Math.max(44, Math.min(80, pile.W * 0.052))); }); } if (reduced && dropped) { pile.tidy(); for (let i = 0; i < 200; i++) pile.step(0.016); pile.draw(); } }; new ResizeObserver(psize).observe(pc);
const drop = () => { const v = $('#pile-in').value; const o = pile.b.find((b) => b.main); pile.fill(v.trim() ? v : 'Hej'); pile.planks(PLANKS, Math.max(44, Math.min(80, pile.W * 0.052))); if (o) { o.img = null; pile.b.push(o); o.vy = -900; } dropped = true; if (reduced) psize(); };
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); drop(); } }, { threshold: 0.35 }).observe(pc);
if (!reduced) loop(pc, (dt) => { if (!dropped || pile.still > 0.7) return; pile.step(Math.min(dt, 0.022)); pile.draw(); });
$('#pile-drop').addEventListener('click', drop); $('#pile-in').addEventListener('keydown', (e) => e.key === 'Enter' && drop()); $('#pile-shake').addEventListener('click', () => (reduced ? drop() : pile.shake())); $('#pile-tidy').addEventListener('click', () => { pile.tidy(); if (reduced) psize(); });
hands(pc, pile, { still: reduced }); $('#pile-shake').addEventListener('click', () => tilt(pile));

/* ---------- the O, from the headline to the pile ---------- */
const B = FAMILIES.brygga, RU = FAMILIES.rulle, kl = F[1], cellOf = (b, r, l) => { const q = b.cv.getBoundingClientRect(), [tv, th] = b.stems(r, l); return { x: q.left + l.x + l.w / 2, y: q.top + r.y + r.ph / 2, w: l.w, h: r.ph, tv, th, fam: b.fam, rot: 0 }; }, vw = () => innerWidth, top = (el, s) => s - scrollY + pageBox(el).top, bot = (el, s) => s - scrollY + pageBox(el).bottom, sizeO = () => clamp(vw() * 0.15, 84, 210);
const quoteAt = spotAt('#mouth', { from: 0.66, to: 0.36, fam: B, k: 0.2, hop: 140, tap: () => speak($$('#q-nav button').findIndex((b) => b.getAttribute('aria-pressed') === 'true')) }), mouthGet = quoteAt.get; quoteAt.get = (k) => { const g = mouthGet(k), H = g.h; g.h = H * (0.3 + 0.7 * mouth); g.w *= 1.02 - 0.2 * mouth; g.th = H * 0.15; g.tv = H * 0.19; return g; };
const spots = [
  { at: () => -1, until: (s) => bot(story, s) - innerHeight - 8, get: () => cellOf(board, board.rows[5], oh), lock: (on) => (oh.out = !on) },
  { hop: 0, at: (s) => top(big, s) - innerHeight * 0.62, until: (s) => bot(big, s) - innerHeight * 0.3, get: (k) => { const r = big.getBoundingClientRect(), z = sizeO(); return { x: lerp(r.left + z * 0.1, r.right - z * 0.4, 0.5 - 0.5 * Math.cos(k * Math.PI * 1)), y: lerp(r.top + z * 0.25, r.bottom - z * 0.2, k), w: z, h: z, tv: z * 0.25, th: z * 0.23, fam: B, rot: k * Math.PI * 2 * (r.width / (Math.PI * z)) }; } },
  { hop: 90, at: (s) => top(rows, s) - innerHeight * 0.45, until: (s) => bot(rows, s) - innerHeight * 0.5, get: () => { const r = $('.o-spot', (over || R[0]).el).getBoundingClientRect(), z = Math.max(28, Math.min(r.width, 130)); return { x: r.left + z / 2, y: r.top + r.height / 2, w: z, h: z * 0.94, tv: z * 0.26, th: z * 0.24, fam: B, rot: (over || R[0]).m.v * Math.PI * 2 }; }, turn },
  { hop: 160, at: (s) => top(kl.b.cv, s) - innerHeight * 0.62, until: (s) => bot(kl.b.cv, s) - innerHeight * 0.3, get: () => cellOf(kl.b, kl.b.rows[0], kl.L[2]), lock: (on) => { kl.L[2].out = !on; if (on) kl.L.forEach((l, j) => j !== 2 && (l.v += 5)); } },
  spotAt('#roll', { from: 0.8, to: 0.1, fam: RU, k: 0.27, hop: 120, tap: () => tearAll() }), quoteAt,
  { hop: 0, at: (s) => top(pc, s) - innerHeight * 0.55, until: (s) => top(pc, s) - innerHeight * 0.55, get: () => { const r = pc.getBoundingClientRect(), z = sizeO(); return { x: r.left + r.width * 0.5, y: r.top + z * 0.7, w: z, h: z, tv: z * 0.25, th: z * 0.23, fam: B, rot: 0 }; } }
];
const inks = [...$$('main > section').filter((e) => e !== story && e.id !== 'cases').map((e) => [e, PAIRS[[...e.classList].find((c) => c.startsWith('p-')).slice(2)][1]]), ...R.map((r, i) => [r.el, PAIRS[CASES[i].pair][1]]), [$('.foot'), PAIRS.ox[1]], [story, PAIRS.moss[1]]]; let main = null;
const roller = new Roller(spots, inks, { take: (q, v) => { if (!dropped) drop(); const r = pc.getBoundingClientRect(); main = pile.add({ ch: 'O', main: true, w: q.w, h: q.h, tv: q.tv, th: q.th, x: clamp(q.x - r.left, q.w / 2, r.width - q.w / 2), y: Math.min(q.y - r.top, r.height - q.h), a: q.rot % (Math.PI * 2), vx: v.x * 0.4, vy: v.y * 0.4, spin: 3 }); }, back: () => { const r = pc.getBoundingClientRect(), b = main; if (!b) return null; pile.remove(b); main = null; return { x: b.x + r.left, y: b.y + r.top, rot: b.a + (spots.length - 1) * 2 * Math.PI }; } });
if (reduced) document.body.classList.add('no-o'); else { kl.L[2].out = true; let a = performance.now(); const run = (t) => { const dt = Math.min(0.033, (t - a) / 1000); a = t; tick(t); roller.frame(dt); const r = big.getBoundingClientRect(); if (r.bottom > -80 && r.top < innerHeight + 80) part(dt); requestAnimationFrame(run); }; requestAnimationFrame(run); }

/* ---------- ?reel: an unattended tour ---------- */
if (isReel) addEventListener('load', async () => {
  document.documentElement.style.scrollBehavior = 'auto'; const glide = (to, ms) => new Promise((res) => { const a = scrollY, t0 = performance.now(); const f = (t) => { const k = clamp((t - t0) / ms); scrollTo(0, lerp(a, to, ease(k))); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const sweep = async (ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { const k = (performance.now() - t0) / ms; board.point(board.W * (0.5 + 0.46 * Math.sin(k * 9)), board.H * (0.45 + 0.3 * Math.cos(k * 6)), 0.016); await wait(16); } board.leave(); }; const y = (s) => $(s).getBoundingClientRect().top + scrollY, len = story.offsetHeight - innerHeight;
  await wait(900); await sweep(3600); for (const k of [0.33, 0.66, 0.98]) { await glide(len * k, 1500); await sweep(1500); }
  await glide(y('#say-big') - innerHeight * 0.62, 900); await glide(y('#say-big') + big.offsetHeight - innerHeight * 0.3, 3600); await glide(y('#cases') + rows.offsetHeight - innerHeight * 0.6, 6500); await glide(y('#faces') - 90, 1800); await wait(1800); for (const [f, n, v] of [[0, 4, 4], [1, 2, 3], [2, 0, 3.4]]) { F[f].L[n].pin = v; F[f].touched = 1; await wait(900); } await glide(y('#minis') - 110, 1500); await wait(700); tearAll(); await wait(1500); tearAll(); await wait(1500); await glide(y('#quote') - innerHeight * 0.3, 1500); await wait(1500); say(2); await wait(2200); await glide(y('#pile') - 160, 1600); await wait(2600); pile.shake(); await wait(2200); pile.tidy();
});
