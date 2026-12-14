import { SEASONS, JOBS, PRINTS, taka } from './data.js';
import { $, $$, reduce, REEL, wear, eyeStrip, fitWord } from './core.js';
import { createStage } from './living.js';
import { createWeather } from './weather.js';

const year = $('#year'), mega = $('#mega'), cap = $('#cap'), rail = $('#rail');
const stage = createStage($('#stage'), SEASONS, { bands: 7 });
const air = createWeather($('#air'));
if (!stage) document.body.classList.add('no-gl');

const gallery = $('#gallery-list');
SEASONS.forEach((s,i)=>{
  const a=document.createElement('a');
  a.href='season.html?s='+s.id;
  a.innerHTML='<img loading="lazy" alt="" src="'+s.img+'" style="object-position:'+s.focus[0]*100+'% center"><span>0'+(i+1)+' &nbsp; '+s.en+'</span><b lang="bn">'+s.bn+'</b>';
  gallery.append(a);
});
$('.begin').addEventListener('click',e=>{ e.preventDefault(); goStep(1); });
// --- the giant word
function word(txt, bn) { mega.innerHTML = ''; const w = document.createElement('span'); w.className = 'word';
  [...txt].forEach((ch, i) => { const l = document.createElement('span'); l.className = 'ch'; l.style.setProperty('--i', i); const k = document.createElement('b'); k.textContent = ch; l.appendChild(k); w.appendChild(l); });
  mega.appendChild(w); fitWord(w, innerWidth < 760 ? 92 : 88, innerWidth < 760 ? 22 : 38); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('in'))); }
addEventListener('resize', () => { const w = $('.word', mega); if (w) fitWord(w, innerWidth < 760 ? 92 : 88, innerWidth < 760 ? 22 : 38); });

SEASONS.forEach((s, i) => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button';
  b.innerHTML = `<span lang="bn">${s.bn}</span><i></i>`; b.setAttribute('aria-label', `${s.name}, ${s.en}`); b.style.setProperty('--c', s.accent);
  b.addEventListener('click', () => goStep(i + 1)); li.appendChild(b); rail.appendChild(li); });

