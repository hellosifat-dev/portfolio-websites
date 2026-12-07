// Motion graphics drawn in SVG: architecture diagrams, line charts, the career git log,
// the contribution heatmap and the uptime strip. One stroke system: 1.5 px structure, 2-3 px data.
import { still, esc, clamp } from './core.js';

const NS = 'http://www.w3.org/2000/svg';
const W = 68, H = 28; // node half-size

function edgePath(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dy) < 10) { const s = Math.sign(dx); return `M${a.x + s * W} ${a.y} L${b.x - s * W} ${b.y}`; }
  if (Math.abs(dx) < 10) { const s = Math.sign(dy); return `M${a.x} ${a.y + s * H} L${b.x} ${b.y - s * H}`; }
  const sx = a.x + Math.sign(dx) * W, ey = b.y - Math.sign(dy) * H;
  return `M${sx} ${a.y} C${b.x} ${a.y} ${b.x} ${a.y} ${b.x} ${ey}`;
}

export function archSVG(arch, { route = null, label = 'Architecture diagram' } = {}) {
  const byId = Object.fromEntries(arch.nodes.map((n) => [n.id, n]));
  const edges = arch.edges.map(([a, b], i) => `<path class="edge" id="e-${i}" d="${edgePath(byId[a], byId[b])}"/>`).join('');
  const nodes = arch.nodes.map((n) => `<g class="node" data-id="${n.id}" transform="translate(${n.x - W} ${n.y - H})"><rect width="${W * 2}" height="${H * 2}" rx="10"/><text x="14" y="${n.s ? 24 : 33}">${esc(n.t)}</text>${n.s ? `<text class="sub" x="14" y="42">${esc(n.s)}</text>` : ''}</g>`).join('');
  const r = route ? `<path class="edge-hot" d="${route}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>` : '';
  return `<svg class="arch" viewBox="-24 24 608 228" role="img" aria-label="${esc(label)}">${edges}${r}${nodes}<g class="packets"></g></svg>`;
}

// Looping packets travelling along every edge. Paused when off-screen or in a hidden tab.
export function loopPackets(svg) {
  if (still) return;
  svg.classList.add('loop');
  const paths = [...svg.querySelectorAll('.edge')];
  const g = svg.querySelector('.packets');
  const pk = paths.map((p, i) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', '3.5');
    c.setAttribute('class', 'packet');
    g.appendChild(c);
    return { p, c, len: p.getTotalLength(), off: (i * 0.37) % 1, speed: 0.32 + (i % 3) * 0.08 };
  });
  const nodes = [...svg.querySelectorAll('.node')];
  let on = false, raf = 0, t0 = performance.now();
  const tick = (now) => {
    const t = (now - t0) / 1000;
    pk.forEach((k) => {
      const u = (t * k.speed + k.off) % 1;
      const pt = k.p.getPointAtLength(u * k.len);
      k.c.setAttribute('cx', pt.x.toFixed(1));
      k.c.setAttribute('cy', pt.y.toFixed(1));
      k.c.setAttribute('opacity', String(Math.sin(u * Math.PI).toFixed(2)));
    });
    const hot = Math.floor(t / 1.2) % nodes.length;
    nodes.forEach((n, i) => n.classList.toggle('on', i === hot));
    raf = requestAnimationFrame(tick);
  };
  const set = (v) => { if (v === on) return; on = v; if (on) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); };
  let vis = false;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; set(vis && !document.hidden); }).observe(svg);
  document.addEventListener('visibilitychange', () => set(vis && !document.hidden));
}

