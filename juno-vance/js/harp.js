// The end of every page: paint runs off the plate and stretches into strings. Pull one and it plays.
import { $, REDUCE, clamp, onFrame, onScreen, kick } from './core.js';
import { E } from './engine.js';
import { degree } from './synth.js';

const STEPS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 18];
// rim(x) gives the edge the paint runs from, track() the record whose paint and scale are used
export function harp(box, { rim, track, level = () => E.env }) {
  const c = $('canvas', box), x = c.getContext('2d'); let W, H, limit = 84, S = [], seen = false, last = 0, t0 = 0, held = null, px = null, py = 0;
  const size = () => { const r = Math.min(1.75, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); const n = W < 700 ? 6 : 11; S = Array.from({ length: n }, (_, i) => ({ i, x: 0, amp: 0, t: 9, s: .5, d: 0, len: REDUCE ? 1 : 0, w: (W < 700 ? 5 : 8) * (1.5 - i / n), bead: Math.random(), sp: .14 + Math.random() * .12, hit: 0 })); kick(); };
  size(); new ResizeObserver(size).observe(c); onScreen(c, v => { seen = v; if (v && !t0) t0 = performance.now(); kick(); }, '0px');
  const floor = () => H - Math.min(70, H * .1);
  function pluck(s, pull, at) {
    s.amp = clamp(pull, -90, 90); s.s = at; s.t = 0; s.d = 0; s.hit = 1; const t = track();
    if (E.on && E.rig) { if (!E.playing) E.fade(.68); E.rig.hit('bell', E.ctx.currentTime + .005, degree(t.root + 12, t.scale, STEPS[s.i]), .45 + Math.min(.55, Math.abs(pull) / 90), 1.5, .45); }
    box.dispatchEvent(new CustomEvent('pluck', { detail: s.i })); kick();
  }
  const pos = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  // a string is caught when the pointer crosses it, bends with the pointer, and lets go when it is stretched too far
  function move(e) {
    const [nx, ny] = pos(e); if (px === null) { px = nx; py = ny; return; }
    if (held) { const d = nx - held.x; held.s = clamp((ny - held.top) / (floor() - held.top), .12, .88); if (Math.abs(d) > limit || ny < held.top - 20) { pluck(held, held.d || d, held.s); held = null; } else held.d = d; kick(); }
    else for (const s of S) if (s.len > .95 && (px - s.x) * (nx - s.x) <= 0 && px !== nx && ny > s.top && ny < floor()) { if (held) pluck(held, nx - px, held.s); held = s; s.d = nx - s.x; s.s = clamp((ny - s.top) / (floor() - s.top), .12, .88); }
    px = nx; py = ny;
  }
  const drop = () => { if (held) pluck(held, held.d || 12, held.s); held = null; px = null; };
  box.addEventListener('pointermove', move, { passive: true }); box.addEventListener('pointerleave', drop); box.addEventListener('pointercancel', drop); box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') drop(); });
  box.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; const [nx, ny] = pos(e), s = S.reduce((a, b) => Math.abs(b.x - nx) < Math.abs(a.x - nx) ? b : a); if (Math.abs(s.x - nx) < 30 && s.len > .95) { held = s; s.d = nx - s.x || 1; s.s = clamp((ny - s.top) / (floor() - s.top), .12, .88); kick(); } px = nx; py = ny; });
  const wave = (u, t) => Math.sin(u * 7 + t * 1.1) * 4 + Math.sin(u * 17 - t * 1.7) * 2;
  onFrame(now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!seen) return false; const t = now / 1000, T = track(), fl = floor(), k = REDUCE ? 0 : level()[0], n = S.length; x.clearRect(0, 0, W, H); x.fillStyle = T.paint; let busy = !REDUCE;
    const R = rim(W, H); limit = clamp((R.x1 - R.x0) / n * .72, 22, 84);
    for (const s of S) {
      s.x = R.x0 + (R.x1 - R.x0) * (s.i + .5) / n; s.top = R.y(s.x) - 4; if (s.len < 1) s.len = Math.min(1, s.len + dt * (.5 + s.len * 3.4) * (1 + (s.i * 5 % 7) * .12)); s.t += dt; s.hit *= Math.exp(-dt * 4); s.bead = (s.bead + dt * s.sp * (1 + s.hit * 3)) % 1.3;
      const vib = s === held ? 0 : s.amp * Math.exp(-s.t * 2.6) * Math.cos(s.t * (46 + s.i * 5)); if (Math.abs(vib) > .3) busy = true; const L = (fl - s.top) * s.len, N = 26, l = [], r = [];
      for (let j = 0; j <= N; j++) {
        const u = j / N, y = s.top + u * L, bend = s === held ? s.d * (u < s.s ? u / s.s : (1 - u) / (1 - s.s)) : vib * Math.sin(Math.PI * u) + (REDUCE ? 0 : Math.sin(t * 1.3 + s.i + u * 3) * 1.6 * Math.sin(Math.PI * u) + k * 3 * Math.sin(u * 9 + s.i));
        const w = s.w * (.5 + 1.9 * Math.exp(-u * L / 15) + (s.len >= 1 ? 2.3 * Math.exp(-(1 - u) * L / 13) : .9 * Math.exp(-(((1 - u) * L - s.w) ** 2) / 90)) + .55 * Math.exp(-(((u - s.bead) * L) ** 2) / 160)) / (1 + Math.abs(s === held ? s.d : 0) / 130);
        l.push([s.x + bend - w, y]); r.push([s.x + bend + w, y]);
      }
      x.beginPath(); for (const p of l) x.lineTo(...p); if (s.len < 1) x.quadraticCurveTo((l[N][0] + r[N][0]) / 2, l[N][1] + s.w * 2.4, ...r[N]); for (const p of r.reverse()) x.lineTo(...p); x.fill();
      x.strokeStyle = `rgba(255,255,255,${.5 + s.hit * .5})`; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); for (let j = 2; j < N - 1; j++) x.lineTo(l[j][0] + (r[N - j][0] - l[j][0]) * .3, l[j][1]); x.stroke();
    }
    x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 90; i++) { const u = i / 90, X = u * W; let y = fl + (REDUCE ? 0 : wave(u, t)); for (const s of S) { const d = Math.abs(X - s.x); if (d < 150) y -= s.hit * 12 * Math.cos(d * .09 - s.t * 12) * Math.exp(-d / 50); } x.lineTo(X, y); } x.lineTo(W, H); x.fill();
    if (R.lip) { x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 90; i++) { const X = i / 90 * W; x.lineTo(X, R.y(X)); } x.lineTo(W, 0); x.fill(); }
    return busy;
  });
}
