// Home: the washing line, the parade of looks, the sleeve changer and the bolts of cloth.
import { $, $$, esc, clamp, lerp, REDUCE, REEL, once, store, onFrame, onScreen, kick, reelScroll, fadeBg } from './core.js';
import { COLLECTIONS, LOOKS, FABRICS } from './data.js';
import { swatch, lettered } from './fabrics.js';
import { writer } from './write.js';
import './end.js';

const root = document.documentElement, sec = $('#line'), stage = $('.stage', sec), copy = $('.line-copy');
const STAGES = [{ bg: '#f4b324', ink: '#24103a', cloth: { fabric: 'eleko', colour: 0 }, words: ['Amara', 'Okoye'] }, ...COLLECTIONS.map(c => ({ ...c, words: [c.name] }))];
STAGES[1] = { ...STAGES[1], bg: '#bcd0f2', cloth: { fabric: 'oniko', colour: 0 } };

copy.innerHTML = STAGES.map((s, i) => i
  ? `<div class="say" data-i="${i}"><p>${esc(s.line)}</p><a class="btn" href="collections.html#${s.id}">See ${esc(s.name)}</a></div>`
  : `<div class="say on" data-i="0"><h1><span class="sr">Amara Okoye. </span>Clothes cut from hand-dyed, hand-woven Nigerian cloth, made to your measurements in Lagos.</h1><div class="row"><a class="btn" href="measure.html">Design yours</a><a class="btn btn-line" href="collections.html">See the collections</a></div></div>`).join('');

// Heavy work waits until the page has stood still for a moment, but never longer than six seconds
let moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
const still = async () => { const t0 = performance.now(); while (performance.now() - moved < 170 && performance.now() - t0 < 6000) await new Promise(r => setTimeout(r, 90)); };
const PHONE = innerWidth < 820;
let line = null, at = -1, top0 = null; const hdr = $('.hdr');
function show(i, now) {
  if (i === at) return; at = i; const s = STAGES[i];
  fadeBg(stage, s.bg, 1100); stage.style.setProperty('--on', s.ink); hdr.style.setProperty('--hdr', s.ink);
  $$('.say', copy).forEach((e, k) => { e.classList.toggle('on', k === i); e.inert = k !== i; });
  if (line) line.hang(sheet(s), now);
}
const sheet = s => ({ ...s.cloth, key: s.words.join(), words: writer(s.words), gather: s.cloth.fabric === 'silk' ? 1.12 : 1.07 });

function flat() { // no WebGL: the same cloths, hung flat, one under another
  root.classList.add('flat-line');
  stage.remove();
  sec.innerHTML = STAGES.map((s, i) => `<div class="pane" style="--bg:${s.bg};--on:${s.ink}"><div class="rope"></div><canvas width="1440" height="560" aria-hidden="true"></canvas>${$$('.say', copy)[i].outerHTML}</div>`).join('');
  $$('.pane', sec).forEach((p, i) => { const c = $('canvas', p), s = STAGES[i], o = lettered(s.cloth.fabric, s.cloth.colour, 340, 340 * 560 / 1440, (g, W, H) => writer(s.words)(g, W, H, false), 1440); c.getContext('2d').drawImage(o.map, 0, 0); $('.say', p).classList.add('on'); $('.say', p).inert = false; });
}

