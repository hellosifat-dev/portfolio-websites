import { $, $$, esc, reduce, reel, clamp, lerp, ease, seg, reveal, magnetic, cursorLabels, lights, ICON, avatar } from './site.js';
import { projects, featured, services, testimonials, notes, processSteps } from './data.js';
import { Proto } from './proto.js';
import { cardHTML, mountCards, noteCard } from './cards.js';
import { weeks } from './avail.js';

const root = document.documentElement;

// ---------- 1. intro sequence ----------
let introDone = false;
const startIntro = () => { if (introDone) return; introDone = true; root.classList.add('intro-ready'); };
if (reduce) startIntro();
else { (document.fonts?.ready || Promise.resolve()).then(startIntro); setTimeout(startIntro, 1400); }

// ---------- 2. hero prototype ----------
const ledger = projects.find(p => p.id === 'ledger');
const heroHost = $('#heroProto');
const hero = new Proto(heroHost, ledger, { specs: false });
const stage = $('.hero-stage');
const stepEls = $$('.stage-steps i');
const stepLbl = $('#heroStep');
hero.on(i => {
  stepEls.forEach((el, k) => { el.classList.toggle('on', k === i); el.classList.toggle('done', k < i); });
  stepLbl.textContent = ledger.flow[i].label;
});
hero.emit();
const pauseBtn = $('#heroPause');
const syncPause = () => {
  pauseBtn.setAttribute('aria-pressed', String(!hero.playing));
  pauseBtn.setAttribute('aria-label', hero.playing ? 'Pause prototype' : 'Play prototype');
  pauseBtn.innerHTML = hero.playing
    ? '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="3.2" height="12" rx="1"/><rect x="11.8" y="4" width="3.2" height="12" rx="1"/></svg>'
    : '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 4.5v11l9-5.5z"/></svg>';
};
pauseBtn.addEventListener('click', () => { hero.o.force = true; hero.toggle(); syncPause(); });
const roomForSpecs = () => {
  const s = stage.getBoundingClientRect(), h = heroHost.getBoundingClientRect();
  return s.right - h.right > 250;
};
setTimeout(() => {
  if (roomForSpecs()) { hero.o.specs = true; hero.drawSpecs(hero.i); }
  if (!reduce) hero.play();
  syncPause();
}, reduce ? 0 : 1900);
// subtle parallax of the sun with the pointer
if (!reduce && matchMedia('(pointer: fine)').matches) {
  const sun = $('.hero-stage .sun');
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    sun.style.translate = `${((e.clientX - r.left) / r.width - .5) * -24}px ${((e.clientY - r.top) / r.height - .5) * -18}px`;
  });
  stage.addEventListener('pointerleave', () => { sun.style.translate = ''; });
}

// ---------- 3. featured work ----------
const feat = $('#featured');
feat.innerHTML = featured.map(id => cardHTML(projects.find(p => p.id === id))).join('');
mountCards(feat, projects);
cursorLabels(feat); lights(feat);

// ---------- 4. services, quotes, notes, availability ----------
$('#svcList').innerHTML = services.map(s => `<div class="svc"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><span class="price">${esc(s.price)}<small>${esc(s.weeks)}</small></span><a class="icon-btn" href="about.html#services" aria-label="${esc(s.name)}: details and fees">${ICON.arrow}</a></div>`).join('');
const [q1, q2, q3] = testimonials;
const quote = (q, cls) => `<figure class="q ${cls}"><div class="mark-q" aria-hidden="true">“</div><blockquote>${esc(q.text)}</blockquote><figcaption class="who">${avatar(q)}<div><b>${esc(q.name)}</b><span>${esc(q.role)}</span><div class="ctx">${esc(q.context)}</div></div></figcaption></figure>`;
$('#quotes').innerHTML = quote(q1, 'q-main on-dark') + quote(q2, 'q-side') + quote(q3, 'q-side alt');
$('#notes3').innerHTML = notes.slice(0, 3).map(n => noteCard(n)).join('');

