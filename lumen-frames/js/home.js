import { $, $$, esc, eur, clamp, lerp, ease, easeIO, REDUCE, REEL, FINE, pinProgress, onFrame, kick, reveal, plates, magnetic, icon } from './core.js';
import { FRAMES, STORIES, PRINTS, TESTIMONIALS, PRESS, frame, story, print, src, srcset } from './data.js';
import { createIris } from './iris.js';
import { routeMap, routeGlyph } from './map.js';
import { printCard } from './ui.js';

const root = document.documentElement;

// ---------- intro: the iris opens on an overexposed frame that develops, the title rises, the AF locks ----------
const hero = $('.hero');
const title = $('.hero-title');
$$('.w', title).forEach((w, wi) => { w.innerHTML = [...w.textContent].map((c, i) => `<span class="ch" style="--i:${i + wi * 5}">${c}</span>`).join(''); w.setAttribute('aria-hidden', 'true'); });
const irisSvg = $('.hero-iris');
const iris = createIris(irisSvg, { blades: 9, shade: ['#16161a', '#050506'], edge: 'rgba(236,230,218,.22)' });
const heroImg = $('#hero-img');

function hud(final) {
  const sets = { f: ['f/2', 'f/4', 'f/5.6', 'f/8', 'f/16', 'f/11'], s: ['1/1000', '1/500', '1/250', '1/60', '1/125'], iso: ['ISO 400', 'ISO 200', 'ISO 100'] };
  if (final) return;
  Object.entries(sets).forEach(([k, vals]) => {
    const el = $(`[data-hud="${k}"]`); let i = 0;
    const t = setInterval(() => { el.textContent = vals[i++]; if (i >= vals.length) clearInterval(t); }, 110);
  });
}
function playIntro() {
  if (REDUCE) { iris.set(400); hero.classList.add('played', 'settled'); irisSvg.style.display = 'none'; return Promise.resolve(); }
  hero.classList.add('play');
  hud();
  return new Promise(res => {
    const t0 = performance.now(), D = 1150;
    const step = now => {
      const k = clamp((now - t0) / D), e = easeIO(k);
      iris.set(lerp(1.5, 170, e), lerp(.9, 0, ease(k)));
      if (k < 1) requestAnimationFrame(step); else { irisSvg.style.display = 'none'; res(); }
    };
    iris.set(1.5, .9);
    requestAnimationFrame(step);
    setTimeout(() => hero.classList.add('locked'), 1250);
    setTimeout(() => { hero.classList.add('settled'); res(); }, 2000);
  });
}
iris.set(1.5, .9);
let introDone;
const waitImg = new Promise(r => { if (heroImg.complete && heroImg.naturalWidth) r(); else { heroImg.addEventListener('load', r, { once: true }); heroImg.addEventListener('error', r, { once: true }); setTimeout(r, 1800); } });
introDone = waitImg.then(() => new Promise(r => requestAnimationFrame(r))).then(playIntro);

// parallax + slow drift on the hero photo after the intro
if (!REDUCE) {
  let mx = 0, my = 0, cx = 0, cy = 0;
  if (FINE) hero.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; kick(); });
  const box = $('.hero-img');
  onFrame(() => {
    const y = scrollY;
    if (y > innerHeight * 1.2) return false;
    cx += (mx - cx) * .06; cy += (my - cy) * .06;
    box.style.transform = `translate3d(${(-cx * 14).toFixed(2)}px, ${(y * .28 - cy * 10).toFixed(2)}px, 0)`;
    return Math.abs(mx - cx) > .001 || Math.abs(my - cy) > .001;
  });
}

