// Small helpers shared by the film modules.
import * as THREE from '../vendor/three.min.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => t * t * (3 - 2 * t);
export const ease = {
  io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  lin: t => t,
  s: t => t * t * (3 - 2 * t),
};
// Frame-rate independent damping factor.
export const damp = (rate, dt) => 1 - Math.exp(-rate * dt);

// sRGB hex to linear [r, g, b] (what THREE.Color stores internally).
export function lin(hex) {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function texture(c, { srgb = true, aniso = 4, repeat = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// A soft radial blob, used for contact shadows.
export function blobTexture(inner = 0.85) {
  const c = canvas(256, 256);
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, `rgba(0,0,0,${inner})`);
  grd.addColorStop(0.4, `rgba(0,0,0,${inner * 0.45})`);
  grd.addColorStop(0.75, `rgba(0,0,0,${inner * 0.1})`);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return texture(c);
}

// A rounded cylinder made on a lathe: flat bottom, straight side, filleted top edge.
export function plinthGeometry(r, h, fillet = 0.05, seg = 96) {
  const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r, h - fillet)];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * Math.PI / 2;
    pts.push(new THREE.Vector2(r - fillet + Math.cos(a) * fillet, h - fillet + Math.sin(a) * fillet));
  }
  pts.push(new THREE.Vector2(0, h));
  return new THREE.LatheGeometry(pts, seg);
}