const ws = weeks();
const firstIdx = ws.findIndex(w => w.status === 'open');
$('#ribbon').innerHTML = ws.map((w, i) => `<i class="${w.status}${i === firstIdx ? ' first' : ''}" style="--i:${i}"></i>`).join('');
let lastM = -1;
$('#ribbonMonths').innerHTML = ws.map((w, i) => { if (w.month === lastM) return ''; lastM = w.month; return `<span style="grid-column:${i + 1}">${w.date.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })}</span>`; }).join('');
const ribbon = $('#ribbon');
if (reduce || !('IntersectionObserver' in window)) ribbon.classList.add('is-in');
else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { ribbon.classList.add('is-in'); o.disconnect(); } }), { threshold: .4 }).observe(ribbon);
magnetic(document.querySelector('main'));

// ---------- 5. kinetic edit ----------
const TOK = [
  ['Our', 4], ['completely', 1], ['redesigned,', 1], ['next-generation,', 1], ['all-in-one', 1], ['dashboard', 4], ['now', 4], ['lets', 4], ['you', 4],
  ['quickly', 2], ['and', 2], ['easily', 2], ['manage', 'cap'], ['all', 3], ['of', 3], ['your'], ['invoices,'], ['reminders'], ['and'], ['taxes'], [',', 3, 'attach'],
  ['in'], ['one'], ['single,', 3], ['powerful', 3], ['place.'],
];
const GROUPS = { 1: [.08, .2], 2: [.18, .28], 3: [.26, .36], 4: [.34, .45] };
const kinText = $('#kinText');
const tokHTML = (measure) => TOK.map(([w, g, a], i) => {
  const sep = a === 'attach' || i === 0 ? '' : ' ';
  if (g === 'cap') return `${sep}<span class="k cap" data-i="${i}">${measure ? 'Manage' : '<span class="lo">manage</span><span class="up">Manage</span>'}</span>`;
  return `${sep}<span class="k${typeof g === 'number' ? ' cut' : ''}" data-i="${i}" data-g="${g || ''}">${esc(w)}</span>`;
}).join('');
kinText.innerHTML = tokHTML(false);
const measure = document.createElement('p');
measure.className = 'kin-text kin-measure'; measure.setAttribute('aria-hidden', 'true');
measure.innerHTML = tokHTML(true);
kinText.after(measure);
const kEls = $$('.k', kinText);
const cutEls = kEls.filter(k => k.classList.contains('cut'));
const keepEls = kEls.filter(k => !k.classList.contains('cut'));
let deltas = [];
function measureKin() {
  keepEls.forEach(k => { k.style.transform = ''; });
  const base = kinText.getBoundingClientRect(), mb = measure.getBoundingClientRect();
  deltas = keepEls.map(k => {
    const m = measure.querySelector(`[data-i="${k.dataset.i}"]`).getBoundingClientRect(), r = k.getBoundingClientRect();
    return [(m.left - mb.left) - (r.left - base.left), (m.top - mb.top) - (r.top - base.top)];
  });
  kinLast = -1;
}
const kinAfter = $('.kin-after span');
const meters = $$('.kin-meter i');
let kinLast = -1;
function renderKin(p) {
  if (Math.abs(p - kinLast) < .0005) return; kinLast = p;
  cutEls.forEach(k => {
    const [a, b] = GROUPS[k.dataset.g];
    const s = ease.out(seg(p, a, b));
    k.style.setProperty('--s', s.toFixed(3));
    k.classList.toggle('struck', s > .5);
    const f = seg(p, .47, .58);
    k.style.opacity = (1 - f).toFixed(3);
    k.style.filter = f > 0 && f < 1 ? `blur(${(f * 6).toFixed(1)}px)` : '';
  });
  const nK = Math.max(1, keepEls.length - 1);
  keepEls.forEach((k, i) => { const a0 = .52 + i / nK * .11, m = ease.inOut(seg(p, a0, a0 + .11)); const d = deltas[i] || [0, 0]; k.style.transform = m ? `translate(${(d[0] * m).toFixed(1)}px, ${(d[1] * m).toFixed(1)}px)` : ''; });
  const c = seg(p, .66, .74);
  const cap = $('.cap', kinText);
  if (cap) { cap.firstElementChild.style.opacity = (1 - c).toFixed(3); cap.lastElementChild.style.opacity = c.toFixed(3); }
  kinAfter.style.transform = `translateY(${((1 - ease.out(seg(p, .76, .88))) * 105).toFixed(1)}%)`;
  const parts = [seg(p, .08, .2), seg(p, .18, .28), seg(p, .26, .36), seg(p, .34, .45), seg(p, .47, .74)];
  meters.forEach((el, i) => el.style.setProperty('--f', parts[i].toFixed(3)));
}

