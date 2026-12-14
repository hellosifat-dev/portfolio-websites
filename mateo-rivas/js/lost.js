// The page is on the cutting-room floor in three pieces. Push two ends together and they splice.
import { $, $$, clamp, REDUCE, onFrame, kick } from './core.js';
import './end.js';
const floor = $('.scraps'), P = $$('.scrap', floor).map((el, i) => ({ el, i, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, w: 0, h: 0 })), say = $('#splice'); let W = 0, H = 0, hold = null, last = 0, joined = new Set(), z = 3;
const START = [[.19, .42, -11], [.8, .44, 13], [.5, .6, -5]];
const size = () => { const w = floor.clientWidth, h = floor.clientHeight; if (!w) return; P.forEach((p, i) => { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; if (!W) { p.x = START[i][0] * w; p.y = START[i][1] * h; p.a = START[i][2]; } else { p.x *= w / W; p.y *= h / H; } }); W = w; H = h; kick(); };
const group = p => { const s = new Set([p]); for (let k = 0; k < 2; k++) for (const j of joined) { const [a, b] = j.split('').map(n => P[n]); if (s.has(a)) s.add(b); if (s.has(b)) s.add(a); } return [...s]; };
function splice(a, b) { // a's right end meets b's left end
  const j = `${a.i}${b.i}`; if (joined.has(j)) return; joined.add(j); a.el.classList.add('taped'); const t = a.a * Math.PI / 180, d = (a.w + b.w) / 2, nx = a.x + Math.cos(t) * d, ny = a.y + Math.sin(t) * d, g = group(b).filter(p => !group0(a, j).includes(p)); for (const p of g) { p.x += nx - b.x; p.y += ny - b.y; p.a = a.a; p.vx = p.vy = p.va = 0; }
  if (joined.size === 2) { say.textContent = 'Spliced. Good as new.'; floor.classList.add('whole'); hold = null; P.forEach(p => { p.home = 1; }); } else say.textContent = 'One more piece.'; kick();
}
const group0 = (a, not) => { const keep = joined; joined = new Set([...keep].filter(j => j !== not)); const g = group(a); joined = keep; return g; };
P.forEach(p => {
  p.el.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); p.el.setPointerCapture(e.pointerId); p.el.focus({ preventScroll: true }); hold = { p, x: e.clientX, y: e.clientY, t: performance.now() }; group(p).forEach(o => { o.el.style.zIndex = ++z; o.home = 0; }); kick(); });
  p.el.addEventListener('pointermove', e => { if (hold?.p !== p) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y, t = performance.now(), dt = Math.max(.008, (t - hold.t) / 1000); hold.x = e.clientX; hold.y = e.clientY; hold.t = t; for (const o of group(p)) { o.x += dx; o.y += dy; o.vx = o.vx * .5 + dx / dt * .5; o.vy = o.vy * .5 + dy / dt * .5; } if (group(p).length === 1) p.a += (Math.round(p.a / 180) * 180 - p.a) * .16; kick(); });
  const up = () => { if (hold?.p === p) { if (performance.now() - hold.t > 90) group(p).forEach(o => { o.vx = o.vy = 0; }); hold = null; kick(); } }; p.el.addEventListener('pointerup', up); p.el.addEventListener('pointercancel', up);
  p.el.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); p.a *= .6; group(p).forEach(o => { o.x += d[0] * 30; o.y += d[1] * 30; }); kick(); });
});
$('#do-splice').addEventListener('click', () => { splice(P[0], P[1]); splice(P[1], P[2]); });
new ResizeObserver(size).observe(floor); size();
onFrame(now => {
  const dt = clamp((now - last) / 1000, .004, .034); last = now; if (!W) return false; let busy = !!hold;
  for (const p of P) { if (hold && group(hold.p).includes(p)) continue; if (p.home) { const d = p.w * (p.i - 1), k = REDUCE ? 1 : 1 - Math.exp(-dt * 8); p.x += (W / 2 + d - p.x) * k; p.y += (H * .5 - p.y) * k; p.a += (0 - p.a) * k; if (Math.abs(p.a) + Math.abs(W / 2 + d - p.x) > .1) busy = true; continue; } const f = Math.exp(-dt * 4); p.vx = clamp(p.vx, -900, 900); p.vy = clamp(p.vy, -900, 900); p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= f; p.vy *= f; const cx = clamp(p.x, 40, W - 40), cy = clamp(p.y, 40, H - 40); if (cx !== p.x) p.vx *= -.4; if (cy !== p.y) p.vy *= -.4; p.x = cx; p.y = cy; if (Math.abs(p.vx) + Math.abs(p.vy) > 4) busy = true; }
  for (const [a, b] of [[P[0], P[1]], [P[1], P[2]]]) { const t = a.a * Math.PI / 180, u = b.a * Math.PI / 180, ex = a.x + Math.cos(t) * a.w / 2, ey = a.y + Math.sin(t) * a.w / 2, sx = b.x - Math.cos(u) * b.w / 2, sy = b.y - Math.sin(u) * b.w / 2; if (Math.hypot(ex - sx, ey - sy) < a.w * .16) splice(a, b); }
  for (const p of P) p.el.style.transform = `translate(${p.x - p.w / 2}px,${p.y - p.h / 2}px) rotate(${p.a}deg)`; return busy;
});
