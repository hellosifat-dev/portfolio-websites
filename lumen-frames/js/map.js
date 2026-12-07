// Expedition map: a generative topographic field (canvas 2D, marching squares) under an SVG route
// that draws itself. Real coordinates drive the projection, the graticule labels and the scale bar.
import { clamp, lerp, esc, REDUCE } from './core.js';

const NS = 'http://www.w3.org/2000/svg';
const mk = (n, a = {}, parent) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.append(e); return e; };

// seeded value noise
function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function noise2(seed) {
  const r = rng(seed), P = 64, g = Array.from({ length: P * P }, r);
  const at = (x, y) => g[((y % P + P) % P) * P + ((x % P + P) % P)];
  const sm = t => t * t * (3 - 2 * t);
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    return lerp(lerp(at(xi, yi), at(xi + 1, yi), xf), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), xf), yf); };
  return (x, y) => n(x, y) * .55 + n(x * 2.1 + 7, y * 2.1 + 3) * .3 + n(x * 4.3 + 1, y * 4.3 + 9) * .15;
}

function drawTopo(canvas, seed, w, h, accentPts) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const N = noise2(seed), cell = w < 600 ? 9 : 12, cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1, sc = 1 / 150;
  const f = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) f[y * cols + x] = N(x * cell * sc, y * cell * sc);
  const levels = 14;
  for (let li = 1; li < levels; li++) {
    const lv = .18 + li * .045;
    const major = li % 4 === 0;
    ctx.strokeStyle = major ? 'rgba(236,230,218,.13)' : 'rgba(236,230,218,.06)';
    ctx.lineWidth = major ? 1 : .8;
    ctx.beginPath();
    for (let y = 0; y < rows - 1; y++) for (let x = 0; x < cols - 1; x++) {
      const a = f[y * cols + x], b = f[y * cols + x + 1], c = f[(y + 1) * cols + x + 1], d = f[(y + 1) * cols + x];
      const idx = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
      if (idx === 0 || idx === 15) continue;
      const X = x * cell, Y = y * cell, t = (p, q) => (lv - p) / (q - p);
      const top = [X + t(a, b) * cell, Y], right = [X + cell, Y + t(b, c) * cell], bot = [X + t(d, c) * cell, Y + cell], left = [X, Y + t(a, d) * cell];
      const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
      switch (idx) {
        case 1: case 14: seg(left, top); break;
        case 2: case 13: seg(top, right); break;
        case 3: case 12: seg(left, right); break;
        case 4: case 11: seg(right, bot); break;
        case 5: seg(left, top); seg(right, bot); break;
        case 6: case 9: seg(top, bot); break;
        case 7: case 8: seg(left, bot); break;
        case 10: seg(top, right); seg(left, bot); break;
      }
    }
    ctx.stroke();
  }
  // a warm glow under the route
  accentPts.forEach(([x, y]) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 90);
    g.addColorStop(0, 'rgba(227,155,59,.10)'); g.addColorStop(1, 'rgba(227,155,59,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 90, y - 90, 180, 180);
  });
}

