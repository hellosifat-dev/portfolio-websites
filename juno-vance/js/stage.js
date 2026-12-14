// One plate of paint for the whole page. Each section keeps a place for it (.spot) and the plate travels from
// place to place as you scroll, together with the dots of the headings (.dt).
import { $$, REDUCE, FINE, clamp, lerp, smooth, onFrame, kick } from './core.js';
import { E } from './engine.js';
import { TRACKS, source } from './data.js';
import { Disc, flat, press } from './disc.js';
import { Dots, SHAPES } from './dots.js';
import { hearing } from './sound.js';

const root = document.documentElement;
export function makeStage(track = TRACKS[0]) {
  const canvas = document.createElement('canvas'); canvas.className = 'stage'; canvas.setAttribute('aria-hidden', 'true'); document.body.prepend(canvas);
  const spots = $$('.spot').map(el => ({ el, box: el.closest('[data-stop]') || el, tilt: +el.dataset.tilt, near: +(el.dataset.near || 4.2) })), heads = $$('.dt'), hosts = heads.map(h => h.closest('[data-stop]') || h);
  const S = { disc: null, dots: null, cur: track, at: { x: 0, y: 0, r: 0, tilt: 1 }, k: 0, f: 0, frame: [] }, hist = []; let dirty = 4, last = 0, bg = '';
  try { const d = S.disc = new Disc(canvas, { view: { dist: 4.2 } }); d.onresize = () => { dirty = 3; kick(); }; d.colour(track, true); press(d, track, source(track), 9, REDUCE ? 2.4 : 1.2); d.cam = 1; }
  catch { root.classList.add('nogl', 'plain'); const s = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; dirty = 3; kick(); }; s(); addEventListener('resize', s); for (let i = 0; i < 130; i++) hist.push([Math.max(0, Math.cos(i * .24)) ** 4, .6, .3, 0]); }
  if (REDUCE) root.classList.add('plain');
  // Dots need the typeface. If it is late or missing the headings stay ordinary text.
  S.ready = !S.disc || REDUCE ? Promise.resolve(false) : Promise.race([document.fonts.load('100 60px Handjet', 'Juno').then(f => f.length > 0), new Promise(r => setTimeout(r, 2500, false))]).then(ok => {
    if (!ok) { root.classList.add('plain'); return false; }
    const d = S.dots = new Dots(S.disc, heads); d.want = [...SHAPES[S.cur.id]]; d.shape = [...d.want]; let t = 0, w = innerWidth; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { d.measure(); kick(); }, 120); }); document.fonts.ready.then(() => { d.measure(); kick(); });
    S.disc.under = gl => d.draw(gl, S.hk, S.hf, S.dt, u => S.disc.hist[(((S.disc.head - (u * 46 | 0)) % 256 + 256) % 256) * 4]); kick(); return true;
  });
  const place = s => { const b = s.el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2, tilt: s.tilt, near: s.near }; };
  // How far along the page: between stop k and stop k + 1
  const along = boxes => { const h = innerHeight; let k = 0, f = 0; for (let i = 1; i < boxes.length; i++) { const t = boxes[i].getBoundingClientRect().top, p = smooth(h * .92, h * .1, t); if (p >= 1) k = i; else { if (p > 0) { k = i - 1; f = p; } break; } } return [k, f]; };
  S.paint = (t, x, z) => { S.cur = t; if (S.disc) { REDUCE || x === undefined ? S.disc.colour(t, REDUCE) : S.disc.pour(t, x, z); } if (S.dots) S.dots.want = [...SHAPES[t.id]]; dirty = 4; kick(); };
  S.over = (x, y) => { const c = canvas.getBoundingClientRect(); if (!S.disc) { const a = S.at; return Math.hypot(x - a.x, (y - a.y) / Math.sin(a.tilt)) < a.r ? [(x - a.x) / a.r, (y - a.y) / a.r] : null; } return S.disc.pick((x - c.left) / c.width, (y - c.top) / c.height); };
  onFrame(t => {
    const dt = S.dt = Math.min(.05, (t - last) / 1000), raw = (t - last) / 1000; last = t; const still = REDUCE && !hearing();
    [S.k, S.f] = along(spots.map(s => s.box)); const [hk, hf] = along(hosts); S.hk = hk; S.hf = hf;
    const A = place(spots[S.k]), B = S.f > 0 ? place(spots[S.k + 1]) : A, f = REDUCE ? Math.round(S.f) : S.f, a = S.at; for (const n of ['x', 'y', 'r', 'tilt', 'near']) a[n] = lerp(A[n], B[n], f); a.y -= Math.sin(f * Math.PI) * innerHeight * .05;
    let lv = E.levels(dt); if (REDUCE) lv = lv.map(v => v * .4);
    const H = canvas.clientHeight, W = canvas.clientWidth, shown = a.r > 2 && a.y + a.r > -60 && a.y - a.r < H + 60 && a.x + a.r > -60 && a.x - a.r < W + 60;
    for (const fn of S.frame) fn(lv, t, dt);
    if (still && dirty <= 0 && !scrolled) return false; dirty--; scrolled = false;
    if (S.disc) {
      const d = S.disc; d.pace(raw); if (!still) d.feed(lv, dt); else if (d.to) d.colour(S.look || S.cur, true);
      if (!REDUCE && S.calm !== true) for (const h of E.heard) if (h.v === 'clap') d.splash(4); else if (h.v === 'kick' && E.now % 16 === 0) d.splash(3, 1.1);
      Object.assign(d.view, { tilt: a.tilt, dist: a.near, f: a.r * 2 * a.near / H, x: a.x / W * 2 - 1, y: 1 - a.y / H * 2 }); d.hidden = !shown; d.render();
    } else { if (!still) { hist.unshift([...lv, t / 900]); hist.length = Math.min(hist.length, 130); } if (shown) flat(canvas, S.cur, r => hist[Math.min(hist.length - 1, r * 120 | 0)] || [0, 0, 0, 0], Math.sin(a.tilt), [a.x, a.y, a.r]); else canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); }
    return !still;
  });
  let scrolled = true; addEventListener('scroll', () => { scrolled = true; }, { passive: true });
  // Touch the paint anywhere on the page: it ripples, and left to right closes and opens the filter
  if (S.disc) {
    let down = false, lp = 0, px = 0, py = 0; const busy = e => e.target.closest?.('button,a,input,[data-grab]');
    const at = (e, w) => { const p = S.over(e.clientX, e.clientY), n = performance.now(); if (!p) return false; if (n - lp > 90 || w > .8) { S.disc.poke(...p, w); lp = n; kick(); } if (down) E.cutoff(clamp(.25 + e.clientX / innerWidth * .9)); return true; };
    addEventListener('pointerdown', e => { if (busy(e)) return; down = true; px = e.clientX; py = e.clientY; if (S.dots) { S.dots.ptr.x = px; S.dots.ptr.y = py; S.dots.ptr.v = 1.4; } if (at(e, 1) && !REDUCE) S.disc.splash(5, .9, ...S.over(px, py)); });
    addEventListener('pointermove', e => { const v = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; if (S.dots) { const p = S.dots.ptr; p.x = px; p.y = py; p.v = Math.min(1.5, p.v + v * .02); } if ((down || FINE) && !busy(e)) at(e, down ? .7 : .28); }, { passive: true });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (down) { down = false; E.cutoff(1); } });
  }
  return S;
}