// ---------- 6. eleven steps to four ----------
const N = [
  { l: 'Search stations', slot: 0, role: 'keep', fin: 'Where and when' },
  { l: 'Pick a date', slot: 0, role: 'merge' },
  { l: 'Log in', role: 'rm', note: 'Guest checkout' },
  { l: 'Passenger type', slot: 0, role: 'merge' },
  { l: 'Railcard', slot: 0, role: 'merge' },
  { l: 'Pick a train', slot: 1, role: 'keep', fin: 'Pick a train' },
  { l: 'Fare class', slot: 1, role: 'merge' },
  { l: 'Seat map', slot: 2, role: 'keep', fin: 'Seat' },
  { l: 'Extras', role: 'rm', note: 'Moved after purchase' },
  { l: 'Review', slot: 3, role: 'merge' },
  { l: 'Pay', slot: 3, role: 'keep', fin: 'Pay' },
];
const LAY = {
  wide: { vb: [760, 500], w: 136, wf: 150, h: 38,
    start: [[100, 60], [290, 36], [480, 78], [656, 44], [640, 168], [430, 186], [220, 156], [92, 276], [300, 318], [520, 300], [656, 420]],
    slots: [[95, 250], [285, 250], [475, 250], [665, 250]], noteDy: 34 },
  narrow: { vb: [360, 540], w: 150, wf: 220, h: 38,
    start: [[95, 30], [265, 72], [95, 116], [265, 158], [95, 202], [265, 246], [95, 290], [265, 334], [95, 378], [265, 422], [180, 494]],
    slots: [[180, 120], [180, 220], [180, 320], [180, 420]], noteDy: 0, noteDx: 0 },
};
const svg = $('#procSvg');
const NS = 'http://www.w3.org/2000/svg';
let lay, nodes = [], oldEdges = [], newEdges = [], notesEls = [], train;
function buildProc() {
  const narrow = svg.parentElement.clientWidth < 520;
  lay = LAY[narrow ? 'narrow' : 'wide'];
  svg.setAttribute('viewBox', `0 0 ${lay.vb[0]} ${lay.vb[1]}`);
  svg.innerHTML = '';
  const gE = document.createElementNS(NS, 'g'), gNE = document.createElementNS(NS, 'g'), gN = document.createElementNS(NS, 'g');
  svg.append(gE, gNE, gN);
  const pairs = N.slice(0, -1).map((_, i) => [i, i + 1]).concat([[2, 0, 'loop'], [8, 5, 'loop']]);
  oldEdges = pairs.map(([a, b, k]) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'ed' + (k ? ' loop' : '')); gE.appendChild(p); return { a, b, p, loop: !!k }; });
  newEdges = [0, 1, 2].map(i => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'ne'); gNE.appendChild(p); return p; });
  train = document.createElementNS(NS, 'circle'); train.setAttribute('class', 'train'); train.setAttribute('r', '7'); gNE.appendChild(train);
  nodes = N.map((n, i) => {
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'nd');
    g.innerHTML = `<rect rx="19"></rect><text class="t1">${esc(n.l)}</text>${n.fin ? `<text class="t2" opacity="0">${esc(n.fin)}</text>` : ''}`;
    gN.appendChild(g);
    return { ...n, g, rect: g.querySelector('rect'), t1: g.querySelector('.t1'), t2: g.querySelector('.t2'), i };
  });
  notesEls = nodes.filter(n => n.note).map(n => { const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'note'); t.setAttribute('text-anchor', 'middle'); t.textContent = n.note; gN.appendChild(t); return { n, t }; });
  procLast = -1;
}
const stepsOl = $('#procSteps');
stepsOl.innerHTML = processSteps.map((s, i) => `<li><span class="n">${i + 1}</span><b>${esc(s.name)}</b><small>${esc(s.weeks)}</small><p>${esc(s.text)}</p></li>`).join('');
const stepLis = $$('li', stepsOl);
const phaseEl = $('#procPhase');
const PH = ['<b>Listen.</b> Map the flow as it really is: eleven screens.', '<b>Frame.</b> Mark what each step protects, and what it does not.', '<b>Design.</b> Keep every rule, merge the screens.', '<b>Ship.</b> Four steps, and a number to watch.'];
const countEl = $('#procCount'), metricsEl = $('#procMetrics');
let procLast = -1, phaseIdx = -1;
function renderProc(p) {
  if (!lay || Math.abs(p - procLast) < .0005) return; procLast = p;
  const L = seg(p, .02, .26), F = seg(p, .28, .48), D = ease.inOut(seg(p, .5, .76)), S = seg(p, .78, .97);
  const pos = nodes.map((n, i) => {
    const s = lay.start[i];
    if (n.role === 'rm') return [s[0], s[1] + 34 * ease.out(seg(D, 0, .45))];
    const t = lay.slots[n.slot];
    return [lerp(s[0], t[0], D), lerp(s[1], t[1], D)];
  });
  nodes.forEach((n, i) => {
    const appear = ease.out(seg(L, i / 11 * .82, i / 11 * .82 + .18));
    let op = appear;
    if (n.role === 'rm') op *= 1 - seg(D, 0, .4);
    if (n.role === 'merge') op *= 1 - seg(D, .55, .95);
    const w = n.role === 'keep' ? lerp(lay.w, lay.wf, D) : lay.w;
    n.g.setAttribute('transform', `translate(${pos[i][0].toFixed(1)} ${(pos[i][1] + (1 - appear) * 14).toFixed(1)})`);
    n.g.setAttribute('opacity', op.toFixed(3));
    n.rect.setAttribute('x', (-w / 2).toFixed(1)); n.rect.setAttribute('y', -lay.h / 2); n.rect.setAttribute('width', w.toFixed(1)); n.rect.setAttribute('height', lay.h);
    n.g.classList.toggle('rm', n.role === 'rm' && F > .25);
    n.g.classList.toggle('mg', n.role === 'merge' && F > .55);
    n.g.classList.toggle('fin', n.role === 'keep' && S > .04);
    if (n.t2) { const c = seg(S, 0, .35); n.t1.setAttribute('opacity', (1 - c).toFixed(3)); n.t2.setAttribute('opacity', c.toFixed(3)); }
  });
  notesEls.forEach(({ n, t }) => {
    const p0 = pos[n.i];
    t.setAttribute('x', p0[0]); t.setAttribute('y', p0[1] + (lay.noteDy || 34));
    t.setAttribute('opacity', (seg(F, .3, .7) * (1 - seg(D, 0, .3))).toFixed(3));
  });
  const k = 1 - D;
  oldEdges.forEach(({ a, b, p: path, loop }) => {
    const A = pos[a], B = pos[b];
    const off = (loop ? 90 : 46) * k;
    path.setAttribute('d', `M${A[0].toFixed(1)} ${A[1].toFixed(1)} C${(A[0] + off).toFixed(1)} ${(A[1] + off * .9).toFixed(1)} ${(B[0] - off).toFixed(1)} ${(B[1] - off * .9).toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`);
    const both = Math.min(nodes[a].g.getAttribute('opacity'), nodes[b].g.getAttribute('opacity'));
    path.setAttribute('opacity', (loop ? seg(L, .7, 1) * (1 - seg(F, .6, 1)) : both * (1 - seg(D, .3, .8))).toFixed(3));
  });
  const nd = seg(p, .7, .82);
  const horiz = lay.slots[0][1] === lay.slots[1][1];
  newEdges.forEach((path, i) => {
    const A = lay.slots[i], B = lay.slots[i + 1];
    const d = horiz ? `M${A[0] + lay.wf / 2} ${A[1]} H${B[0] - lay.wf / 2}` : `M${A[0]} ${A[1] + lay.h / 2} V${B[1] - lay.h / 2}`;
    path.setAttribute('d', d);
    const len = horiz ? (B[0] - A[0] - lay.wf) : (B[1] - A[1] - lay.h);
    path.style.strokeDasharray = len; path.style.strokeDashoffset = (len * (1 - seg(nd, i / 3, (i + 1) / 3))).toFixed(1);
  });
  const tp = ease.inOut(seg(S, .1, 1));
  const a = lay.slots[0], z = lay.slots[3];
  train.setAttribute('cx', lerp(a[0], z[0], tp).toFixed(1)); train.setAttribute('cy', (lerp(a[1], z[1], tp) + (horiz ? -lay.h / 2 - 12 : 0)).toFixed(1));
  train.setAttribute('opacity', (seg(S, .05, .2) * (1 - seg(S, .96, 1))).toFixed(3));
  countEl.textContent = String(Math.round(lerp(11, 4, D)));
  metricsEl.style.setProperty('--o', seg(S, .3, .75).toFixed(3));
  [...metricsEl.children].forEach(c => c.style.setProperty('--o', seg(S, .3, .75).toFixed(3)));
  const idx = p < .27 ? 0 : p < .49 ? 1 : p < .77 ? 2 : 3;
  if (idx !== phaseIdx) { phaseIdx = idx; stepLis.forEach((li, i) => li.classList.toggle('on', i === idx)); phaseEl.innerHTML = PH[idx]; }
}

