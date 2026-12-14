// A strip of card folded back and forth. Every panel is hinged to the one before it.
import { $$, reduced, clamp } from './core.js';
export function concertina(list) {
  const L = $$('li', list); if (reduced || !L.length) return; list.classList.add('fan'); let hand = null, pull = 0, shown = -1, near = false;
  const draw = () => {
    const r = list.getBoundingClientRect(), v = innerHeight, p = clamp((v * 0.98 - r.top) / (v * 0.62)), a = clamp(1 - p - pull, 0, 1); if (a === shown) return; shown = a; const t = ((8 + a * 70) * Math.PI) / 180, deg = 8 + a * 70, c = Math.cos(t), s = Math.sin(t), tall = L[1].offsetTop > L[0].offsetTop + 20; let at = 0;
    L.forEach((e, i) => { const n = tall ? e.offsetHeight : e.offsetWidth, home = tall ? e.offsetTop : e.offsetLeft, odd = i % 2, z = odd ? -n * s : 0; e.style.transformOrigin = tall ? '50% 0' : '0 50%'; e.style.transform = tall ? `translate3d(0,${(at - home).toFixed(1)}px,${z.toFixed(1)}px) rotateX(${(odd ? deg : -deg).toFixed(2)}deg)` : `translate3d(${(at - home).toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(odd ? -deg : deg).toFixed(2)}deg)`; e.style.setProperty('--dim', (odd ? 0.05 : 0.14) + a * (odd ? 0.1 : 0.34)); at += n * c; });
  };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) draw(); }, { rootMargin: '200px' }).observe(list); addEventListener('scroll', () => near && draw(), { passive: true }); addEventListener('resize', () => { shown = -1; draw(); });
  list.addEventListener('pointerdown', (e) => { hand = [e.clientX, pull]; }); addEventListener('pointermove', (e) => { if (!hand) return; pull = clamp(hand[1] + (e.clientX - hand[0]) / (list.clientWidth * 0.8), -0.9, 1); draw(); }); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { if (!hand) return; hand = null; const from = pull, t0 = performance.now(), f = (t) => { if (hand) return; const k = clamp((t - t0) / 500); pull = from * (1 - k) ** 3 * Math.cos(k * 7); draw(); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  draw();
}
