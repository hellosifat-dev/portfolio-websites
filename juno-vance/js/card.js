// Record sleeves as printed board: two inks that do not quite meet, a thumb cut, the ring the record has rubbed
// into the front, and corners that have been in and out of a crate for a year.
const PULP = new Image(); PULP.src = 'media/card.webp';
export function sleeve(c, t, i) {
  const draw = () => {
    const w = c.clientWidth, h = c.clientHeight; if (!w) return; const r = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = w * r; c.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); let s = 31 + i * 97; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const cut = w * .17, path = new Path2D(); path.moveTo(0, 3); path.quadraticCurveTo(0, 0, 3, .6); path.lineTo(w / 2 - cut, 0); path.arc(w / 2, -cut * .35, cut * 1.06, 2.8, .34, true); path.lineTo(w - 3, .4); path.quadraticCurveTo(w, 0, w, 3.4); path.lineTo(w, h); path.lineTo(0, h); path.closePath();
    g.save(); g.clip(path); g.fillStyle = `color-mix(in srgb, ${t.bg}, #fff 18%)`; g.fillRect(0, 0, w, h);
    // second ink: a screen of dots, a hair out of register with the keyline
    const ox = 1.1 - rnd() * 2.2, oy = .9 - rnd() * .5, st = 5.2; g.fillStyle = t.paint; g.globalAlpha = .9; for (let y = 8; y < h * .72; y += st) for (let x = 8 + (Math.round(y / st) % 2) * st / 2; x < w - 7; x += st) { const u = (x - w / 2) / w, v = (y - h * .04) / w, d = Math.hypot(u, v), a = Math.atan2(v, u), q = (.5 + .5 * Math.cos(d * 46 + Math.cos(a * t.petals) * 1.5)) * (1 - y / h / .72) ** .7 * st * .62; if (q > .4) { g.beginPath(); g.arc(x + ox, y + oy, q, 0, 7); g.fill(); } }
    g.globalAlpha = .92; g.strokeStyle = '#00382b'; g.lineWidth = 1.6; g.strokeRect(7, 7, w - 14, h + 20); g.globalAlpha = 1;
    // ring wear, scuffs along the edges, soft corners: the ink is gone and the board shows
    g.strokeStyle = '#fffaf0'; for (let k = 0; k < 120; k++) { const a = rnd() * 6.28; g.globalAlpha = .05 + rnd() * .2; g.lineWidth = .4 + rnd() * 1.5; g.beginPath(); g.arc(w / 2, h * .62, w * (.415 + (rnd() - .5) * .02), a, a + .05 + rnd() * .3); g.stroke(); }
    for (let k = 0; k < 110; k++) { const e = rnd() * (w + h * 2), l = 2 + rnd() * rnd() * 20; g.globalAlpha = .25 + rnd() * .6; g.lineWidth = .6 + rnd() * 1.5; g.beginPath(); if (e < h) { g.moveTo(.4, e); g.lineTo(.4, e + l); } else if (e < h + w) { g.moveTo(e - h, .5); g.lineTo(e - h + l, .5); } else { g.moveTo(w - .4, e - h - w); g.lineTo(w - .4, e - h - w + l); } g.stroke(); }
    for (const x of [0, w]) for (let k = 0; k < 16; k++) { g.globalAlpha = .12 + rnd() * .5; g.beginPath(); g.moveTo(x, 2 + rnd() * 9); g.lineTo(x + (x ? -1 : 1) * (2 + rnd() * 9), rnd() * 2); g.stroke(); }
    for (let k = 0; k < 9; k++) { const x = rnd() * w, y = rnd() * h; g.globalAlpha = .1 + rnd() * .25; g.lineWidth = .5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 50, y + rnd() * 26); g.stroke(); } g.globalAlpha = 1;
    if (PULP.naturalWidth) { g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(PULP, 'repeat'); g.fillRect(0, 0, w, h); }
    // light comes from the upper left; the board bends a little towards its folded edges
    g.globalCompositeOperation = 'source-over'; const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(255,255,255,.34)'); l.addColorStop(.05, 'rgba(255,255,255,0)'); l.addColorStop(.9, 'rgba(0,40,30,0)'); l.addColorStop(1, 'rgba(0,40,30,.2)'); g.fillStyle = l; g.fillRect(0, 0, w, h); const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(255,255,255,.12)'); d.addColorStop(1, 'rgba(0,40,30,.14)'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.restore();
    g.strokeStyle = 'rgba(255,252,244,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(2, .8); g.lineTo(w / 2 - cut, .8); g.arc(w / 2, -cut * .35, cut * 1.06, 2.8, .34, true); g.lineTo(w - 2, .8); g.stroke();
  };
  new ResizeObserver(draw).observe(c); if (!PULP.complete) PULP.addEventListener('load', draw, { once: true });
}
