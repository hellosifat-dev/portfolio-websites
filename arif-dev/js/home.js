import { $, $$, still, reel, fine, clamp, lerp, ease, esc, pin, onReveal, revealAll, interactive, highlight, cover, split } from './core.js';
import { projects, featured, trace, stackLayers, experience, oss, testimonials, process } from './data.js';
import { archSVG, gitlog, heatmap } from './graphics.js';

const mobile = () => innerWidth < 1024;
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));

/* ============ content rendered from data ============ */
$('#rail-track').innerHTML = featured.map((id, i) => {
  const p = byId[id], m = p.metrics[0];
  return `<article class="rcard" data-i="${i}">
    ${cover(p).replace('class="cover', `style="view-transition-name:v-${p.id}" class="cover`)}
    <div class="rcard-body">
      <span class="yr">${p.year}, ${esc(p.sector.toLowerCase())}, ${esc(p.kind.toLowerCase())}</span>
      <h3 style="view-transition-name:t-${p.id}">${esc(p.name)}</h3>
      <p>${esc(p.summary)}</p>
      <div class="big-metric"><b>${m.pre || ''}${m.dec ? m.to.toFixed(m.dec) : m.to.toLocaleString('en-US')}${m.suf || ''}</b><span>${esc(m.label)}</span></div>
      <a class="go" href="project.html?id=${p.id}" aria-label="Read the ${esc(p.name)} case study">Read the case study <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 9h10M10 5l4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </div>
  </article>`;
}).join('');

$('#quotes').innerHTML = testimonials.map((t) => `<figure class="q">
  <blockquote>${esc(t.text)}</blockquote>
  <figcaption><span class="av" aria-hidden="true">${t.name.replace('Dr ', '').split(' ').map((w) => w[0]).slice(0, 2).join('')}</span><div><cite>${esc(t.name)}</cite><span>${esc(t.role)}</span></div></figcaption>
  <a class="ctx" href="project.html?id=${t.project}">${esc(t.context)}, read the case study</a>
</figure>`).join('');

$('#proc').innerHTML = process.map((s, i) => `<li><span class="num" aria-hidden="true">${i + 1}</span><h3 class="h3">${esc(s.t)}</h3><p>${esc(s.d)}</p><p class="when">${esc(s.when)}</p></li>`).join('');

$('#gitlog').innerHTML = gitlog(experience, oss);
heatmap($('#heat'));

/* ============ intro: build log, decoded headline, editor ============ */
const logLines = [
  '<span class="m">$</span> <span class="f">arif build</span> --prod',
  '<span class="m">›</span> resolving 214 modules',
  '<span class="m">›</span> compiling api       <span class="m">go 1.23</span>   <span class="s">✓</span> <span class="n">0.41s</span>',
  '<span class="m">›</span> compiling web       <span class="m">ts 5.6</span>    <span class="s">✓</span> <span class="n">0.87s</span>',
  '<span class="m">›</span> running tests       <span class="m">214</span>       <span class="s">✓ all green</span>',
  '<span class="m">›</span> bundle              <span class="n">38 kB</span> gzipped',
  '<span class="m">›</span> deploy eu-west-1    <span class="m">canary 5%</span> <span class="s">✓</span> <span class="n">38s</span>',
  '<span class="m">›</span> p95 after deploy    <span class="n">112 ms</span>',
  '<span class="s">✓ built and shipped in 1.84s</span>',
];
const codeSrc = `// the short version
import { ship } from "@arif/core";

export const arif = {
  role: "full-stack engineer",
  based: "Lisbon, UTC+0",
  stack: ["TypeScript", "Go", "Postgres"],
  cares: "p95 latency, clear docs",
  shipped: 42,
  available: new Date("2027-01-04"),
};

await ship(arif, { tests: "green" });`;
const codeLines = highlight(codeSrc, 'ts');
const logEl = $('#log'), codeEl = $('#code');
const logHTML = (n) => logLines.slice(0, n).map((l) => `<div class="cl">${l}</div>`).join('');
const codeHTML = (n) => codeLines.slice(0, n).map((l, i) => `<div class="cl${i === 6 ? ' hl' : ''}"><span class="no">${i + 1}</span>${l}</div>`).join('');

function showTab(id) {
  $$('.ttab').forEach((t) => t.classList.toggle('on', t.dataset.tab === id));
  $$('.pane').forEach((p) => { p.hidden = p.dataset.pane !== id; });
}

// headline: words in masks, characters decode from glyph noise
const h1 = $('#hero-h .h1-v');
const finalText = h1.textContent;
h1.innerHTML = finalText.split(' ').map((w) => `<span class="ln"><span>${[...w].map((c) => `<span class="ch">${esc(c)}</span>`).join('')}</span></span>`).join(' ');
h1.classList.add('split');
h1.dataset.splitDone = '1';
h1.dataset.manual = '1';
const chars = $$('.ch', h1).map((el, i) => ({ el, c: el.textContent, i }));
function lineIndex() {
  let line = -1, top = null;
  $$('.ln', h1).forEach((w) => { const t = Math.round(w.offsetTop); if (top === null || Math.abs(t - top) > 4) { line++; top = t; } w.style.setProperty('--l', line); });
}
lineIndex();

const frame = $('.term-frame');
function sizeFrame() {
  const r = frame.getBoundingClientRect();
  $$('rect', frame).forEach((rc) => { rc.setAttribute('width', Math.max(0, r.width - 1)); rc.setAttribute('height', Math.max(0, r.height - 1)); });
}
sizeFrame();
addEventListener('resize', () => { sizeFrame(); });

const hide = $$('.intro-hide');
const floats = [$('.f-lat'), $('.f-dep')];
function finishIntro() {
  hide.forEach((e) => e.classList.add('intro-show'));
  floats.forEach((f) => { f.style.opacity = 1; });
  h1.classList.add('in');
  chars.forEach((ch) => { ch.el.textContent = ch.c; ch.el.classList.remove('sc'); });
  logEl.innerHTML = logHTML(logLines.length);
  codeEl.innerHTML = codeHTML(codeLines.length);
  showTab('ts');
  $('#lncol').textContent = 'Ln 13, Col 37';
  $('.term-frame .hot').style.opacity = 0;
  $('.term-frame .base').style.strokeDashoffset = 0;
  if (!h1.querySelector('.caret')) h1.insertAdjacentHTML('beforeend', '<span class="caret"></span>');
  $('.field').classList.add('on');
}

function intro() {
  return new Promise((done) => {
    if (still) { finishIntro(); return done(); }
    const typed = $('#typed'), cmd = typed.textContent;
    typed.textContent = '';
    const base = $('.term-frame .base'), hot = $('.term-frame .hot');
    base.style.strokeDasharray = '1'; base.style.strokeDashoffset = '1';
    hot.style.strokeDasharray = '10 90';
    chars.forEach((c) => c.el.classList.add('sc'));
    const glyphs = '<>/{}[]_=+*#01$;:'.split('');
    const t0 = performance.now();
    let logN = 0, codeN = 0, shown = { hero: false, low: false, cta: false, lat: false, dep: false, tab: false };
    $('.field').classList.add('on');
    requestAnimationFrame(() => hide[2].classList.add('intro-show')); // terminal window first
    setTimeout(() => h1.classList.add('in'), 120);
    const tick = (now) => {
      const t = now - t0;
      typed.textContent = cmd.slice(0, Math.floor(t / 26));
      base.style.strokeDashoffset = String(1 - ease.io(clamp(t / 1000)));
      hot.style.strokeDashoffset = String(-t / 9);
      hot.style.opacity = t < 1500 ? 1 : Math.max(0, 1 - (t - 1500) / 300);
      chars.forEach((ch) => {
        const settle = 380 + ch.i * 19;
        if (t >= settle) { if (ch.el.classList.contains('sc')) { ch.el.textContent = ch.c; ch.el.classList.remove('sc'); } }
        else if ((t / 55 | 0) !== ch.last) { ch.last = t / 55 | 0; ch.el.textContent = glyphs[(Math.random() * glyphs.length) | 0]; }
      });
      const n = clamp(Math.floor((t - 250) / 115), 0, logLines.length);
      if (n !== logN) { logN = n; logEl.innerHTML = logHTML(n); }
      if (t > 1000 && !shown.low) { shown.low = true; hide[0].classList.add('intro-show'); }
      if (t > 1150 && !shown.cta) { shown.cta = true; hide[1].classList.add('intro-show'); }
      if (t > 1300 && !shown.dep) { shown.dep = true; floats[1].classList.add('pop'); }
      if (t > 1420 && !shown.tab) { shown.tab = true; showTab('ts'); }
      if (t > 1420) {
        const c = clamp(Math.floor((t - 1420) / 42), 0, codeLines.length);
        if (c !== codeN) { codeN = c; codeEl.innerHTML = codeHTML(c); $('#lncol').textContent = `Ln ${c}, Col ${c === 13 ? 37 : 1}`; }
      }
      if (t > 1600 && !shown.lat) { shown.lat = true; floats[0].classList.add('pop'); }
      if (t < 2100) requestAnimationFrame(tick);
      else { finishIntro(); done(); }
    };
    requestAnimationFrame(tick);
  });
}

/* ============ live latency sparkline ============ */
function spark() {
  const vals = [118, 114, 116, 111, 113, 109, 115, 112, 110, 114, 111, 112];
  const line = $('#spark'), area = $('#spark-a'), lat = $('#lat');
  const draw = () => {
    const pts = vals.map((v, i) => [(i / (vals.length - 1)) * 160, 30 - ((v - 104) / 18) * 26]);
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    line.setAttribute('d', d);
    area.setAttribute('d', `${d} L160 34 L0 34 Z`);
    lat.textContent = vals[vals.length - 1];
  };
  draw();
  if (still) return;
  let vis = true, seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe($('.term'));
  setInterval(() => {
    if (!vis || document.hidden) return;
    vals.shift();
    vals.push(Math.round(108 + rnd() * 9));
    draw();
  }, 1400);
}

/* ============ cursor-reactive dot field ============ */
function field() {
  const cv = $('.field'), hero = $('.hero');
  const ctx = cv.getContext('2d');
  let w = 0, h = 0, dpr = 1, dots = [], raf = 0, on = false;
  const m = { x: -999, y: -999, tx: -999, ty: -999 };
  const t0 = performance.now();
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, innerWidth < 640 ? 1.25 : 1.5);
    w = hero.clientWidth; h = hero.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    const sp = innerWidth < 640 ? 22 : 28;
    dots = [];
    for (let y = sp / 2; y < h; y += sp) for (let x = sp / 2; x < w; x += sp) dots.push(x, y);
  };
  const tb = $('.term-wrap');
  const draw = (now) => {
    const t = (now - t0) / 1000;
    m.x += (m.tx - m.x) * 0.12; m.y += (m.ty - m.y) * 0.12;
    const r = tb.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    const ox = r.left - hr.left + r.width / 2, oy = r.top - hr.top + r.height / 2;
    const ring = t * 900;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#4be6ff';
    for (let i = 0; i < dots.length; i += 2) {
      const x = dots[i], y = dots[i + 1];
      const dx = x - m.x, dy = y - m.y, d = Math.sqrt(dx * dx + dy * dy);
      const glow = d < 240 ? 1 - d / 240 : 0;
      const wave = Math.sin(x * 0.011 + t * 0.7) + Math.sin(y * 0.016 - t * 0.5);
      let a = 0.07 + wave * 0.025 + glow * glow * 0.6;
      if (ring < 2600) { const dr = Math.hypot(x - ox, y - oy) - ring; a += Math.exp(-(dr * dr) / 2400) * 0.5 * (1 - ring / 2600); }
      const s = 1.3 + glow * 1.8;
      ctx.globalAlpha = Math.max(0, Math.min(0.9, a));
      ctx.fillRect(x - s / 2 + dx * glow * 0.06, y - s / 2 + dy * glow * 0.06, s, s);
    }
    ctx.globalAlpha = 1;
    if (!still) raf = requestAnimationFrame(draw);
  };
  size();
  addEventListener('resize', () => { size(); if (still) draw(performance.now() + 4000); });
  if (fine) {
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; if (m.x < -900) { m.x = m.tx; m.y = m.ty; } });
    hero.addEventListener('pointerleave', () => { m.tx = -999; m.ty = -999; });
  }
  if (still) { draw(performance.now() + 4000); return; }
  const set = (v) => { if (v === on) return; on = v; if (on) raf = requestAnimationFrame(draw); else cancelAnimationFrame(raf); };
  let vis = true;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; set(vis && !document.hidden); }).observe(hero);
  document.addEventListener('visibilitychange', () => set(vis && !document.hidden));
  set(true);
}

/* ============ terminal tilt ============ */
function tilt() {
  if (!fine || still) return;
  const hero = $('.hero'), term = $('.term');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    term.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`;
  });
  hero.addEventListener('pointerleave', () => { term.style.transform = ''; });
  $$('.ttab').forEach((t) => t.addEventListener('click', () => showTab(t.dataset.tab)));
}