const kmBetween = (a, b) => { const R = 6371, dLa = (b.lat - a.lat) * Math.PI / 180, dLo = (b.lon - a.lon) * Math.PI / 180;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

/**
 * Build a route map into `host` for a story. Returns { setProgress(p) } where p runs 0..stops-1 (fractional).
 */
export function routeMap(host, st, { labels = true, compact = false, inset = null } = {}) {
  host.classList.add('rmap');
  host.innerHTML = '';
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const svg = mk('svg', { 'aria-hidden': 'true' });
  host.append(canvas, svg);
  const desc = document.createElement('p'); desc.className = 'sr-only';
  desc.textContent = `Route map of ${st.title}: ` + st.stops.map(s => `${s.name}, day ${s.day}`).join('; ') + '.';
  host.append(desc);
  let state = { p: 0 }, parts = null;

  function build() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = '';
    const lat0 = st.stops.reduce((s, p) => s + p.lat, 0) / st.stops.length, kx = Math.cos(lat0 * Math.PI / 180);
    const xs = st.stops.map(s => s.lon * kx), ys = st.stops.map(s => -s.lat);
    let minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const padX = compact ? .14 : .16, padY = compact ? .2 : .2;
    const spanX = Math.max(maxX - minX, .05), spanY = Math.max(maxY - minY, .05);
    const ins = (typeof inset === 'function' ? inset(w, h) : inset) || { l: 0, r: 0, t: 0, b: 0 };
    const bw = w * (1 - ins.l - ins.r), bh = h * (1 - ins.t - ins.b), bx = w * ins.l + bw / 2, by = h * ins.t + bh / 2;
    const scale = Math.min(bw * (1 - padX * 2) / spanX, bh * (1 - padY * 2) / spanY);
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const P = s => [bx + (s.lon * kx - cx) * scale, by + (-s.lat - cy) * scale];
    const pts = st.stops.map(P);
    const inv = (x, y) => ({ lon: ((x - bx) / scale + cx) / kx, lat: -((y - by) / scale + cy) });

    drawTopo(canvas, st.id, w, h, pts);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';

    // graticule
    const tl = inv(0, 0), br = inv(w, h);
    const spanLon = br.lon - tl.lon, stepsDeg = [.05, .1, .25, .5, 1, 2, 5, 10, 20];
    const stepD = stepsDeg.find(s => spanLon / s <= (compact ? 5 : 7)) || 20;
    const gr = mk('g', { class: 'grat' }, svg);
    const fmt = (v, pos, neg) => `${Math.abs(v).toFixed(stepD < 1 ? (stepD < .1 ? 2 : 1) : 0)}°${v >= 0 ? pos : neg}`;
    for (let lon = Math.ceil(tl.lon / stepD) * stepD; lon < br.lon; lon += stepD) {
      const x = w / 2 + (lon * kx - cx) * scale;
      mk('line', { x1: x, y1: 0, x2: x, y2: h }, gr);
      if (labels) mk('text', { x: x + 4, y: h - 8 }, gr).textContent = fmt(lon, 'E', 'W');
    }
    for (let lat = Math.ceil(br.lat / stepD) * stepD; lat < tl.lat; lat += stepD) {
      const y = h / 2 + (-lat - cy) * scale;
      mk('line', { x1: 0, y1: y, x2: w, y2: y }, gr);
      if (labels) mk('text', { x: 6, y: y - 5 }, gr).textContent = fmt(lat, 'N', 'S');
    }

    // segments
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], mode = st.stops[i].mode;
      let d;
      if (mode === 'flight') {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        d = `M${a[0]},${a[1]} Q${mx},${my - len * .28} ${b[0]},${b[1]}`;
      } else {
        // a wandering path between stops: subdivide and offset by noise, then smooth
        const r = rng(st.id + i), n = 7, ptsS = [a];
        const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.hypot(nx, ny) || 1;
        for (let k = 1; k < n; k++) { const t = k / n, off = (r() - .5) * .16 * L * Math.sin(Math.PI * t); ptsS.push([lerp(a[0], b[0], t) + nx / L * off, lerp(a[1], b[1], t) + ny / L * off]); }
        ptsS.push(b);
        d = `M${ptsS[0][0].toFixed(1)},${ptsS[0][1].toFixed(1)}`;
        for (let k = 0; k < ptsS.length - 1; k++) {
          const p0 = ptsS[k - 1] || ptsS[k], p1 = ptsS[k], p2 = ptsS[k + 1], p3 = ptsS[k + 2] || p2;
          const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
          d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
        }
      }
      segs.push({ d, mode });
    }
    const ghost = mk('g', { class: 'ghost' }, svg);
    segs.forEach(s => mk('path', { d: s.d, class: s.mode === 'flight' ? 'fl' : '' }, ghost));
    const live = mk('g', { class: 'live' }, svg);
    const defs = mk('defs', {}, svg);
    const segEls = segs.map((s, i) => {
      if (s.mode === 'flight') {
        const id = `m${st.id}${i}${Math.random().toString(36).slice(2, 6)}`;
        const mask = mk('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h }, defs);
        const mp = mk('path', { d: s.d, stroke: '#fff', 'stroke-width': 8, fill: 'none' }, mask);
        const vis = mk('path', { d: s.d, class: 'fl', mask: `url(#${id})` }, live);
        const len = mp.getTotalLength();
        mp.style.strokeDasharray = len; mp.style.strokeDashoffset = len;
        return { el: mp, path: mp, len };
      }
      const p = mk('path', { d: s.d }, live);
      const len = p.getTotalLength();
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      return { el: p, path: p, len };
    });
    // stops
    const stopsG = mk('g', { class: 'stops' }, svg);
    const stopEls = pts.map((p, i) => {
      const g = mk('g', { class: 'stop', transform: `translate(${p[0].toFixed(1)},${p[1].toFixed(1)})` }, stopsG);
      mk('circle', { r: 9, class: 'halo' }, g);
      mk('circle', { r: 3.6, class: 'dot' }, g);
      if (labels) {
        const right = p[0] < w * .72;
        const t = mk('text', { x: right ? 12 : -12, y: -10, 'text-anchor': right ? 'start' : 'end', class: 'nm' }, g);
        t.textContent = st.stops[i].name;
        const t2 = mk('text', { x: right ? 12 : -12, y: 8, 'text-anchor': right ? 'start' : 'end', class: 'dy' }, g);
        t2.textContent = `Day ${st.stops[i].day}`;
      }
      return g;
    });
    const marker = mk('g', { class: 'marker' }, svg);
    mk('circle', { r: 14, class: 'ring' }, marker);
    mk('circle', { r: 5 }, marker);
    // scale bar: 1/5 of width, rounded to a nice km
    if (labels) {
      const kmPerPx = kmBetween(inv(0, h / 2), inv(100, h / 2)) / 100;
      const niceKm = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(k => k / kmPerPx > w * .1) || 1000;
      const px = niceKm / kmPerPx, sb = mk('g', { class: 'scalebar', transform: `translate(${w - px - 24},${24})` }, svg);
      mk('path', { d: `M0,6 V12 H${px} V6` }, sb);
      mk('text', { x: px, y: 0, 'text-anchor': 'end' }, sb).textContent = `${niceKm} km`;
      const na = mk('g', { class: 'north', transform: `translate(${w - 32},${h - 48})` }, svg);
      mk('path', { d: 'M0,-14 L6,6 L0,2 L-6,6 Z' }, na);
      mk('text', { x: 0, y: 22, 'text-anchor': 'middle' }, na).textContent = 'N';
    }
    parts = { segEls, stopEls, marker, pts };
    apply();
  }

  function apply() {
    if (!parts) return;
    const p = clamp(state.p, 0, st.stops.length - 1);
    parts.segEls.forEach((s, i) => {
      const local = clamp(p - i, 0, 1);
      s.el.style.strokeDashoffset = (s.len * (1 - local)).toFixed(1);
    });
    parts.stopEls.forEach((g, i) => g.classList.toggle('on', p >= i - .02));
    parts.stopEls.forEach((g, i) => g.classList.toggle('now', Math.round(p) === i));
    const k = Math.floor(p), f = p - k;
    let pt;
    if (k >= parts.segEls.length) pt = parts.pts[parts.pts.length - 1];
    else { const s = parts.segEls[k]; const q = s.path.getPointAtLength(s.len * f); pt = [q.x, q.y]; }
    parts.marker.setAttribute('transform', `translate(${pt[0].toFixed(1)},${pt[1].toFixed(1)})`);
  }

  let ro = new ResizeObserver(() => build());
  ro.observe(host);
  build();
  return {
    setProgress(p) { state.p = p; apply(); },
    get progress() { return state.p; },
  };
}

/** Small route glyph used on story cards: just the shape, drawn with stroke-dash on hover. */
export function routeGlyph(st, w = 120, h = 64) {
  const lat0 = st.stops.reduce((s, p) => s + p.lat, 0) / st.stops.length, kx = Math.cos(lat0 * Math.PI / 180);
  const xs = st.stops.map(s => s.lon * kx), ys = st.stops.map(s => -s.lat);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const sc = Math.min((w - 16) / Math.max(maxX - minX, .01), (h - 16) / Math.max(maxY - minY, .01));
  const P = i => [(w - (maxX - minX) * sc) / 2 + (xs[i] - minX) * sc, (h - (maxY - minY) * sc) / 2 + (ys[i] - minY) * sc];
  let d = '';
  st.stops.forEach((s, i) => { const [x, y] = P(i); d += (i ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); });
  const dots = st.stops.map((s, i) => { const [x, y] = P(i); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 0 || i === st.stops.length - 1 ? 3 : 2}"/>`; }).join('');
  return `<svg class="glyph" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" pathLength="1"/>${dots}</svg>`;
}
export { esc };
