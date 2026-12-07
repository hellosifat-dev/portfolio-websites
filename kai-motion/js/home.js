// Home page: renders content from data.js, runs the intro, the pinned reel, the kinetic manifesto,
// the full-speed player and ?reel mode (an unattended run-through for screen recording).
import { projects, services, testimonials, clients, stats, reelShots, euro } from './data.js';
import { boot, reduce, isReel, playKinetic, splitKinetic, scrollScene, clamp, lerp, ease, shapeHTML } from './site.js';
import { cardHTML, bindTilt } from './cards.js';
import { createReel, shotAt, timecode, REEL_T } from './reel.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---------------------------------------------------------------- content */
$('#featGrid').innerHTML = projects.filter((p) => p.featured).map((p) => cardHTML(p)).join('');
$('#numList').innerHTML = stats.map((s) => `<li><span class="num-big"><span data-count="${s.n}">${s.n}</span>${s.unit}</span><p>${esc(s.label)}</p></li>`).join('');
$('#svcList').innerHTML = services.map((s) => {
  const shape = { orb: { t: 'orb', c: 'tangerine' }, ring: { t: 'ring', c: 'cobalt', tilt: 0 }, blob: { t: 'blob', c: 'bubble' }, capsule: { t: 'capsule', c: 'butter' } }[s.shape];
  return `<li><div class="svc-ico" aria-hidden="true">${shapeHTML({ ...shape, x: 50, y: 50, w: shape.t === 'capsule' ? 110 : 100 })}</div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><div class="svc-when">${s.weeks}<span>from ${euro(s.from)}</span></div></li>`;
}).join('');
$('#voiceGrid').innerHTML = testimonials.map((t) => `<figure class="voice">
  <blockquote>${esc(t.text)}</blockquote>
  <figcaption>
    <div class="voice-who"><span class="voice-av" aria-hidden="true">${t.name.split(' ').map((w) => w[0]).join('')}</span><p><strong>${esc(t.name)}</strong>${esc(t.role)}, ${esc(t.company)}</p></div>
    <p class="voice-ctx"><span>${esc(t.context)}</span><a class="link" href="project.html?id=${t.id}">Read the case</a></p>
  </figcaption></figure>`).join('');
