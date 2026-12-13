// Home: the pop-up book driven by scroll, the picture that comes apart, the playground and reel mode.
import { $, $$, reduced, isReel, clamp, tilt, artImg, watch, esc, store } from './core.js';
import { CHAPTERS, WORKS, workById, CATS } from './data.js';
import { SCENES, layerSheets } from './scenes.js';
import { Desk, STARTS } from './desk.js';

const stage = $('#stage'), story = $('#story'), canvas = $('#book'), root = document.documentElement;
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
function sky(d) { const i = Math.min(3, Math.floor(d)), t = ease(clamp((d - i - 0.2) / 0.6)); stage.style.backgroundColor = `rgb(${BG[i].map((v, k) => Math.round(v + (BG[i + 1][k] - v) * t))})`; root.classList.toggle('night', Math.round(d) > 2); root.style.setProperty('--fg', INK[CHAPTERS[Math.round(d)].id][0]); stage.classList.toggle('dark', Math.round(d) > 2); }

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
    book.build(() => { ready = true; openAt = performance.now(); if (reduced || scrollY > 200) opened = 1; stage.classList.add('ready'); });
  }
  requestAnimationFrame(loop);
}
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(stage);
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; requestAnimationFrame(loop); if (document.hidden || !visible) return;
  const to = pageAt(progress()); d = reduced ? Math.round(to) : d + (to - d) * (1 - Math.exp(-dt * 6)); if (Math.abs(to - d) < 0.0005) d = to;
  sky(d); setChapter(Math.round(d)); story.style.setProperty('--p', progress());
  if (book && ready) { if (opened < 1) opened = clamp((now - openAt - 450) / 1900); book.render(ease(opened) + d, dt); }
}
start();

/* ---------- past the book the header becomes a paper strip that steps aside while you read ---------- */
const head = $('.head'); let lastY = scrollY;
addEventListener('scroll', () => { const y = scrollY, past = y > story.offsetTop + story.offsetHeight - 120; head.classList.toggle('strip', past); head.classList.toggle('away', past && y > lastY + 1 && !document.body.classList.contains('menu-open')); lastY = y; }, { passive: true });

/* ---------- selected work ---------- */
$('#picks').innerHTML = ['monsoon', 'library', 'rooftop', 'ilish', 'train', 'noon', 'mango'].map((id) => { const w = workById(id); return `<li><a class="card" href="project.html?id=${id}" style="--bg:${SCENES[id].bg}"><span class="pic" style="view-transition-name:art-${id}">${artImg(id, w.alt)}</span><span class="cap"><strong>${esc(w.title)}</strong><span>${CATS[w.cat]}, ${w.year}</span></span></a></li>`; }).join('');
tilt($$('#picks .card'));

/* ---------- one picture, pulled apart by scroll ---------- */
const apart = $('#apart'), deck = $('#deck'), steps = $$('#sheets li');
const sheets = []; let near = false;
new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); layerSheets('rooftop', small ? 720 : 1200).forEach((cv) => { const s = document.createElement('div'); s.className = 'sheet'; s.append(cv); deck.append(s); sheets.push(s); }); pull(); }, { rootMargin: '900px' }).observe(apart);
new IntersectionObserver(([e]) => (near = e.isIntersecting)).observe(apart);
let shownPull = -1;
function pull() {
  const r = apart.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)); if (p === shownPull) return; shownPull = p;
  const open = ease(clamp(p / 0.32)) * (1 - ease(clamp((p - 0.84) / 0.16))), n = p < 0.06 ? -1 : Math.min(4, Math.floor(((p - 0.1) / 0.74) * 5));
  deck.style.transform = `rotateX(${open * (small ? 12 : 14)}deg) rotateY(${open * (small ? -44 : -42)}deg) scale(${1 - open * (small ? 0.34 : 0.3)})`;
  sheets.forEach((s, i) => { s.style.transform = `translateZ(${open * (i - 2.2) * (small ? 66 : 120)}px)`; s.classList.toggle('dim', open > 0.5 && i > n + 1); }); steps.forEach((s, i) => s.classList.toggle('on', i === n || (p > 0.84 && i < 5)));
}
addEventListener('scroll', () => near && requestAnimationFrame(pull), { passive: true });

/* ---------- playground ---------- */
const desk = new Desk($('#desk'), { sky: 'dusk', items: [] }); desk.load(STARTS.wild);
$('#desk-skies').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#desk-skies button').forEach((x) => x.setAttribute('aria-pressed', x === b)); desk.load(STARTS[b.dataset.s]); });
$('#desk-go').addEventListener('click', () => store.set('noor-scene', { sky: desk.sky, items: desk.items }));

/* ---------- wall of prints ---------- */
$('#wall').innerHTML = [['dawn', '#1d1b4c'], ['mango', '#fffaf1'], ['night', '#ef3f74'], ['tea', '#b98552']].map(([id, f], i) => `<li style="--f:${f};--sw:${[-1.6, 1.2, -0.8, 1.7][i]}deg"><a href="shop.html?print=${id}"><span class="frame">${artImg(id, `Framed print: ${workById(id).title}`)}</span><strong>${esc(workById(id).title)}</strong><span>from ৳1,400</span></a></li>`).join('');
$('#pieces').textContent = WORKS.reduce((s, w) => s + w.pieces, 0).toLocaleString('en-US');
watch();

/* ---------- reel mode: an unattended tour for screen recording ---------- */
if (isReel) $$('img').forEach((i) => (i.loading = 'eager'));
if (isReel) addEventListener('load', async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)); while (!ready && !stage.classList.contains('no3d')) await wait(60); await wait(3600);
  const go = (y, ms) => new Promise((done) => { const a = scrollY, t0 = performance.now(), f = (t) => { const k = clamp((t - t0) / ms), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({ top: a + (y - a) * e, behavior: 'instant' }); if (k < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
  for (const i of [1, 2, 3, 4]) { await go(scrollFor(i), 1500); await wait(650); }
  await go($('#work').offsetTop - 60, 1400); await wait(500); await go(apart.offsetTop + (apart.offsetHeight - innerHeight) * 0.8, 3000); await wait(400); await go($('#play').offsetTop, 1300); root.classList.add('reel-done');
});