// ---------- the roll: a 35mm strip that develops as it passes the gate ----------
const ROLL = ['giau', 'caravan', 'higashiyama', 'aurora', 'braies', 'hakone', 'manarola', 'stokksnes', 'shibuya', 'koutoubia', 'sete-cidades', 'wanaka'].map(frame);
const strip = $('[data-strip]');
strip.innerHTML = ROLL.map((f, i) => {
  const n = i + 7, bits = (n * 2654435761 >>> 0).toString(2).padStart(32, '0').slice(0, 14);
  return `<a class="cell" href="work.html?frame=${f.id}" data-af="Open" style="--dev:0">
    <span class="cell-edge t" aria-hidden="true"><span>LUMEN 400</span><span class="dx">${[...bits].map(b => `<i class="${b === '1' ? 'on' : ''}"></i>`).join('')}</span><span>&#9656; ${n}</span></span>
    <span class="cell-img"><img src="${src(f.img, 640, 427)}" alt="" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async"><span class="mask"></span></span>
    <span class="cell-edge b" aria-hidden="true"><span>${n}</span><span>${n}A &#9656;</span><span>${f.exif.film === 'Digital' ? 'LUMEN 400' : esc(f.exif.film.replace('Kodak ', '').toUpperCase())}</span></span>
    <span class="sr-only">${esc(f.title)}, ${esc(f.place)}, ${f.year}. Open in the archive.</span>
  </a>`;
}).join('');
const cells = $$('.cell', strip), cap = $('[data-cap]'), gate = $('.gate');
let capIdx = -1;
function setCap(i) {
  if (i === capIdx) return; capIdx = i;
  const f = ROLL[i], e = f.exif;
  cap.innerHTML = `<span class="edge">Frame ${esc(f.code)}</span><b>${esc(f.title)}</b><span>${esc(f.place)}, ${esc(f.country)}, ${f.year}</span><span class="num">${e.focal}mm, f/${e.aperture}, ${esc(e.shutter)}, ISO ${e.iso}</span>`;
  if (!REDUCE) cap.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.16,1,.3,1)' });
}
setCap(0);
let geo = null;
const measure = () => { const c = cells[0].getBoundingClientRect(); const gap = parseFloat(getComputedStyle(strip).columnGap) || 0; geo = { w: c.width, step: c.width + gap, n: cells.length, vw: innerWidth }; };
addEventListener('resize', () => { geo = null; kick(); });
pinProgress($('#roll'), p => {
  if (!geo) measure();
  const { w, step, n, vw } = geo, gx = vw / 2;
  const start = gx - w * .5 + step * 1.2, end = gx - w * .5 - step * (n - 1) - step * .3;
  const tx = lerp(start, end, p);
  strip.style.transform = `translate3d(${tx.toFixed(1)}px,0,0)`;
  let near = 0, best = 1e9;
  cells.forEach((c, i) => {
    const cxp = tx + i * step + w / 2;
    const dev = REDUCE ? 1 : clamp((gx + w * 1.05 - cxp) / (w * .95));
    c.style.setProperty('--dev', dev.toFixed(3));
    const d = Math.abs(cxp - gx); if (d < best) { best = d; near = i; }
  });
  gate.classList.toggle('hot', best < w * .2);
  setCap(near);
});

