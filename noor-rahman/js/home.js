// Home: the pop-up book driven by scroll, the picture that comes apart, the playground and reel mode.
import { $, $$, reduced, isReel, clamp, artImg, watch, esc, store } from './core.js';
import { CHAPTERS, WORKS, workById, CATS } from './data.js';
import { SCENES } from './scenes.js';
import { Desk, STARTS } from './desk.js';
import { Puppet, Walk } from './minu.js';
import { Rip } from './rip.js';
import { opening, sheetsOf } from './layers.js';
import { hang } from './swing.js';
import { shaker } from './shake.js';

const head = $('.head'), stage = $('#stage'), story = $('#story'), canvas = $('#book'), root = document.documentElement;
const ease = (t) => t * t * (3 - 2 * t), small = innerWidth < 720;
const INK = { dawn: ['#1d1b4c', '#b5174f'], morning: ['#1d1b4c', '#12606b'], noon: ['#1d1b4c', '#d23a1c'], dusk: ['#fff', '#ffdc62'], night: ['#fff', '#ffdc62'] };

/* ---------- the words behind the book ---------- */
const words = $('#words');
CHAPTERS.forEach((c, i) => {
  const e = i ? document.createElement('p') : $('h1', words); e.className = 'word'; if (i) { e.setAttribute('aria-hidden', 'true'); words.append(e); } else e.setAttribute('aria-label', c.word);
  e.style.color = INK[c.id][1]; e.style.setProperty('--n', c.word.length);
  e.innerHTML = c.word.split(' ').map((w) => `<span class="w">${[...w].map((l) => `<span class="l" aria-hidden="true">${l}</span>`).join('')}</span>`).join(' '); $$('.l', e).forEach((l, j) => { l.style.setProperty('--i', j); l.style.setProperty('--t', `${((j * 7) % 5) - 2}deg`); });
});
const wordEls = $$('.word', words), note = $('#note'), times = $('#times');
times.innerHTML = CHAPTERS.map((c, i) => `<li><button type="button" data-i="${i}"><b>${c.time}</b><span>${c.name}</span></button></li>`).join('');

const noteTop = () => stage.style.setProperty('--note-top', `${stage.clientHeight - note.offsetTop - 6}px`); new ResizeObserver(noteTop).observe(note); addEventListener('resize', noteTop);
let chapter = -1;
function setChapter(i) {
  if (i === chapter) return; const first = chapter < 0; chapter = i; const c = CHAPTERS[i];
  wordEls.forEach((w, j) => { w.classList.toggle('on', j === i); w.classList.toggle('gone', j < i); });
  $$('button', times).forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  const fill = () => { $('.note-time', note).textContent = c.time; $('.note-h', note).textContent = i ? c.name : 'One day, cut from paper'; $('.note-p', note).textContent = c.text; const a = $('.note-a', note); a.href = i ? `project.html?id=${c.id}` : 'work.html'; a.textContent = i ? 'How this page was made' : 'See all the work'; note.classList.remove('flip'); };
  if (first || reduced) fill(); else { note.classList.add('flip'); setTimeout(fill, 190); }
  const im = $('#still'); if (im && !im.hidden) { im.src = `art/${c.id}.webp`; im.alt = workById(c.id).alt; }
}

/* ---------- background colour follows the hour ---------- */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), BG = CHAPTERS.map((c) => hex(SCENES[c.id].bg));
let dark = null, tone = ''; const fin = $('#finale'), finStage = $('#fin-stage'), finP = () => { const r = fin.getBoundingClientRect(); return clamp((-r.top / (r.height - innerHeight) - 0.16) / 0.5); };
function sky(d) { const i = Math.min(3, Math.floor(d)), t = ease(clamp((d - i - 0.2) / 0.6)); const c = `rgb(${BG[i].map((v, k) => Math.round(v + (BG[i + 1][k] - v) * t))})`, n = Math.round(d) > 2; if (c !== tone) stage.style.backgroundColor = tone = c; if (n !== dark) { dark = n; root.classList.toggle('night', n); head.style.setProperty('--fg', INK[CHAPTERS[Math.round(d)].id][0]); stage.style.setProperty('--fg', INK[CHAPTERS[Math.round(d)].id][0]); stage.classList.toggle('dark', n); } }

