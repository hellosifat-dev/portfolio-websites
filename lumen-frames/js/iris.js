// A procedural lens aperture. Straight blades meet in a regular polygon; each blade fills the pinwheel
// sector between its own edge and the extension of the previous one, so the iris reads correctly
// at any opening and stays symmetric. Units are SVG viewBox units around (0,0).
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

/**
 * @param {SVGElement} svg target svg (viewBox should be centred on 0,0)
 * @param {{blades?:number, reach?:number, shade?:[string,string], edge?:string, edgeWidth?:number}} o
 * @returns {{set:(r:number, rot?:number)=>void, group:SVGGElement}}
 */
export function createIris(svg, o = {}) {
  const N = o.blades || 7, W = o.reach || 2400;
  const g = el('g', { class: 'iris' });
  const defs = svg.querySelector('defs') || svg.insertBefore(el('defs'), svg.firstChild);
  const gid = 'ib' + Math.random().toString(36).slice(2, 7);
  const grad = el('linearGradient', { id: gid, x1: '0', y1: '0', x2: '1', y2: '1' });
  grad.append(el('stop', { offset: '0', 'stop-color': (o.shade || ['#232327', '#0b0b0c'])[0] }), el('stop', { offset: '1', 'stop-color': (o.shade || ['#232327', '#0b0b0c'])[1] }));
  defs.append(grad);
  const blades = [], edges = [];
  for (let i = 0; i < N; i++) {
    const p = el('polygon', { fill: `url(#${gid})` });
    const l = el('line', { stroke: o.edge || 'rgba(236,230,218,.16)', 'stroke-width': o.edgeWidth || 1, 'vector-effect': 'non-scaling-stroke' });
    blades.push(p); edges.push(l); g.append(p, l);
  }
  svg.append(g);
  const step = Math.PI * 2 / N, half = Math.PI / N;
  function set(r, rot = 0) {
    r = Math.max(.01, r);
    const R = r / Math.cos(half);
    const A = i => { const a = i * step - half + rot; return [Math.cos(a) * R, Math.sin(a) * R]; };
    const T = i => { const a = i * step + rot; return [-Math.sin(a), Math.cos(a)]; };
    for (let i = 0; i < N; i++) {
      const a0 = A(i), a1 = A(i + 1), t = T(i), tp = T(i - 1);
      const far1 = [a1[0] + t[0] * W, a1[1] + t[1] * W];
      const far0 = [a0[0] + tp[0] * W, a0[1] + tp[1] * W];
      // a point far out along the bisector keeps the sector convex
      const mid = i * step + rot + Math.PI / 2 - half, out = [Math.cos(mid) * W * 1.5, Math.sin(mid) * W * 1.5];
      blades[i].setAttribute('points', [a0, a1, far1, out, far0].map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' '));
      edges[i].setAttribute('x1', a1[0].toFixed(2)); edges[i].setAttribute('y1', a1[1].toFixed(2));
      edges[i].setAttribute('x2', far1[0].toFixed(2)); edges[i].setAttribute('y2', far1[1].toFixed(2));
    }
  }
  return { set, group: g };
}

/** Static iris logo markup (for headers and favicons). */
export function irisMark(size = 28, open = .42) {
  const N = 6, r = 12 * open, half = Math.PI / N, R = r / Math.cos(half);
  const lines = [];
  for (let i = 0; i < N; i++) {
    const a = (i + 1) * (Math.PI * 2 / N) - half, t = i * (Math.PI * 2 / N);
    const x1 = Math.cos(a) * R, y1 = Math.sin(a) * R;
    const x2 = x1 - Math.sin(t) * 30, y2 = y1 + Math.cos(t) * 30;
    lines.push(`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`);
  }
  return `<svg width="${size}" height="${size}" viewBox="-13 -13 26 26" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><clipPath id="im"><circle r="12"/></clipPath><circle r="12"/><g clip-path="url(#im)">${lines.join('')}</g></svg>`;
}
