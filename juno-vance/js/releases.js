// All records, in three orders. Spin one with your hand and it plays.
import { $, $$, esc, clamp, REDUCE, onFrame, kick } from './core.js';
import { E } from './engine.js';
import { TRACKS, source, seconds, clock } from './data.js';
import { toggle, hearing } from './sound.js';

const box = $('#covers'), hue = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), m = Math.max(r, g, b), d = m - Math.min(r, g, b) || 1; return ((m === r ? (g - b) / d : m === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; };
box.innerHTML = TRACKS.map(t => `<article class="cov" data-id="${t.id}" style="--bg:${t.bg};--paint:${t.paint};--shape:${t.shape};view-transition-name:c-${t.id}"><a href="release.html?id=${t.id}" draggable="false"><span class="plate" data-grab><img src="media/${t.id}.webp" width="900" height="900" alt="" draggable="false"><img class="spin" src="media/${t.id}.webp" width="900" height="900" alt="" draggable="false"></span><h2>${t.name}</h2><p>${esc(t.kind)}, ${t.year}</p><p>${t.bpm} beats a minute, ${clock(seconds(t))}</p></a><button class="play solo" type="button" aria-label="Play ${t.name}"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="go" d="M12 7l22 13-22 13z"/><path class="no" d="M10 8h7v24h-7zM23 8h7v24h-7z"/></svg></button></article>`).join('');
const els = $$('.cov');
els.forEach((c, i) => $('button', c).addEventListener('click', () => toggle(source(TRACKS[i]), TRACKS[i].form[0][1] * 16)));
E.sub(() => { let n = ''; els.forEach((c, i) => { const on = hearing() && E.src.id === TRACKS[i].id; if (on) n = TRACKS[i].name; c.classList.toggle('on', on); $('button', c).classList.toggle('on', on); $('button', c).setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${TRACKS[i].name}`); }); $('#found').textContent = n ? `Playing ${n}` : 'Give a record a push and it plays'; });
const SORT = { year: () => 0, bpm: (a, b) => a.bpm - b.bpm, paint: (a, b) => hue(a.paint) - hue(b.paint) };
$('#sort').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; $$('#sort button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const go = () => [...TRACKS].sort(SORT[b.dataset.k]).forEach(t => box.append(els[TRACKS.indexOf(t)])); document.startViewTransition && !REDUCE ? document.startViewTransition(go) : go();
});

// Each record has a bearing: drag it round, let go and it keeps turning. A good push starts the music.
const D = els.map((c, i) => ({ c, i, box: $('.plate', c), img: $('.spin', c), a: 0, v: 0 })); let hold = null, mute = 0, last = 0;
const angle = (d, e) => { const b = d.box.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height * .456, e.clientX - b.left - b.width * .466); };
box.addEventListener('pointerdown', e => { const p = e.target.closest('.plate'); if (!p) return; const d = D.find(q => q.box === p); hold = { d, a: angle(d, e), t: performance.now(), sum: 0 }; });
addEventListener('pointermove', e => { if (!hold) return; const { d } = hold, n = angle(d, e), now = performance.now(); let k = n - hold.a; if (k > Math.PI) k -= Math.PI * 2; if (k < -Math.PI) k += Math.PI * 2; hold.a = n; hold.sum += Math.abs(k); d.a += k; d.v = d.v * .5 + k / Math.max(.004, (now - hold.t) / 1000) * .5; hold.t = now; kick(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (!hold) return; const { d, sum, t } = hold; hold = null; if (sum > .12) mute = performance.now(); if (performance.now() - t > 120) d.v = 0; if (n === 'pointerup' && Math.abs(d.v) > 5 && !(hearing() && E.src.id === TRACKS[d.i].id)) toggle(source(TRACKS[d.i]), TRACKS[d.i].form[0][1] * 16); kick(); });
box.addEventListener('click', e => { if (performance.now() - mute < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
onFrame(now => { const dt = Math.min(.05, (now - last) / 1000); last = now; let busy = !!hold; for (const d of D) { if (hold?.d === d) { d.img.style.rotate = d.a + 'rad'; continue; } const on = hearing() && E.src.id === TRACKS[d.i].id && !REDUCE, to = on ? TRACKS[d.i].bpm / 60 * .8 : 0; d.v += (to - d.v) * Math.min(1, dt * 1.6); if (REDUCE) d.v = 0; if (Math.abs(d.v) < .02) continue; d.a += clamp(d.v, -30, 30) * dt; d.img.style.rotate = d.a + 'rad'; if (on) d.img.style.scale = 1 + E.env[0] * .02; busy = true; } E.levels(dt); return busy; });