const ul = `<ul>${clients.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;
$('#marquee').innerHTML = ul + ul;
$('#clientList').textContent = 'Clients include ' + clients.join(', ') + '.';
$('.voice-grid').classList.add('rise');

boot();
bindTilt();

// pause the marquee off-screen
new IntersectionObserver(([en]) => $('.clients').style.setProperty('--mq', en.isIntersecting ? 'running' : 'paused')).observe($('.clients'));

/* ---------------------------------------------------------------- hero */
const hero = $('.hero');
const title = $('#heroTitle');
let heroCtl = null;
const fallbackShapes = [
  { t: 'orb', c: 'tangerine', x: 66, y: 32, w: 19, a: 'float' },
  { t: 'ring', c: 'chrome', x: 66, y: 34, w: 40, tilt: 68, a: 'spin' },
  { t: 'capsule', c: 'bubble', x: 15, y: 64, w: 17, r: -24, a: 'float', d: -1.5 },
  { t: 'squiggle', c: 'butter', x: 42, y: 24, w: 20, a: 'wobble' },
  { t: 'bead', c: 'cobalt', x: 41, y: 55, w: 4.4, a: 'bob' },
  { t: 'bead', c: 'butter', x: 55, y: 80, w: 4.6, a: 'bob', d: -1 },
];
async function startHero() {
  const delay = isReel ? 250 : 120;
  try {
    const { createHero } = await import('./hero3d.js');
    heroCtl = createHero($('.hero-gl'), hero, { reduce });
  } catch (e) { heroCtl = null; }
  if (!heroCtl) {
    hero.classList.add('no-gl');
    $('.hero-fallback').innerHTML = fallbackShapes.map(shapeHTML).join('');
  }
  // the wordmark drops in letter by letter while the shapes assemble
  setTimeout(() => {
    playKinetic(title, 0);
    heroCtl?.start();
  }, delay);
}
splitKinetic(title);
startHero();

// JS fallback for the hero scroll-away when scroll timelines are missing
if (!CSS.supports('animation-timeline: scroll()') && !reduce) {
  const set = () => hero.style.setProperty('--hp', clamp(scrollY / hero.offsetHeight).toFixed(3));
  addEventListener('scroll', set, { passive: true });
}

/* ---------------------------------------------------------------- reel: scroll-scrubbed canvas */
const reelSec = $('#reel');
const reel = createReel($('.reel-canvas'));
const segs = $('.reel-segs');
const frame = $('.reel-frame');
segs.innerHTML = reelShots.map((s) => `<li><b style="--f:0"></b><span>${esc(s.title)}</span></li>`).join('');
const segBars = [...segs.querySelectorAll('b')], segLis = [...segs.children];
const ui = { count: $('.reel-count'), name: $('.reel-name'), note: $('.reel-note'), tc: $('.reel-tc') };
let lastShot = -1;
function updateReelUI(t) {
  const { i, lt, shot } = shotAt(t);
  ui.tc.textContent = timecode(t);
  if (i !== lastShot) {
    lastShot = i;
    ui.count.textContent = `Shot ${i + 1} of ${reelShots.length}`;
    ui.name.textContent = shot.title;
    ui.note.textContent = shot.note;
    if (!reduce) { ui.name.classList.remove('swap'); void ui.name.offsetWidth; ui.name.classList.add('swap'); }
  }
  segBars.forEach((b, k) => b.style.setProperty('--f', k < i ? 1 : k === i ? (lt / shot.dur).toFixed(3) : 0));
  segLis.forEach((l, k) => l.classList.toggle('on', k === i));
  frame.classList.toggle('is-light', !!shot.light);
}
if (reduce) {
  // a still frame from the first shot; nothing plays by itself
  const t = 2.4;
  requestAnimationFrame(() => { reel.draw(t); updateReelUI(t); });
  document.fonts?.ready.then(() => reel.draw(t));
} else {
  scrollScene(reelSec, (p) => {
    const t = Math.min(REEL_T - 0.5, p * REEL_T); // stop before the wrap wipe back to shot 1
    reel.draw(t);
    updateReelUI(t);
  }, { smooth: 0.12 });
  document.fonts?.ready.then(() => reel.draw(0.001));
}

/* ---------------------------------------------------------------- manifesto: kinetic type pinned to scroll */
const mf = $('.mf');
const words = [...mf.querySelectorAll('.mf-word')];
words.forEach((w) => {
  const letters = w.querySelector('.mf-letters');
  const chars = splitKinetic(letters);
  w.style.setProperty('--n', chars.length);
});
const ball = $('.mf-ball'), ballI = ball.querySelector('i');
if (!reduce) {
  mf.classList.add('is-live');
  const starts = [0.04, 0.3, 0.56], len = 0.26;
  let pts = [];
  const measure = () => {
    const box = $('.mf-sticky').getBoundingClientRect();
    const b = ball.offsetWidth;
    pts = words.map((w) => {
      const r = w.querySelector('.mf-letters').getBoundingClientRect();
      return { x: r.left - box.left + r.width * 0.5 - b / 2, y: r.top - box.top - b * 0.92 + r.height * 0.12 };
    });
    pts.unshift({ x: -b * 2, y: -b * 3 });
    pts.push({ x: box.width + b, y: box.height * 0.2 });
  };
  measure();
  addEventListener('resize', measure);
  const keys = [0.0, starts[0] + 0.1, starts[1] + 0.1, starts[2] + 0.12, 0.98];
  scrollScene(mf, (p) => {
    words.forEach((w, k) => w.style.setProperty('--wp', clamp((p - starts[k]) / len).toFixed(4)));
    // the ball arcs from word to word and squashes on each landing
    let k = 0;
    while (k < keys.length - 2 && p > keys[k + 1]) k++;
    const a = pts[k], b = pts[k + 1];
    if (!a || !b) return;
    const u2 = clamp((p - keys[k]) / (keys[k + 1] - keys[k]));
    const x = lerp(a.x, b.x, u2);
    const arc = Math.sin(Math.PI * u2) * Math.min(220, innerHeight * 0.24);
    const y = lerp(a.y, b.y, ease.inOut(u2)) - arc;
    const since = (p - keys[k]) / 0.025;
    const land = k > 0 && since < 1 ? (1 - since) : 0;
    const vel = Math.abs(Math.cos(Math.PI * u2));
    const sq = land * 0.42;
    const st = (1 - land) * vel * 0.18;
    ball.style.opacity = p > 0.005 && p < 0.985 ? 1 : 0;
    ball.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    ballI.style.transform = `scale(${(1 + sq - st * 0.6).toFixed(3)}, ${(1 - sq + st).toFixed(3)})`;
  }, { smooth: 0.16 });
}

/* ---------------------------------------------------------------- player: the reel at full speed */
const dlg = $('#player');
const pReel = createReel($('.player-canvas'));
const pPlay = $('.player-play'), pScrub = $('#scrub'), pTc = $('.player-tc'), pShot = $('.player-shot');
pScrub.max = REEL_T;
let pt = 0, playing = !reduce, praf = 0, plast = 0;
const fmt = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function pRender() {
  const { shot } = pReel.draw(pt);
  pScrub.value = pt;
  pTc.textContent = `${fmt(pt)} / ${fmt(REEL_T)}`;
  if (pShot.textContent !== shot.title) pShot.textContent = shot.title;
}
function pLoop(now) {
  if (playing) pt = (pt + Math.min(0.05, (now - (plast || now)) / 1000)) % REEL_T;
  plast = now;
  pRender();
  praf = dlg.open && playing ? requestAnimationFrame(pLoop) : 0;
}
function setPlaying(on) {
  playing = on;
  pPlay.classList.toggle('paused', !on);
  pPlay.setAttribute('aria-label', on ? 'Pause' : 'Play');
  plast = 0;
  if (on && !praf) praf = requestAnimationFrame(pLoop);
}
pPlay.addEventListener('click', () => setPlaying(!playing));
pScrub.addEventListener('input', () => { pt = +pScrub.value; pRender(); });
function openPlayer() {
  dlg.showModal();
  pReel.resize();
  setPlaying(!reduce);
  pRender();
}
function closePlayer() {
  if (reduce) { dlg.close(); return; }
  dlg.classList.add('closing');
  setTimeout(() => { dlg.classList.remove('closing'); dlg.close(); }, 200);
}
document.querySelectorAll('[data-open-player]').forEach((b) => b.addEventListener('click', openPlayer));
dlg.querySelector('[data-close]').addEventListener('click', closePlayer);
dlg.addEventListener('cancel', (e) => { e.preventDefault(); closePlayer(); });
dlg.addEventListener('click', (e) => { if (e.target === dlg) closePlayer(); });
dlg.addEventListener('close', () => { playing = false; cancelAnimationFrame(praf); praf = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden && dlg.open) setPlaying(false); });

/* ---------------------------------------------------------------- ?reel: unattended run-through for screen recording */
if (isReel && !reduce) {
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  const feat = $('#work');
  const at = (el, f) => el.offsetTop + (el.offsetHeight - innerHeight) * f;
  const plan = () => [
    [0, 0],
    [3.3, 0],
    [9.5, at(reelSec, 0.84)],
    [9.8, at(reelSec, 0.84)],
    [12.9, at(mf, 0.9)],
    [13.3, at(mf, 0.9)],
    [15.3, feat.offsetTop - 40],
  ];
  const run = () => {
    const keys = plan();
    const t0 = performance.now();
    const step = (now) => {
      const t = (now - t0) / 1000;
      let k = 0;
      while (k < keys.length - 2 && t > keys[k + 1][0]) k++;
      const [ta, ya] = keys[k], [tb, yb] = keys[k + 1];
      const u = clamp((t - ta) / Math.max(0.001, tb - ta));
      scrollTo(0, Math.round(lerp(ya, yb, ease.inOut(u))));
      if (t < keys[keys.length - 1][0] + 0.9) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(run, 50));
}
