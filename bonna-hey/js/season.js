import { SEASONS, byId } from './data.js';
import { $, $$, qs, reduce, wear, eyeStrip, fitWord } from './core.js';
import { createStage } from './living.js';
import { createWeather } from './weather.js';
let i = Math.max(0, SEASONS.indexOf(byId(qs.get('s'))));
const stage = createStage($('#stage'), SEASONS, { bands: 7 }), air = createWeather($('#air')), sketch = createStage($('#sketch'), SEASONS, { bands: 5, wind: .6 });
const mega = $('#mega'), plate = $('#plate');
function fill(first) { const s = SEASONS[i]; wear(s); document.title = `${s.name}, ${s.en.toLowerCase()}: Bonna`;
  $('#pbn').textContent = `${s.bn} · ${s.months}`; $('#pname').textContent = `${s.name}, ${s.en.toLowerCase()}`; $('#pline').textContent = s.line; $('#story').textContent = s.story;
  $('#notes').innerHTML = s.notes.map((n) => `<li>${n}</li>`).join(''); $('#count').textContent = `${i + 1} of 6`; $('#buy').href = 'prints.html?p=' + s.id;
  $('.plate-text').classList.toggle('right', s.focus[0] < .4);
  const ul = $('#swatches'); ul.innerHTML = ''; s.swatches.forEach((c) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', 'Copy ' + c); b.innerHTML = `<span>${c}</span>`;
    b.addEventListener('click', () => { navigator.clipboard?.writeText(c).catch(() => {}); $('#copied').textContent = c + ' copied'; }); li.appendChild(b); ul.appendChild(li); });
  mega.innerHTML = ''; const w = document.createElement('span'); w.className = 'word'; [...s.name.toUpperCase()].forEach((ch, k) => { const l = document.createElement('span'); l.className = 'ch'; l.style.setProperty('--i', k); l.innerHTML = `<b>${ch}</b>`; w.appendChild(l); }); mega.appendChild(w);
  fitWord(w, 90, innerWidth < 760 ? 20 : 34); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('in')));
  air.set(s.weather); if (first) { stage ? stage.start(i) : plate.style.background = `url(${s.img}) center/cover`; if (sketch) sketch.start(i).then(() => setSplit(.5)); }
  else { stage && stage.set(i); sketch && sketch.set(i); history.replaceState(null, '', 'season.html?s=' + s.id); }
  $$('#fstrips a').forEach((a, k) => { a.classList.toggle('here', k === i); a.tabIndex = k === i ? -1 : 0; if (k === i) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); }); }
const go = (d) => { i = (i + d + 6) % 6; fill(false); };
$('#prev').addEventListener('click', () => go(-1)); $('#next').addEventListener('click', () => go(1));
addEventListener('keydown', (e) => { if (e.target.closest('[role=slider],input,textarea')) return; if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
plate.addEventListener('pointermove', (e) => { stage && stage.pointer(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); air.pointer(e.clientX, e.clientY - plate.getBoundingClientRect().top); });
let sx = 0; plate.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
plate.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 70) go(d < 0 ? 1 : -1); }, { passive: true });
$('#gust').addEventListener('click', () => { air.gust(12); plate.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
const easel = $('#easel'), brush = $('#brush'); let sp = .5, bd = false;
const setSplit = (v) => { sp = Math.max(.02, Math.min(.98, v)); brush.style.left = sp * 100 + '%'; brush.setAttribute('aria-valuenow', Math.round(sp * 100)); sketch && sketch.split(sp); };
const bm = (e) => { const r = easel.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width); };
easel.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !e.target.closest('.brush')) return; bd = true; easel.setPointerCapture(e.pointerId); bm(e); });
easel.addEventListener('pointermove', (e) => bd && bm(e)); easel.addEventListener('pointerup', () => bd = false); easel.addEventListener('pointercancel', () => bd = false);
brush.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') setSplit(sp - .04); if (e.key === 'ArrowRight') setSplit(sp + .04); });
if (!sketch) easel.classList.add('flat');
const fs = $('#fstrips'); SEASONS.forEach((s, k) => { const a = document.createElement('a'); a.href = 'season.html?s=' + s.id; const im = document.createElement('i'); a.appendChild(im); const t = document.createElement('span'); t.textContent = s.name; a.appendChild(t);
  a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); i = k; fill(false); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }); fs.appendChild(a); eyeStrip(im, s, 1.25); });
fill(true);
