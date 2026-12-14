// One place decides how sharp canvases are. Slow frames lower it a step at a time.
const small = matchMedia('(max-width: 900px)').matches;
export const Q = { k: 1, cap: small ? 1.5 : 1.75, n: 0, sum: 0, last: 0 };
export const dpr = () => Math.min(devicePixelRatio || 1, Q.cap) * Q.k;
export function tick(t) { const ms = t - Q.last; if (!ms) return; Q.last = t; if (ms > 120) return; Q.sum += ms; if (++Q.n < 40) return; if (Q.sum / Q.n > 20 && Q.k > 0.6) Q.k = Math.max(0.6, Q.k - 0.2); Q.n = Q.sum = 0; }