// Line chart with a "cutover" marker. Draws itself when revealed; hover shows values.
export function lineChart(c, { w = 640, h = 280 } = {}) {
  const pad = { l: 52, r: 18, t: 30, b: 34 };
  const max = Math.max(...c.values) * 1.08;
  const X = (i) => pad.l + (i / (c.values.length - 1)) * (w - pad.l - pad.r);
  const Y = (v) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const pts = c.values.map((v, i) => [X(i), Y(v)]);
  const line = (a) => a.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const before = pts.slice(0, c.cut + 1 > pts.length ? pts.length : c.cut);
  const after = pts.slice(c.cut - 1);
  const area = `${line(after)} L${X(c.values.length - 1)} ${h - pad.b} L${X(c.cut - 1)} ${h - pad.b} Z`;
  const fmtv = (v) => (v >= 100 ? Math.round(v).toLocaleString('en-US') : +v.toFixed(2)) + (c.unit ? ` ${c.unit}` : '');
  const ticks = [0, 0.5, 1].map((k) => { const v = (max / 1.08) * k; return `<line class="gl" x1="${pad.l}" x2="${w - pad.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${pad.l - 10}" y="${Y(v) + 4}" text-anchor="end">${v >= 100 ? Math.round(v).toLocaleString('en-US') : +v.toFixed(1)}</text>`; }).join('');
  const labels = c.labels.map((l, i) => `<text class="ax" x="${X(i)}" y="${h - 10}" text-anchor="middle">${esc(l)}</text>`).join('');
  const cx = (X(c.cut - 1) + X(c.cut)) / 2;
  const hits = pts.map(([x], i) => `<rect class="hit" data-i="${i}" x="${x - (w - pad.l - pad.r) / (pts.length - 1) / 2}" y="${pad.t}" width="${(w - pad.l - pad.r) / (pts.length - 1)}" height="${h - pad.t - pad.b}"/>`).join('');
  const svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(c.title)}: from ${fmtv(c.values[0])} to ${fmtv(c.values[c.values.length - 1])}. ${esc(c.note)} after ${esc(c.labels[c.cut - 1])}.">
