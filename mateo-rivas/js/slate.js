// Clapperboards. Lift the stick and let go, or just press it: it shuts, the take goes up, and everything in frame jumps.
import { $, clamp, REDUCE, onFrame, kick } from './core.js';
let ac = null;
function clack() { // two short knocks of wood, only after the visitor has touched something
  try {
    ac ||= new AudioContext(); const t = ac.currentTime, n = ac.createBuffer(1, ac.sampleRate * .06, ac.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 9);
    for (const [at, f, v] of [[0, 1500, .5], [.012, 620, .4]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.4; g.gain.value = v; s.connect(b).connect(g).connect(ac.destination); s.start(t + at); }
  } catch { /* silent is fine */ }
}
/** el holds a .stick button. onclap(take) runs each time it shuts. */
export function slate(el, { rest = -17, onclap } = {}) {
  const stick = $('.stick', el); let a = rest, v = 0, take = 0, hold = null, shut = 0, last = 0, loud = false;
  const put = () => { el.style.setProperty('--a', a.toFixed(2) + 'deg'); };
  const hit = () => { take++; onclap && onclap(take); if (loud) clack(); if (REDUCE) return; el.animate([{ transform: 'none' }, { transform: 'translateY(5px) rotate(.7deg)' }, { transform: 'translateY(-2px) rotate(-.3deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
  const clap = (sound = true) => { loud = sound; if (REDUCE) { hit(); return; } if (shut === 1) return; shut = 1; v = -60; kick(); };
  stick.addEventListener('pointerdown', e => { if (e.button) return; const r = el.getBoundingClientRect(); hold = { x: r.left + 10, y: stick.getBoundingClientRect().bottom, moved: 0, sy: e.clientY }; kick(); });
  addEventListener('pointermove', e => { if (!hold) return; hold.moved = Math.max(hold.moved, Math.abs(e.clientY - hold.sy)); if (hold.moved > 5 && !REDUCE) { a = clamp(Math.atan2(e.clientY - hold.y, Math.max(60, e.clientX - hold.x)) * 180 / Math.PI, -44, 0); put(); } });
  const up = () => { if (!hold) return; const m = hold.moved; hold = null; if (m > 5) { stick.dataset.drag = 1; setTimeout(() => delete stick.dataset.drag, 60); clap(); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stick.addEventListener('click', () => { if (!stick.dataset.drag) clap(); });
  onFrame(now => {
    const dt = clamp((now - last) / 1000, .004, .034); last = now; if (hold || !shut) return false;
    if (shut === 1) { v += 2600 * dt; a += v * dt; if (a >= 0) { a = 0; v = 0; shut = 2; el.dataset.t = now; hit(); } }
    else if (now - el.dataset.t > 420) { v += ((rest - a) * 90 - v * 13) * dt; a += v * dt; if (Math.abs(a - rest) < .1 && Math.abs(v) < 1) { a = rest; shut = 0; } }
    put(); return true;
  });
  put(); return { clap };
}