(async () => {
  await Promise.race([Promise.all([document.fonts.load('600 100px Kalnia'), document.fonts.load('600 100px Kalnia', 'Okoye')]), new Promise(r => setTimeout(r, 2500))]);
  try { const [{ Line }, { studioReady, hasGL }] = await Promise.all([import('./line.js'), import('./cloth.js')]); /* the real context is the test: a second one only to ask would cost half a second */ if (!hasGL()) { flat(); return; } await Promise.race([studioReady, new Promise(r => setTimeout(r, 1500))]); line = new Line($('.gl', stage)); } catch { flat(); return; }
  let seen = true, last = 0, past = false, odd = false; show(0, REDUCE || (!REEL && (scrollY > innerHeight || !once('open'))));
  // the shaders are built off the main thread before the first frame, so the page never stops for them
  await Promise.race([line.r.warm(line.scene, line.cam, () => new Promise(r => setTimeout(r, 0))), new Promise(r => setTimeout(r, 4000))]);
  root.classList.add('lit');
  await line.variants(STAGES.map(s => s.cloth.fabric), () => new Promise(r => setTimeout(r, 30)));
  // dye the other cloths while nothing else happens, so a change of cloth never stops the page
  { const idle = window.requestIdleCallback || (f => setTimeout(f, 200)); let i = 1; const next = async () => { await still(); if (i < STAGES.length) { line.ready(sheet(STAGES[i++])); setTimeout(() => idle(next, { timeout: 1500 }), 120); } }; setTimeout(() => idle(next), 1500); }
  if (REDUCE) line.breeze = .12;
  onScreen(sec, v => { seen = v; kick(); }, '0px');
  onFrame(t => {
    const b = sec.getBoundingClientRect(); if (line && top0 !== null) line.gust = Math.max(line.gust, Math.min(2.4, line.gust + Math.abs(b.top - top0) * .004)); top0 = b.top; const p = clamp(-b.top / (b.height - innerHeight)), i = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length * .999));
    show(i);
    if (past !== b.bottom < 90) root.classList.toggle('past-line', past = b.bottom < 90);
    if (!seen) { last = t; return false; } if (PHONE && (odd = !odd)) return true; // a phone draws the cloth every other frame: it moves the same, the page scrolls at full speed
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    line.render(dt);
    if (REDUCE) return line.sheets.some(s => s.t < 4 || s.gone);
    return true;
  });
})();
// scroll speed blows on the cloth
setInterval(() => { if (line) line.gust += (1 - line.gust) * .12; }, 80);
// The window: a button, and on a phone a shake does the same
const blow = k => { if (line) { line.gust = Math.max(line.gust, 3.4); line.side = 3 * k; kick(); } };
$('#blow').addEventListener('click', async () => {
  blow(1); try { if (window.DeviceMotionEvent?.requestPermission && !blow.ok) { blow.ok = 1; if (await DeviceMotionEvent.requestPermission() !== 'granted') return; } else if (blow.ok) return; blow.ok = 1; } catch { return; }
  addEventListener('devicemotion', e => { const a = e.acceleration; if (a && Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 9) blow(Math.sign(a.x || 1)); });
});

// The parade: forms on a rail. Without WebGL it stays a plain list of looks you can scroll
const rail = $('#rail'); let railer = null;
const plain = () => { rail.innerHTML = COLLECTIONS.map(c => `<div class="group" style="--bg:${c.bg};--on:${c.ink}"><p class="group-name">${c.name}</p>${LOOKS.filter(l => l.of === c.id).map(l => `<a href="look.html?id=${l.id}"><img src="media/${l.id}.webp" width="820" height="1100" alt="${esc(l.name)} on a dress form" loading="lazy" draggable="false"><span>${esc(l.name)}</span></a>`).join('')}</div>`).join(''); };
const lay = () => { if (rail.dataset.ok) return; rail.dataset.ok = 1; import('./rail.js').then(m => { railer = m.rail(rail, LOOKS); }).catch(plain); };
onScreen(rail, v => v && lay(), '90% 0px'); { let n = 0; const early = () => root.classList.contains('lit') ? still().then(lay) : ++n < 30 && setTimeout(early, 400); setTimeout(early, 1900); } // built while the page stands still, not on the way down

