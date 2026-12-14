// Home: one plate of paint travels through every section, and every section does something to it.
import { $, $$, clamp, REDUCE, REEL, onFrame, kick, reelScroll, store, once } from './core.js';
import { E } from './engine.js';
import { TRACKS, source, sectionAt, GIGS } from './data.js';
import { sound, toggle, hearing, wirePlay } from './sound.js';
import { preset, surprise, toSource, encode, isMine } from './grid.js';
import { makeStage } from './stage.js';
import { crate } from './crate.js';
import { ring } from './ring.js';
import { harp } from './harp.js';
import { halftone } from './halftone.js';
import { warm } from './warm.js';
import { ticket, wireTickets, over } from './tickets.js';

const body = document.body, S = makeStage(TRACKS[0]); let cur = 0;
const T = () => TRACKS[cur];
function words() {
  const t = T(); $('#now').textContent = t.name; $('#now').href = $('#rec-go').href = 'release.html?id=' + t.id; $('#rec-line').textContent = t.line; $('#rec-kind').textContent = `${t.kind}, ${t.year}`;
  if (S.dots) S.dots.say(1, t.name); else $('#rec-name').textContent = t.name; $('#rec-name').setAttribute('aria-label', t.name);
  body.style.setProperty('--track', t.bg); body.style.setProperty('--paint', t.paint);
}
// Put a record on. at: where on the plate its paint lands. play: keep it silent (false) or let it run
function choose(i, at, play = true) {
  cur = (i + TRACKS.length) % TRACKS.length; S.paint(T(), ...(at || [])); words(); box.mark(cur);
  if (play) { E.load(source(T()), T().form[0][1] * 16); if (!REDUCE || E.on) E.play(); }
}
const spotEl = $('#crate .spot'), box = crate($('#sleeves'), () => { const b = spotEl.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2, tilt: +spotEl.dataset.tilt }; }, { over: (x, y) => x === undefined ? null : S.over(x, y), drop: (i, at) => choose(i, at) });
choose(0);
const playMine = () => { const t = T(); toggle(E.src && E.src.id === t.id ? E.src : source(t), t.form[0][1] * 16); };
wirePlay($('#play'), $('#play-t'), () => !isMine(), ['Turn the sound on', 'Pause']); wirePlay($('#rec-play'), $('#rec-play-t'), () => E.src.id === T().id, ['Play it', 'Pause']);
$('#play').addEventListener('click', playMine); $('#rec-play').addEventListener('click', playMine);
$('#prev').addEventListener('click', () => choose(cur - 1, [-.5, 0])); $('#next').addEventListener('click', () => choose(cur + 1, [.5, 0]));
let said = ''; S.frame.push(() => { const t = T(), p = E.src && E.src.id === t.id ? `${sectionAt(t, E.now >> 4)[0]}, ${t.bpm} bpm` : ''; if (p !== said) { said = p; $('#part').textContent = p; } });