/* scroll 0..1 becomes page 0..4: hold on each spread, then turn */
const progress = () => { const r = story.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
const pageAt = (p) => { const s = p * 4.5, i = Math.min(4, Math.floor(s)), f = s - i; return i >= 4 ? 4 : i + ease(clamp((f - 0.42) / 0.58)); };
const scrollFor = (i) => story.offsetTop + ((i + (i ? 0.12 : 0)) / 4.5) * (story.offsetHeight - innerHeight);
times.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) scrollTo({ top: scrollFor(Number(b.dataset.i)), behavior: reduced ? 'auto' : 'smooth' }); });

/* ---------- the book ---------- */
let book, opened = 0, openAt = 0, d = pageAt(progress()), visible = true, last = performance.now(), ready = false;
setChapter(Math.round(d)); sky(d);
async function start() {
  try { const { createBook } = await import('./book.js'); await Promise.race([Promise.all([document.fonts.load('800 40px "Baloo Da 2"', 'একদিন'), document.fonts.load('700 40px "Baloo Da 2"', 'One')]), new Promise((r) => setTimeout(r, 1800))]); book = createBook(canvas, { small, still: reduced }); } catch (err) { console.info('Showing the flat pictures:', err.message); stage.classList.add('no3d'); const im = $('#still'); im.hidden = false; chapter = -1; setChapter(Math.round(d)); stage.classList.add('ready'); }
  if (book) {
    const fit = () => book.resize(stage.clientWidth, stage.clientHeight); new ResizeObserver(fit).observe(stage); fit();
    if (!reduced) stage.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && book.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));
    /* if the graphics card gives up, show the flat pictures until it is back */
    canvas.addEventListener('webglcontextlost', () => { stage.classList.add('no3d'); finStage.classList.add('no3d'); const i = chapter; $('#still').hidden = false; chapter = -1; setChapter(i); });
    canvas.addEventListener('webglcontextrestored', () => { stage.classList.remove('no3d'); finStage.classList.remove('no3d'); $('#still').hidden = true; });
    book.build(() => { ready = true; openAt = performance.now(); if (reduced || scrollY > 200) opened = 1; stage.classList.add('ready'); });
  }
  requestAnimationFrame(loop);
}
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(stage);
/* the ending: the same book comes back, folds shut, and the cat sits down on it */
let ending = false, fold = 0; const dusk = hex(SCENES.night.bg), dawn = hex('#f9a8a0'), onBook = $('.p-book');
new IntersectionObserver(([e]) => { ending = e.isIntersecting; if (!ending) { if (canvas.parentNode !== stage) stage.insertBefore(canvas, $('#still')); return; } if (canvas.parentNode !== finStage) finStage.prepend(canvas); fold = finP(); }).observe(finStage);
function end(dt) {
  const to = finP(); fold = reduced ? Math.round(to) : fold + (to - fold) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - fold) < 0.0005) fold = to; const m = ease(fold);
  finStage.style.backgroundColor = `rgb(${dusk.map((v, k) => Math.round(v + (dawn[k] - v) * m))})`; finStage.classList.toggle('shut', fold > 0.72); if (!book || !ready || !book.spreads[4].ready) return;
  book.render(5 + m, dt); if (fold > 0.9 && !onBook.dataset.set) { const [x, y] = book.spot(0.12, 0.05, -0.25), [a] = book.spot(0, 0, 0), [b] = book.spot(1, 0, 0); onBook.style.left = `${x}px`; onBook.style.top = `${y}px`; onBook.style.width = `${(b - a) * 0.92}px`; if (fold > 0.998) onBook.dataset.set = 1; walk?.look(); }
}
$('#again').addEventListener('click', () => scrollTo({ top: 0, behavior: 'instant' }));
const jolt = () => { if (reduced) return; book?.shake(); stage.animate([{ transform: 'none' }, { transform: 'translate(-7px,3px) rotate(-.4deg)' }, { transform: 'translate(8px,-4px) rotate(.4deg)' }, { transform: 'translate(-4px,2px)' }, { transform: 'none' }], { duration: 360 }); minu?.p.hop(); }, allow = shaker(() => visible && jolt());
$('#shake').addEventListener('click', () => { allow(); jolt(); });
/* turn a page by hand */
let grab = null; canvas.addEventListener('pointerdown', (e) => (grab = [e.clientX, e.clientY])); addEventListener('pointerup', (e) => { if (!grab) return; const dx = e.clientX - grab[0], dy = e.clientY - grab[1]; grab = null; if (Math.abs(dx) < 46 || Math.abs(dx) < Math.abs(dy) * 1.3 || ending) return; const i = clamp(Math.round(d) + (dx < 0 ? 1 : -1), 0, 4); scrollTo({ top: scrollFor(i), behavior: reduced ? 'auto' : 'smooth' }); });
let beat = 0, calm = false;
function loop(now) {
  requestAnimationFrame(loop); if (document.hidden || (!visible && !ending)) return void (last = now);
  if (small && ++beat % (calm ? 3 : 2)) return; // a phone keeps the odd frames for scrolling
  const dt = Math.min(0.05, (now - last) / 1000); last = now; if (ending) return end(dt);
  const to = pageAt(progress()); d = reduced ? Math.round(to) : d + (to - d) * (1 - Math.exp(-dt * 6)); if (Math.abs(to - d) < 0.0005) d = to; calm = d === to && opened === 1;
  sky(d); setChapter(Math.round(d));
  if (book && ready) { if (opened < 1) opened = clamp((now - openAt - 120) / 1500); book.render(ease(opened) + d, dt); }
}
start();

