// Procedural point clouds for the particle field.
// Every builder returns a Float32Array of n * 3 positions, centred on the origin,
// roughly fitting inside a radius of 2 units. Point order is shuffled so that
// morphs between shapes read as a swarm re-forming rather than a sweep.

const TAU = Math.PI * 2;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r) {
  let u = 0;
  while (u === 0) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r());
}

function shuffle(arr, r) {
  const n = arr.length / 3;
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    for (let k = 0; k < 3; k++) {
      const a = i * 3 + k, b = j * 3 + k;
      const t = arr[a]; arr[a] = arr[b]; arr[b] = t;
    }
  }
  return arr;
}

// Rotate every point around the X axis, then the Y axis.
function tilt(arr, ax, ay = 0, az = 0) {
  const cx = Math.cos(ax), sx = Math.sin(ax);
  const cy = Math.cos(ay), sy = Math.sin(ay);
  const cz = Math.cos(az), sz = Math.sin(az);
  for (let i = 0; i < arr.length; i += 3) {
    let x = arr[i], y = arr[i + 1], z = arr[i + 2];
    let y1 = y * cx - z * sx, z1 = y * sx + z * cx; y = y1; z = z1;
    let x1 = x * cy + z * sy; z1 = -x * sy + z * cy; x = x1; z = z1;
    x1 = x * cz - y * sz; y1 = x * sz + y * cz; x = x1; y = y1;
    arr[i] = x; arr[i + 1] = y; arr[i + 2] = z;
  }
  return arr;
}

export function dust(n) {
  const r = rng(11);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const d = 3 + r() * 6;
    const th = r() * TAU, ph = Math.acos(2 * r() - 1);
    out[i * 3] = Math.sin(ph) * Math.cos(th) * d * 1.6;
    out[i * 3 + 1] = Math.cos(ph) * d;
    out[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * d - 2;
  }
  return out;
}

function sphere(n) {
  const r = rng(1);
  const out = new Float32Array(n * 3);
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = ga * i;
    const inner = i % 7 === 0 ? 0.35 + r() * 0.6 : 1;
    const k = 1.6 * inner * (1 + (r() - 0.5) * 0.03);
    out[i * 3] = Math.cos(th) * rad * k;
    out[i * 3 + 1] = y * k;
    out[i * 3 + 2] = Math.sin(th) * rad * k;
  }
  return shuffle(out, r);
}

function wave(n) {
  const r = rng(2);
  const out = new Float32Array(n * 3);
  const cols = Math.ceil(Math.sqrt(n * 1.7));
  const rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const c = i % cols, w = Math.floor(i / cols);
    const x = (c / (cols - 1) - 0.5) * 4.4 + (r() - 0.5) * 0.01;
    const z = (w / Math.max(rows - 1, 1) - 0.5) * 2.8;
    const y = 0.34 * Math.sin(x * 1.5 + z * 0.9) + 0.2 * Math.cos(z * 2.3 - x * 0.6) + 0.05 * Math.sin(x * 5.2 + z);
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  tilt(out, 0.62, -0.25);
  return shuffle(out, r);
}

function knot(n) {
  const r = rng(3);
  const out = new Float32Array(n * 3);
  const s = 0.5, P = 2, Q = 3;
  const at = (t) => {
    const rr = Math.cos(Q * t) + 2;
    return [rr * Math.cos(P * t) * s, rr * Math.sin(P * t) * s, -Math.sin(Q * t) * s];
  };
  for (let i = 0; i < n; i++) {
    const t = r() * TAU;
    const p = at(t), q = at(t + 0.001);
    let tx = q[0] - p[0], ty = q[1] - p[1], tz = q[2] - p[2];
    const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
    let vx = gauss(r), vy = gauss(r), vz = gauss(r);
    const dot = vx * tx + vy * ty + vz * tz;
    vx -= dot * tx; vy -= dot * ty; vz -= dot * tz;
    const vl = Math.hypot(vx, vy, vz) || 1;
    const rad = 0.24 * (0.8 + 0.2 * r());
    out[i * 3] = p[0] + (vx / vl) * rad;
    out[i * 3 + 1] = p[1] + (vy / vl) * rad;
    out[i * 3 + 2] = p[2] + (vz / vl) * rad;
  }
  tilt(out, 0.35, 0.2);
  return out;
}

