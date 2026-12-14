// The sound switch in the header, the strings at the end of the page, and one way to show the disc on any page.
import { $, REDUCE, FINE, clamp, onFrame, onScreen, kick, toast } from './core.js';
import { E } from './engine.js';
import { TRACKS, source } from './data.js';
import { Disc, flat, press } from './disc.js';
import { harp } from './harp.js';

const root = document.documentElement, btn = $('#snd');
export const hearing = () => E.on && E.playing;
export async function sound(on) {
  if (!E.src) E.load(source(TRACKS[0]));
  try { await E.sound(on); if (on && !E.playing) E.play(); } catch { toast('This browser cannot play sound here.'); }
}
// Start this source from the top, or pause if it is the one we hear
export async function toggle(src, step = 0) {
  if (E.src && E.src.id === src.id && hearing()) return E.pause();
  if (!E.src || E.src.id !== src.id) E.load(src, step);
  E.play(); await sound(true);
}
if (btn) {
  btn.addEventListener('click', () => sound(!hearing()));
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) sound(!hearing()); });
  E.sub(() => { const h = hearing(); btn.setAttribute('aria-pressed', h); $('span', btn).textContent = h ? 'Mute' : 'Sound on'; root.classList.toggle('loud', h); kick(); });
}

// Play buttons: .play with a label span
export function wirePlay(b, label, isMine = () => true, words = ['Play', 'Pause']) { E.sub(() => { const h = hearing() && isMine(); b.classList.toggle('on', h); label.textContent = words[h ? 1 : 0]; }); }

// A disc that follows the engine. Falls back to a flat drawing, and stands still for reduced motion until sound is on.
export function liveDisc(canvas, { view, fit = 1.2, track = TRACKS[0], squash = 1, drops = true, turn = false } = {}) {
  let disc = null, seen = true, last = 0, cur = track, dirty = 3; const hist = [], api = { splash() {}, colour(t) { cur = t; dirty = 3; if (disc) disc.colour(t, REDUCE); kick(); }, get disc() { return disc; } };
  try { disc = new Disc(canvas, { view }); disc.fit = fit; disc.onresize = () => { dirty = 2; kick(); }; disc.colour(track, true); press(disc, track, source(track), 9, REDUCE ? 2.4 : 1.2); }
  catch { disc = null; const s = () => { canvas.width = canvas.clientWidth * 1.5; canvas.height = canvas.clientHeight * 1.5; dirty = 2; kick(); }; s(); addEventListener('resize', s); root.classList.add('nogl'); for (let i = 0; i < 130; i++) hist.push([Math.max(0, Math.cos(i * .24)) ** 4, .6, .3, 0]); }
  onScreen(canvas, v => { seen = v; kick(); }, '0px');
  onFrame(t => {
    const raw = (t - last) / 1000, dt = Math.min(.05, raw); last = t; if (!seen) return false; if (disc) disc.pace(raw);
    const still = REDUCE && !hearing(); let lv = E.levels(dt); if (REDUCE) lv = lv.map(v => v * .4);
    if (still && dirty <= 0) return false; dirty--;
    if (disc) { if (!still) disc.feed(lv, dt); if (drops && !REDUCE) for (const h of E.heard) if (h.v === 'clap') disc.splash(5); else if (h.v === 'kick' && E.now % 16 === 0) disc.splash(3, 1.1); if (still) disc.colour(cur, true); disc.render(); }
    else { if (!still) { hist.unshift([...lv, t / 900]); hist.length = Math.min(hist.length, 130); } flat(canvas, cur, r => hist[Math.min(hist.length - 1, r * 120 | 0)] || [0, 0, 0, 0], squash); }
    api.onframe?.(lv, t); return !still;
  });
  // Touch the paint: it ripples, and left to right closes and opens the filter
  if (disc && turn) {
    // Put a hand on the plate and turn it: the record goes forwards or backwards with you, and runs out by itself
    let a = null, v = 0, acc = 0, lt = 0; canvas.style.cursor = 'grab'; const ang = e => { const b = canvas.getBoundingClientRect(), p = disc.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); return p && Math.hypot(...p) > .08 ? Math.atan2(p[1], p[0]) : null; };
    const go = d => { disc.spin -= d; acc += d / (Math.PI * 2) * 32; while (Math.abs(acc) >= 1) { const s = Math.sign(acc); acc -= s; E.nudge(s); } kick(); };
    canvas.addEventListener('pointerdown', e => { const n = ang(e); if (n === null) return; a = n; v = acc = 0; E.hand = true; lt = performance.now(); canvas.setPointerCapture(e.pointerId); canvas.classList.add('held'); const b = canvas.getBoundingClientRect(); disc.poke(...disc.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height), .6); });
    canvas.addEventListener('pointermove', e => { if (a === null) return; const n = ang(e); if (n === null) return; let d = n - a; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a = n; const now = performance.now(), dt = Math.max(.004, (now - lt) / 1000); lt = now; v = v * .6 + d / dt * .4; go(d); });
    const up = () => { if (a === null) return; a = null; canvas.classList.remove('held'); if (REDUCE) v = 0; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); let pt = 0;
    onFrame(t => { const dt = Math.min(.05, (t - pt) / 1000); pt = t; if (a !== null) { if (performance.now() - lt > 90) v = 0; return true; } if (!E.hand) return false; if (Math.abs(v) > .9) { go(clamp(v, -22, 22) * dt); v *= Math.exp(-dt * 1.7); return true; } E.hand = false; E.q = []; E.seek(E.now); return false; });
  } else if (disc) {
    let down = false, lp = 0; const at = (e, w) => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, p = disc.pick(x, (e.clientY - b.top) / b.height); if (!p) return false; const n = performance.now(); if (n - lp > 90 || w > .8) { disc.poke(...p, w); lp = n; } if (down) E.cutoff(clamp(.25 + x * .9)); return true; };
    canvas.addEventListener('pointerdown', e => { down = true; if (at(e, 1) && !REDUCE) disc.splash(4, .9); });
    canvas.addEventListener('pointermove', e => { if (down || FINE) at(e, down ? .7 : .28); });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (down) { down = false; E.cutoff(1); } });
  }
  return api;
}

// The end of the inner pages: the same strings of paint, hanging from the edge of the page. The home page has its own.
let endTrack = TRACKS[0]; export const setEnd = t => { endTrack = t; $('.end').style.setProperty('--paint', t.paint); $('.end').style.setProperty('--bg', t.bg); };
const end = $('.end');
if (end && !$('.spot', end)) {
  harp(end, { track: () => endTrack, rim: (W, H) => ({ lip: true, x0: W * (W < 700 ? .04 : .2), x1: W * (W < 700 ? .96 : .84), y: x => H * .07 + Math.sin(x * .011) * 9 + Math.sin(x * .027 + 1) * 5 }) });
  const hint = $('#harp-say'); let n = 0; end.addEventListener('pluck', () => { hint.hidden = E.on; if (++n === 12) $('#harp-t').textContent = 'That was a tune. I would sign it.'; }); $('#harp-on').addEventListener('click', () => { sound(true); hint.hidden = true; });
}
