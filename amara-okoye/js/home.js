// Home: the washing line, the parade of looks, the sleeve changer and the bolts of cloth.
import { $, $$, esc, clamp, REDUCE, REEL, onFrame, onScreen, kick, reelScroll } from './core.js';
import { COLLECTIONS, LOOKS, FABRICS, collection } from './data.js';
import { swatch, lettered } from './fabrics.js';
import './strip.js';

const root = document.documentElement, sec = $('#line'), stage = $('.stage', sec), copy = $('.line-copy');
const STAGES = [{ bg: '#f4b324', ink: '#24103a', cloth: { fabric: 'eleko', colour: 0 }, words: ['Amara', 'Okoye'] }, ...COLLECTIONS.map(c => ({ ...c, words: [c.name] }))];
STAGES[1] = { ...STAGES[1], bg: '#bcd0f2', cloth: { fabric: 'oniko', colour: 0 } };

copy.innerHTML = STAGES.map((s, i) => i
  ? `<div class="say" data-i="${i}"><p>${esc(s.line)}</p><a class="btn" href="collections.html#${s.id}">See ${esc(s.name)}</a></div>`
  : `<div class="say on" data-i="0"><h1><span class="sr">Amara Okoye. </span>Clothes cut from hand-dyed, hand-woven Nigerian cloth, made to your measurements in Lagos.</h1><div class="row"><a class="btn" href="measure.html">Design yours</a><a class="btn btn-line" href="collections.html">See the collections</a></div></div>`).join('');

/** Writes words across the cloth and returns the plain band they sit on. */
export const writer = words => (g, W, H, tall) => {
  g.textAlign = 'center'; const lines = tall && words.length > 1 ? words : [words.join(' ')], wide = !(words.length > 1 && !tall);
  const set = s => { g.font = `600 ${s}px Kalnia, serif`; g.fontStretch = wide ? 'expanded' : 'normal'; }; set(200);
  const s = Math.min(...lines.map(l => 200 * W * .9 / g.measureText(l).width), H * (lines.length > 1 ? .28 : .42)); set(s);
  const pitch = s * 1.02, y0 = H * .5 - (lines.length - 1) * pitch / 2 + s * .22; lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * pitch));
  return [y0 - s * .98, s * 1.4 + (lines.length - 1) * pitch];
};

let line = null, at = -1;
function show(i, now) {
  if (i === at) return; at = i; const s = STAGES[i];
  stage.style.setProperty('--bg', s.bg); stage.style.setProperty('--on', s.ink); root.style.setProperty('--hdr', s.ink);
  $$('.say', copy).forEach((e, k) => { e.classList.toggle('on', k === i); e.inert = k !== i; });
  if (line) line.hang({ ...s.cloth, words: writer(s.words), gather: s.cloth.fabric === 'silk' ? 1.12 : 1.07 }, now);
}

function flat() { // no WebGL: the same cloths, hung flat, one under another
  root.classList.add('flat-line');
  stage.remove();
  sec.innerHTML = STAGES.map((s, i) => `<div class="pane" style="--bg:${s.bg};--on:${s.ink}"><div class="rope"></div><canvas width="1440" height="560" aria-hidden="true"></canvas>${$$('.say', copy)[i].outerHTML}</div>`).join('');
  $$('.pane', sec).forEach((p, i) => { const c = $('canvas', p), s = STAGES[i], o = lettered(s.cloth.fabric, s.cloth.colour, 340, 340 * 560 / 1440, (g, W, H) => writer(s.words)(g, W, H, false), 1440); c.getContext('2d').drawImage(o.map, 0, 0); $('.say', p).classList.add('on'); $('.say', p).inert = false; });
}

(async () => {
  await Promise.race([Promise.all([document.fonts.load('600 100px Kalnia'), document.fonts.load('600 100px Kalnia', 'Okoye')]), new Promise(r => setTimeout(r, 2500))]);
  let ok = false; try { ok = !!document.createElement('canvas').getContext('webgl2'); } catch { /* none */ }
  if (!ok) { flat(); return; }
  try { const { Line } = await import('./line.js'); line = new Line($('.gl', stage)); } catch { flat(); return; }
  root.classList.add('lit');
  let seen = true, last = 0; show(0, REDUCE || REEL === false && scrollY > innerHeight);
  if (REDUCE) line.breeze = .12;
  onScreen(sec, v => { seen = v; kick(); }, '0px');
  onFrame(t => {
    const b = sec.getBoundingClientRect(), p = clamp(-b.top / (b.height - innerHeight)), i = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length * .999));
    show(i); stage.style.setProperty('--p', p);
    root.classList.toggle('past-line', b.bottom < 90);
    const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return false;
    line.render(dt);
    if (REDUCE) return line.sheets.some(s => s.t < 4 || s.gone);
    return true;
  });
})();
// scroll speed blows on the cloth
let sy = scrollY; addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (line) line.gust = Math.min(2.4, line.gust + Math.abs(d) * .004); }, { passive: true });
setInterval(() => { if (line) line.gust += (1 - line.gust) * .2; }, 80);