<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4be6ff" stop-opacity=".28"/><stop offset="1" stop-color="#4be6ff" stop-opacity="0"/></linearGradient></defs>
${ticks}${labels}
<line class="cut" x1="${cx}" x2="${cx}" y1="${pad.t - 14}" y2="${h - pad.b}"/><text class="cut-t" x="${cx + 8}" y="${pad.t - 4}">${esc(c.note)}</text>
<path class="area" d="${area}"/><path class="ln-b" pathLength="1" d="${line(before)}"/><path class="ln-a" pathLength="1" d="${line(after)}"/>
<g class="hov"><line class="gl" x1="0" x2="0" y1="${pad.t}" y2="${h - pad.b}"/><circle class="pt" r="5"/><rect class="tip-bg" rx="6" height="26" width="96"/><text class="tip"></text></g>${hits}</svg>`;
  return { svg, bind(el) {
    const hov = el.querySelector('.hov');
    const [gl, pt, bg, tx] = hov.children;
    el.querySelectorAll('.hit').forEach((r) => {
      const show = () => {
        const i = +r.dataset.i, [x, y] = pts[i];
        gl.setAttribute('x1', x); gl.setAttribute('x2', x);
        pt.setAttribute('cx', x); pt.setAttribute('cy', y);
        pt.style.stroke = i < c.cut ? 'var(--mute)' : 'var(--cyan)';
        const label = `${c.labels[i]}: ${fmtv(c.values[i])}`;
        tx.textContent = label;
        const bw = label.length * 7.8 + 18;
        const bx = clamp(x - bw / 2, 0, w - bw);
        const by = Math.max(0, y - 40);
        bg.setAttribute('width', bw); bg.setAttribute('x', bx); bg.setAttribute('y', by);
        tx.setAttribute('x', bx + 9); tx.setAttribute('y', by + 17);
        hov.classList.add('on');
      };
      r.addEventListener('pointerenter', show);
    });
    el.addEventListener('pointerleave', () => hov.classList.remove('on'));
  } };
}

// Career as a git graph: main runs left to right, each job is a branch that merges back.
export function gitlog(experience, oss, { w = 1400, h = 370 } = {}) {
  const t0 = 2017, t1 = 2027, pad = 30;
  const X = (ym) => { const [y, m] = ym.split('-').map(Number); return pad + ((y + (m - 1) / 12 - t0) / (t1 - t0)) * (w - pad * 2); };
  const MY = 236, LY = 100;
  const cols = ['var(--mint)', 'var(--amber)', 'var(--lilac)', 'var(--cyan)'];
  let out = '';
  for (let y = t0; y <= t1; y++) { const x = X(`${y}-01`); out += `<line class="grid-l" x1="${x}" x2="${x}" y1="24" y2="${h - 30}"/><text class="yr" x="${x}" y="${h - 8}" text-anchor="middle">${y}</text>`; }
  const endX = X('2026-12');
  out += `<path class="lane" style="--i:0" stroke="#3a4855" pathLength="1" d="M${pad} ${MY} L${endX} ${MY}"/><text class="lbl" x="${pad}" y="${MY + 30}">main</text>`;
  experience.forEach((e, i) => {
    const a = X(e.from), b = e.to ? X(e.to) : endX, col = cols[i];
    const up = `M${a} ${MY} C${a + 40} ${MY} ${a + 16} ${LY} ${a + 60} ${LY}`;
    const d = e.to ? `${up} L${b - 60} ${LY} C${b - 16} ${LY} ${b - 40} ${MY} ${b} ${MY}` : `${up} L${b} ${LY}`;
    out += `<path class="lane" style="--i:${i + 1}" stroke="${col}" pathLength="1" d="${d}"/>`;
    out += `<g class="pop-g" style="--i:${i + 1}"><circle class="dot" cx="${a}" cy="${MY}" r="7" fill="${col}"/></g>`;
    const n = e.ships.length;
    e.ships.forEach((s, k) => {
      const x = a + 70 + ((b - a - 130) * (k + 0.5)) / n, half = s.length * 4 + 6;
      const tx = Math.min(Math.max(x, a + 62 + half), e.to ? b - 62 - half : w - half);
      const ly = k % 2 ? LY + 32 : LY - 14;
      out += `<g class="pop-g" style="--i:${i + 1.4 + k * 0.3}"><circle class="dot" cx="${x}" cy="${LY}" r="6" fill="${col}"/></g><text class="lbl" style="--i:${i + 1.4 + k * 0.3}" x="${tx}" y="${ly}" text-anchor="middle">${esc(s)}</text>`;
    });
    out += `<text class="lbl big" style="--i:${i + 1}" x="${a + 6}" y="40">${esc(e.org)}</text><text class="lbl" style="--i:${i + 1}" x="${a + 6}" y="62">${esc(e.title)}</text>`;
    if (e.to) out += `<g class="pop-g" style="--i:${i + 1.9}"><circle class="dot" cx="${b}" cy="${MY}" r="7" fill="var(--ink)" stroke="${col}" stroke-width="3"/></g>`;
    else out += `<circle class="head" cx="${b}" cy="${LY}" r="9" fill="var(--cyan)" opacity=".5"/><g class="pop-g" style="--i:${i + 1.9}"><circle class="dot" cx="${b}" cy="${LY}" r="7" fill="var(--cyan)"/></g><text class="lbl" style="--i:${i + 2}" x="${b}" y="${LY + 30}" text-anchor="end" style="fill:var(--cyan)">HEAD</text>`;
  });
  oss.forEach((o, k) => {
    const x = X(o.date);
    out += `<g class="pop-g" style="--i:${4.4 + k * 0.2}"><rect x="${x - 6}" y="${MY - 6}" width="12" height="12" rx="2" transform="rotate(45 ${x} ${MY})" fill="var(--amber)" stroke="var(--ink)" stroke-width="3"/></g><text class="lbl" style="--i:${4.5 + k * 0.2}" x="${x}" y="${MY + (k % 2 ? 52 : 30)}" text-anchor="middle" style="fill:var(--amber)">${esc(o.name)}</text>`;
  });
  return `<svg class="gitlog" viewBox="0 0 ${w} ${h}" role="img" aria-label="Career shown as a git graph from 2017 to 2026: ${experience.map((e) => `${e.title} at ${e.org}, ${e.from.slice(0, 4)} to ${e.to ? e.to.slice(0, 4) : 'now'}`).join('; ')}. Amber diamonds mark open-source releases.">${out}</svg>`;
}

// Deterministic contribution heatmap.
export function heatmap(el, weeks = 80) {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  let html = '';
  for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) {
    const weekend = d === 0 || d === 6;
    let r = rnd() * (0.55 + 0.45 * Math.sin(w / 5.5)) * (weekend ? 0.55 : 1.15);
    const lvl = r > 0.82 ? 4 : r > 0.6 ? 3 : r > 0.38 ? 2 : r > 0.18 ? 1 : 0;
    html += `<i class="${lvl ? 'l' + lvl : ''}" style="--d:${Math.round(w * 11 + d * 22)}"></i>`;
  }
  el.innerHTML = html;
  const fit = () => {
    const cell = innerWidth < 640 ? 9 : innerWidth < 1024 ? 12 : innerWidth > 1700 ? 17 : 15;
    el.style.gridAutoColumns = cell + 'px';
    el.style.gridTemplateRows = `repeat(7, ${cell}px)`;
  };
  fit();
  addEventListener('resize', fit);
}

export function uptime(el, days = 90) {
  let seed = 3, html = '';
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < days; i++) {
    const r = rnd();
    const w = r > 0.965;
    html += `<i class="${w ? 'w' : ''}" style="--d:${i};height:${w ? 62 : 100}%;align-self:end" title="Day ${i + 1}: ${w ? '99.7%' : '100%'}"></i>`;
  }
  el.innerHTML = html;
}
