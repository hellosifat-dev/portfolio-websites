// Minu, the studio cat: a jointed paper puppet. Her head follows the pointer (or the thumb, or the tilt of
// the phone), and on the home page she jumps from one place to the next as you read.
import { $$, reduced, clamp } from './core.js';

const W = 160, H = 176;
const piece = (n) => { const m = new Image(480, 528); m.src = `art/m/${n}.webp`; m.alt = ''; m.draggable = false; return m; };

/* ---------- where everybody looks ---------- */
const gaze = { x: innerWidth / 2, y: innerHeight * 0.4, at: 0, tx: 0, ty: 0, lean: false }, all = new Set(); let run = 0;
const wake = () => { gaze.at = performance.now(); run ||= requestAnimationFrame(turn); };
addEventListener('pointermove', (e) => { gaze.x = e.clientX; gaze.y = e.clientY; gaze.lean = false; wake(); }, { passive: true });
addEventListener('pointerdown', (e) => { gaze.x = e.clientX; gaze.y = e.clientY; gaze.lean = false; wake(); }, { passive: true });
addEventListener('touchmove', (e) => { gaze.x = e.touches[0].clientX; gaze.y = e.touches[0].clientY; gaze.lean = false; wake(); }, { passive: true });
addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; const x = clamp(e.gamma / 28, -1, 1), y = clamp((e.beta - 45) / 30, -1, 1); if (Math.abs(x - gaze.tx) + Math.abs(y - gaze.ty) < 0.06) return; gaze.tx = x; gaze.ty = y; gaze.lean = true; wake(); });
function turn(t) {
  run = 0; let busy = false;
  all.forEach((p) => {
    if (!p.el.isConnected) return; if (!p.seen) return;
    const r = p.el.getBoundingClientRect(); let x = gaze.tx, y = gaze.ty;
    if (!gaze.lean) { x = clamp((gaze.x - r.left - r.width / 2) / (r.width * 1.6 + 120), -1, 1); y = clamp((gaze.y - r.top - r.height * 0.33) / (r.height * 1.4 + 120), -1, 1); }
    p.x += (x - p.x) * 0.16; p.y += (y - p.y) * 0.16; if (Math.abs(x - p.x) + Math.abs(y - p.y) > 0.01) busy = true; p.pose();
  });
  if (busy) run = requestAnimationFrame(turn);
}

export class Puppet {
  constructor() {
    const el = (this.el = document.createElement('div')); el.className = 'minu'; el.setAttribute('aria-hidden', 'true');
    this.head = document.createElement('div'); this.head.className = 'm-head'; this.face = document.createElement('div'); this.face.className = 'm-face';
    const tail = piece('tail'); tail.className = 'm-tail'; this.face.append(piece('face')); this.eyes = [-1, 1].map((s) => { const e = document.createElement('i'); e.className = `m-eye ${s < 0 ? 'l' : 'r'}`; e.append(document.createElement('b')); this.face.append(e); return e.firstChild; });
    this.head.append(piece('skull'), this.face); el.append(tail, piece('body'), piece('collar'), this.head);
    this.x = this.y = 0; this.seen = false; new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) wake(); }).observe(el); all.add(this);
    el.addEventListener('click', () => this.hop()); if (!reduced) this.live();
  }
  /** A blink or a flick of the tail now and then, so nothing has to run in between. */
  live() { setTimeout(() => { if (this.seen && !document.hidden) { const c = Math.random() < 0.6 ? 'blink' : 'flick'; this.el.classList.add(c); setTimeout(() => this.el.classList.remove(c), c === 'blink' ? 130 : 800); } this.live(); }, 1300 + Math.random() * 2600); }
  pose() { const { x, y } = this; this.head.style.transform = `translate(${(x * 4).toFixed(2)}%,${(y * 1.3 + 2.2).toFixed(2)}%) rotate(${(x * 9 + x * y * 5).toFixed(2)}deg)`; this.face.style.transform = `translate(${(x * 5.4).toFixed(2)}%,${(y * 3.4).toFixed(2)}%)`; this.eyes.forEach((e) => (e.style.transform = `translate(${(x * 62).toFixed(0)}%,${(y * 14).toFixed(0)}%)`)); }
  hop() { if (reduced) return; this.el.animate([{ transform: 'none' }, { transform: 'scale(1.1,.82)', offset: 0.18 }, { transform: 'translateY(-46%) scale(.94,1.1) rotate(-5deg)', offset: 0.5 }, { transform: 'scale(1.12,.84)', offset: 0.84 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); }
}

/* ---------- the walk through the page ----------
   A perch is an empty <i class="perch"> placed by CSS. Minu lives inside the perch she sits on, so the layout
   carries her; only while she is in the air does she belong to the window. */
export class Walk {
  constructor(stops) {
    this.p = new Puppet(); this.stops = stops.filter((s) => s.perch && s.zone); this.now = null; this.air = document.createElement('div'); this.air.className = 'm-air'; document.body.append(this.air);
    addEventListener('scroll', () => this.look(), { passive: true }); addEventListener('resize', () => this.look()); this.look(true);
  }
  look(first) {
    if (this.jump) return; let hit = this.stops[0]; const line = innerHeight * 0.62;
    for (const s of this.stops) if (s.zone.getBoundingClientRect().top <= line && (!s.when || s.when())) hit = s;
    if (hit !== this.now) this.go(hit, first || reduced);
  }
  go(stop, still) {
    const from = this.p.el.getBoundingClientRect(), old = this.now; this.now = stop; old?.leave?.();
    const land = () => { stop.perch.append(this.p.el); this.p.el.style.cssText = ''; this.jump = 0; stop.land?.(); wake(); };
    if (still || !this.p.el.isConnected) return land();
    const end = stop.perch.getBoundingClientRect(); if (end.bottom < -200 || end.top > innerHeight + 400) return land();
    const w0 = from.width || 80, x0 = from.left, y0 = clamp(from.bottom, -40, innerHeight + w0 * 1.2), el = this.p.el; this.air.append(el); const t0 = performance.now(), T = 720, w = stop.perch.offsetWidth || 80; el.style.cssText = `left:0;top:0;bottom:auto;width:${w}px`;
    const f = (t) => {
      const k = clamp((t - t0) / T), e = k * k * (3 - 2 * k), r = stop.perch.getBoundingClientRect(), s = (w0 + (r.width - w0) * e) / w, h = w * (H / W), x = x0 + (r.left - x0) * e, y = y0 + (r.bottom - y0) * e - Math.sin(k * Math.PI) * Math.min(190, innerHeight * 0.2), v = Math.cos(k * Math.PI);
      el.style.transform = `translate(${x}px,${y - h}px) scale(${s * (1 - 0.08 * Math.abs(v))},${s * (1 + 0.14 * Math.abs(v))}) rotate(${(x > x0 ? 1 : -1) * -v * 12}deg)`; el.style.transformOrigin = '0 100%';
      if (k < 1) return requestAnimationFrame(f); land(); el.animate([{ transform: 'scale(1.16,.78)' }, { transform: 'scale(.95,1.07)', offset: 0.5 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); this.look();
    };
    this.jump = requestAnimationFrame(f);
  }
}
$$('[data-minu]').forEach((e) => e.append(new Puppet().el));
