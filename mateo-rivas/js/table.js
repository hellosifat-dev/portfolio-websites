// The light table. Eight films cut into loose strips of negative. Push them around; the loupe turns what is under it into a picture.
import { $, esc, clamp, smooth, REDUCE, onFrame, onScreen, kick } from './core.js';
import { FILMS, ph } from './data.js';

const MAG = 2.5, rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
export function table(el) {
  el.classList.add('table');
  el.innerHTML = `<canvas class="table-c" aria-hidden="true"></canvas><div class="loupe" tabindex="0" role="application" aria-roledescription="loupe" aria-label="Loupe. Move it with the arrow keys"><canvas aria-hidden="true"></canvas><i></i></div><div class="table-say"><p aria-live="polite"></p><button type="button" class="btn btn-line">Next film</button><a class="btn" href="films.html">See the shots</a></div>`;
  const c = $('.table-c', el), g = c.getContext('2d'), lp = $('.loupe', el), lc = $('canvas', lp), lg = lc.getContext('2d'), say = $('.table-say p', el), go = $('.table-say a', el);
  let W = 0, H = 0, D = 1, R = 0, SH = 0, fh = 0, S = [], order = [], seen = false, begun = false, hold = null, drag = null, dirty = true, last = 0, at = '', goal = null;
  const L = { x: 0, y: 0, vx: 0, vy: 0 };
  const small = () => W < 760;
  function sizeUp() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || (w === W && h === H)) return; const k = W ? w / W : 0, kh = H ? h / H : 0; W = w; H = h; D = Math.min(devicePixelRatio, small() ? 1.5 : 1.75);
    c.width = W * D; c.height = H * D; R = small() ? 92 : clamp(W * .105, 120, 190); lp.style.width = lp.style.height = R * 2 + 'px'; lc.width = lc.height = R * 2 * D; SH = small() ? 132 : clamp((H - 120) / 4.15, 120, 220); fh = SH * .72;
    const films = small() ? FILMS.slice(0, 6) : FILMS, rows = small() ? 3 : 4;
    S = films.map((f, i) => {
      const fw = fh * f.ratio, gap = SH * .07, n = f.shots.length, len = n * (fw + gap) + gap, row = i % rows, right = i >= rows, o = S[i];
      const s = { f, i, fw, gap, len, n, imgs: o?.imgs || [], bmp: null, vx: 0, vy: 0, va: 0, x: 0, y: 0, a: 0 };
      if (o && k) { s.x = o.x * k; s.y = o.y * kh; s.a = o.a; } else { s.x = small() ? (right ? W * .5 + len * .42 : W * .5 - len * .1) : right ? W - len * .5 + W * .07 : len * .5 - W * (.03 + .05 * (i % 2)); s.y = small() ? 78 + row * SH * 1.28 + (right ? SH * .62 : 0) : SH * .62 + row * SH * 1.03; s.a = [-.035, .022, -.018, .04, .03, -.026, .016, -.034][i]; }
      return s;
    });
    if (order.length !== S.length) order = S.map((_, i) => i).reverse(); if (!k) { L.x = W * (small() ? .62 : .38); L.y = small() ? H * .34 : H * .42; } else { L.x *= k; L.y *= kh; }
    S.forEach(s => later(s.i)); if (!k) [L.x, L.y] = home(); dirty = true; kick();
  }
  // Holes along both edges, so many per frame of film
  const holes = (g2, s, from, to, fn) => { const p = SH * .155, w = SH * .075, h = SH * .062; for (let x = Math.max(p * .5, Math.floor(from / p) * p + p * .5); x < Math.min(s.len, to); x += p) for (const y of [SH * .035, SH - SH * .035 - h]) { rr(g2, x - w / 2, y, w, h, 2); fn(); } };
  const fx = (s, k) => s.gap + k * (s.fw + s.gap), fy = () => (SH - fh) / 2;
  function paint(s) { // the negative: inverted, then seen through the orange base
    const b = s.bmp ||= document.createElement('canvas'); b.width = Math.ceil(s.len * D); b.height = Math.ceil(SH * D); const q = b.getContext('2d'); q.scale(D, D);
    q.fillStyle = '#e98a3c'; rr(q, 0, 0, s.len, SH, 3); q.fill();
    for (let k = 0; k < s.n; k++) { const im = s.imgs[k], x = fx(s, k), y = fy(); q.save(); rr(q, x, y, s.fw, fh, 3); q.clip(); q.fillStyle = '#fff'; q.fillRect(x, y, s.fw, fh); if (im?.ok) { q.globalCompositeOperation = 'difference'; q.drawImage(im, x, y, s.fw, fh); } else { q.fillStyle = '#b9a08c'; q.fillRect(x, y, s.fw, fh); } q.globalCompositeOperation = 'multiply'; q.fillStyle = '#f29a52'; q.fillRect(x, y, s.fw, fh); q.restore(); }
    edge(q, s); q.globalCompositeOperation = 'destination-out'; holes(q, s, 0, s.len, () => q.fill()); q.globalCompositeOperation = 'source-over';
  }
  const edge = (q, s) => { q.fillStyle = 'rgba(94, 30, 6, .8)'; q.font = `700 ${SH * .05}px "Hanken Grotesk", sans-serif`; q.textBaseline = 'middle'; for (let k = 0; k < s.n; k++) { q.fillText(`${k + 1}${'A'}`, fx(s, k) + 4, SH * .118); q.fillText(k % 2 ? 'RIVAS 5219' : s.f.title.toUpperCase(), fx(s, k) + 4, SH - SH * .118); } };
  const todo = new Set(); let busyPaint = false; // one strip at a time, in quiet moments
  const later = t => { todo.add(t); if (busyPaint) return; busyPaint = true; const next = () => { const i = todo.values().next().value; if (i === undefined) { busyPaint = false; return; } todo.delete(i); paint(S[i]); dirty = true; kick(); setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(next, { timeout: 200 }) : next()), 20); }; setTimeout(next, 60); };
  function load() { for (const s of S) s.f.shots.forEach((sh, k) => { const im = new Image(); im.decoding = 'async'; im.onload = () => { im.ok = true; const t = S.find(z => z.f === s.f); t.imgs[k] = im; if (t.imgs.slice(0, t.n).every(i => i?.complete)) later(t.i); }; im.src = ph(sh.img, small() ? 420 : 620, s.f.ratio, 64); s.imgs[k] = im; }); }

  const local = (s, x, y) => { const dx = x - s.x, dy = y - s.y, cs = Math.cos(s.a), sn = Math.sin(s.a); return [dx * cs + dy * sn + s.len / 2, -dx * sn + dy * cs + SH / 2]; };
  const under = (x, y) => { for (let i = order.length - 1; i >= 0; i--) { const s = S[order[i]], [u, v] = local(s, x, y); if (u > 0 && u < s.len && v > 0 && v < SH) return s; } return null; };
  const centre = (s, k) => { const u = fx(s, k) + s.fw / 2 - s.len / 2; return [s.x + u * Math.cos(s.a), s.y + u * Math.sin(s.a)]; };
  // the whole frame nearest the middle of the table
  const home = () => { let m = [W / 2, H / 2], best = 1e9; for (const i of order) for (let j = 0; j < S[i].n; j++) { const p = centre(S[i], j), d = Math.hypot(p[0] - W * (small() ? .5 : .4), p[1] - H * .4); if (d < best && under(...p) === S[i]) { best = d; m = p; } } return m; };
  function read() { const s = under(L.x, L.y); if (!s) return; const k = clamp(Math.floor((local(s, L.x, L.y)[0] - s.gap / 2) / (s.fw + s.gap)), 0, s.n - 1), id = s.f.id + k; if (id === at) return; at = id; say.innerHTML = `<b>${esc(s.f.title)}</b><span>${esc(s.f.shots[k].title)}, ${s.f.shots[k].lens} mm. Shot in ${s.f.ratio}:1</span>`; go.href = `film.html?id=${s.f.id}`; }

  function draw() {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    for (const i of order) { const s = S[i]; g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.globalAlpha = .2; g.fillStyle = '#7a3b12'; g.fillRect(-s.len / 2 + 3, -SH / 2 + 4, s.len, SH); g.globalAlpha = .96; if (s.bmp) g.drawImage(s.bmp, -s.len / 2, -SH / 2, s.len, SH); g.restore(); }
    // the loupe looks at the same table, closer, and gives the pictures back
    const q = lg; q.setTransform(D, 0, 0, D, 0, 0); q.fillStyle = '#fffaf2'; q.fillRect(0, 0, R * 2, R * 2); q.translate(R, R); q.scale(MAG, MAG); q.translate(-L.x, -L.y); const reach = R / MAG + 4;
    for (const i of order) {
      const s = S[i], [u, v] = local(s, L.x, L.y); if (v < -reach || v > SH + reach || u < -reach || u > s.len + reach) continue; q.save(); q.translate(s.x, s.y); q.rotate(s.a); q.translate(-s.len / 2, -SH / 2);
      const a = Math.max(0, u - reach * 1.2), b = Math.min(s.len, u + reach * 1.2); q.fillStyle = '#d9702a'; q.fillRect(a, 0, b - a, SH); q.fillStyle = '#fffaf2'; holes(q, s, a, b, () => q.fill()); q.save(); q.beginPath(); q.rect(a, 0, b - a, SH); q.clip(); edge(q, s); q.restore();
      for (let k = 0; k < s.n; k++) { const x = fx(s, k); if (x > b || x + s.fw < a) continue; q.save(); rr(q, x, fy(), s.fw, fh, 3); q.clip(); const im = s.imgs[k]; if (im?.ok) q.drawImage(im, x, fy(), s.fw, fh); else { q.fillStyle = '#3a1830'; q.fillRect(x, fy(), s.fw, fh); } q.restore(); }
      q.restore();
    }
    lp.style.transform = `translate(${L.x - R}px,${L.y - R}px)`;
  }

  const pos = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const floor = () => H - (small() ? 150 : 96);
  c.addEventListener('pointerdown', e => { if (e.button) return; const [x, y] = pos(e), s = under(x, y); drag = { x, y, moved: 0, s, t: performance.now() }; if (s) { order = order.filter(i => i !== s.i); order.push(s.i); goal = null; dirty = true; el.classList.add('push'); } kick(); });
  lp.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); lp.focus({ preventScroll: true }); const [x, y] = pos(e); hold = { dx: L.x - x, dy: L.y - y }; goal = null; lp.setPointerCapture(e.pointerId); lp.classList.add('held'); kick(); });
  addEventListener('pointermove', e => {
    if (!hold && !drag) return; const [x, y] = pos(e);
    if (hold) { const nx = clamp(x + hold.dx, 0, W), ny = clamp(y + hold.dy, 20, floor()); L.vx = nx - L.x; L.vy = ny - L.y; L.x = nx; L.y = ny; dirty = true; kick(); return; }
    const dx = x - drag.x, dy = y - drag.y, s = drag.s; drag.moved += Math.hypot(dx, dy); drag.x = x; drag.y = y; if (!s || drag.moved < 5) return;
    const rx = x - s.x, ry = y - s.y, I = s.len * s.len / 7 + rx * rx + ry * ry, da = clamp((rx * dy - ry * dx) / I, -.06, .06), now = performance.now(), dt = Math.max(.008, (now - drag.t) / 1000); drag.t = now;
    s.x += dx; s.y += dy; s.a += da; s.vx = s.vx * .5 + dx / dt * .5; s.vy = s.vy * .5 + dy / dt * .5; s.va = s.va * .5 + da / dt * .5; dirty = true; kick();
  });
  const up = e => {
    if (hold) { hold = null; lp.classList.remove('held'); kick(); }
    if (!drag) return; const { s, moved, x, y, t } = drag; drag = null; el.classList.remove('push'); if (s && performance.now() - t > 90) s.vx = s.vy = s.va = 0;
    if (e.type === 'pointerup' && moved < 6 && s) { const k = clamp(Math.floor((local(s, x, y)[0] - s.gap / 2) / (s.fw + s.gap)), 0, s.n - 1); goal = centre(s, k); } kick();
  }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  lp.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); const b = goal || [L.x, L.y]; goal = [clamp(b[0] + d[0] * 60, 0, W), clamp(b[1] + d[1] * 60, 20, floor())]; kick(); } else if (e.key === 'Enter') go.click(); });
  let nth = -1; $('.table-say button', el).addEventListener('click', () => { const now = under(L.x, L.y); nth = ((now ? now.i : nth) + 1) % S.length; const s = S[nth]; order = order.filter(i => i !== nth); order.push(nth); let k = 0, best = 1e9; for (let j = 0; j < s.n; j++) { const d = Math.abs(centre(s, j)[0] - W / 2); if (d < best) { best = d; k = j; } } const m = centre(s, k); if (m[0] < R * .6 || m[0] > W - R * .6) { s.vx = (W / 2 - m[0]) * 3; goal = null; nextUp = [s, k]; } else goal = m; dirty = true; kick(); });
  let nextUp = null, settle = false;
  sizeUp(); new ResizeObserver(sizeUp).observe(el); document.fonts?.ready.then(() => S.forEach(s => later(s.i)));
  onScreen(el, v => { if (v && !begun) { begun = true; load(); } }, '80% 0px');
  onScreen(el, v => { if (v && !seen && !el.dataset.in) { el.dataset.in = 1; if (!REDUCE) { S.forEach((s, i) => { const off = i % 2 ? W * .7 : -W * .7; s.x += off; s.vx = -off * 3; }); goal = null; settle = true; } } seen = v; dirty = true; kick(); }, '-10% 0px');
  onFrame(now => {
    const dt = clamp((now - last) / 1000, .004, .034); last = now; if (!seen || !W) return false; let busy = !!hold || !!drag;
    for (const s of S) { if (drag?.s === s) continue; const sp = Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.va) * 300; if (sp < 2) { s.vx = s.vy = s.va = 0; } else { const f = Math.exp(-dt * 3); s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt; s.vx *= f; s.vy *= f; s.va *= f; dirty = busy = true; } const mx = s.len * .5 + W * .5 - 120, ox = s.x - W / 2, cx = clamp(ox, -mx + 0, mx), cy = clamp(s.y, SH * .3, floor() - SH * .2); if (cx !== ox || cy !== s.y) { s.x += (W / 2 + cx - s.x) * Math.min(1, dt * 8); s.y += (cy - s.y) * Math.min(1, dt * 8); if (Math.abs(W / 2 + cx - s.x) + Math.abs(cy - s.y) > .5) dirty = busy = true; } }
    if (settle && !busy) { settle = false; goal = home(); } if (drag || hold) settle = false;
    if (nextUp && Math.abs(nextUp[0].vx) < 30) { goal = centre(...nextUp); nextUp = null; }
    if (goal) { const k = REDUCE ? 1 : 1 - Math.exp(-dt * 9); L.x += (clamp(goal[0], 0, W) - L.x) * k; L.y += (clamp(goal[1], 20, floor()) - L.y) * k; dirty = busy = true; if (Math.hypot(clamp(goal[0], 0, W) - L.x, clamp(goal[1], 20, floor()) - L.y) < .4) goal = null; }
    if (dirty) { draw(); read(); dirty = false; } return busy || !!nextUp;
  });
}
