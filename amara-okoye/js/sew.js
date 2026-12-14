// What a sewing room adds to flat cloth: gathers, seams, hems, stitches, and the shade that lies in the folds.
// Heights are in centimetres, kept as half floats so a soft fold has no steps in it.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const PI = Math.PI, F32 = new Float32Array(1), I32 = new Int32Array(F32.buffer);
const half = v => { F32[0] = v; const x = I32[0], s = x >> 16 & 0x8000, e = (x >> 23 & 255) - 112; return e <= 0 ? s : e > 30 ? s | 0x7bff : s | e << 10 | x >> 13 & 1023; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const TAB = new Float32Array(65536); for (let i = 0; i < 65536; i++) TAB[i] = hash(i & 255, i >> 8); const at2 = (x, y) => TAB[(x & 255) | (y & 255) << 8];
/** Smooth noise, -1..1. wrap closes it round the body. */
export const noise = (x, y, wrap = 0) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = q => wrap ? (q % wrap + wrap) % wrap : q, a = w(i), b = w(i + 1), p = at2(a, j), r = at2(a, j + 1), s = p + (at2(b, j) - p) * u, t = r + (at2(b, j + 1) - r) * u; return (s + (t - s) * v) * 2 - 1; };

/** n folds round a tube, none the same width or depth. Returns f(angle) in -1..1: round outside, narrow in the valley. */
export function pleats(n, seed, odd = .55) {
  const at = [0], deep = []; for (let i = 0; i < n; i++) { at.push(at[i] + 1 + (hash(i, seed) - .5) * odd * 1.5); deep.push(1 - hash(i + 9, seed) * odd); } const all = at[n];
  return th => { let q = (th / (2 * PI) % 1 + 1) % 1 * all, i = 0; while (i < n - 1 && q > at[i + 1]) i++; const f = (q - at[i]) / (at[i + 1] - at[i]), d = lerp(deep[i], deep[(i + (f > .5 ? 1 : n - 1)) % n], Math.abs(f - .5)); return (Math.pow(Math.sin(f * PI), .72) * 2 - 1.28) * d; };
}
function field(W, H, fn) {
  const d = new Uint16Array(W * H * 4), o = [0, 0], one = half(1); for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) { o[0] = o[1] = 0; fn((i + .5) / W, (j + .5) / H, o); d[k] = half(o[0]); d[k + 1] = half(clamp(o[1])); d[k + 3] = one; }
  return { d, W, H };
}
export const stitch = (along, across, o) => { const s = Math.exp(-Math.pow(across / .07, 2)); o[0] -= .05 * Math.exp(-Math.pow(across / .22, 2)); if ((along / .42 % 1 + 1) % 1 < .68) { o[0] += s * .05; o[1] -= s * .12; } else o[1] += s * .5; };
export const seam = (along, across, o, pucker = 1) => { const a = Math.abs(across), near = Math.exp(-a * a / 1.1); o[0] -= .11 * Math.exp(-Math.pow(a / .12, 2)) - .035 * Math.exp(-Math.pow((a - .5) / .35, 2)); o[1] += .55 * Math.exp(-Math.pow(a / .1, 2)); o[0] += near * noise(along * 1.5, across * .6 + 40) * .055 * pucker; };

/** A skirt, cape or sleeve: round = its width in cm at the hem, len = its length, gather = how many small pleats at the top. */
export function tube({ round, len, gather = 0, top = 1, foot = 0, stiff = .5, seams = [.25, .75], hem = 2.6, seed = 1, size = 448, crumple = 1, fine = false }) {
  return field(size, size, (u, v1, o) => {
    const v = 1 - v1, y = v * len, up = len - y, x = u * round;
    if (gather) for (const [a, s] of [[top, y], [foot, up]]) if (a) { const s1 = a ? s : 0; if (s1 > 60) continue; const n = gather, q = u * n + noise(u * n * .5, 3 + seed, Math.round(n / 2)) * .55, i = Math.floor(q), l = 3 + hash(i, seed) * 13, f = q - i, g = Math.exp(-s / l) * a; if (g > .01) { const w = round / n; o[0] += (Math.sin(f * PI) - .5) * g * Math.min(.55, w * .16) * (.6 + hash(i, seed + 5) * .8); o[1] += Math.pow(Math.abs(f * 2 - 1), 4) * g * .62; } }
    const soft = 1 - stiff, n1 = Math.round(round / 13), n2 = Math.round(round / 4);
    o[0] += noise(u * n1, y / 46 + seed, n1) * .5 * (.35 + soft) * smooth(2, 22, y) + noise(u * n2, y / 24 + seed * 3, n2) * .09 * (.4 + soft) * crumple;
    o[0] += (noise(u * n2 * 1.5 + y * .02, y / 5, Math.round(n2 * 1.5)) * .035 + noise(u * n2 * 3, y / 2.2, n2 * 3) * .012) * crumple * (.3 + stiff);
    for (const s of seams) { const d = (u - s) * round; if (Math.abs(d) < 3) seam(y, d, o); }
    if (hem && up < 6) { if (up < hem) o[0] += fine ? .02 : .05; o[0] += Math.exp(-up / 1.6) * noise(x / 2.3, 7 + seed) * .07; fine || stitch(x, up - hem, o); o[1] += .35 * Math.exp(-Math.pow(up / .18, 2)); }
    o[1] += .5 * Math.exp(-y / .8) * (top ? 1 : .3);
  });
}