/* ---------- past the book the header becomes a paper strip that steps aside while you read ---------- */
let lastY = scrollY;
addEventListener('scroll', () => { const y = scrollY, past = y > story.offsetTop + story.offsetHeight - 120; head.classList.toggle('strip', past); head.classList.toggle('away', past && y > lastY + 1 && !document.body.classList.contains('menu-open')); lastY = y; }, { passive: true });

/* ---------- selected work ---------- */
$('#picks').innerHTML = ['monsoon', 'library', 'rooftop', 'ilish', 'train', 'noon', 'mango'].map((id) => { const w = workById(id); return `<li><a class="card" href="project.html?id=${id}" style="--bg:${SCENES[id].bg}"><span class="pic">${artImg(id, w.alt)}</span><span class="cap"><strong>${esc(w.title)}</strong><span>${CATS[w.cat]}, ${w.year}</span></span></a></li>`; }).join('');
opening($$('#picks .card'));

/* ---------- one picture, pulled apart by scroll ---------- */
const apart = $('#apart'), deck = $('#deck'), steps = $$('#sheets li');
const sheets = [], roof = document.createElement('i'); roof.className = 'perch p-roof'; let near = false, shownPull = -1, hx = 0, hy = 0;
deck.append(roof); const box = $('.deck-box'); let hold = null; box.addEventListener('pointerdown', (e) => { hold = [e.clientX, e.clientY, hx, hy]; if (e.pointerType === 'mouse') box.setPointerCapture(e.pointerId); }); box.addEventListener('pointermove', (e) => { if (hold) { hy = clamp(hold[3] + (e.clientX - hold[0]) * 0.2, -40, 70); hx = clamp(hold[2] - (e.clientY - hold[1]) * 0.12, -24, 24); shownPull = -1; pull(); } }); ['pointerup', 'pointercancel'].forEach((n) => box.addEventListener(n, () => (hold = null)));
new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); sheetsOf('rooftop', true).then((l) => { l.forEach((m, i) => { const s = document.createElement('div'); s.className = 'sheet'; if (i === 4) s.append(roof); s.append(m); deck.append(s); sheets.push(s); }); shownPull = -1; pull(); }); }, { rootMargin: '900px' }).observe(apart);
new IntersectionObserver(([e]) => (near = e.isIntersecting)).observe(apart);
function pull() {
  const r = apart.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)); if (p === shownPull) return; shownPull = p;
  const open = ease(clamp(p / 0.32)) * (1 - ease(clamp((p - 0.84) / 0.16))), n = p < 0.06 ? -1 : Math.min(4, Math.floor(((p - 0.1) / 0.74) * 5));
  deck.style.transform = `rotateX(${open * (small ? 12 : 14) + hx}deg) rotateY(${open * (small ? -44 : -42) + hy}deg) scale(${1 - open * (small ? 0.34 : 0.3)})`;
  sheets.forEach((s, i) => { s.style.transform = `translateZ(${open * (i - 2.2) * (small ? 66 : 120)}px)`; s.classList.toggle('dim', open > 0.5 && i > n + 1); }); steps.forEach((s, i) => s.classList.toggle('on', i === n || (p > 0.84 && i < 5)));
}
addEventListener('scroll', () => near && requestAnimationFrame(pull), { passive: true });