// The parade
const rail = $('#rail');
rail.innerHTML = COLLECTIONS.map(c => `<div class="group" style="--bg:${c.bg};--on:${c.ink}"><p class="group-name">${c.name}</p>${LOOKS.filter(l => l.of === c.id).map(l => `<a href="look.html?id=${l.id}"><img src="media/${l.id}.webp" width="820" height="1100" alt="${esc(l.name)} on a dress form" loading="lazy" draggable="false"><span>${esc(l.name)}</span></a>`).join('')}</div>`).join('');
{
  let x = null, v = 0, moved = 0, id = 0;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; v = moved = 0; cancelAnimationFrame(id); });
  addEventListener('pointermove', e => { if (x === null) return; const d = e.clientX - x; x = e.clientX; moved += Math.abs(d); v = v * .7 + d * .3; rail.scrollLeft -= d; if (moved > 6) rail.classList.add('drag'); });
  addEventListener('pointerup', () => { if (x === null) return; x = null; const go = () => { v *= .94; rail.scrollLeft -= v; if (Math.abs(v) > .4) id = requestAnimationFrame(go); else rail.classList.remove('drag'); }; go(); });
  rail.addEventListener('click', e => { if (moved > 6) e.preventDefault(); }, true); rail.addEventListener('dragstart', e => e.preventDefault());
}

// Change the sleeves
const tryC = $('#try'), spec = { top: 'dress', neck: 'square', sleeve: 'puff', skirt: 'full', length: 'midi', fabric: 'akwete', colour: 0 };
const cloths = [['akwete', 0], ['asooke', 3], ['eleko', 0], ['silk', 1], ['brocade', 2]];
const sleeves = { none: 'None', cap: 'Cap', puff: 'Puff', bell: 'Bell' };
$('#try-sleeve').innerHTML = Object.entries(sleeves).map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === spec.sleeve}">${t}</button>`).join('');
$('#try-cloth').innerHTML = cloths.map(([f, c], i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="${FABRICS.find(x => x.id === f).name}"><canvas width="120" height="120"></canvas></button>`).join('');
$$('#try-cloth canvas').forEach((c, i) => swatch(c, ...cloths[i], 22));
let form = null, tSeen = false, tl = 0;
const dress = () => { if (form) { form.wear({ ...spec }, undefined, 30); kick(); } else tryC.parentElement.style.setProperty('--img', ''); };
$('#try-sleeve').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; spec.sleeve = b.dataset.k; $$('#try-sleeve button').forEach(x => x.setAttribute('aria-pressed', x === b)); dress(); });
$('#try-cloth').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; [spec.fabric, spec.colour] = cloths[b.dataset.i]; $$('#try-cloth button').forEach(x => x.setAttribute('aria-pressed', x === b)); dress(); });
onScreen(tryC, async v => {
  tSeen = v; if (v && form === null) { form = false; try { const { Form } = await import('./form.js'); form = new Form(tryC, { shadow: 1024 }); form.onmove = form.onresize = kick; dress(); onFrame(t => { const dt = Math.min(.05, (t - tl) / 1000); tl = t; if (!tSeen) return false; form.render(dt); return !REDUCE || Math.abs(form.aim - form.yaw) > .002; }); } catch { form = null; tryC.parentElement.classList.add('no-form'); } }
  kick();
}, '30% 0px');

// Bolts
$('#bolts').innerHTML = FABRICS.map(f => `<a class="bolt" href="fabrics.html#${f.id}"><canvas width="300" height="900" aria-hidden="true"></canvas><span><b>${f.name}</b>${f.from}</span></a>`).join('');
onScreen($('#bolts'), v => { if (v && !$('#bolts').dataset.ok) { $('#bolts').dataset.ok = 1; $$('#bolts canvas').forEach((c, i) => swatch(c, FABRICS[i].id, 0, 24)); } }, '60% 0px');

if (REEL) addEventListener('load', async () => {
  const step = () => (sec.offsetHeight - innerHeight) / STAGES.length, ptr = (x, y) => stage.dispatchEvent(new PointerEvent('pointermove', { clientX: x * innerWidth, clientY: y * innerHeight, bubbles: true }));
  const wave = (n, dir = 1) => { const t0 = performance.now(), f = t => { const k = (t - t0) / n; if (k > 1) return; ptr(dir > 0 ? .1 + k * .8 : .9 - k * .8, .42 + Math.sin(k * 9) * .12); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  await new Promise(r => setTimeout(r, 1700)); wave(1500); await new Promise(r => setTimeout(r, 1700));
  for (let i = 1; i < STAGES.length; i++) { await reelScroll([[step() * (i + .4), .5, 1.5]]); wave(900, i % 2 ? -1 : 1); await new Promise(r => setTimeout(r, 900)); }
  await reelScroll([[() => $('.parade').offsetTop, 1.1, .2]]);
  const a = performance.now(); await new Promise(r => { const f = t => { const k = clamp((t - a) / 3600); rail.scrollLeft = (rail.scrollWidth - innerWidth) * .8 * k * k * (3 - 2 * k); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  await reelScroll([[() => $('.try').offsetTop, 1.1, .6]]);
  for (const k of ['bell', 'cap', 'puff']) { $(`#try-sleeve [data-k=${k}]`).click(); $(`#try-cloth [data-i="${{ bell: 1, cap: 3, puff: 2 }[k]}"]`).click(); await new Promise(r => setTimeout(r, 1300)); }
  await reelScroll([[() => $('.towns').offsetTop, 1, 1.6]]);
});
