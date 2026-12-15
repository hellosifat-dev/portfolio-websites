// Prints on a rope. Each one is a small pendulum, and the rope carries a knock to its neighbours.
const grid = document.querySelector('#lines'), NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => calm.matches || document.body.classList.contains('paused'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const all = [...grid.querySelectorAll('article')].map((el, i) => ({ el, b: el.querySelector('button'), rest: [-.7, 1.1, -1.2, .6, -.5][i % 5], a: 0, w: 0, y: 0, v: 0 }));
let rows = [], raf = 0, last = 0, seen = false, held = null, moved = false, lastY = scrollY, wide = 0, gut = 0;
function hang() { grid.classList.add('strung'); grid.querySelectorAll('.rope').forEach((r) => r.remove()); rows = []; wide = document.documentElement.clientWidth; gut = grid.getBoundingClientRect().left;
  for (const p of all) { if (p.el.hidden) continue; p.top = p.el.offsetTop; p.x = p.el.offsetLeft + p.b.offsetLeft * 0 + p.el.offsetWidth / 2 + gut; let r = rows.find((q) => Math.abs(q.top - p.top) < 30); if (!r) rows.push(r = { top: p.top, list: [] }); r.list.push(p); }
  for (const r of rows) { r.list.sort((a, b) => a.x - b.x); const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'rope'); s.setAttribute('aria-hidden', 'true'); s.style.top = r.top - 2 + 'px'; s.style.left = -gut + 'px'; r.paths = [0, 1].map(() => s.appendChild(document.createElementNS(NS, 'path'))); grid.append(s); }
  draw(); go(); }
function draw() { for (const r of rows) { const P = [[-20, -26], ...r.list.map((p) => [p.x, p.y]), [wide + 20, -26]]; let d = `M${P[0]}`; for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], end = i === 1 || i === P.length - 1, sag = (x1 - x0) * (end ? .0 : -.035); d += `Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag + (end ? 9 : 0)} ${x1} ${y1}`; } r.paths.forEach((q) => q.setAttribute('d', d)); }
  for (const p of all) if (!p.el.hidden) { p.b.style.setProperty('--a', (p.rest + p.a).toFixed(3) + 'deg'); p.b.style.setProperty('--y', p.y.toFixed(2) + 'px'); } }
function tick(ms) { raf = 0; if (!seen || still()) { last = 0; return; } const dt = last ? Math.min(.033, (ms - last) / 1000) : .016; last = ms; let alive = held ? 1 : 0;
  for (const r of rows) r.list.forEach((p, i) => { const L = r.list[i - 1], R = r.list[i + 1]; if (held !== p) { p.w += (-p.a * 34 - p.w * 1.15 + ((L ? L.w : 0) + (R ? R.w : 0)) * .28) * dt; p.a = clamp(p.a + p.w * dt, -18, 18); }
    const pull = ((L ? L.y : 0) + (R ? R.y : 0)) * .45; p.v += ((pull - p.y * 1.9) * 95 - p.v * 5) * dt; if (held === p) { p.y += (p.drop - p.y) * .25; p.v = 0; } else p.y = clamp(p.y + p.v * dt, -22, 46); if (Math.abs(p.a) + Math.abs(p.w) * .1 + Math.abs(p.y) + Math.abs(p.v) * .05 > .05) alive = 1; });
  draw(); if (alive) go(); else last = 0; }
const go = () => { if (!raf && seen && !still()) raf = requestAnimationFrame(tick); };
function kick(p, w, v = 0) { p.w = clamp(p.w + w, -90, 90); p.v += v; go(); }
for (const p of all) { let lx = 0, lt = 0;
  p.b.addEventListener('pointerenter', (e) => { lx = e.clientX; lt = e.timeStamp; });
  p.b.addEventListener('pointermove', (e) => { if (held === p) { const dx = e.clientX - held.sx, dy = e.clientY - held.sy; if (Math.abs(dx) + Math.abs(dy) > 7) { moved = true; p.b.classList.add('held'); } if (moved) { const g = clamp(-dx * .11, -22, 22); p.w = (g - p.a) * 14; p.a = g; p.drop = clamp(dy * .25, -8, 44); go(); } return; }
    if (e.pointerType === 'touch') return; const t = Math.max(8, e.timeStamp - lt), s = (e.clientX - lx) / t, r = p.b.getBoundingClientRect(), arm = clamp((e.clientY - r.top) / r.height, 0, 1); lx = e.clientX; lt = e.timeStamp; kick(p, -clamp(s, -3, 3) * 1.1 * arm); });
  p.b.addEventListener('pointerdown', (e) => { moved = false; if (still() || e.button || e.pointerType === 'touch') return; held = p; p.sx = e.clientX; p.sy = e.clientY; p.drop = p.y; p.b.setPointerCapture(e.pointerId); });
  const drop = () => { if (held === p) { held = null; p.b.classList.remove('held'); go(); } }; p.b.addEventListener('pointerup', drop); p.b.addEventListener('pointercancel', drop);
  p.b.addEventListener('touchstart', (e) => { const r = p.b.getBoundingClientRect(); kick(p, ((e.touches[0].clientX - r.left) / r.width - .5) * -70, 60); }, { passive: true }); p.b.addEventListener('mousedown', (e) => e.preventDefault()); p.b.addEventListener('dragstart', (e) => e.preventDefault()); }
