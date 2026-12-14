// Headings made of dots. The typeface is a grid of dots, so each letter is taken apart once and every
// dot becomes a thing of its own: it flies to the next heading, jumps with the kick drum and
// gets out of the way of a finger. All of them are drawn in one call.
import { clamp, lerp } from './core.js';
import { lin } from './disc.js';

const EM = 170, glyphs = {}; let ctx;
// Find the middle of every dot in a letter, in units of the font size, from the baseline
function glyph(ch) {
  if (glyphs[ch]) return glyphs[ch];
  if (!ctx) { const c = document.createElement('canvas'); c.width = 200; c.height = 250; ctx = c.getContext('2d', { willReadFrequently: true }); ctx.font = `100 ${EM}px Handjet`; }
  ctx.clearRect(0, 0, 200, 250); ctx.fillText(ch, 10, 175); const d = ctx.getImageData(0, 0, 200, 250).data, seen = new Uint8Array(5e4), out = [], on = i => !seen[i] && d[i * 4 + 3] > 90;
  for (let i = 0; i < 5e4; i++) if (on(i)) { const st = [i]; let x = 0, y = 0, n = 0; seen[i] = 1; while (st.length) { const q = st.pop(); x += q % 200; y += q / 200 | 0; n++; for (const k of [q - 1, q + 1, q - 200, q + 200]) if (k > 0 && k < 5e4 && on(k)) { seen[k] = 1; st.push(k); } } out.push([(x / n - 10) / EM, (y / n - 175) / EM]); }
  return glyphs[ch] = out;
}
// Where the dots of a heading are, measured from its own box. Follows the line breaks of the page.
function layout(el) {
  const box = el.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize), out = [], range = document.createRange(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  glyph('n'); const m = ctx.measureText('n'), rise = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent);
  for (let n; n = walk.nextNode();) for (let i = 0; i < n.data.length; i++) {
    if (!n.data[i].trim()) continue; range.setStart(n, i); range.setEnd(n, i + 1); const r = range.getBoundingClientRect(), base = r.top - box.top + r.height * rise;
    for (const [x, y] of glyph(n.data[i])) out.push([r.left - box.left + x * fs, base + y * fs]);
  }
  return { p: out, s: fs * .0588 };
}
// Outline of a dot: n bumps, a deep. Each record has its own.
export const SHAPES = { nachtbus: [4, 0], kaltwasser: [4, .16], softeis: [5, .2], tempelhof: [3, .17], halogen: [8, .2], quitte: [4, -.24] };