let step = -1;
function show(n) { if (n === step) return; const prev = step; step = n;
  document.body.dataset.step = n; year.classList.toggle('opened', n > 0);
  if (n === 0) { mega.replaceChildren(); wear(SEASONS[2]); air.set(null);  cap.classList.remove('on'); $$('button', rail).forEach((b) => b.removeAttribute('aria-current')); return; }
  const s = SEASONS[n - 1];  wear(s); cap.classList.toggle('right', s.focus[0] < .4);
  if (stage) stage.set(n - 1, prev <= 0); air.set(s.weather);
  word(s.name.toUpperCase());
  cap.classList.remove('on'); setTimeout(() => { if (step !== n) return; $('.cap-bn', cap).textContent = s.bn + ' · ' + s.months; $('.cap-en', cap).textContent = s.en; $('.cap-line', cap).textContent = s.line;
    $('.btn', cap).href = 'season.html?s=' + s.id; cap.classList.add('on'); }, reduce ? 0 : 260);
  $$('button', rail).forEach((b, i) => i === n - 1 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
const STEPS = SEASONS.length + 1;
function onScroll() { const r = year.getBoundingClientRect(), span = r.height - innerHeight; const p = Math.max(0, Math.min(1, -r.top / span));
  show(Math.min(STEPS - 1, Math.floor(p * STEPS + .0001))); year.style.setProperty('--p', p.toFixed(4)); }
function goStep(n) { const r = year.getBoundingClientRect(), span = r.height - innerHeight; scrollTo({ top: scrollY + r.top + span * ((n + .5) / STEPS), behavior: reduce ? 'auto' : 'smooth' }); }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
if (stage) stage.start(0).then(onScroll); else onScroll();
year.addEventListener('pointermove', (e) => { if (stage) stage.pointer(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); air.pointer(e.clientX, e.clientY); });
let ly = scrollY; addEventListener('scroll', () => { air.gust((scrollY - ly) * .02); ly = scrollY; }, { passive: true });
addEventListener('keydown', (e) => { if (e.target.closest('input,textarea,[role=slider],.rope')) return; const r = year.getBoundingClientRect(); if (r.bottom < innerHeight * .5 || r.top > 0) return;
  if (e.key === 'ArrowRight') goStep(Math.min(STEPS - 1, step + 1)); if (e.key === 'ArrowLeft') goStep(Math.max(0, step - 1)); });

// --- the wheel
const dial = $('#dial'), wcard = $('#wcard'); let ang = 0, vel = 0, sel = -1, dragging = false, spinRaf = 0;
SEASONS.forEach((s, i) => { const w = document.createElement('div'); w.className = 'wedge'; w.style.setProperty('--r', i * 60 + 'deg');
  const im = document.createElement('i'); im.style.backgroundImage = `url(${s.img})`; im.style.backgroundPosition = `${s.focus[0] * 100}% ${s.focus[1] * 100}%`; w.appendChild(im);
  const t = document.createElement('span'); t.lang = 'bn'; t.textContent = s.bn; w.appendChild(t); dial.appendChild(w); });
const hub = document.createElement('b'); hub.className = 'hub'; dial.appendChild(hub);
function pick(i, quiet) { i = ((i % 6) + 6) % 6; if (i === sel) return; sel = i; const s = SEASONS[i];
  $$('.wedge', dial).forEach((w, k) => w.classList.toggle('on', k === i));
  if (!quiet) wear(s);
  $('.wc-bn', wcard).textContent = s.bn; $('.wc-name', wcard).textContent = `${s.name}, ${s.en.toLowerCase()}`; $('.wc-months', wcard).textContent = `${s.months} (${s.greg})`; $('.wc-line', wcard).textContent = s.line;
  $('#wopen').href = 'season.html?s=' + s.id;
  const ul = $('#swatches'); ul.innerHTML = ''; s.swatches.forEach((c) => { const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', 'Copy ' + c);
    b.addEventListener('click', () => { navigator.clipboard?.writeText(c).catch(() => {}); $('#copied').textContent = c + ' copied'; }); li.appendChild(b); ul.appendChild(li); });
  wcard.classList.remove('flip'); void wcard.offsetWidth; wcard.classList.add('flip');
  if (sketch) sketch.set(i); }
const put = () => { dial.style.transform = `rotate(${ang}deg)`; pick(Math.round(-ang / 60), !wheelSeen); };
function spin() { spinRaf = 0; if (dragging) return; const target = Math.round(ang / 60) * 60;
  if (Math.abs(vel) > .25) { ang += vel; vel *= .95; } else { vel = 0; ang += (target - ang) * .16; if (Math.abs(target - ang) < .05) { ang = target; put(); return; } }
  put(); spinRaf = requestAnimationFrame(spin); }
const turnTo = (i) => { vel = 0; const cur = Math.round(-ang / 60); ang += 0; const d = i - cur; const from = ang, to = ang - d * 60; if (reduce) { ang = to; put(); return; }
  const t0 = performance.now(); const go = (t) => { const k = Math.min(1, (t - t0) / 620), e = 1 - Math.pow(1 - k, 3); ang = from + (to - from) * e; put(); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
let wheelSeen = false, pa = 0;
const pang = (e) => { const r = dial.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
dial.addEventListener('pointerdown', (e) => { dragging = true; wheelSeen = true; pa = pang(e); vel = 0; dial.setPointerCapture(e.pointerId); dial.classList.add('grab'); });
dial.addEventListener('pointermove', (e) => { if (!dragging) return; const a = pang(e); let d = a - pa; if (d > 180) d -= 360; if (d < -180) d += 360; pa = a; ang += d; vel = d; put(); });
const drop = () => { if (!dragging) return; dragging = false; dial.classList.remove('grab'); if (!spinRaf) spinRaf = requestAnimationFrame(spin); };
dial.addEventListener('pointerup', drop); dial.addEventListener('pointercancel', drop);
$('#wprev').addEventListener('click', () => { wheelSeen = true; turnTo(sel - 1); }); $('#wnext').addEventListener('click', () => { wheelSeen = true; turnTo(sel + 1); });

// --- pencil to paint
const easel = $('#easel'), brush = $('#brush');
const sketch = createStage($('#sketch'), SEASONS, { bands: 5, wind: .6 });
let sp = .5; const setSplit = (v) => { sp = Math.max(.02, Math.min(.98, v)); brush.style.left = sp * 100 + '%'; brush.setAttribute('aria-valuenow', Math.round(sp * 100)); if (sketch) sketch.split(sp); };
if (sketch) sketch.start(0).then(() => setSplit(.5)); else easel.classList.add('flat');
let bd = false; const bmove = (e) => { const r = easel.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width); };
easel.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !e.target.closest('.brush')) return; bd = true; easel.setPointerCapture(e.pointerId); bmove(e); });
easel.addEventListener('pointermove', (e) => { if (bd) bmove(e); }); easel.addEventListener('pointerup', () => bd = false); easel.addEventListener('pointercancel', () => bd = false);
brush.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') setSplit(sp - .04); if (e.key === 'ArrowRight') setSplit(sp + .04); });
pick(0, true);
new IntersectionObserver((es) => { if (es[0].isIntersecting) { wheelSeen = true; wear(SEASONS[sel]); } }, { threshold: .35 }).observe($('#wheel'));

// --- prints on a line: each one is a pendulum
const pegs = $('#pegs'), rope = $('#rope'); const hung = [];
PRINTS.forEach((p, i) => { const a = document.createElement('a'); a.className = 'hang'; a.href = 'prints.html?p=' + p.id; a.style.setProperty('--sag', Math.sin((i + .5) / PRINTS.length * Math.PI).toFixed(3));
  a.innerHTML = `<span class="peg"></span><span class="peg peg2"></span><span class="sheet"><i></i><em>${p.title}</em><small>${p.left} of ${p.edition} left</small></span>`;
  const im = $('i', a); im.style.backgroundImage = `url(${p.season.img})`; im.style.backgroundPosition = `${p.season.focus[0] * 100}% 50%`;
  pegs.appendChild(a); hung.push({ el: a, a: 0, v: 0, len: 1 + (i % 3) * .12 }); });
let swingRaf = 0, lastX = rope.scrollLeft, lastS = scrollY;
function swing() { swingRaf = 0; let alive = false; for (const h of hung) { h.v += -h.a * .045 / h.len; h.v *= .965; h.a += h.v; if (Math.abs(h.a) > .02 || Math.abs(h.v) > .02) alive = true; h.el.style.setProperty('--a', h.a.toFixed(2) + 'deg'); }
  if (alive) swingRaf = requestAnimationFrame(swing); }
const push = (f, at) => { if (reduce) return; hung.forEach((h, i) => { const k = at == null ? 1 : Math.max(0, 1 - Math.abs(i - at) * .45); h.v += f * k * (.8 + (i % 3) * .2); }); if (!swingRaf) swingRaf = requestAnimationFrame(swing); };
rope.addEventListener('scroll', () => { const d = rope.scrollLeft - lastX; lastX = rope.scrollLeft; push(Math.max(-2.5, Math.min(2.5, d * .06))); }, { passive: true });
addEventListener('scroll', () => { const d = scrollY - lastS; lastS = scrollY; const r = rope.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) push(Math.max(-.8, Math.min(.8, d * .012))); }, { passive: true });
hung.forEach((h, i) => { let px = 0; h.el.addEventListener('pointerenter', (e) => { px = e.clientX; }); h.el.addEventListener('pointermove', (e) => { const d = e.clientX - px; px = e.clientX; if (Math.abs(d) > 1) push(Math.max(-1.6, Math.min(1.6, d * .08)), i); }); });
let rd = false, rx = 0, rs = 0, moved = 0;
rope.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; rd = true; rx = e.clientX; rs = rope.scrollLeft; moved = 0; });
addEventListener('pointermove', (e) => { if (!rd) return; moved = Math.abs(e.clientX - rx); rope.scrollLeft = rs - (e.clientX - rx); });
addEventListener('pointerup', () => { rd = false; });
rope.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
rope.addEventListener('dragstart', (e) => e.preventDefault());