grid.addEventListener('click', (e) => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
// walking past makes a draught
addEventListener('scroll', () => { const d = clamp(scrollY - lastY, -90, 90); lastY = scrollY; if (!seen || still()) return; for (const r of rows) r.list.forEach((p, i) => { p.v -= d * .55; p.w += d * .02 * (i % 2 ? 1 : -1); }); go(); }, { passive: true });
document.querySelectorAll('.filters button').forEach((b) => b.addEventListener('click', () => requestAnimationFrame(() => { for (const p of all) { p.y = p.v = 0; } hang(); if (!still()) for (const r of rows) r.list.forEach((p) => { p.v = 150; p.w = (Math.random() - .5) * 40; }); go(); })));
new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { rootMargin: '100px' }).observe(grid); new ResizeObserver(hang).observe(grid); new MutationObserver(() => { if (still()) { for (const p of all) p.a = p.w = p.y = p.v = 0; draw(); } }).observe(document.body, { attributeFilter: ['class'] });

// The shop downstairs: glass bangles on a rod. Run a hand along them.
const c = document.querySelector('.bangles'), x = c.getContext('2d'), GLASS = ['#c4125a', '#ffbf2e', '#0f7a63', '#2a4fa3', '#e2552b', '#7a2a86', '#12a08c', '#d92b4b'];
let W = 0, H = 0, D = 1, set = [], bon = false, br = 0, bl = 0;
function fitB() { W = c.clientWidth; H = c.clientHeight; D = Math.min(2, devicePixelRatio); c.width = W * D; c.height = H * D; const gap = W < 700 ? 13 : 17, n = Math.floor((W + 40) / gap); set = Array.from({ length: n }, (_, i) => ({ x: -20 + i * gap, a: 0, w: 0, c: GLASS[(Math.floor(i / 4) * 3 + (i % 4 === 3 ? 1 : 0)) % GLASS.length], thin: i % 4 === 3 })); paintB(); }
function paintB() { x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); const R = H * .37, y = 26, squash = .34;
  x.fillStyle = '#5b3317'; x.fillRect(0, y - 7, W, 14); x.fillStyle = '#b87f45'; x.fillRect(0, y - 5, W, 4);
  for (const b of set) { x.save(); x.translate(b.x, y - 8); x.rotate(b.a); x.translate(0, R); const sq = squash + Math.min(.4, Math.abs(b.a) * .5); x.lineWidth = b.thin ? 4 : 7; x.strokeStyle = '#0b2b2633'; x.beginPath(); x.ellipse(4, 5, R * sq, R, 0, 0, 7); x.stroke(); x.strokeStyle = b.c; x.beginPath(); x.ellipse(0, 0, R * sq, R, 0, 0, 7); x.stroke(); x.lineWidth = 1.6; x.strokeStyle = '#ffffffb8'; x.beginPath(); x.ellipse(0, 0, R * sq - 1, R - 1, 0, 3.5, 4.5); x.stroke(); x.beginPath(); x.ellipse(0, 0, R * sq + 1, R + 1, 0, .5, 1.1); x.stroke(); x.restore(); } }
function tickB(ms) { br = 0; if (!bon || still()) { bl = 0; return; } const dt = bl ? Math.min(.033, (ms - bl) / 1000) : .016; bl = ms; let alive = 0; for (const b of set) { b.w += (-b.a * 46 - b.w * 1.5) * dt; b.a += b.w * dt; if (Math.abs(b.a) + Math.abs(b.w) > .004) alive = 1; }
  for (let i = 1; i < set.length; i++) { const p = set[i - 1], q = set[i], over = q.a - p.a - .2; if (over > 0) { p.a += over / 2; q.a -= over / 2; const w = p.w; p.w = q.w * .92; q.w = w * .92; } } paintB(); if (alive) goB(); else bl = 0; }
const goB = () => { if (!br && bon && !still()) br = requestAnimationFrame(tickB); };
c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), px = e.clientX - r.left, d = clamp(e.movementX, -40, 40); for (const b of set) { const k = 1 - Math.abs(b.x - px) / 70; if (k > 0) b.w -= d * .06 * k; } goB(); });
new IntersectionObserver(([e]) => { const first = e.isIntersecting && !bon; bon = e.isIntersecting; if (first) set.forEach((b, i) => { b.w += 1.6 * Math.sin(i * .35); }); goB(); }).observe(c); new ResizeObserver(fitB).observe(c);