// ---------- stories index with a preview that follows the cursor ----------
const list = $('[data-stories]');
const ordered = [...STORIES].sort((a, b) => b.year - a.year || b.days - a.days);
list.innerHTML = ordered.map((s, i) => `<li><a class="st-row" href="story.html?id=${s.id}" data-i="${i}">
  <span class="st-yr num">${s.year}</span>
  <span class="st-t">${esc(s.title)}</span>
  <span class="st-reg">${esc(s.region)}</span>
  <span class="st-stats num">${s.days} days, ${s.km.toLocaleString('en-GB')} km</span>
  ${routeGlyph(s, 110, 48)}
  <span class="st-thumb plate"><img src="${src(frame(s.cover).img, 400, 300)}" alt="" loading="lazy" decoding="async"></span>
</a></li>`).join('');
plates(list);
const prev = $('.st-preview');
prev.innerHTML = ordered.map(s => `<span class="pv"><img src="${src(frame(s.cover).img, 640, 440)}" alt="" loading="lazy" decoding="async"></span>`).join('');
if (FINE && !REDUCE) {
  let x = 0, y = 0, px = 0, py = 0, on = false;
  const pvs = $$('.pv', prev);
  list.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; kick(); });
  list.addEventListener('pointerover', e => {
    const r = e.target.closest('.st-row'); if (!r) return;
    on = true; prev.classList.add('on');
    pvs.forEach((p, i) => p.classList.toggle('on', i === +r.dataset.i));
  });
  list.addEventListener('pointerleave', () => { on = false; prev.classList.remove('on'); });
  onFrame(() => {
    const dx = x - px, dy = y - py;
    px += dx * .14; py += dy * .14;
    prev.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${clamp(dx * .03, -6, 6).toFixed(2)}deg)`;
    return on && (Math.abs(dx) > .3 || Math.abs(dy) > .3);
  });
}

// ---------- exposure: the aperture closes with scroll; shutter compensates; depth of field returns ----------
const expo = $('#exposure');
const expoIris = createIris($('.expo-iris .blades'), { blades: 7, shade: ['#2a2b30', '#121214'], edge: 'rgba(236,230,218,.35)', reach: 260 });
const FN = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16], SH = ['1/4000', '1/2000', '1/1000', '1/500', '1/250', '1/125', '1/60', '1/30'];
const ticks = $('.expo-iris .ticks');
ticks.innerHTML = FN.map((f, i) => { const a = (-150 + i * (300 / 7)) * Math.PI / 180, x = Math.sin(a) * 100, y = -Math.cos(a) * 100; return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" data-t="${i}">${f}</text>`; }).join('');
const fEl = $('[data-fnum]'), sEl = $('[data-shut]'), blur = $('.expo-blur'), states = $$('.expo-states li'), tEls = $$('text', ticks);
let lastStop = -1;
pinProgress(expo, p => {
  const s = clamp((p - .08) / .8) * 7, f = 1.4 * Math.pow(Math.SQRT2, s * (Math.log2(16 / 1.4) * 2 / 7));
  expoIris.set(86 * Math.pow(1.4 / f, .78), -s * .1);
  const stop = Math.round(s);
  if (stop !== lastStop) {
    lastStop = stop;
    fEl.textContent = 'f/' + FN[stop]; sEl.textContent = SH[stop];
    tEls.forEach((t, i) => t.classList.toggle('on', i === stop));
    if (!REDUCE) [fEl, sEl].forEach(el => el.animate([{ transform: 'translateY(-30%)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' }));
  }
  blur.style.opacity = (1 - ease(s / 7)).toFixed(3);
  const st = s < 2.5 ? 0 : s < 5.5 ? 1 : 2;
  states.forEach((li, i) => li.classList.toggle('on', i === st));
});

// ---------- the walk: the route draws itself across a topographic map ----------
const lw = story('the-long-walk');
const map = routeMap($('[data-walkmap]'), lw, { labels: true, inset: (w, h) => w > 920 ? { l: Math.min(.4, 540 / w), r: .04, t: .08, b: .04 } : { l: 0, r: 0, t: .12, b: .34 } });
const kmEl = $('[data-km]'), dayEl = $('[data-day]'), placeEl = $('[data-place]'), shot = $('.walk-shot-in'), shotCap = $('.walk-shot figcaption');
const SHOTS = { 0: 'higashiyama', 1: 'inari', 2: 'yasaka', 5: 'fuji-sakura', 6: 'chureito', 7: 'hakone', 8: 'shibuya' };
let shotKey = null;
function setShot(id) {
  if (id === shotKey) return; shotKey = id;
  const f = frame(id);
  const el = document.createElement('div');
  el.className = 'ws';
  el.innerHTML = `<img src="${src(f.img, 700)}" alt="" decoding="async">`;
  shot.append(el);
  shotCap.textContent = `Frame ${f.code}, ${f.title}`;
  if (!REDUCE) el.animate([{ clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
  const olds = $$('.ws', shot).slice(0, -1);
  setTimeout(() => olds.forEach(o => o.remove()), 720);
}
setShot('higashiyama');
pinProgress($('#walk'), p => {
  const n = lw.stops.length - 1, q = clamp((p - .06) / .82) * n;
  map.setProgress(q);
  const k = Math.min(Math.floor(q), n - 1), fr = q - k, a = lw.stops[k], b = lw.stops[Math.min(k + 1, n)];
  kmEl.textContent = Math.round(lerp(a.km, b.km, fr));
  dayEl.textContent = Math.max(1, Math.round(lerp(a.day, b.day, fr)));
  placeEl.textContent = lw.stops[Math.round(q)].name;
  let key = 'higashiyama'; for (let i = 0; i <= Math.round(q); i++) if (SHOTS[i]) key = SHOTS[i];
  setShot(key);
});

// ---------- the still: cinemascope opens to full frame (CSS scroll timeline, JS fallback) ----------
if (!CSS.supports('animation-timeline: view()') && !REDUCE) {
  const still = $('.still'), img = $('.still-img');
  onFrame(() => {
    const r = still.getBoundingClientRect();
    const k = clamp((innerHeight - r.top) / (innerHeight + r.height * .2));
    img.style.clipPath = `inset(${lerp(22, 0, ease(k)).toFixed(2)}% ${lerp(9, 0, ease(k)).toFixed(2)}%)`;
    return false;
  });
}

// ---------- prints ----------
$('[data-prints]').innerHTML = ['enrosadira', 'caravan', 'aurora-senja', 'higashiyama'].map(id => printCard(print(id), { sizes: '(max-width: 600px) 80vw, (max-width: 1100px) 45vw, 23vw' })).join('');

// ---------- testimonials ----------
const qWrap = $('[data-quotes]');
qWrap.innerHTML = `<div class="q-stage" aria-live="polite"></div><div class="q-ctrl"><span class="q-n num"></span><button class="lb-nav q-prev" type="button" aria-label="Previous testimonial">${icon.left}</button><button class="lb-nav q-next" type="button" aria-label="Next testimonial">${icon.right}</button></div>`;
let qi = 0;
function showQ(i, dir = 1) {
  qi = (i + TESTIMONIALS.length) % TESTIMONIALS.length;
  const t = TESTIMONIALS[qi], stage = $('.q-stage', qWrap);
  const el = document.createElement('figure');
  el.className = 'q';
  el.innerHTML = `<blockquote><p>${esc(t.quote)}</p></blockquote><figcaption><b>${esc(t.name)}</b><span>${esc(t.context)}</span></figcaption>`;
  const old = stage.firstElementChild;
  if (old && !REDUCE) { old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 30}px)` }], { duration: 200, easing: 'cubic-bezier(.55,0,.8,.25)', fill: 'forwards' }).onfinish = () => old.remove(); el.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); }
  else if (old) old.remove();
  stage.append(el);
  $('.q-n', qWrap).textContent = `${qi + 1} of ${TESTIMONIALS.length}`;
}
showQ(0);
$('.q-prev', qWrap).addEventListener('click', () => showQ(qi - 1, -1));
$('.q-next', qWrap).addEventListener('click', () => showQ(qi + 1, 1));
let qsx = null;
qWrap.addEventListener('pointerdown', e => { qsx = e.clientX; });
qWrap.addEventListener('pointerup', e => { if (qsx !== null && Math.abs(e.clientX - qsx) > 60) showQ(qi + (e.clientX < qsx ? 1 : -1), e.clientX < qsx ? 1 : -1); qsx = null; });

// ---------- press ----------
$('[data-press]').innerHTML = PRESS.map(([n, what, y]) => `<li><span class="pn">${esc(n)}</span><span class="pw">${esc(what)}</span><span class="py num">${y}</span></li>`).join('');

reveal();
plates();
magnetic();

// ---------- reel mode: an unattended, eased tour of the signature moments for screen recording ----------
if (REEL) {
  root.style.scrollBehavior = 'auto';
  scrollTo(0, 0);
  const top = el => el.getBoundingClientRect().top + scrollY;
  const pinEnd = el => top(el) + el.offsetHeight - innerHeight;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const glide = (to, ms, fn = easeIO) => new Promise(res => {
    const from = scrollY, t0 = performance.now();
    const step = now => { const k = clamp((now - t0) / ms); scrollTo(0, from + (to - from) * fn(k)); if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  const gentle = t => t < .15 ? (t / .15) ** 2 * .075 : t > .85 ? 1 - ((1 - t) / .15) ** 2 * .075 : .075 + (t - .15) / .7 * .85;
  (async () => {
    await introDone; await wait(900);
    const roll = $('#roll'), ex = $('#exposure'), wk = $('#walk'), still = $('.still');
    await glide(top(roll), 1100);
    await glide(pinEnd(roll), 3800, gentle);
    await glide(top(ex), 1200);
    await glide(pinEnd(ex), 2900, gentle);
    await glide(top(wk), 800);
    await glide(pinEnd(wk), 3000, gentle);
    await glide(top(still) + still.offsetHeight / 2 - innerHeight / 2, 1300);
    root.classList.add('reel-done');
  })();
}
