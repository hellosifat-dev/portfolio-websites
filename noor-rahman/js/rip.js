// A paper band seals each chapter. Scrolling tears it from left to right; you can also pull it with a finger.
import { $, reduced, clamp } from './core.js';
import { rng } from './paper.js';

const NS = 'http://www.w3.org/2000/svg';
export class Rip {
  constructor(el, seed = 1) {
    Object.assign(this, { el, seed, p: 0, hand: 0, shown: -1, gone: false, near: false, text: el.dataset.text }); el.setAttribute('aria-hidden', 'true'); this.build();
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; this.build(); } });
    new IntersectionObserver(([e]) => { this.near = e.isIntersecting; if (this.near) this.draw(); }, { rootMargin: '300px' }).observe(el);
    addEventListener('scroll', () => { if (this.near) this.draw(); }, { passive: true });
    let d = null; el.addEventListener('pointerdown', (e) => { if (reduced || this.gone) return; d = [e.clientX, this.p]; try { el.setPointerCapture(e.pointerId); } catch { /* touch that became a scroll */ } });
    el.addEventListener('pointermove', (e) => { if (!d) return; this.hand = Math.max(this.hand, d[1] + Math.abs(e.clientX - d[0]) / (this.w * 0.6)); this.draw(); }); ['pointerup', 'pointercancel'].forEach((n) => el.addEventListener(n, () => (d = null)));
  }
  build() {
    const w = (this.w = this.el.clientWidth), h = (this.h = this.el.clientHeight), q = rng(this.seed + 3), top = [], low = [], a = [], b = []; let x = -20, y = h * 0.5;
    while (x < w + 40) { y = clamp(y + (q() - 0.5) * 20, h * 0.4, h * 0.6); top.push([x, y]); a.push([x, y + 4 + q() * 8]); low.push([x, y + 4 + q() * 6]); b.push([x, y - 3 - q() * 5]); x += 7 + q() * 17; }
    this.mid = h * 0.5; const s = (l) => l.map(([i, j]) => `${i.toFixed(1)} ${j.toFixed(1)}`).join('L'), up = (l) => `M-20 0L${w * 0.3} 3L${w * 0.7} 0L${w + 40} 4L${s([...l].reverse())}Z`, dn = (l) => `M${s(l)}L${w + 40} ${h - 3}L${w * 0.62} ${h}L${w * 0.25} ${h - 4}L-20 ${h}Z`;
    const id = `rip${this.seed}`, size = Math.min(h * 0.82, (w * 1.72) / this.text.length), say = (c) => `<text clip-path="url(#${id}${c})" x="${w / 2}" y="${h * 0.5 + size * 0.33}" text-anchor="middle" font-size="${size.toFixed(1)}">${this.text}</text>`;
    const piece = (c, white, col) => `<svg class="rip-${c}" xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><clipPath id="${id}${c}"><path d="${col}"/></clipPath><path fill="#fffdfa" d="${white}"/><path class="rp" d="${col}"/>${say(c)}<path class="rq" d="${col}"/></svg>`;
    this.el.innerHTML = piece('low', dn(b), dn(low)) + piece('top', up(a), up(top)); this.low = $('.rip-low', this.el); this.shown = -1; if (this.near) this.draw();
  }
  draw() {
    if (reduced) return; const r = this.el.getBoundingClientRect(), v = innerHeight; this.p = Math.max(this.hand, clamp((v * 0.84 - r.top - r.height / 2) / (v * 0.4))); if (this.p === this.shown) return; this.shown = this.p;
    if (this.p >= 0.97 !== this.gone) { this.gone = !this.gone; this.el.classList.toggle('gone', this.gone); if (this.gone) return; } if (this.gone) return;
    const q = this.p / 0.97, tip = this.w * q; this.low.style.transformOrigin = `${tip.toFixed(0)}px ${this.mid.toFixed(0)}px`; this.low.style.transform = q ? `rotate(${(-Math.min(1, q * 4) * (2.4 + (1 - q) * (this.w < 700 ? 14 : 6))).toFixed(2)}deg)` : 'none';
  }
}
