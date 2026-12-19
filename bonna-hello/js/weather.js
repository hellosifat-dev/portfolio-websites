// What is in the air each season. One 2D canvas over the picture.
const KINDS = {
  pollen: { n: 46, make: (r) => ({ s: 1 + r() * 2.5, vx: .1 + r() * .25, vy: -.05 + r() * .1, a: .25 + r() * .5, col: '#fff3b0', wob: 1.6 }), draw: dot },
  rain: { n: 170, make: (r) => ({ s: 14 + r() * 30, vx: -1.6, vy: 9 + r() * 8, a: .12 + r() * .3, col: '#dff1ff', wob: 0 }), draw: streak },
  fluff: { n: 54, make: (r) => ({ s: 2 + r() * 5, vx: .5 + r() * .9, vy: -.12 + r() * .3, a: .5 + r() * .5, col: '#ffffff', wob: 2.4 }), draw: fluff },
  chaff: { n: 60, make: (r) => ({ s: 2 + r() * 4, vx: .3 + r() * .5, vy: .15 + r() * .4, a: .4 + r() * .5, col: '#ffd98a', wob: 2, rot: r() * 6 }), draw: flake },
  fog: { n: 9, make: (r) => ({ s: 260 + r() * 420, vx: .12 + r() * .2, vy: 0, a: .05 + r() * .08, col: '#ffffff', wob: .3 }), draw: blob },
  petals: { n: 64, make: (r) => ({ s: 6 + r() * 12, vx: -.4 + r() * 1.2, vy: .5 + r() * 1.3, a: .7 + r() * .3, col: ['#f0562a', '#e23d8a', '#ffd23f', '#ff8a3c'][r() * 4 | 0], wob: 2.6, rot: r() * 6 }), draw: petal },
};
function dot(g, p) { g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); }
function streak(g, p) { g.lineWidth = .4 + p.s / 40; g.strokeStyle = p.col; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * p.s / p.vy, p.y - p.s); g.stroke(); }
function fluff(g, p) { g.beginPath(); g.arc(p.x, p.y, p.s * .5, 0, 7); g.fill(); g.lineWidth = .6; g.strokeStyle = p.col; for (let i = 0; i < 5; i++) { const a = p.ph + i * 1.256; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(a) * p.s * 1.8, p.y + Math.sin(a) * p.s * 1.8); g.stroke(); } }
function flake(g, p) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot + p.ph); g.fillRect(-p.s, -p.s * .25, p.s * 2, p.s * .5); g.restore(); }
function blob(g, p) { const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); }
function petal(g, p) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot + p.ph * .6); g.scale(1, .55 + .45 * Math.sin(p.ph * 1.3)); g.beginPath(); g.moveTo(0, -p.s); g.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .7, p.s * .7, 0, p.s); g.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .9, -p.s * .5, 0, -p.s); g.fill(); g.restore(); }

export function createWeather(canvas) {
  const g = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, kind = null, ps = [], out = [], vis = true, raf = 0, gust = 0, seed = 7, px = -9999, py = 0;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  new ResizeObserver(fit).observe(canvas); fit();
  const spawn = (K, anywhere) => { const p = K.make(r); p.K = K; p.x = r() * W; p.y = anywhere ? r() * H : -40; p.ph = r() * 6; p.life = 1; return p; };
  let before = 0; const drops = [];
  function step(now) { raf = 0; if (!vis || document.hidden) { before = 0; return; } const f = before ? Math.min(3, (now - before) / 16.67) : 1; before = now;
    g.clearRect(0, 0, W, H); gust *= Math.pow(.96, f);
    const all = out.concat(ps);
    for (const p of all) { p.ph += .02 * p.wob * f;
      let ax = 0, ay = 0; const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
      if (p.K === KINDS.rain) { if (d2 < 8800 && dy < 12 && !p.dying) { // the hand keeps a dry circle: each drop that meets it breaks
          for (let i = 0; i < 3 && drops.length < 160; i++) { const a = Math.atan2(dy, dx) + (r() - .5) * 1.5, v = 1.4 + r() * 2.6; drops.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, l: 1 }); } p.y = -40 - r() * 60; p.x = r() * (W + 120); } }
      else if (d2 < 26000 && p.K !== KINDS.fog) { const q = (1 - d2 / 26000) * 2.8; ax = dx / Math.sqrt(d2 + 1) * q; ay = dy / Math.sqrt(d2 + 1) * q; }
      p.x += (p.vx + Math.sin(p.ph) * p.wob * .35 + gust * (p.K === KINDS.rain ? .3 : 1) + ax) * f; p.y += (p.vy + Math.cos(p.ph * .7) * p.wob * .2 + ay) * f;
      if (p.dying) p.life -= .03 * f;
      if (p.y > H + 60 || p.x > W + p.s + 60 || p.x < -p.s - 60 || p.y < -80) { if (p.dying) p.life = 0; else { Object.assign(p, spawn(p.K, false)); if (p.vy <= .2) { p.x = p.vx > 0 ? -p.s : W + p.s; p.y = r() * H; } } }
      g.globalAlpha = Math.max(0, p.a * p.life); g.fillStyle = p.col; p.K.draw(g, p); }
    g.fillStyle = '#e9f6ff'; for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy += .16 * f; d.x += d.vx * f; d.y += d.vy * f; d.l -= .028 * f; if (d.l <= 0) { drops.splice(i, 1); continue; } g.globalAlpha = d.l * .85; g.beginPath(); g.arc(d.x, d.y, 1 + d.l * 1.3, 0, 7); g.fill(); }
    out = out.filter((p) => p.life > 0); g.globalAlpha = 1;
    if ((ps.length || out.length || drops.length) && !document.querySelector("dialog[open]")) raf = requestAnimationFrame(step); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; kick(); }).observe(canvas);
  document.addEventListener('visibilitychange', kick); document.querySelector('dialog')?.addEventListener('close',kick);
  return {
    set(k) { if (k === kind) return; kind = k; for (const p of ps) p.dying = true; out = out.concat(ps); const K = KINDS[k]; ps = [];
      if (K) { const n = Math.round(K.n * (W < 760 ? .5 : 1)); for (let i = 0; i < n; i++) ps.push(spawn(K, true)); } kick(); },
    gust(v) { gust = Math.max(-14, Math.min(14, gust + v)); },
    pointer(x, y) { px = x; py = y; },
  };
}

