// The studio's signature form: a soft ring whose squircle cross-section makes three
// half turns on its way around. One builder serves the hero shell, the low-poly
// "print" wireframe and the small Halo model in the work index.
import * as THREE from '../vendor/three.min.js';
import { SimplexNoise } from '../vendor/three.min.js';
import { mulberry } from './util.js';

export const SHAPES = {
  glass:     { R: 1.00, a: 0.50, b: 0.27, n: 3.0, amp: 0.000 },
  ceramic:   { R: 0.98, a: 0.50, b: 0.34, n: 2.6, amp: 0.055 },
  aluminium: { R: 1.04, a: 0.56, b: 0.15, n: 4.8, amp: 0.000 },
  film:      { R: 1.07, a: 0.62, b: 0.075, n: 3.2, amp: 0.010 },
};
export const STUDY_KEYS = ['glass', 'ceramic', 'aluminium', 'film'];
const TWIST = 3; // half turns; odd, so the section meets itself flipped

export function createRing(M, N, { lines = false } = {}) {
  const count = M * N;
  const positions = new Float32Array(count * 3);
  const tangents = new Float32Array(count * 4);
  const noise = new Float32Array(count);
  const cosU = new Float32Array(M), sinU = new Float32Array(M);
  const cosT = new Float32Array(N), sinT = new Float32Array(N);
  const sqx = new Float32Array(N), sqy = new Float32Array(N);
  for (let i = 0; i < M; i++) { const u = (i / M) * Math.PI * 2; cosU[i] = Math.cos(u); sinU[i] = Math.sin(u); }
  for (let j = 0; j < N; j++) { const t = (j / N) * Math.PI * 2; cosT[j] = Math.cos(t); sinT[j] = Math.sin(t); }

  const simplex = new SimplexNoise({ random: mulberry(7) });
  for (let i = 0; i < M; i++) {
    const half = (i / M) * Math.PI * TWIST;
    const ca = Math.cos(half), sa = Math.sin(half);
    for (let j = 0; j < N; j++) {
      const x = 0.4 * cosT[j], y = 0.4 * sinT[j];
      const xr = x * ca - y * sa, yr = x * sa + y * ca;
      const px = cosU[i] * (1 + xr), py = sinU[i] * (1 + xr), pz = yr;
      const k = i * N + j;
      noise[k] = simplex.noise3d(px * 1.7, py * 1.7, pz * 1.7) * 0.7 + simplex.noise3d(px * 4.1, py * 4.1, pz * 4.1) * 0.3;
      tangents[k * 4] = -sinU[i]; tangents[k * 4 + 1] = cosU[i]; tangents[k * 4 + 2] = 0; tangents[k * 4 + 3] = 1;
    }
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  const shift = N / 2;

  if (lines) {
    // Grid lines: along the ring (fixed j) and around each section (fixed i).
    const idx = [];
    for (let i = 0; i < M; i++) {
      const wrap = i === M - 1;
      const i2 = wrap ? 0 : i + 1;
      for (let j = 0; j < N; j++) {
        const a = i * N + j;
        idx.push(a, i * N + ((j + 1) % N));
        idx.push(a, i2 * N + (wrap ? (j + shift) % N : j));
      }
    }
    geo.setIndex(idx);
  } else {
    // The last ring of vertices joins the first with a half-turn offset, so the
    // surface is watertight and the normals stay smooth across the join.
    const idx = new Uint32Array(M * N * 6);
    let p = 0;
    for (let i = 0; i < M; i++) {
      const wrap = i === M - 1;
      const i2 = wrap ? 0 : i + 1;
      for (let j = 0; j < N; j++) {
        const j2 = (j + 1) % N;
        const a = i * N + j, b = i * N + j2;
        const c = i2 * N + (wrap ? (j + shift) % N : j);
        const d = i2 * N + (wrap ? (j2 + shift) % N : j2);
        idx[p++] = a; idx[p++] = c; idx[p++] = b;
        idx[p++] = b; idx[p++] = c; idx[p++] = d;
      }
    }
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.setAttribute('tangent', new THREE.BufferAttribute(tangents, 4));
  }

  let flipped = false;
  function build(s, phi = 0, breath = 1) {
    const e = 2 / s.n;
    for (let j = 0; j < N; j++) {
      const c = cosT[j], sn = sinT[j];
      sqx[j] = Math.sign(c) * Math.pow(Math.abs(c), e);
      sqy[j] = Math.sign(sn) * Math.pow(Math.abs(sn), e);
    }
    const A = s.a, B = s.b * breath, R = s.R, amp = s.amp;
    for (let i = 0; i < M; i++) {
      const alpha = (i / M) * Math.PI * TWIST + phi;
      const ca = Math.cos(alpha), sa = Math.sin(alpha);
      const cu = cosU[i], su = sinU[i];
      for (let j = 0; j < N; j++) {
        const k = i * N + j;
        const m = 1 + amp * noise[k];
        const x = A * sqx[j] * m, y = B * sqy[j] * m;
        const xr = x * ca - y * sa, yr = x * sa + y * ca;
        const o = k * 3;
        positions[o] = cu * (R + xr);
        positions[o + 1] = su * (R + xr);
        positions[o + 2] = yr;
      }
    }
    posAttr.needsUpdate = true;
    if (!lines) geo.computeVertexNormals();
  }

  // Make sure the winding gives outward normals (checked once).
  function orient(s) {
    if (lines || flipped) return;
    build(s);
    const nrm = geo.attributes.normal.array;
    const ox = positions[0] - cosU[0] * s.R, oy = positions[1] - sinU[0] * s.R, oz = positions[2];
    if (ox * nrm[0] + oy * nrm[1] + oz * nrm[2] < 0) {
      const idx = geo.index.array;
      for (let q = 0; q < idx.length; q += 3) { const t = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = t; }
      geo.index.needsUpdate = true;
      geo.computeVertexNormals();
    }
    flipped = true;
  }

  build(SHAPES.glass);
  orient(SHAPES.glass);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.9);
  return { geo, build };
}

export function lerpShape(out, a, b, t) {
  for (const k of ['R', 'a', 'b', 'n', 'amp']) out[k] = a[k] + (b[k] - a[k]) * t;
  return out;
}