/* ============ pinned: anatomy of a request ============ */
function tracePin() {
  const nodes = [
    { id: 'browser', x: 60, y: 70, t: 'Browser', s: 'Lisbon' },
    { id: 'edge', x: 260, y: 70, t: 'Edge', s: 'auth, routing' },
    { id: 'api', x: 460, y: 70, t: 'Go API', s: 'eu-west-1' },
    { id: 'db', x: 460, y: 200, t: 'Postgres', s: '3 queries' },
    { id: 'queue', x: 260, y: 200, t: 'Queue', s: 'async work' },
    { id: 'paint', x: 60, y: 200, t: 'Paint', s: 'first content' },
  ];
  const edges = [['browser', 'edge'], ['edge', 'api'], ['api', 'db'], ['db', 'queue'], ['queue', 'paint']];
  const route = 'M60 70 L460 70 L460 200 L60 200';
  $('#trace-svg').innerHTML = archSVG({ nodes, edges }, { route, label: 'A request travels from the browser through the edge, the Go API and Postgres, hands slow work to a queue, and paints in 112 milliseconds.' });
  const svg = $('#trace-svg svg');
  const routeEl = $('.edge-hot', svg);
  const len = routeEl.getTotalLength();
  const pk = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  pk.setAttribute('r', '6'); pk.setAttribute('class', 'packet');
  $('.packets', svg).appendChild(pk);
  const nodeEls = $$('.node', svg);
  const nodeAt = [0, 200, 400, 530, 730, 930]; // distance along route where each node sits
  const steps = $('#steps');
  steps.innerHTML = trace.map((s) => `<li class="st"><span class="ms">${s.ms} ms</span><b>${esc(s.name)}<small>${esc(s.where)}</small></b><p>${esc(s.text)}</p></li>`).join('');
  const stEls = $$('.st', steps);
  $('#wf').innerHTML = trace.map((s) => `<div class="wf-row"><span>${esc(s.name.replace('Browser to edge', 'TLS + edge'))}</span><div class="wf-track"><i class="wf-bar" style="left:${(s.start / 112) * 100}%;width:${(s.ms / 112) * 100}%"></i></div><span class="v">${s.ms} ms</span></div>`).join('');
  const bars = $$('.wf-bar');
  const tot = $('#tot');
  pin($('#trace'), (p) => {
    const q = clamp((p - 0.04) / 0.9);
    const t = q * 112;
    const dist = ease.io(q) * len;
    const pt = routeEl.getPointAtLength(dist);
    pk.setAttribute('cx', pt.x); pk.setAttribute('cy', pt.y);
    routeEl.style.strokeDashoffset = String(1 - dist / len);
    nodeEls.forEach((n, i) => n.classList.toggle('on', dist >= nodeAt[i] - 2));
    const k = Math.min(trace.length - 1, Math.floor(q * trace.length * 0.999));
    stEls.forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('past', i < k); });
    bars.forEach((b, i) => { const s = trace[i]; b.style.transform = `scaleX(${clamp((t - s.start) / s.ms).toFixed(3)})`; });
    tot.textContent = `${Math.round(t)} ms`;
  });
}