export class Dots {
  constructor(disc, els) {
    const gl = this.gl = disc.gl, sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h; }, p = this.p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es
precision highp float; layout(location=0) in vec2 a; layout(location=1) in vec4 i; uniform vec2 uV; out vec2 q; void main(){ q=a*1.35; vec2 c=i.xy+q*i.z; gl_Position=vec4(c.x/uV.x*2.-1.,1.-c.y/uV.y*2.,0.,1.); }`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float; in vec2 q; uniform vec3 uC; uniform vec2 uS; out vec4 o; void main(){ float r=length(q), e=1.+uS.y*cos(atan(q.y,q.x)*uS.x); float w=fwidth(r)*.8; float m=1.-smoothstep(e-w,e+w,r); if(m<.01) discard; o=vec4(uC*m,m); }`));
    gl.linkProgram(p); this.u = n => gl.getUniformLocation(p, n); this.U = ['uV', 'uC', 'uS'].map(this.u);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferData(gl.ARRAY_BUFFER, 900 * 16, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); gl.bindVertexArray(null);
    this.disc = disc; this.els = els.map(el => ({ el, L: null, from: null, t: 1 })); this.shape = [4, 0]; this.want = [4, 0]; this.off = new Float32Array(3600); this.data = new Float32Array(3600); this.ptr = { x: -999, y: -999, v: 0 }; this.measure();
  }
  measure() { this.n = 0; for (const h of this.els) { h.L = layout(h.el); h.colour = lin(hex(getComputedStyle(h.el).getPropertyValue('--dot'))); this.n = Math.max(this.n, h.L.p.length); } this.n = Math.min(900, this.n); }
  // New words in a heading: the same dots regroup
  say(k, text) { const h = this.els[k]; if (h.el.textContent === text) return; const old = h.L; h.el.textContent = text; h.L = layout(h.el); h.from = old; h.t = 0; this.n = Math.min(900, Math.max(this.n, h.L.p.length)); }
  // Start from a point: used for the opening
  burst(x, y) { const h = this.els[0], b = h.el.getBoundingClientRect(); h.from = { p: h.L.p.map((_, i) => [x - b.left + Math.cos(i * 2.4) * 26, y - b.top + Math.sin(i * 2.4) * 14]), s: h.L.s * .5 }; h.t = 0; this.wait = false; }
  // k: which heading, f: how far on the way to the next one, hist(x 0..1): kick drum some time ago
  draw(gl, k, f, dt, hist) {
    if (this.wait) return; const A = this.els[k], B = f > 0 ? this.els[k + 1] : null, a = A.el.getBoundingClientRect(), b = B && B.el.getBoundingClientRect(), W = innerWidth, D = this.data, O = this.off, n = this.n, P = this.ptr; P.v *= Math.exp(-dt * 7);
    if (!B && (a.bottom < -40 || a.top > innerHeight + 40)) return;
    for (const h of [A, B]) if (h && h.t < 1) h.t = Math.min(1, h.t + dt / .85);
    const at = (h, box, i) => { const L = h.L.p; if (!L.length) return [0, 0, 0]; const p = L[i % L.length]; let x = p[0], y = p[1], s = h.L.s; if (h.t < 1 && h.from) { const F = h.from.p, q = F[i % F.length], z = (i * 0.618) % 1, t = clamp(h.t * 1.7 - z * .7), e = 1 - (1 - t) ** 4; x = lerp(q[0], x, e); y = lerp(q[1], y, e) - Math.sin(t * 3.14) * 70 * (z - .3); s = lerp(h.from.s, s, e); } return [x + box.left, y + box.top, s]; };
    let m = 0;
    for (let i = 0; i < n; i++) {
      let [x, y, s] = at(A, a, i);
      if (B) { const z = (i * .618) % 1, t = clamp(f * 1.6 - z * .6), e = t * t * (3 - 2 * t), q = at(B, b, i); const c = Math.sin(t * 3.1416) * (z - .5); x = lerp(x, q[0], e) + c * W * .16; y = lerp(y, q[1], e) + c * 120; s = lerp(s, q[2], e); }
      const hi = clamp(hist(x / W), 0, 1.1), j = i * 4; let vx = O[j + 2], vy = O[j + 3];
      const dx = x + O[j] - P.x, dy = y + O[j + 1] - P.y, d = Math.hypot(dx, dy), R = 60 + s * 3; if (d < R && P.v > .02) { const g = (1 - d / R) * P.v * 5200 * dt / (d + 8); vx += dx * g; vy += dy * g; }
      vx += (-O[j] * 130 - vx * 9) * dt; vy += (-O[j + 1] * 130 - vy * 9) * dt; O[j] += vx * dt; O[j + 1] += vy * dt; O[j + 2] = vx; O[j + 3] = vy;
      if (x < -60 || x > W + 60 || y < -60 || y > innerHeight + 60) continue;
      D[m * 4] = x + O[j]; D[m * 4 + 1] = y + O[j + 1] - hi * s * 1.5; D[m * 4 + 2] = s * (.53 + hi * .2); m++;
    }
    if (!m) return; for (let i = 0; i < 2; i++) this.shape[i] += (this.want[i] - this.shape[i]) * (1 - Math.exp(-dt * 6));
    const c = B ? A.colour.map((v, i) => lerp(v, B.colour[i], clamp(f * 2 - .5))) : A.colour; gl.useProgram(this.p); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(this.U[0], W, this.disc.canvas.clientHeight); gl.uniform3fv(this.U[1], c.map(v => v ** .4545)); gl.uniform2fv(this.U[2], this.shape);
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, m * 4); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m); gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
  }
}
const hex = v => { v = v.trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : '#00382b'; };