// ---------- scroll-driven pinned sections (smoothed, native scroll) ----------
const pins = [
  { el: $('#edit'), render: renderKin, cur: 0 },
  { el: $('#process'), render: renderProc, cur: 0 },
];
function target(el) { const r = el.getBoundingClientRect(); const total = el.offsetHeight - innerHeight; return total > 0 ? clamp(-r.top / total) : 1; }
let lastT = performance.now(), looping = false;
function loop(now) {
  const dt = Math.min(64, now - lastT); lastT = now;
  let moving = false;
  pins.forEach(pin => {
    const t = target(pin.el);
    const near = pin.el.getBoundingClientRect();
    if (near.bottom < -200 || near.top > innerHeight + 200) { if (Math.abs(pin.cur - t) > .001) { pin.cur = t; pin.render(t); } return; }
    pin.cur += (t - pin.cur) * (1 - Math.exp(-dt / 90));
    if (Math.abs(t - pin.cur) < .0004) pin.cur = t; else moving = true;
    pin.render(pin.cur);
  });
  if (moving) requestAnimationFrame(loop); else looping = false;
}
const kick = () => { if (!looping) { looping = true; lastT = performance.now(); requestAnimationFrame(loop); } };
function setupPins() {
  measureKin(); buildProc();
  if (reduce) { renderKin(1); renderProc(1); return; }
  pins.forEach(pin => { pin.cur = target(pin.el); pin.render(pin.cur); });
}
(document.fonts?.ready || Promise.resolve()).then(() => { setupPins(); if (!reduce) { addEventListener('scroll', kick, { passive: true }); kick(); } });
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(setupPins, 150); });

reveal(document.querySelector('main'));

// ---------- 7. reel mode: unattended demo for screen recording ----------
if (reel) {
  const tween = (to, dur) => new Promise(res => {
    const from = scrollY, t0 = performance.now();
    const f = now => { const t = clamp((now - t0) / dur); scrollTo(0, from + (to - from) * ease.inOut(t)); kick(); t < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const top = el => el.getBoundingClientRect().top + scrollY;
  const pinAt = (el, f) => top(el) + (el.offsetHeight - innerHeight) * f;
  (async () => {
    scrollTo(0, 0);
    await wait(4700);
    await tween(top($('#work')) - 40, 1900); await wait(1100);
    const kin = $('#edit'), proc = $('#process');
    await tween(top(kin), 900);
    await tween(pinAt(kin, .92), 2600); await wait(500);
    await tween(top(proc), 900);
    await tween(pinAt(proc, .985), 3400); await wait(1400);
    root.classList.add('reel-done');
  })();
}