/* ============ pinned: work rail ============ */
function railPin() {
  const track = $('#rail-track'), sec = $('#work'), idx = $('#rail-i'), cards = $$('.rcard', track);
  pin(sec, (p) => {
    if (mobile()) { track.style.transform = ''; return; }
    const q = clamp((p - 0.05) / 0.88);
    const last = cards[cards.length - 1];
    const gut = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const dist = Math.max(0, last.offsetLeft + last.offsetWidth + gut - innerWidth);
    track.style.transform = `translate3d(${(-ease.io(q) * dist).toFixed(1)}px,0,0)`;
    sec.style.setProperty('--p', q.toFixed(4));
    idx.textContent = String(Math.min(cards.length, Math.round(q * (cards.length - 1)) + 1)).padStart(2, '0');
    cards.forEach((c, i) => {
      const scr = $('.scr', c);
      const off = (q * (cards.length - 1) - i);
      scr.style.translate = `${(clamp(off, -1, 1) * -24).toFixed(1)}px 0`;
    });
  });
}

/* ============ pinned: exploded stack ============ */
function stackPin() {
  const hues = { ui: 'var(--cyan)', api: 'var(--lilac)', data: 'var(--mint)', ops: 'var(--amber)' };
  const order = [...stackLayers].reverse(); // bottom slab first
  $('#iso').innerHTML = order.map((l, i) => `<div class="slab" data-id="${l.id}" style="--i:${i};--hue:${hues[l.id]}"><div class="slab-edge"></div><div class="slab-edge r"></div><div class="slab-top">${l.items.map((t) => `<i>${esc(t)}</i>`).join('')}</div></div>`).join('');
  $('#layers').innerHTML = stackLayers.map((l) => `<li class="lyr" data-id="${l.id}" style="--hue:${hues[l.id]}"><i></i><b>${esc(l.name)}</b><span>${l.years} yrs</span><p>${esc(l.note)}: ${esc(l.items.join(', '))}</p></li>`).join('');
  const scene = $('#iso'), slabs = $$('.slab', scene), lyrs = $$('.lyr');
  pin($('#stack'), (p) => {
    const q = clamp((p - 0.04) / 0.9);
    const a = ease.out(clamp(q / 0.3));
    const gap = lerp(mobile() ? 6 : 10, mobile() ? 46 : 88, a);
    scene.style.setProperty('--gap', `${gap.toFixed(1)}px`);
    const rz = lerp(-46, -34, q), rx = lerp(62, 54, q);
    scene.style.transform = `translate(-50%, -50%) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    const k = q < 0.28 ? -1 : Math.min(3, Math.floor(((q - 0.28) / 0.72) * 4));
    lyrs.forEach((l, i) => { l.classList.toggle('on', k === -1 || i === k); l.classList.toggle('act', i === Math.max(0, k)); });
    slabs.forEach((s) => s.classList.toggle('on', k >= 0 && s.dataset.id === stackLayers[k].id));
  });
}

/* ============ reel mode: an unattended tour of about 15 s ============ */
async function runReel() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  const glide = (to, ms) => new Promise((res) => {
    const from = scrollY, t0 = performance.now();
    const f = (now) => {
      const k = clamp((now - t0) / ms);
      scrollTo(0, from + (to - from) * ease.io(k));
      if (k < 1) requestAnimationFrame(f); else res();
    };
    requestAnimationFrame(f);
  });
  const run = (el) => top(el) + el.offsetHeight - innerHeight;
  document.body.dataset.keephd = '1';
  await wait(600);
  const tr = $('#trace'), rl = $('#work'), st = $('#stack'), cta = $('#contact');
  await glide(top(tr), 1000);
  await glide(run(tr) - innerHeight * 0.05, 3200);
  await wait(300);
  await glide(top(rl), 800);
  await glide(run(rl) - innerHeight * 0.1, 2900);
  await glide(top(st), 700);
  await glide(run(st) - innerHeight * 0.1, 2300);
  await glide(top(cta) - innerHeight * 0.08, 1300);
  document.documentElement.dataset.reelDone = '1';
}

/* ============ boot ============ */
if (reel) scrollTo(0, 0);
field();
spark();
tilt();
tracePin();
railPin();
stackPin();
revealAll();
interactive();
intro().then(() => { if (reel) runReel(); });
