// The sound switch in the header, the wave in the footer, and one way to show the disc on any page.
import { $, REDUCE, FINE, clamp, onFrame, onScreen, kick, toast } from './core.js';
import { E } from './engine.js';
import { TRACKS, source } from './data.js';
import { Disc, flat, press } from './disc.js';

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
export function liveDisc(canvas, { view, fit = 1.2, track = TRACKS[0], squash = 1, drops = true } = {}) {
  let disc = null, seen = true, last = 0, cur = track, dirty = 3; const hist = [], api = { splash() {}, colour(t) { cur = t; dirty = 3; if (disc) disc.colour(t, REDUCE); kick(); }, get disc() { return disc; } };
  try { disc = new Disc(canvas, { view }); disc.fit = fit; disc.onresize = () => { dirty = 2; kick(); }; disc.colour(track, true); press(disc, track, source(track), 9, REDUCE ? 2.4 : 1.2); }
  catch { disc = null; const s = () => { canvas.width = canvas.clientWidth * 1.5; canvas.height = canvas.clientHeight * 1.5; dirty = 2; kick(); }; s(); addEventListener('resize', s); root.classList.add('nogl'); for (let i = 0; i < 130; i++) hist.push([Math.max(0, Math.cos(i * .24)) ** 4, .6, .3, 0]); }
  onScreen(canvas, v => { seen = v; kick(); }, '0px');
  onFrame(t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return false;
    const still = REDUCE && !hearing(); let lv = E.levels(dt); if (REDUCE) lv = lv.map(v => v * .4);
    if (still && dirty <= 0) return false; dirty--;
    if (disc) { if (!still) disc.feed(lv, dt); if (drops && !REDUCE) for (const h of E.heard) if (h.v === 'clap') disc.splash(5); else if (h.v === 'kick' && E.now % 16 === 0) disc.splash(3, 1.1); if (still) disc.colour(cur, true); disc.render(); }
    else { if (!still) { hist.unshift([...lv, t / 900]); hist.length = Math.min(hist.length, 130); } flat(canvas, cur, r => hist[Math.min(hist.length - 1, r * 120 | 0)] || [0, 0, 0, 0], squash); }
    api.onframe?.(lv, t); return !still;
  });
  // Touch the paint: it ripples, and left to right closes and opens the filter
  if (disc) {
    let down = false, lp = 0; const at = (e, w) => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, p = disc.pick(x, (e.clientY - b.top) / b.height); if (!p) return false; const n = performance.now(); if (n - lp > 90 || w > .8) { disc.poke(...p, w); lp = n; } if (down) E.cutoff(clamp(.25 + x * .9)); return true; };
    canvas.addEventListener('pointerdown', e => { down = true; if (at(e, 1) && !REDUCE) disc.splash(4, .9); });
    canvas.addEventListener('pointermove', e => { if (down || FINE) at(e, down ? .7 : .28); });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (down) { down = false; E.cutoff(1); } });
  }
  return api;
}

// Footer wave: flat when it is quiet
const wave = $('#wave');
if (wave) {
  const x = wave.getContext('2d'); let seen = false, size = () => { wave.width = wave.clientWidth * Math.min(2, devicePixelRatio); wave.height = wave.clientHeight * Math.min(2, devicePixelRatio); kick(); }, amp = 0; size(); addEventListener('resize', size); onScreen(wave, v => { seen = v; kick(); }, '0px');
  onFrame(t => {
    if (!seen) return false; const w = wave.width, h = wave.height, live = hearing() && E.wave; if (live) E.an.getByteTimeDomainData(E.wave); amp += ((live ? 1 : 0) - amp) * .08;
    x.clearRect(0, 0, w, h); x.beginPath(); for (let i = 0; i <= 320; i++) { const k = i / 320, v = live ? (E.wave[k * 1000 | 0] - 128) / 128 : 0, idle = REDUCE ? 0 : Math.sin(k * 9 + t / 900) * .05 * (1 - amp); x.lineTo(k * w, h * (.5 + v * .85 * amp + idle)); } x.lineTo(w, h); x.lineTo(0, h); x.fillStyle = '#00382b'; x.fill();
    return (live && true) || !REDUCE;
  });
}
