// One case study. The slider in the hero and the one above the drawings are the same value.
import { $, $$, reduced, loop, clamp } from './core.js';
import { CASES, caseById, PAIRS, U } from './data.js';
import { live, MARKS } from './marks.js';
import { MOCKS } from './mocks.js';
import { dpr } from './quality.js';

const k = caseById(new URLSearchParams(location.search).get('id')) || CASES[0], [P, I] = PAIRS[k.pair], nx = CASES[(CASES.indexOf(k) + 1) % CASES.length];
const dark = (h) => parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.6 + parseInt(h.slice(5, 7), 16) * 0.1 < 110;
document.body.className = `case p-${k.pair}${dark(P) ? ' ink-light' : ''}`; document.body.style.setProperty('--q', I); document.body.style.setProperty('--j', P); document.title = `${k.name}: ${k.line} | Otto Lindqvist`; $('meta[name="theme-color"]').content = P; $('meta[name="description"]').content = `${k.name}, ${k.what.toLowerCase()} in ${k.place}. ${k.line} A case study by Otto Lindqvist.`;
$('link[rel="canonical"]').href = `https://otto-lindqvist.sifat.codes/project.html?id=${k.id}`;
$('#c-name').textContent = k.name; $('#c-line').textContent = k.line; $('#c-problem').textContent = k.problem; $('#c-idea').textContent = k.idea; $('#c-rule').textContent = k.rule; $('#c-quote').textContent = k.quote; $('#c-by').textContent = k.by; $('#c-mark').setAttribute('aria-label', `${k.name} logo. It changes with the slider below.`);
$('#c-facts').innerHTML = [['Client', `${k.name}, ${k.what.toLowerCase()}`], ['Place', k.place], ['Year', k.year], ['Made', k.things.join('<br>')], ['Moves with', k.part]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
const im = $('#c-img'); im.src = U(k.photo[0], 1600, 1100); im.alt = k.photo[1];
$('#c-mocks').innerHTML = k.mocks.map((m) => `<li><canvas role="img" aria-label="${MOCKS[m].name} with the ${k.name} logo"></canvas><p>${MOCKS[m].name}</p></li>`).join('');

const hero = live($('#c-mark'), k.id, I, { pad: 0, v: k.v }), S = [$('#c-v'), $('#c-v2')], O = [$('#c-v-o'), $('#c-v2-o')]; let run = false, mocked = k.v, base = 0;
$$('.slide label').forEach((l) => (l.textContent = k.part)); const label = (v) => { S.forEach((s) => { s.setAttribute('aria-valuetext', k.unit(v)); }); O.forEach((o) => (o.textContent = k.unit(v))); };
const set = (v) => { hero.to(v); S.forEach((s) => (s.value = Math.round(v * 100))); label(v); }; S.forEach((s) => s.addEventListener('input', () => { stop(); set(s.value / 100); })); set(k.v);
const play = $('#c-play'), stop = () => { run = false; play.setAttribute('aria-pressed', false); play.textContent = 'Let it run'; }; play.addEventListener('click', () => { if (run) return stop(); run = true; base = Math.asin(clamp(hero.v * 2 - 1, -1, 1)); t00 = now; play.setAttribute('aria-pressed', true); play.textContent = 'Hold it'; }); let now = 0, t00 = 0;
const mk = $('#c-mark'); let drag = false; mk.addEventListener('pointerdown', (e) => { drag = true; if (e.pointerType === 'mouse') mk.setPointerCapture(e.pointerId); }); mk.addEventListener('pointermove', (e) => { if (!drag) return; stop(); const r = mk.getBoundingClientRect(); set(clamp((e.clientX - r.left) / r.width)); }); ['pointerup', 'pointercancel'].forEach((n) => mk.addEventListener(n, () => (drag = false)));
const C = $$('#c-mocks canvas').map((cv, i) => ({ cv, c: cv.getContext('2d'), d: MOCKS[k.mocks[i]].draw, pair: i === 2 ? [I, P] : [P, I] }));
loop($('#main'), (dt, t) => {
  now = t; const tt = reduced ? 0 : t; if (run) { const v = 0.5 + 0.5 * Math.sin(base + (t - t00) * 0.9); set(v); } if (inView(mk)) hero.frame(dt, tt); else hero.frame(dt, tt);
  for (const m of C) { if (!inView(m.cv)) continue; const r = m.cv.getBoundingClientRect(), d = dpr(); if (m.cv.width !== Math.round(r.width * d) || m.cv.height !== Math.round(r.height * d)) { m.cv.width = Math.round(r.width * d); m.cv.height = Math.round(r.height * d); } m.c.setTransform(d, 0, 0, d, 0, 0); m.c.fillStyle = m.pair[0]; m.c.fillRect(0, 0, r.width, r.height); m.d(m.c, r.width, r.height, k, hero.v, tt, m.pair); }
});
function inView(e) { const r = e.getBoundingClientRect(); return r.bottom > -60 && r.top < innerHeight + 60; }
const a = $('#c-next'); a.href = `project.html?id=${nx.id}`; a.classList.add(`p-${nx.pair}`); $('b', a).textContent = `${nx.name}, ${nx.what.toLowerCase()}`; const nm = live($('canvas', a), nx.id, PAIRS[nx.pair][1], { pad: 0, v: 0.4 }); loop(a, (dt, t) => { if (!reduced) nm.to(0.5 + 0.4 * Math.sin(t)); nm.frame(dt, reduced ? 0 : t); });