// --- quick estimate
const jobs = $('#jobs'); let job = JOBS[0];
JOBS.forEach((j, i) => { const l = document.createElement('label'); l.className = 'chip'; l.innerHTML = `<input type="radio" name="job" value="${j.id}" ${i ? '' : 'checked'}><span>${j.label}</span>`; jobs.appendChild(l); });
const rush = $('#rush'), RUSH = [['No hurry', 1, 1], ['Within the month', 1.25, .7], ['It was due yesterday', 1.6, .45]];
function est() { job = JOBS.find((j) => j.id === $('input[name=job]:checked').value); const r = RUSH[+rush.value]; $('#rushout').textContent = r[0];
  $('#est').textContent = taka(job.base * r[1]); $('#estd').textContent = Math.max(4, Math.round(job.days * r[2])) + ' working days'; $('#askgo').href = `commission.html?job=${job.id}&rush=${rush.value}`; }
jobs.addEventListener('change', est); rush.addEventListener('input', est); est();
$('.quick').addEventListener('submit', (e) => e.preventDefault());

// --- footer strips open under the pointer
const fs = $('#fstrips'); SEASONS.forEach((s) => { const a = document.createElement('a'); a.href = 'season.html?s=' + s.id; a.tabIndex = -1; const i = document.createElement('i'); a.appendChild(i); const t = document.createElement('span'); t.textContent = s.name; a.appendChild(t); fs.appendChild(a); eyeStrip(i, s, 1.25); });

// --- reel mode: the page plays itself for the camera
if (REEL) { document.documentElement.style.scrollBehavior = 'auto'; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const glide = (to, ms) => new Promise((res) => { const from = scrollY, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, from + (to - from) * e); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  (async () => { await wait(2600); const r = year.getBoundingClientRect(), span = r.height - innerHeight, top = scrollY + r.top;
    for (let n = 1; n < STEPS; n++) { await glide(top + span * ((n + .5) / STEPS), 700); await wait(n === STEPS - 1 ? 2600 : 2100); }
    const w = $('#wheel'); await glide(scrollY + w.getBoundingClientRect().top - 40, 1300); await wait(500); for (const i of [1, 2, 3]) { turnTo(sel + 1); await wait(1100); }
    const e = $('#pencil'); await glide(scrollY + e.getBoundingClientRect().top + 120, 1300); for (let k = 0; k <= 60; k++) { setSplit(.5 + .42 * Math.sin(k / 60 * Math.PI * 2)); await wait(40); }
    await glide(scrollY + $('#line').getBoundingClientRect().top - 20, 1300); push(2.2); await wait(1800); await glide(0, 1600); })(); }
