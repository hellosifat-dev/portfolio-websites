import { $, $$, esc, clamp, smooth, onFrame, kick, onScreen, once, REDUCE, REEL, reelScroll } from './core.js';
import { FILMS, HERO, ph } from './data.js';
import { initSun } from './sun.js';
import { slate } from './slate.js';
import { passes } from './passes.js';
import './end.js';

const root = document.documentElement, sec = $('#reel'), stage = $('.stage'), canvas = $('.gl');
const shots = $$('.shot'), copy = $('.hero-copy'), pull = $('.pull'), counter = $('.count');

shots.forEach((el, i) => {
  const f = HERO[i];
  el.style.setProperty('--wall', f.wall);
  el.innerHTML = `<img class="shot-img" src="${f.frame}" alt="Still from ${esc(f.title)}" loading="lazy">
  <div class="shot-in"><h2>${f.title.split(' ').map((w, k) => `<span class="m"><span style="--i:${k}">${esc(w)}</span></span>`).join(' ')}</h2>
  <div class="shot-meta"><p>${esc(f.logline)}</p><p class="facts"><span>${f.kind}</span><span>${f.year}</span><span>${f.min} min</span><span>${f.ratio}:1</span></p><a class="btn btn-paper" href="film.html?id=${f.id}">See the shots</a></div></div>`;
});
counter.innerHTML = HERO.map((f, i) => `<i data-i="${i}"></i>`).join('');
const dots = $$('i', counter);

let projector = null;
async function boot() {
  if (REDUCE && !REEL) root.classList.add('stacked');
  try {
    const { Projector, PLAN, total } = await import('./projector.js');
    projector = new Projector(canvas, HERO);
    await projector.ready;
    const first = once('open') && !REDUCE && scrollY < innerHeight * .4; if (first) projector.strike(() => root.classList.remove('dark')); else root.classList.remove('dark');
    root.classList.add('lit'); if (first) setTimeout(() => root.classList.remove('dark'), 700);
    if (REDUCE && !REEL) { projector.hold = true; projector.render(0, 0); new ResizeObserver(() => requestAnimationFrame(() => projector.render(0, 0))).observe(canvas); return; }
    const T = total(HERO.length); sec.style.setProperty('--units', T);
    let cur = -1, vis = true, was = 0, lag = 0, odd = false;
    onScreen(sec, v => { vis = v; if (v) kick(); }, '0px');
    onFrame(now => {
      if (!vis) return false;
      const rc = sec.getBoundingClientRect(), target = clamp(-rc.top / (rc.height - innerHeight)) * T;
      cur = cur < 0 ? target : cur + (target - cur) * .12;
      // a slow phone draws the resting reel on every second frame and keeps the rest of its time for the finger
      const gap = now - was; was = now; if (gap < 120) lag += ((gap > 24 ? 1 : 0) - lag) * .05;
      odd = !odd; if (innerWidth < 820 && !REEL && lag > .5 && odd && Math.abs(target - cur) < .002) return true;
      const s = projector.render(now, cur);
      copy.style.setProperty('--o', 1 - smooth(.02, .4, cur)); copy.classList.toggle('off', cur > .42);
      pull.classList.toggle('off', cur > .1);
      shots.forEach((el, i) => el.classList.toggle('on', s.i === i && s.h > .02 && s.h < .9));
      const active = s.i < HERO.length && (s.t > .5) ? s.i : -1;
      dots.forEach((d, i) => d.classList.toggle('on', i === active));
      stage.classList.toggle('over', s.z > .9);
      stage.classList.toggle('pale', s.i >= HERO.length && s.z < .9);
      return true;
    });
    if (REEL) runReel(T, PLAN);
  } catch (e) {
    root.classList.remove('dark'); root.classList.add('no-gl', 'stacked', 'lit');
  }
}

// ---------- what I shoot: three clapperboards ----------
const boards = $$('.board').map(el => slate(el, { onclap: n => { $('.take', el).textContent = n; } }));
if (!REDUCE) { let done = false; onScreen($('.boards'), v => { if (v && !done) { done = true; boards.forEach((b, i) => setTimeout(() => b.clap(false), 260 + i * 210)); } }, '-22% 0px'); }

// ---------- the light table. Without canvas it stays a list of links ----------
const bench = $('#table'); bench.innerHTML = `<ul class="bench-list">${FILMS.map(f => `<li><a href="film.html?id=${f.id}" style="--wall:${f.wall}"><img src="${ph(f.shots[0].img, 600, f.ratio)}" alt="" loading="lazy" style="--r:${f.ratio}"><b>${esc(f.title)}</b></a></li>`).join('')}</ul>`;
onScreen(bench, v => { if (!v || bench.dataset.ok) return; bench.dataset.ok = 1; import('./table.js').then(m => m.table(bench)).catch(() => {}); }, '90% 0px');

// ---------- festival passes ----------
const rail = passes($('#passes')), shake = $('#shake');
shake.addEventListener('click', async () => { rail.gust(Math.random() > .5 ? 1.5 : -1.5); try { if (shake.dataset.on || !('DeviceMotionEvent' in window) || matchMedia('(pointer: fine)').matches) return; shake.dataset.on = 1; if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return; let t = 0; addEventListener('devicemotion', e => { const a = e.acceleration; if (a && Math.abs(a.x || 0) > 7 && performance.now() - t > 260) { t = performance.now(); rail.gust(Math.sign(a.x) * 1.4); } }); } catch { /* the button still works */ } });

// ---------- grade wipe ----------
const wipe = $('#wipe'), wr = $('input', wipe);
wr.addEventListener('input', () => { wipe.style.setProperty('--x', wr.value + '%'); wipe.dataset.used = 1; });
if (!REDUCE) onScreen(wipe, v => { if (v && !wipe.dataset.used) { wipe.dataset.used = 1; wipe.animate([{ '--x': '96%' }, { '--x': '50%' }], { duration: 1400, easing: 'cubic-bezier(.2,.8,.2,1)' }); } }, '-25% 0px');

const sun = initSun();
boot();

async function runReel(T, PLAN) {
  const H = () => sec.offsetHeight - innerHeight, at = u => H() * u / T, seg = PLAN.travel + PLAN.hold;
  await new Promise(r => setTimeout(r, 2200));
  const stops = [0, 1, 2].map(i => [at(PLAN.hero + i * seg + PLAN.travel + PLAN.hold * .45), i ? 2.5 : 2.2, .75]);
  await reelScroll([...stops, [at(T), 2.6, .1], [() => $('.sunlab').offsetTop, 2, .2]]);
  const t0 = performance.now(); await new Promise(r => { const step = now => { const k = clamp((now - t0) / 2200); sun.set(9 + k * 9.4); k < 1 ? requestAnimationFrame(step) : r(); }; requestAnimationFrame(step); });
  await reelScroll([[() => $('.rows').offsetTop + 60, 1.2, 2.4], [() => $('.words').offsetTop, 1.6, 1.4], [() => document.documentElement.scrollHeight, 1.6, 2.4]]);
}