// Shake: on a phone the plate can be tilted and shaken. The button does the same for everybody.
const shake = $('#shake'); let tilt = 0;
const jolt = f => { if (!S.disc) return; S.disc.splash(26, 1.2 + f * .5); for (let i = 0; i < 3; i++) S.disc.poke(Math.random() - .5, Math.random() - .5, 1.3); if (S.dots) { const o = S.dots.off; for (let i = 0; i < o.length; i += 4) { o[i + 2] += (Math.random() - .5) * 900 * f; o[i + 3] -= Math.random() * 900 * f; } } kick(); };
shake.addEventListener('click', async () => {
  jolt(1); if (shake.done || !window.DeviceMotionEvent) return; shake.done = true;
  try { if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') return; } catch { return; }
  let lj = 0; addEventListener('devicemotion', e => { const a = e.accelerationIncludingGravity; if (!a || a.x === null || REDUCE) return; tilt = clamp(a.x / 9.8, -1, 1); const l = e.acceleration, m = l ? Math.hypot(l.x, l.y, l.z) : 0, n = performance.now(); if (m > 13 && n - lj > 350) { lj = n; jolt(clamp(m / 20, .6, 1.6)); } });
});
S.frame.push((lv, t, dt) => { if (S.disc && tilt) S.disc.spin += tilt * dt * 1.4; });

// Your turn
const g = { ...preset('House') }; for (const k of [3, 4, 5, 6]) g.rows[k] = Array(16).fill(0); g.rows[7] = [0, 0, 3, 0, 0, 0, 4, 0, 0, 2, 0, 0, 5, 0, 0, 0];
const link = () => { $('#pads-more').href = 'machine.html#' + encode(g); }, src = toSource(g), pads = $('#pads'), R = ring($('#ring'), g, S, { change: link, first: () => { if (hearing() && !isMine()) toggle(src); } }); link();
wirePlay($('#pads-play'), $('#pads-play'), isMine, ['Play my beat', 'Stop']);
$('#pads-play').addEventListener('click', () => toggle(src)); $('#pads-new').addEventListener('click', () => { const n = surprise(g); for (const k of [3, 4, 5, 6]) n.rows[k] = g.rows[k]; R.set(n); if (!(isMine() && hearing())) toggle(src); });
$('#pads-clear').addEventListener('click', () => R.set({ rows: g.rows.map(() => Array(16).fill(0)) }));
const CREAM = { ...TRACKS[0], paint: '#f3fbf6', bg: '#00382b' }; let inPads = false, stop = -1;
S.frame.push((lv, t, dt) => {
  // The page takes the colour of the section the plate is in
  const k = S.f > .5 ? S.k + 1 : S.k; if (k !== stop) { stop = k; body.dataset.at = k; }
  const here = (S.k === 2 && S.f < .42) || (S.k === 1 && S.f > .62), set = S.k === 2 ? S.f < .12 : S.k === 1 && S.f > .97;
  if (here !== inPads) { inPads = here; S.calm = here; S.look = here ? CREAM : null; if (S.disc) S.disc.colour(here ? CREAM : T(), REDUCE); if (!hearing() && !REDUCE) { if (here) E.load(src); else E.load(source(T()), T().form[0][1] * 16); E.play(); } }
  pads.classList.toggle('set', set); R.frame(here, isMine() && E.playing && set, dt);
});

// Dates
$('#soon').innerHTML = GIGS.filter(x => !over(x)).slice(0, 5).map(x => ticket(x)).join(''); wireTickets($('#soon'));
halftone($('#face'));

// The end: paint runs from the front edge of the plate
const end = $('.end'), low = $('.end .spot'), hint = $('#harp-say');
harp(end, { track: T, rim: (W, H) => { const a = low.getBoundingClientRect(), b = end.getBoundingClientRect(), r = a.width / 2 * .985, cx = a.left - b.left + r, cy = a.top - b.top + a.height / 2, s = Math.sin(+low.dataset.tilt); return { x0: cx - r * .93, x1: cx + r * .93, y: x => cy + Math.sqrt(Math.max(0, 1 - ((x - cx) / r) ** 2)) * r * s * 1.06 + (S.disc ? r * .2 : 0) }; } });
let tunes = 0; end.addEventListener('pluck', () => { if (!E.on) hint.hidden = false; else hint.hidden = true; if (S.disc) S.disc.poke((Math.random() - .5), .8, .8); if (++tunes === 12) $('#harp-t').textContent = 'That was a tune. I would sign it.'; });
$('#harp-on').addEventListener('click', () => { sound(true); hint.hidden = true; });

// Opening: one drop falls on the plate and the name comes out of the splash
S.ready.then(() => warm({ 'rec-name': TRACKS.map(t => t.name).join('') }, () => { S.dots?.measure(); kick(); }));
S.ready.then(ok => {
  if (!ok || !once('open') || scrollY > innerHeight * .4 || REEL === 'later') { $('.hero').classList.add('in'); return; }
  S.dots.wait = true; let gone = false; const go = () => { if (gone) return; gone = true; const b = $('#hero .spot').getBoundingClientRect(); S.dots.burst(b.left + b.width / 2, b.top + b.height / 2); $('.hero').classList.add('in'); };
  S.disc.drops.push({ x: 0, z: 0, y: 1.9, v: -3.4, dx: 0, dz: 0, s: .13, big: go }); setTimeout(go, 700); kick();
});

if (REEL) addEventListener('load', async () => {
  const wait = s => new Promise(r => setTimeout(r, s * 1000)), poke = (x, z) => S.disc && (S.disc.poke(x, z, 1.1), S.disc.splash(5)), top = q => () => $(q).offsetTop;
  await wait(2.2); poke(.4, .3); await wait(1); choose(1, [.4, .2]); await wait(1.7);
  await reelScroll([[top('#crate'), 1.3, .4]]); for (const i of [2, 4, 0]) { box.send(i); await wait(1.9); }
  await reelScroll([[top('#pads'), 1.4, .3]]); E.load(src); E.play(); await wait(.9); for (const [r, i] of [[0, 6], [2, 5], [1, 14], [3, 8], [3, 14], [0, 10]]) { $(`#ring [data-r="${r}"][data-i="${i}"]`).click(); await wait(.25); } await wait(1.6);
  await reelScroll([[top('#dates'), 1.3, .5]]); $('#soon .tk-s')?.click(); await wait(1.2); await reelScroll([[top('.me'), 1.2, 1], [() => document.body.scrollHeight, 1.5, 2]]);
});
