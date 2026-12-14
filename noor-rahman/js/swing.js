// Things on a nail: a pendulum each. Brush past, pull them, scroll fast or tilt the phone and they swing.
import { reduced, clamp } from './core.js';
export function hang(els, { rest = () => 0, pull = 0.5, pre = '' } = {}) {
  const L = els.map((el, i) => ({ el, a: rest(i), v: 0, rest: rest(i), seen: false })); let run = 0, last = 0, drag = null, lean = 0;
  const put = (o) => (o.el.style.transform = `${pre}rotate(${o.a.toFixed(3)}deg)`); L.forEach(put); if (reduced) return { knock() {} };
  const step = (t) => { const dt = Math.min(0.03, (t - last) / 1000 || 0.016); last = t; let busy = !!drag; L.forEach((o) => { if (drag?.o === o) { const to = drag.a; o.v = (to - o.a) / Math.max(dt, 0.008) * 0.3; o.a += (to - o.a) * 0.35; } else { o.v += (-(o.a - o.rest - lean) * 46 - o.v * 1.5) * dt; o.a += o.v * dt; } if (Math.abs(o.v) > 0.12 || Math.abs(o.a - o.rest - lean) > 0.04) { busy = true; if (o.seen) put(o); } }); run = busy ? requestAnimationFrame(step) : 0; };
  const go = () => { if (!run) { last = performance.now(); run = requestAnimationFrame(step); } };
  const eye = new IntersectionObserver((es) => es.forEach((e) => { const o = L.find((i) => i.el === e.target); if (e.isIntersecting && !o.seen) { o.seen = true; o.v += 34 * (L.indexOf(o) % 2 ? 1 : -1); go(); } else o.seen = e.isIntersecting; })); L.forEach((o) => eye.observe(o.el));
  L.forEach((o) => {
    let moved = 0; o.el.addEventListener('pointermove', (e) => { if (drag || e.pointerType !== 'mouse') return; o.v += clamp(e.movementX, -30, 30) * 0.7; go(); });
    o.el.addEventListener('pointerdown', (e) => { moved = 0; drag = { o, x: e.clientX, from: o.a, a: o.a, id: e.pointerId }; go(); }); o.el.addEventListener('dragstart', (e) => e.preventDefault());
    addEventListener('pointermove', (e) => { if (drag?.o !== o) return; const d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); drag.a = clamp(drag.from - d * pull * 0.2, -26, 26); }, { passive: true }); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { if (drag?.o === o) { drag = null; go(); } })); o.el.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); moved = 0; } }, true);
  });
  let y = scrollY; addEventListener('scroll', () => { const d = scrollY - y; y = scrollY; if (L.some((o) => o.seen)) { L.forEach((o, i) => (o.v += clamp(d, -60, 60) * (i % 2 ? 0.1 : -0.1))); go(); } }, { passive: true });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; const v = clamp(-e.gamma * 0.35, -12, 12); if (Math.abs(v - lean) > 0.5) { lean = v; if (L.some((o) => o.seen)) go(); } });
  return { knock(i, v = 90) { L[i].v += v; go(); } };
}