/** The bodice. cut(i, j, W, H) gives the distance to the edge of the cloth in cm. */
export function bodice({ W, H, half = 1, dist, y0, y1, k, waist, bust, cup, round, soft }) {
  return field(W / half, H / half, (u, v, o) => {
    const th = -PI + u * 2 * PI, y = lerp(y0, y1, v) / k, r = round / (2 * PI), d = dist[Math.min(H - 1, Math.floor((1 - v) * H)) * W + Math.min(W - 1, Math.floor(u * W))], a = Math.abs(th), s = Math.sign(th), by = bust / k;
    // panels: princess seams in front and behind, side seams, a closed zip at the back
    const pf = y < by ? lerp(.42, .56, smooth(104, by, y)) : lerp(.56, 1.08, Math.pow(clamp((y - by) / 13), 1.3)), pb = PI - (y < by ? lerp(.4, .55, smooth(104, by, y)) : lerp(.55, 1.0, clamp((y - by) / 14)));
    for (const c of [pf, pb, PI / 2]) { const e = (a - c) * r; if (Math.abs(e) < 3) seam(y + c * 9, e, o, 1.2); }
    { const e = (PI - a) * r; if (e < 2.2) { seam(y, e, o, .5); soft > .8 || stitch(y, e - .75, o); } }
    // where the cloth is pulled: small folds at the waist, long ones from the point of the bust to the side
    const low = Math.exp(-Math.pow((y - 106.5) / 4.6, 2)), side = Math.exp(-Math.pow((a - 1.25) / .42, 2));
    o[0] += low * (.35 + side) * Math.sin((y + noise(th * 2.2, y * .1, 0) * 2.4) * 2.1 + s) * .085 * (.5 + soft);
    { const dx = (a - .56) * r, dy = y - by, ang = Math.atan2(dy, dx), R = Math.hypot(dx, dy); if (a < 1.9) o[0] += Math.sin(ang * 9 + noise(R * .3, s) * 1.4) * Math.exp(-Math.pow((R - 6.5) / 3.4, 2)) * .07 * (.45 + soft) * (dx > 0 ? 1 : .45); }
    if (soft > .8) { o[0] += noise(th * 3 + y * .12, y * .16 + th) * .2; o[0] *= .8; }
    o[0] += noise(th * 5, y * .22) * .07 * (.4 + soft) + noise(th * 13, y * .9) * .022;
    o[1] += .28 * cup / 5 * Math.exp(-Math.pow((y - by + 8) / 3.4, 2)) * Math.exp(-Math.pow((a - .5) / .42, 2)) + .55 * Math.exp(-Math.max(0, y - y0 / k) / .7);
    // the cut edge is turned in, pressed and stitched
    if (d < 3) { o[0] += .1 * smooth(.02, .3, d) * (1 - smooth(1, 1.25, d)) ; if (d > .3 && soft < .8) stitch(u * round + y, d - 1.05, o); o[1] += .4 * (1 - smooth(0, .22, d)); }
  });
}

/** The seams of the linen body, taped and stitched on both sides. */
export function torso() {
  return field(1024, 512, (u, v, o) => { const th = -PI + u * 2 * PI, a = Math.abs(th), y = 72 + v * 81, r = 13; for (const c of [0, y < 122 ? lerp(.42, .56, smooth(104, 122, y)) : .56 + .3 * Math.pow(clamp((y - 122) / 16), 1.2), PI / 2, PI - .5]) { const e = (a - c) * r; if (Math.abs(e) < 2) { seam(y, e, o, .5); o[0] += .05 * (1 - smooth(.5, .62, Math.abs(e))); stitch(y, Math.abs(e) - .42, o); } } if (Math.abs(y - 105) < 1) { const e = Math.abs(y - 105); o[0] += .06 * (1 - smooth(.35, .45, e)); stitch(u * 80, e - .28, o); } o[0] += noise(th * 4, y * .14) * .05; });
}
/** A sash wound twice and pulled tight. */
export const sash = () => field(768, 96, (u, v, o) => { const x = u * 75, y = v * 5.4, w = y + noise(u * 14, 2, 14) * .55 + noise(u * 5, y * .3, 5) * .5, f = w / 1.25, g = f - Math.floor(f); o[0] += (Math.pow(Math.sin(g * PI), .7) - .5) * .34 + noise(u * 40, y * 1.4, 40) * .05; o[1] += Math.pow(Math.abs(g * 2 - 1), 6) * .7; });