function bloom(n) {
  const r = rng(4);
  const out = new Float32Array(n * 3);
  const layers = 4;
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (i % 12 === 0) {
      // stamen
      const a = r() * TAU, d = Math.sqrt(r()) * 0.22;
      x = Math.cos(a) * d; z = Math.sin(a) * d; y = 0.15 + r() * 0.35;
    } else {
      const L = i % layers;
      const petals = L % 2 ? 6 : 5;
      const rot = L * 0.55;
      const th = r() * TAU;
      const shape = Math.pow(Math.abs(Math.cos((petals * th) / 2)), 0.65);
      const R = 1.85 - L * 0.36;
      const edge = r() < 0.55 ? 0.9 + r() * 0.1 : Math.sqrt(r());
      const d = R * shape * edge;
      const u = d / R;
      x = Math.cos(th + rot) * d;
      z = Math.sin(th + rot) * d;
      y = u * u * (0.5 + L * 0.32) - 0.35 + L * 0.05;
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  tilt(out, 0.95, 0, 0.1);
  return shuffle(out, r);
}

function galaxy(n) {
  const r = rng(5);
  const out = new Float32Array(n * 3);
  const arms = 3;
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (i % 7 === 0) {
      x = gauss(r) * 0.22; y = gauss(r) * 0.12; z = gauss(r) * 0.22;
    } else {
      const d = Math.pow(r(), 0.7) * 2.15;
      const arm = i % arms;
      const a = (arm / arms) * TAU + d * 2.3 + gauss(r) * 0.18 / (d + 0.5);
      const spread = 0.05 + d * 0.05;
      x = Math.cos(a) * d + gauss(r) * spread;
      z = Math.sin(a) * d + gauss(r) * spread;
      y = gauss(r) * 0.07 * (1.3 - d / 2.15);
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  tilt(out, 1.0, 0, -0.25);
  return shuffle(out, r);
}

function helix(n) {
  const r = rng(6);
  const out = new Float32Array(n * 3);
  const H = 3.7, turns = 2.1, R = 0.72, rungs = 30;
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (r() < 0.78) {
      const s = i % 2, t = r();
      const a = t * turns * TAU + s * Math.PI;
      const j = 0.07;
      x = Math.cos(a) * R + gauss(r) * j * 0.5;
      z = Math.sin(a) * R + gauss(r) * j * 0.5;
      y = (t - 0.5) * H + gauss(r) * j * 0.3;
    } else {
      const k = Math.floor(r() * rungs);
      const t = (k + 0.5) / rungs;
      const a = t * turns * TAU;
      const u = r() * 2 - 1;
      x = Math.cos(a) * R * u;
      z = Math.sin(a) * R * u;
      y = (t - 0.5) * H + gauss(r) * 0.012;
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  tilt(out, 0.15, 0, -0.42);
  return out;
}

function lattice(n) {
  const r = rng(7);
  const out = new Float32Array(n * 3);
  const k = 6, size = 2.5, step = size / (k - 1);
  for (let i = 0; i < n; i++) {
    const ix = Math.floor(r() * k), iy = Math.floor(r() * k), iz = Math.floor(r() * k);
    let x = ix * step - size / 2, y = iy * step - size / 2, z = iz * step - size / 2;
    if (i % 6 === 0) {
      x += gauss(r) * 0.03; y += gauss(r) * 0.03; z += gauss(r) * 0.03;
    } else {
      const axis = Math.floor(r() * 3);
      const t = r() * step;
      const idx = axis === 0 ? ix : axis === 1 ? iy : iz;
      const dir = idx === k - 1 ? -1 : 1;
      if (axis === 0) x += t * dir; else if (axis === 1) y += t * dir; else z += t * dir;
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  tilt(out, 0.55, 0.7);
  return out;
}

function rings(n) {
  const r = rng(8);
  const out = new Float32Array(n * 3);
  const radii = [2.0, 1.5, 1.05];
  const tilts = [[1.25, 0.2], [0.5, -0.9], [-0.35, 0.6]];
  for (let i = 0; i < n; i++) {
    let x, y, z;
    if (i % 8 === 0) {
      const th = r() * TAU, ph = Math.acos(2 * r() - 1), d = 0.32 * Math.cbrt(r());
      x = Math.sin(ph) * Math.cos(th) * d; y = Math.cos(ph) * d; z = Math.sin(ph) * Math.sin(th) * d;
    } else {
      const k = i % 3;
      const a = r() * TAU;
      const R = radii[k] + gauss(r) * 0.03;
      let px = Math.cos(a) * R, py = gauss(r) * 0.02, pz = Math.sin(a) * R;
      const [ax, ay] = tilts[k];
      const cx = Math.cos(ax), sx = Math.sin(ax);
      const y1 = py * cx - pz * sx, z1 = py * sx + pz * cx;
      const cy = Math.cos(ay), sy = Math.sin(ay);
      x = px * cy + z1 * sy; z = -px * sy + z1 * cy; y = y1;
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  return out;
}

function letters(n, text = 'NH') {
  const r = rng(9);
  const out = new Float32Array(n * 3);
  const W = 640, H = 320;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = "italic 400 280px 'Newsreader', Georgia, 'Times New Roman', serif";
  ctx.fillText(text, W / 2, H / 2 + 12);
  const data = ctx.getImageData(0, 0, W, H).data;
  const pix = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4 + 3] > 140) pix.push(x, y);
    }
  }
  const scale = 6.2 / W;
  const count = pix.length / 2;
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0;
    if (count) {
      const j = Math.floor(r() * count) * 2;
      x = pix[j] + r() * 2; y = pix[j + 1] + r() * 2;
    }
    out[i * 3] = (x - W / 2) * scale;
    out[i * 3 + 1] = -(y - H / 2) * scale;
    out[i * 3 + 2] = gauss(r) * 0.09;
  }
  tilt(out, -0.08, -0.22);
  return out;
}

// A loose, unresolved cloud (used on the not-found page).
function scatter(n) {
  const r = rng(10);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    out[i * 3] = gauss(r) * 1.15;
    out[i * 3 + 1] = gauss(r) * 0.75;
    out[i * 3 + 2] = gauss(r) * 0.9;
  }
  return out;
}

// The hero: a banded ring of light (outer radius 1) lying in the XZ plane, with a
// faint halo. The stage tilts it so the far half passes behind the wordmark and the
// near half sweeps in front of it.
function nova(n) {
  const r = rng(12);
  const out = new Float32Array(n * 3);
  const bands = [
    [0.6, 0.66, 0.08], [0.69, 0.8, 0.16], [0.845, 0.875, 0.42],
    [0.9, 0.95, 0.2], [0.975, 0.99, 0.06],
  ];
  const total = bands.reduce((a, b) => a + b[2], 0);
  for (let i = 0; i < n; i++) {
    let x, y, z;
    const k = r();
    if (k < 0.88) {
      let pick = r() * total, b = bands[0];
      for (const band of bands) { pick -= band[2]; if (pick <= 0) { b = band; break; } }
      const rad = b[0] + (b[1] - b[0]) * r() + gauss(r) * 0.004;
      const a = r() * TAU;
      x = Math.cos(a) * rad;
      z = Math.sin(a) * rad;
      y = gauss(r) * 0.006 * (1 + (rad - 0.6) * 3);
    } else if (k < 0.95) {
      // A thin spray beyond the outer band.
      const a = r() * TAU, rad = 1.02 + Math.pow(r(), 2.2) * 0.55;
      x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = gauss(r) * 0.03 * rad;
    } else {
      // The halo.
      const th = r() * TAU, ph = Math.acos(2 * r() - 1), d = 0.7 + Math.abs(gauss(r)) * 0.45;
      x = Math.sin(ph) * Math.cos(th) * d * 1.15;
      y = Math.cos(ph) * d * 0.62;
      z = Math.sin(ph) * Math.sin(th) * d * 0.9;
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
  }
  return out;
}

// A wide, slow current of points that fills the frame between chapters.
function drift(n) {
  const r = rng(13);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * 11;
    const band = Math.sin(x * 0.55) * 0.9 + Math.sin(x * 1.3 + 1.2) * 0.25;
    const spread = 0.35 + Math.pow(r(), 2.5) * 2.6;
    out[i * 3] = x + gauss(r) * 0.08;
    out[i * 3 + 1] = band + gauss(r) * spread * 0.55;
    out[i * 3 + 2] = gauss(r) * spread * 1.2 - 0.5;
  }
  return shuffle(out, r);
}

const builders = { scatter, sphere, wave, knot, bloom, galaxy, helix, lattice, rings, letters, nova, drift };

// The grade for each form: c1, c2 and c3 are the particle ramp (cool, mid, highlight),
// bg1 and bg2 the top and bottom of the stage, glow the light behind the form.
const P = (c1, c2, c3, bg1, bg2, glow) => ({ c1, c2, c3, bg1, bg2, glow });

// label: words for screen readers; extent: rough half-width and half-height, used to
// fit the form to the frame; spin: whether the form turns or keeps facing the viewer.
export const SHAPES = {
  scatter: { label: 'a loose cloud', extent: [2.3, 1.6], spin: true, palette: P('#7f8cff', '#ff9fb0', '#ffe3ea', '#120c26', '#05040c', '#3a2050') },
  sphere: { label: 'a sphere', extent: [1.6, 1.6], spin: true, palette: P('#7ea6ff', '#c7b4ff', '#ffc0a0', '#0c0c26', '#04040e', '#33286e') },
  wave: { label: 'a wave surface', extent: [2.2, 1.15], spin: false, palette: P('#1f7dff', '#33d3e6', '#e4fcff', '#03202d', '#01070c', '#0c5a70') },
  knot: { label: 'a torus knot', extent: [1.75, 1.75], spin: true, palette: P('#7a58ff', '#ff4fa3', '#ffe0f2', '#1a0930', '#06020d', '#5a1a84') },
  bloom: { label: 'a bloom of petals', extent: [1.95, 1.5], spin: true, palette: P('#ff4566', '#ff9a63', '#ffe6b8', '#2a0812', '#0b0206', '#7a1734') },
  galaxy: { label: 'a spiral galaxy', extent: [2.2, 1.6], spin: true, palette: P('#7d8cff', '#f2cd80', '#fff7e4', '#120f24', '#040309', '#45366a') },
  helix: { label: 'a double helix', extent: [1.45, 2.0], spin: true, palette: P('#1fbf9f', '#5fd8ff', '#e8fff8', '#031d1f', '#01090a', '#0d5852') },
  lattice: { label: 'a lattice', extent: [1.8, 1.8], spin: true, palette: P('#6e86ff', '#c7b4ff', '#f1ecff', '#0c0d28', '#04040f', '#2a2e7c') },
  rings: { label: 'three orbit rings', extent: [2.0, 1.95], spin: true, palette: P('#4f7dff', '#ffab52', '#fff1da', '#0e1128', '#04050d', '#3d3a7a') },
  letters: { label: 'the letters NH', extent: [2.05, 1.05], spin: false, palette: P('#8fb8ff', '#c7b4ff', '#ffc2a0', '#0c0c26', '#04040e', '#33286e') },
  nova: { label: 'a ring of light around the name Nova Hale', extent: [1.0, 0.35], spin: true, palette: P('#7f9dff', '#c3a8ff', '#ffc6a6', '#0d0d2c', '#03030b', '#3b3196') },
  drift: { label: 'a drifting current of points', extent: [5, 3], spin: false, palette: P('#6f7cff', '#a99cff', '#ece8ff', '#0a0b22', '#030309', '#20236a') },
};

const cache = new Map();
export function getShape(key, n) {
  const id = key + ':' + n;
  // Do not cache the lettering until the display face has loaded.
  if (key === 'letters' && document.fonts && !document.fonts.check("italic 400 280px 'Newsreader'")) {
    return builders.letters(n);
  }
  if (!cache.has(id)) cache.set(id, builders[key](n));
  return cache.get(id);
}