// Change the sleeves
const tryC = $('#try'), spec = { top: 'dress', neck: 'square', sleeve: 'puff', skirt: 'full', length: 'midi', fabric: 'akwete', colour: 0 };
const cloths = [['akwete', 0], ['asooke', 3], ['eleko', 0], ['silk', 1], ['brocade', 2]];
const sleeves = { none: ['None', 'M32 50a18 24 0 1 0 36 0a18 24 0 1 0-36 0z'], cap: ['Cap', 'M6 64Q50 6 94 64L80 78Q50 58 20 78z'], puff: ['Puff', 'M12 52Q16 8 50 10Q84 8 88 52Q94 80 72 88L28 88Q6 80 12 52z'], bell: ['Bell', 'M30 12Q50 0 70 12L97 86Q50 106 3 86z'] };
$('#try-sleeve').innerHTML = Object.entries(sleeves).map(([k, [t, d]]) => `<button type="button" class="piece" data-k="${k}" aria-pressed="${k === spec.sleeve}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}"/><path class="grain" d="M50 30v42M45 37l5-7 5 7"/><circle cx="50" cy="20" r="3.4"/></svg><span>${t}</span></button>`).join('');
$('#try-cloth').innerHTML = cloths.map(([f, c], i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="${FABRICS.find(x => x.id === f).name}"><canvas width="120" height="120"></canvas></button>`).join('');
$$('#try-cloth canvas').forEach((c, i) => swatch(c, ...cloths[i], 22));
let form = null, tSeen = false, tl = 0;
const dress = () => { if (form) { form.wear({ ...spec }, undefined, 14); form.aim += REDUCE ? 0 : 1.6; store.set('cloth', spec.fabric); dispatchEvent(new CustomEvent('cloth', { detail: spec.fabric })); kick(); } else tryC.parentElement.style.setProperty('--img', ''); };
$('#try-sleeve').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; spec.sleeve = b.dataset.k; $$('#try-sleeve button').forEach(x => x.setAttribute('aria-pressed', x === b)); dress(); });
$('#try-cloth').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; [spec.fabric, spec.colour] = cloths[b.dataset.i]; $$('#try-cloth button').forEach(x => x.setAttribute('aria-pressed', x === b)); dress(); });
// Every piece of paper and every cloth can also be carried to the dress and pinned on
let gone = 0; const tryBox = tryC.parentElement;
for (const el of [$('#try-sleeve'), $('#try-cloth')]) {
  let g = null; el.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button) return; g = { b, x: e.clientX, y: e.clientY, r: b.firstElementChild.getBoundingClientRect(), id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.el) { if (Math.hypot(dx, dy) < 8) return; const src = g.b.firstElementChild; g.el = document.createElement('div'); g.el.className = 'carry'; const c = src.cloneNode(true); if (src.width && src.getContext) c.getContext('2d').drawImage(src, 0, 0); g.el.append(c); Object.assign(g.el.style, { left: g.r.left + 'px', top: g.r.top + 'px', width: g.r.width + 'px', height: g.r.height + 'px' }); document.body.append(g.el); g.b.classList.add('away'); }
    const b = tryBox.getBoundingClientRect(); tryBox.classList.toggle('over', e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom); g.el.style.transform = `translate(${dx}px,${dy}px) rotate(${clamp((e.movementX || 0) * 1.5, -20, 20)}deg) scale(1.25)`;
  });
  const up = e => { if (!g || e.pointerId !== g.id) return; const { b, el: c } = g, hit = tryBox.classList.contains('over') && e.type === 'pointerup'; g = null; if (!c) return; gone = performance.now(); tryBox.classList.remove('over'); b.classList.remove('away'); if (hit) { gone = 0; b.click(); } c.animate(hit ? [{ opacity: 1 }, { opacity: 0, scale: .5 }] : [{}, { transform: 'none' }], { duration: REDUCE ? 1 : 260, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => c.remove(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('click', e => { if (performance.now() - gone < 80) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
const pause = async () => { await still(); await new Promise(r => (window.requestIdleCallback || (f => setTimeout(f, 60)))(r, { timeout: 500 })); };
// The dress is sewn while the visitor is still at the top, a little at a time
let sewing = null;
const sew = () => sewing ||= (async () => {
  try {
    const { Form } = await import('./form.js'); await pause(); const f = new Form(tryC, { shadow: 1024 }); await pause(); const worn = JSON.stringify(spec); await f.sew({ ...spec }, pause); await pause();
    for (let i = 0; i < 4; i++) { f.settle(4); await pause(); } await f.r.warm(f.scene, f.cam, pause); await f.ready; f.render(.016); form = f; if (JSON.stringify(spec) !== worn) dress(); form.onmove = form.onresize = kick;
    let half = false; onFrame(t => { if (!tSeen) return false; if (PHONE && (half = !half)) return true; const dt = Math.min(.05, (t - tl) / 1000); tl = t; form.render(dt); return !REDUCE || Math.abs(form.aim - form.yaw) > .002; }); kick();
  } catch { tryC.parentElement.classList.add('no-form'); }
})();
onScreen(tryC, v => v && sew(), '30% 0px'); onScreen(tryC, v => { tSeen = v; kick(); }, '-14% 0px');
{ let n = 0; const ahead = () => root.classList.contains('lit') ? pause().then(sew).then(pause).then(cover) : ++n < 30 && setTimeout(ahead, 500); setTimeout(ahead, 3200); } // once the line is up, whenever that is

// Bolts you pull down. Without WebGL they are eight strips of cloth
const rack = $('#bolts'), strips = () => { rack.classList.add('bolts'); rack.innerHTML = FABRICS.map(f => `<a class="bolt" href="fabrics.html#${f.id}"><canvas width="300" height="900" aria-hidden="true"></canvas><span><b>${f.name}</b>${f.from}</span></a>`).join(''); $$('canvas', rack).forEach((c, i) => swatch(c, FABRICS[i].id, 0, 24)); $('#bolt-say').hidden = true; };
const rackUp = () => { if (rack.dataset.ok) return; rack.dataset.ok = 1; import('./bolts.js').then(m => m.bolts(rack, $('#bolt-say'))).catch(strips); };
onScreen(rack, v => v && rackUp(), '90% 0px'); { let n = 0; const early = () => root.classList.contains('lit') ? pause().then(rackUp) : ++n < 30 && setTimeout(early, 500); setTimeout(early, 2400); } // while the page stands still: its cloths are drawn by the graphics card, which cannot be put off once you scroll

// The first cloth again, over the portrait. Pull it off
const veilBox = $('.veil-box');
const cover = async () => {
  if (veilBox.ok) return; veilBox.ok = 1; if (REDUCE || !root.classList.contains('lit')) return;
  const b = $('button', veilBox), c = $('canvas', veilBox); let last = 0, off = 0; const { Line } = await import('./line.js'), L = new Line(c, { pegs: 4, nu: 40, nv: 44 }), bare = () => { if (off) return; off = 1; veilBox.classList.add('bare'); b.hidden = true; };
  L.tear = 1.1; L.ontear = bare; await L.settle(L.hang({ fabric: 'eleko', colour: 0, gather: 1.12, cover: .93 }, 'later'), () => new Promise(r => setTimeout(r, 16))); b.hidden = false; b.addEventListener('click', e => { L.sheets.forEach(s => L.release(s)); bare(); L.side = 4; if (e.isTrusted) { $('#wd').tabIndex = -1; $('#wd').focus({ preventScroll: true }); } kick(); });
  let tap = null; c.addEventListener('pointerdown', e => { tap = [e.clientX, e.clientY]; }); c.addEventListener('click', e => { if (tap && e.pointerType !== 'mouse' && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) < 8) b.click(); });
  let half = false; onFrame(t => { if (!veilBox.seen || (off && !L.sheets.length)) return false; if (PHONE && (half = !half)) return true; const dt = clamp((t - last) / 1000, 0, .05); last = t; if (!off && veilBox.getBoundingClientRect().bottom < innerHeight * .5) b.click(); L.render(dt); return true; });
  await pause(); await L.r.warm(L.scene, L.cam, pause); if (veilBox.seen) kick();
};
onScreen(veilBox, v => v && cover(), '20% 0px'); onScreen(veilBox, v => { veilBox.seen = v; kick(); }, '0px');

if (REEL) addEventListener('load', async () => {
  const step = () => (sec.offsetHeight - innerHeight) / STAGES.length, ptr = (x, y) => stage.dispatchEvent(new PointerEvent('pointermove', { clientX: x * innerWidth, clientY: y * innerHeight, bubbles: true }));
  const wave = (n, dir = 1) => { const t0 = performance.now(), f = t => { const k = (t - t0) / n; if (k > 1) return; ptr(dir > 0 ? .1 + k * .8 : .9 - k * .8, .42 + Math.sin(k * 9) * .12); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  await new Promise(r => setTimeout(r, 1700)); wave(1500); await new Promise(r => setTimeout(r, 1700));
  for (let i = 1; i < STAGES.length; i++) { await reelScroll([[step() * (i + .4), .5, 1.5]]); wave(900, i % 2 ? -1 : 1); await new Promise(r => setTimeout(r, 900)); }
  await reelScroll([[() => rail.offsetTop, 1.1, 1.2]]);
  for (const i of [5, 11]) { railer?.go(i); await new Promise(r => setTimeout(r, 1500)); } railer?.turn(11); await new Promise(r => setTimeout(r, 2200));
  await reelScroll([[() => $('.try').offsetTop, 1.1, .6]]);
  for (const k of ['bell', 'cap', 'puff']) { $(`#try-sleeve [data-k=${k}]`).click(); $(`#try-cloth [data-i="${{ bell: 1, cap: 3, puff: 2 }[k]}"]`).click(); await new Promise(r => setTimeout(r, 1300)); }
  await reelScroll([[() => rack.offsetTop - 40, 1, .8]]); for (const i of [2, 4, 6]) { $(`[data-i="${i}"]`, rack).click(); await new Promise(r => setTimeout(r, 700)); }
  await reelScroll([[() => veilBox.offsetTop - 60, 1, .7]]); $('button', veilBox).click(); await new Promise(r => setTimeout(r, 1500)); await reelScroll([[() => $('.end').offsetTop, 1, 2]]);
});
