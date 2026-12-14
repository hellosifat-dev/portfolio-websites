// One picture: the layers can be pulled apart, turned, and switched off one by one.
import { $, artImg, esc, reduced, clamp, toast, watch } from './core.js';
import { WORKS, workById, CATS } from './data.js';
import { SCENES, layerSheets } from './scenes.js';
import { sheetsOf } from './layers.js';

const id = new URLSearchParams(location.search).get('id'), w = workById(id) || WORKS[0], i = WORKS.indexOf(w), s = SCENES[w.id];
document.title = `${w.title} | Noor Rahman`; document.documentElement.style.setProperty('--bg', s.bg);
const [lr, lg, lb] = [1, 3, 5].map((n) => parseInt(s.bg.slice(n, n + 2), 16)); if (lr * 0.3 + lg * 0.59 + lb * 0.11 < 90) document.body.classList.add('on-dark');
$('#title').textContent = w.title; $('#intro').textContent = w.intro;
$('#facts').innerHTML = [['Client', w.client], ['Kind', CATS[w.cat]], ['Year', w.year], ['Format', w.size], ['Pieces of paper', w.pieces], ['Hours at the desk', w.hours]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
$('#story').innerHTML = w.story.map((p) => `<p>${esc(p)}</p>`).join('');
if (w.quote) $('#quote').innerHTML = `<blockquote>${esc(w.quote[0])}</blockquote><figcaption>${esc(w.quote[1])}</figcaption>`; else $('#quote').remove();

/* ---------- the stack ---------- */
const view = $('#view'), deck = $('#deck'), range = $('#pull'), small = innerWidth < 720; view.style.viewTransitionName = `art-${w.id}`;
deck.innerHTML = `<img class="poster" src="art/${w.id}.webp" width="1200" height="825" alt="${esc(w.alt)}">`;
let sheets = [], open = 0, want = 0, rx = 0, ry = 0, tx = 0, ty = 0, raf = 0;
const pose = () => { const sp = small ? 46 : 92; deck.style.transform = `rotateX(${(open * 22 + rx).toFixed(2)}deg) rotateY(${(open * -36 + ry).toFixed(2)}deg) scale(${1 - open * 0.26})`; sheets.forEach((e, k) => (e.style.transform = `translateZ(${((k - 2.5) * sp * open).toFixed(1)}px)`)); };
const tick = () => { raf = 0; const k = reduced ? 1 : 0.14; open += (want - open) * k; rx += (tx - rx) * k; ry += (ty - ry) * k; pose(); if (Math.abs(want - open) + Math.abs(tx - rx) / 20 + Math.abs(ty - ry) / 20 > 0.002) raf = requestAnimationFrame(tick); };
const go = () => { raf ||= requestAnimationFrame(tick); };
const label = () => { range.setAttribute('aria-valuetext', range.value < 4 ? 'Flat' : `${range.value} percent apart`); $('#flat').setAttribute('aria-pressed', range.value < 4); $('#apart').setAttribute('aria-pressed', range.value > 60); };
range.addEventListener('input', () => { want = range.value / 100; label(); go(); });
$('#flat').addEventListener('click', () => { range.value = 0; want = 0; tx = ty = 0; label(); go(); }); $('#apart').addEventListener('click', () => { range.value = 100; want = 1; label(); go(); });
let drag = null;
view.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, tx, ty]; if (e.pointerType === 'mouse') view.setPointerCapture(e.pointerId); });
view.addEventListener('pointermove', (e) => { if (drag) { ty = clamp(drag[3] + (e.clientX - drag[0]) * 0.22, -50, 80); tx = clamp(drag[2] - (e.clientY - drag[1]) * 0.12, -34, 30); go(); } else if (!reduced && e.pointerType === 'mouse' && want < 0.05) { const r = view.getBoundingClientRect(); ty = ((e.clientX - r.left) / r.width - 0.5) * 8; tx = -((e.clientY - r.top) / r.height - 0.5) * 6; go(); } });
['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => view.addEventListener(n, () => (drag = null)));

const type = Promise.race([document.fonts.load('800 40px "Baloo Da 2"', 'Aam একদিন'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
type.then(async () => {
  sheets = (small ? await sheetsOf(w.id) : layerSheets(w.id, 1300)).map((cv, k) => { const e = document.createElement('div'); e.className = 'sheet'; e.append(cv); e.dataset.k = k; return e; });
  deck.append(...sheets); $('.poster', deck).classList.add('sr'); pose();
  if (!reduced) { want = 1; range.value = 100; label(); setTimeout(go, 250); }
});
$('#sheets').innerHTML = w.layers.map((l, k) => `<li><label><input type="checkbox" checked data-k="${k + 1}"><span>${esc(l)}</span></label></li>`).reverse().join('');
$('#sheets').addEventListener('change', (e) => sheets[e.target.dataset.k]?.classList.toggle('off', !e.target.checked));
$('#sheets').addEventListener('pointerover', (e) => { const k = e.target.closest('li')?.querySelector('input').dataset.k; sheets.forEach((x, j) => x.classList.toggle('dim', !!k && j > 0 && j !== Number(k) && open > 0.3)); });
$('#sheets').addEventListener('pointerleave', () => sheets.forEach((x) => x.classList.remove('dim')));

/* ---------- papers used ---------- */
const cols = [...new Set([s.bg, s.ground, s.ground2, ...{ dawn: ['#ff7f93', '#ffb75e', '#f2788f', '#0f6f78', '#138a63'], morning: ['#ef3f74', '#ffb620', '#86d3b3', '#2a7fc9', '#138a63'], noon: ['#3fb3cf', '#36a864', '#ef3f74', '#ff7a2f', '#0b6150'], dusk: ['#8a2f86', '#ff8046', '#ffb437', '#5b2a7c', '#138a63'], night: ['#4648b4', '#7a4fb4', '#ffdc62', '#fff1d6', '#14606e'], monsoon: ['#8fb6dc', '#ef3f74', '#ffdc62', '#138a63', '#fffaf1'], tea: ['#b98bcb', '#ef3f74', '#2fa56b', '#b6cf3f', '#4f9f9a'], ilish: ['#ffdc62', '#1f3f8f', '#cfe3ee', '#138a63', '#ff8fa6'], train: ['#ff9f45', '#ef6f4a', '#138a63', '#4fbcc4', '#c9503f'], rooftop: ['#ffd067', '#a5478c', '#1d1b4c', '#4fbcc4', '#ff7a2f'], mango: ['#ffb620', '#ff7a2f', '#ffdc62', '#0b6150', '#ef3f74'], library: ['#8f7bdc', '#ef3f74', '#0f6f78', '#4a9ad8', '#3aa58a'] }[w.id]].filter(Boolean))].slice(0, 7);
$('#papers').innerHTML = cols.map((c) => `<li><button type="button" data-c="${c}" style="--c:${c}"><span class="sw"></span>${c}</button></li>`).join('');
$('#papers').addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; try { await navigator.clipboard.writeText(b.dataset.c); toast(`${b.dataset.c} copied`); } catch { toast(`The colour is ${b.dataset.c}`); } });

/* ---------- onwards ---------- */
$('#buy').href = `shop.html?print=${w.id}`;
const more = [WORKS[(i + WORKS.length - 1) % WORKS.length], WORKS[(i + 1) % WORKS.length]];
$('#more').innerHTML = more.map((m, k) => `<a class="card" rel="${k ? 'next' : 'prev'}" href="project.html?id=${m.id}" style="--bg:${SCENES[m.id].bg}"><span class="pic">${artImg(m.id, m.alt)}</span><span class="cap"><strong>${esc(m.title)}</strong><span>${k ? 'Next picture' : 'Previous picture'}</span></span></a>`).join('');
watch();
