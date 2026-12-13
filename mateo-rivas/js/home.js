import { $, $$, esc, clamp, smooth, onFrame, kick, onScreen, REDUCE, REEL, reelScroll, reveal } from './core.js';
import { FILMS, HERO, ph, ratioName } from './data.js';
import { initSun } from './sun.js';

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
    root.classList.add('lit');
    if (REDUCE && !REEL) { projector.hold = true; projector.render(0, 0); new ResizeObserver(() => requestAnimationFrame(() => projector.render(0, 0))).observe(canvas); return; }
    const T = total(HERO.length); sec.style.setProperty('--units', T);
    let cur = -1, vis = true;
    onScreen(sec, v => { vis = v; if (v) kick(); }, '0px');
    onFrame(now => {
      if (!vis) return false;
      const rc = sec.getBoundingClientRect(), target = clamp(-rc.top / (rc.height - innerHeight)) * T;
      cur = cur < 0 ? target : cur + (target - cur) * .12;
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
    root.classList.add('no-gl', 'stacked', 'lit');
  }
}

// ---------- every film in its own shape ----------
const wall = $('#ratio-wall');
wall.innerHTML = FILMS.map(f => `<a href="film.html?id=${f.id}" style="--r:${f.ratio};--wall:${f.wall}"><img src="${ph(f.shots[0].img, 900, f.ratio)}" alt="" loading="lazy"><span><b>${esc(f.title)}</b><em>${f.ratio}:1, ${f.year}</em></span></a>`).join('');
$('#laurels').innerHTML = FILMS.flatMap(f => f.laurels).filter(l => !l.startsWith('Premiere')).slice(0, 10).map(l => { const [a, ...b] = l.split(', '); return `<li><b>${esc(a)}</b><span>${esc(b.join(', '))}</span></li>`; }).join('');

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
  await reelScroll([...stops, [at(T), 2.6, .1], [() => $('.sunlab').offsetTop, 1.6, .2]]);
  const t0 = performance.now(), step = now => { const k = clamp((now - t0) / 2600); sun.set(9 + k * 9.4); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