/* ---------- playground ---------- */
const desk = new Desk($('#desk'), { sky: 'dusk', items: [] }); desk.load(STARTS.wild);
$('#desk-skies').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#desk-skies button').forEach((x) => x.setAttribute('aria-pressed', x === b)); desk.load(STARTS[b.dataset.s]); });
$('#desk-go').addEventListener('click', () => store.set('noor-scene', { sky: desk.sky, items: desk.items }));

/* ---------- wall of prints ---------- */
$('#wall').innerHTML = [['dawn', '#1d1b4c'], ['mango', '#fffaf1'], ['night', '#ef3f74'], ['tea', '#b98552']].map(([id, f], i) => `<li style="--f:${f}">${i === 3 ? '<i class="perch p-wall"></i>' : ''}<a href="shop.html?print=${id}"><span class="frame">${artImg(id, `Framed print: ${workById(id).title}`)}</span><strong>${esc(workById(id).title)}</strong><span>from ৳1,400</span></a></li>`).join('');
const wall = hang($$('#wall a'), { rest: (i) => [-1.6, 1.2, -0.8, 1.7][i] });
$('#pieces').textContent = WORKS.reduce((s, w) => s + w.pieces, 0).toLocaleString('en-US');
watch();

/* ---------- paper bands, letters, and the cat who walks through it all ---------- */
$$('.rip').forEach((e, i) => new Rip(e, i + 1));
const letters = $$('.letter'), turn = (f, open) => { f.classList.toggle('shut', !open); $('.flap', f).setAttribute('aria-expanded', open); };
if (!reduced) { const eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { eye.unobserve(e.target); setTimeout(() => turn(e.target, true), 260 + (small ? 0 : letters.indexOf(e.target) * 240)); } }), { threshold: 0.55 }); letters.forEach((f) => { turn(f, false); eye.observe(f); }); }
letters.forEach((f) => $('.flap', f).addEventListener('click', () => turn(f, f.classList.contains('shut'))));
let walk = null; const minu = (walk = new Walk([
  { perch: $('.p-note'), zone: story }, { perch: $('.p-roof'), zone: apart }, { perch: $('.p-desk'), zone: $('#play') },
  { perch: $('.p-wall'), zone: $('.shop-tease'), land: () => wall.knock(3, -130), leave: () => wall.knock(3, 120) }, { perch: $('.p-ask'), zone: $('.say') },
  { perch: $('.p-fin'), zone: fin }, { perch: onBook, zone: fin, when: () => fold > 0.94 && book }
]));
$('#picks li:nth-child(2) .card').insertAdjacentHTML('beforeend', '<i class="perch p-pick"></i>'); walk.stops.splice(1, 0, { perch: $('.p-pick'), zone: $('#picks li:nth-child(2)') }); walk.look(); addEventListener('resize', () => delete onBook.dataset.set);

/* ---------- reel mode: an unattended tour for screen recording ---------- */
if (isReel) $$('img').forEach((i) => (i.loading = 'eager'));
if (isReel) addEventListener('load', async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)); while (!ready && !stage.classList.contains('no3d')) await wait(60); await wait(3600);
  const go = (y, ms) => new Promise((done) => { const a = scrollY, t0 = performance.now(), f = (t) => { const k = clamp((t - t0) / ms), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({ top: a + (y - a) * e, behavior: 'instant' }); if (k < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
  for (const i of [1, 2, 3, 4]) { await go(scrollFor(i), 1500); await wait(650); }
  await go($('#work').offsetTop - 60, 1400); await wait(500); await go(apart.offsetTop + (apart.offsetHeight - innerHeight) * 0.8, 3000); await wait(400); await go($('#play').offsetTop, 1300); await wait(700); await go($('.shop-tease').offsetTop, 1100); await wait(700); await go($('#notes').offsetTop + $('.say').offsetTop - innerHeight * 0.4, 1200); await wait(1300); await go(fin.offsetTop, 1400); await wait(500); await go(fin.offsetTop + fin.offsetHeight - innerHeight, 2800); await wait(1800); root.classList.add('reel-done');
});
