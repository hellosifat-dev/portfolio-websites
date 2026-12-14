// The pop-up book. Pages are stiff boards that turn around the spine; every paper layer is a real
// V-fold: two halves glued to the left and right page that meet in a crease. The fold is solved from
// the page angle, so the scenes stand up and lie down exactly as paper would.
import * as THREE from '../vendor/three.min.js';
import { SCENES, layerCanvas } from './scenes.js';
import { C, at, cut, circle, rect, kite, bird, leafShape, rng, addGrain, boat, waves } from './paper.js';

const U = 1 / 355, W = 2.24, D = 3.1, TH = 0.03, Y0 = 0;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/* light of the day: sky fill, ground fill, sun colour, strength, direction, lamp glow */
const DAY = {
  dawn: { sky: '#ffe9e6', gnd: '#ffb3a6', fill: 1.72, sun: '#ffd9b0', key: 2.9, pos: [-5, 4.4, 5.4], glow: 0 },
  morning: { sky: '#ffffff', gnd: '#cfc4ff', fill: 1.72, sun: '#fff0cf', key: 2.8, pos: [-3.8, 5.8, 6], glow: 0 },
  noon: { sky: '#ffffff', gnd: '#ffe9a0', fill: 1.62, sun: '#fff6dc', key: 3.0, pos: [-1.8, 6.6, 6.4], glow: 0 },
  dusk: { sky: '#ffd9df', gnd: '#a64a8c', fill: 1.7, sun: '#ffb886', key: 2.9, pos: [4.6, 4.2, 5.2], glow: 0.1 },
  night: { sky: '#aab4ff', gnd: '#3c3aa0', fill: 1.85, sun: '#b9c6ff', key: 1.5, pos: [3, 6, 5], glow: 1 }
};
const ORDER = ['dawn', 'morning', 'noon', 'dusk', 'night'];

function canvasTex(cv, gl) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); return t; }
function make(w, h, fn) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); fn(c, w, h); addGrain(c, w, h); return cv; }

/* the side of a pile of sheets: none of them quite the same length or colour */
function pileCanvas() { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d'), q = rng(5); for (let y = 0; y < 64; y += 3) { const l = 89 + q() * 8; c.fillStyle = `hsl(${34 + q() * 8} ${38 + q() * 20}% ${l}%)`; c.fillRect(0, y, 512, 3); c.fillStyle = `rgba(90,60,80,${0.16 + q() * 0.2})`; c.fillRect(0, y + 2, 512, 1); for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(90,60,80,${q() * 0.1})`; c.fillRect(q() * 512, y, 60 + q() * 200, 3); } } return cv; }
/* bookcloth: a fine weave, worn pale where hands and shelves touch it */
function cloth(c, w, h) {
  const t = document.createElement('canvas'); t.width = t.height = 64; const x = t.getContext('2d'), q = rng(3); for (let i = 0; i < 64; i += 2) for (let j = 0; j < 64; j += 2) { const up = (i + j) % 4 === 0; x.fillStyle = up ? `rgba(255,235,235,${0.05 + q() * 0.12})` : `rgba(70,0,30,${0.06 + q() * 0.14})`; x.fillRect(i, j, 2, 2); }
  c.save(); c.fillStyle = c.createPattern(t, 'repeat'); c.fillRect(0, 0, w, h); c.filter = 'blur(5px)'; c.strokeStyle = 'rgba(255,225,220,.3)'; c.lineWidth = 9; c.strokeRect(0, 0, w, h); c.filter = 'none'; c.strokeStyle = 'rgba(255,235,230,.5)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); c.restore();
}
/* printed page: long paper waves in two tones; half 0 = left page, 1 = right page */
function pageCanvas(id, side, k) {
  const s = SCENES[id], w = Math.round(760 * k), h = Math.round(1052 * k);
  return make(w, h, (c) => {
    if (!side) { c.translate(w, h); c.rotate(Math.PI); } // the back of a board is seen upside down
    c.scale(k, k); c.fillStyle = s.ground; c.fillRect(0, 0, 760, 1052);
    c.translate(side ? 0 : 760, 0);
    for (let i = 1; i < 8; i++) { const y = i * 140; c.save(); c.translate(0, y); c.fillStyle = s.ground2; c.globalAlpha = i % 2 ? 0.55 : 0.3; c.fill(waves(1560, 54, 16, 12)); c.restore(); }
    const g = c.createLinearGradient(side ? 0 : -110, 0, side ? 110 : 0, 0); // shade into the gutter
    g.addColorStop(side ? 0 : 1, 'rgba(20,10,60,.38)'); g.addColorStop(side ? 1 : 0, 'rgba(20,10,60,0)'); c.fillStyle = g; c.fillRect(-760, 0, 1520, 1052);
    c.filter = `blur(${9 * k}px)`; c.lineWidth = 20; c.strokeStyle = 'rgba(20,8,50,.5)'; // where a standing sheet meets the page it is always dark
    for (const l of s.layers) { const a = (l.phi * Math.PI) / 180, y = (l.z / D + 0.5) * 1052, r = l.w / 2, e = 1052 / D / (1 / U); c.beginPath(); c.moveTo(0, y + 5); c.lineTo((side ? 1 : -1) * r * Math.sin(a) * e, y + 5 + r * Math.cos(a) * e ); c.stroke(); } c.filter = 'none';
  });
}
function coverCanvas(k) {
  return make(Math.round(760 * k), Math.round(1052 * k), (c) => {
    c.scale(k, k); c.fillStyle = C.pink; c.fillRect(0, 0, 760, 1052); cut(c, rect(0, 0, 62, 1052), '#c91f58', 10); cloth(c, 760, 1052);
    cut(c, circle(410, 560, 290), C.marigold, 14); cut(c, circle(410, 560, 232), C.lemon, 9); cut(c, circle(410, 560, 172), C.white, 9);
    at(c, 410, 690, 1.35, (m) => boat(m, { sail: C.river, hood: C.pink })); at(c, 411, 850, 1, (m) => { cut(m, waves(696, 130, 9, 14), C.teal, 10); cut(m, waves(696, 70, 8, 12), C.aqua, 7); });
    c.textAlign = 'center'; c.fillStyle = C.white; c.shadowColor = 'rgba(90,0,50,.5)'; c.shadowBlur = 8 * k; c.shadowOffsetY = 5 * k;
    c.font = '800 112px "Baloo Da 2"'; c.fillText('একদিন', 410, 170); c.font = '700 50px "Baloo Da 2"'; c.fillText('One Day in the Delta', 410, 244); c.font = '600 38px "Baloo Da 2"'; c.fillText('Noor Rahman', 410, 968);
  });
}

function backCanvas(k) { // the back cover, read when the book has been folded shut
  return make(Math.round(760 * k), Math.round(1052 * k), (c, w, h) => {
    c.translate(w, h); c.rotate(Math.PI); c.scale(k, k); c.fillStyle = C.pink; c.fillRect(0, 0, 760, 1052); cut(c, rect(698, 0, 62, 1052), '#c91f58', 10); cloth(c, 760, 1052);
    cut(c, circle(350, 380, 236), C.marigold, 12); cut(c, circle(350, 380, 186), C.lemon, 9); cut(c, circle(350, 380, 134), C.white, 8);
    c.textAlign = 'center'; c.fillStyle = C.white; c.font = '800 92px "Baloo Da 2"'; c.fillText('শেষ', 350, 760); c.font = '700 46px "Baloo Da 2"'; c.fillText('The end', 350, 826);
    cut(c, rect(70, 900, 210, 100, 4), C.white, 5); c.fillStyle = C.ink; for (let i = 0, x = 86; i < 24; i++) { const b = [3, 6, 2, 4][(i * 7) % 4]; c.fillRect(x, 914, b, 56); x += b + 3.6; } c.font = '600 18px "Hind Siliguri"'; c.fillText('2,752 pieces, 1 cat', 175, 990);
    c.fillStyle = C.white; c.textAlign = 'right'; c.font = '700 34px "Baloo Da 2"'; c.fillText('Noor Rahman', 640, 986);
  });
}

export function createBook(canvas, { small = false, still = false } = {}) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), slow = 0, seen = 0, frames = 0; gl.setPixelRatio(ratio); gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = !small;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const K = small ? 0.62 : 1.05;

  const hemi = new THREE.HemisphereLight('#fff', '#fbb', 2); scene.add(hemi);
  const key = new THREE.DirectionalLight('#fff', 2); key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.6, bottom: -2.6, near: 1, far: 18 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; key.shadow.radius = 5; scene.add(key, key.target); key.target.position.set(0, 0.6, 0);
  const lampL = new THREE.PointLight('#ffae4a', 0, 5, 1.6); lampL.position.set(-0.4, 1.1, 0.35); scene.add(lampL);

  const root = new THREE.Group(); scene.add(root);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.ShadowMaterial({ opacity: 0.3, color: '#14083c' })); table.rotation.x = -Math.PI / 2; table.position.y = -0.2; table.receiveShadow = true; root.add(table);

  /* boards: 0 = front cover ... 5 = back cover */
  const side = new THREE.MeshLambertMaterial({ map: canvasTex(pileCanvas(), gl) }), coverM = new THREE.MeshLambertMaterial({ color: C.pink });
  const boardGeo = new THREE.BoxGeometry(W, TH, D); boardGeo.translate(W / 2, 0, 0);
  const faceMat = (cv) => new THREE.MeshLambertMaterial({ map: canvasTex(cv, gl) });
  const boards = [];
  for (let i = 0; i <= 5; i++) {
    const m = new THREE.Mesh(boardGeo, [i === 0 || i === 5 ? coverM : side, side, side, side, side, side]); m.castShadow = m.receiveShadow = true; m.visible = false; root.add(m); boards.push(m);
  }
  boards[0].material[2] = faceMat(coverCanvas(K)); boards[5].material[3] = faceMat(backCanvas(K * 0.9));
  const block = (x) => { const g = new THREE.BoxGeometry(W - 0.05, 0.12, D - 0.06); g.translate(x * (W / 2 - 0.02), -0.06, 0); const m = new THREE.Mesh(g, side); m.position.y = -TH * 2.4; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  const blockR = block(1), blockL = block(-1);
  const backR = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.03, D + 0.08).translate(W / 2, 0, 0), coverM); backR.position.y = -0.2; backR.castShadow = true; root.add(backR);
  const backL = backR.clone(); backL.scale.x = -1; root.add(backL);

  /* the dark the book makes under itself */
  const under = canvasTex(make(128, 128, (c) => { c.filter = 'blur(9px)'; c.fillStyle = '#000'; c.fillRect(24, 24, 80, 80); }), gl), dark = new THREE.MeshBasicMaterial({ map: under, color: '#1a0636', transparent: true, opacity: 0.5, depthWrite: false });
  for (const [m, x] of [[backR, 1], [backL, 1]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.56, D * 1.52), dark); p.rotation.x = -Math.PI / 2; p.position.set((x * W) / 2, -0.019, 0.05); p.renderOrder = -1; m.add(p); }

  /* spreads */
  const spreads = ORDER.map(() => ({ group: new THREE.Group(), layers: [], ready: false })); spreads.forEach((s) => { s.group.visible = false; root.add(s.group); });
  /* the layers are loaded as files (the same drawings, saved) instead of being drawn while you wait */
  async function files(i) {
    const id = ORDER[i], one = async (n) => { const b = await (await fetch(`art/${small ? 'b' : 'b2'}/${id}-${n}.webp`)).blob(), t = new THREE.Texture(await createImageBitmap(b, { imageOrientation: 'flipY' })); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };
    try { return await Promise.all(SCENES[id].layers.map(async (l, j) => ({ map: await one(j), glow: l.g ? await one(`${j}g`) : null }))); } catch { return null; }
  }
  function* buildSpread(i, ready) {
    const id = ORDER[i], s = SCENES[id];
    boards[i].material[3] = faceMat(pageCanvas(id, 0, K * 0.9)); yield;
    boards[i + 1].material[2] = faceMat(pageCanvas(id, 1, K * 0.9)); yield;
    for (const [j, l] of s.layers.entries()) {
      const map = ready?.[j].map || canvasTex(layerCanvas(l.d, l.w, l.h, K), gl);
      const mat = new THREE.MeshLambertMaterial({ map, alphaTest: 0.74, alphaToCoverage: true, side: THREE.DoubleSide, emissive: '#000', vertexColors: true }), back = small ? null : new THREE.MeshLambertMaterial({ map, alphaTest: 0.74, alphaToCoverage: true, side: THREE.DoubleSide, color: '#b9aab6' });
      if (ready?.[j].glow) { mat.emissiveMap = ready[j].glow; mat.emissive.set('#ffffff'); mat.emissiveIntensity = 0; } else if (l.g) { const gc = document.createElement('canvas'); gc.width = Math.round(l.w * K * 0.5); gc.height = Math.round(l.h * K * 0.5); const x = gc.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, gc.width, gc.height); x.setTransform(K * 0.5, 0, 0, K * 0.5, gc.width / 2, gc.height); l.g(x); mat.emissiveMap = canvasTex(gc, gl); mat.emissive.set('#ffffff'); mat.emissiveIntensity = 0; }
      const hw = (l.w * U) / 2, h = l.h * U, parts = [];
      for (const sd of [-1, 1]) {
        const g = new THREE.PlaneGeometry(hw, h, 1, 9); g.translate((sd * hw) / 2, h / 2, 0);
        const py = g.attributes.position, dim = new Float32Array(py.count * 3); for (let j = 0; j < py.count; j++) dim.fill(py.getY(j) > h * 0.34 ? 1 : lerp(0.66, 1, ease(clamp(py.getY(j) / (h * 0.34)))), j * 3, j * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(dim, 3)); // less light gets down between the sheets
        const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setX(j, uv.getX(j) * 0.5 + (sd > 0 ? 0.5 : 0));
        const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; spreads[i].group.add(m); parts.push(m); if (back) { const t = new THREE.Mesh(g, back); t.matrixAutoUpdate = false; t.receiveShadow = true; spreads[i].group.add(t); m.userData.back = t; } // a second sheet just behind: the thickness you see from the side
      }
      spreads[i].layers.push({ parts, z: l.z, phi: l.phi, mat }); gl.initTexture(map); yield;
    }
    spreads[i].ready = true;
  }

  /* loose paper that flies around the book: birds, flags, kites, leaves, fireflies */
  const bits = [], q = rng(11);
  const bitTex = (w, h, fn) => canvasTex(layerCanvas(fn, w, h, small ? 0.8 : 1.2), gl);
  const glowTex = canvasTex(make(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(0.25, 'rgba(255,205,90,.75)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), gl);
  const BITS = [
    [bitTex(170, 130, (c) => at(c, 0, -40, 1, (k) => bird(k))), 170, 130, 8, 0.34],
    [bitTex(80, 60, (c) => cut(c, leafShape(50, 24), C.pink, 4)), 80, 60, 14, 0.2, [C.pink, C.lemon, C.river, C.white]],
    [bitTex(110, 220, (c) => at(c, 0, -155, 1, (k) => kite(k, { a: C.red, b: C.white }))), 110, 220, 9, 0.5],
    [bitTex(70, 100, (c) => at(c, 0, -8, 1, (k) => cut(k, leafShape(84, 26), C.marigold, 4))), 70, 100, 14, 0.24],
    [glowTex, 100, 100, small ? 16 : 30, 0.17]
  ];
  BITS.forEach(([map, w, h, n, size, cols], day) => {
    for (let i = 0; i < n; i++) {
      const fire = day === 4, mat = fire ? new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }) : new THREE.MeshLambertMaterial({ map, alphaTest: 0.74, alphaToCoverage: true, side: THREE.DoubleSide, color: cols ? cols[i % 4] : '#fff' });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size * (w / h > 1 ? 1 : w / h), size * (w / h > 1 ? h / w : 1)), mat); m.castShadow = !fire && !small; m.visible = false; scene.add(m);
      const a = (i / n) * 6.283 + q(), front = Math.sin(a) > 0.2; bits.push({ m, day, a, r: 2.3 + q() * 1.15, y: front ? 0.15 + q() * 0.6 : 0.6 + q() * 2.1, sp: 0.06 + q() * 0.09, ph: q() * 6.28, tilt: (q() - 0.5) * 1.2, fire });
    }
  });

  /* state */
  const st = { T: 0, shown: -1, wob: 0, gust: 0, px: 0, py: 0, tx: 0, ty: 0, time: 0, w: 1, h: 1 };
  const X = new THREE.Vector3(), Yv = new THREE.Vector3(), N = new THREE.Vector3(), c1 = new THREE.Color(), c2 = new THREE.Color();

  function pose(T, dt) {
    const turning = Math.abs(T - st.shown) / Math.max(dt, 0.001); st.shown = T; st.wob = lerp(st.wob, clamp(turning * 1.2, 0, 1), 0.08);
    const ang = (i) => Math.PI * clamp(T - i);
    const shut = clamp(T - 5); root.position.x = (W / 2) * (shut - 1 + clamp(T)); blockR.visible = backR.visible = T < 5.5; blockR.scale.y = clamp((5.5 - T) * 2, 0.02, 1); blockL.visible = backL.visible = T > 0.5; blockL.scale.y = clamp((T - 0.5) * 2, 0.02, 1);
    boards.forEach((b, i) => { const a = ang(i); b.rotation.z = a; b.position.y = Y0 - TH * 0.5 - TH * (clamp(i - T) + clamp(T - i - 1)) ; b.visible = i - T <= 1.02 && T - i - 1 <= 1.02; });
    spreads.forEach((s, i) => {
      const a0 = ang(i), a1 = ang(i + 1), h = (a0 - a1) / 2, on = s.ready && h > 0.02; s.group.visible = on; if (!on) return;
      s.group.rotation.z = (a0 + a1) / 2 - Math.PI / 2; s.group.position.y = Y0;
      s.layers.forEach((l, j) => {
        const phi = THREE.MathUtils.degToRad(l.phi + (still ? 0 : st.wob * 5 * Math.sin(st.time * 9 + j * 1.3) + 0.5 * Math.sin(st.time * 0.9 + j))), sp = Math.sin(phi), cp = Math.cos(phi), sh = Math.sin(h), ch = Math.cos(h);
        let y = -cp, z = sp * ch; const n = Math.hypot(y, z); y /= n; z /= n; Yv.set(0, y, z);
        l.parts.forEach((m, k) => { if (k) X.set(sp * sh, sp * ch, cp); else X.set(sp * sh, -sp * ch, -cp); N.crossVectors(X, Yv); m.matrix.makeBasis(X, Yv, N); m.matrix.setPosition(0, 0.004, l.z); const t = m.userData.back; if (t) { const s = N.z > 0 ? -0.012 : 0.012; t.matrix.copy(m.matrix).setPosition(N.x * s, 0.004 + N.y * s, l.z + N.z * s); } });
      });
    });
  }
  function light(T) {
    const d = clamp(T - 1, 0, 4), i = Math.min(3, Math.floor(d)), t = ease(d - i), a = DAY[ORDER[i]], b = DAY[ORDER[i + 1]];
    hemi.color.copy(c1.set(a.sky)).lerp(c2.set(b.sky), t); hemi.groundColor.copy(c1.set(a.gnd)).lerp(c2.set(b.gnd), t); hemi.intensity = lerp(a.fill, b.fill, t);
    key.color.copy(c1.set(a.sun)).lerp(c2.set(b.sun), t); key.intensity = lerp(a.key, b.key, t); key.position.set(...a.pos.map((v, j) => lerp(v, b.pos[j], t)));
    const g = lerp(a.glow, b.glow, t); lampL.intensity = g * 5; spreads.forEach((s) => s.layers.forEach((l) => { if (l.mat.emissiveMap) l.mat.emissiveIntensity = g * (still ? 0.85 : 0.82 + 0.06 * Math.sin(st.time * 3.1)); })); const m = ease(clamp(T - 5)), z = DAY.dawn; if (m) { hemi.color.lerp(c1.set(z.sky), m); hemi.groundColor.lerp(c1.set(z.gnd), m); hemi.intensity = lerp(hemi.intensity, z.fill, m); key.color.lerp(c1.set(z.sun), m); key.intensity = lerp(key.intensity, z.key, m); } return d + clamp(T - 5);
  }
  function fly(d) {
    bits.forEach((b) => {
      const w = clamp(1.25 - Math.abs(d - b.day) * 2.2) * clamp((st.T - 0.55) * 2.6); b.m.visible = w > 0.02; if (!b.m.visible) return;
      const a = b.a + st.time * b.sp + st.wob * 0.2 + st.gust * 0.5, r = b.r * (0.35 + 0.65 * ease(w)) * (1 + st.gust * 0.35), y = b.y + st.gust * (0.3 + 0.5 * Math.abs(Math.sin(b.ph * 5))) + Math.sin(st.time * 0.9 + b.ph) * 0.1;
      b.m.position.set(Math.cos(a) * r, y * (0.3 + 0.7 * w), Math.sin(a) * r * 0.62 - 0.15); b.m.scale.setScalar(b.fire ? w * (0.75 + 0.35 * Math.sin(st.time * 2.4 + b.ph * 3)) : w);
      if (b.fire) b.m.quaternion.copy(cam.quaternion); else if (b.day === 0) b.m.rotation.set(0.1, Math.sin(a) > 0 ? Math.PI : 0, Math.sin(st.time * 2 + b.ph) * 0.16); else if (b.day === 2) b.m.rotation.set(0, Math.sin(st.time * 0.8 + b.ph) * 0.5, Math.sin(st.time * 0.7 + b.ph) * 0.3 + b.tilt * 0.4); else b.m.rotation.set(st.time * 0.7 + b.ph, st.time * 0.5 + b.ph, b.tilt);
    });
  }
  function frame(T) {
    const asp = st.w / st.h, open = ease(clamp(T)) * (1 - ease(clamp(T - 5))), tall = asp < 0.8; // frame the width of the open book
    const half = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), need = tall ? 2.36 : 3.5;
    let dist = Math.max(need / (half * asp), tall ? 0 : 8.8); dist = lerp(dist * 0.94, dist, open);
    const el = lerp(1.12, tall ? 0.36 : 0.3, open) + st.py * 0.07, az = st.px * 0.16;
    const look = tall ? 0.62 : 1.04; cam.position.set(Math.sin(az) * Math.cos(el) * dist, look * open + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist); cam.lookAt(0, look * open, 0); if (T > 5) cam.setViewOffset(st.w, st.h, tall ? 0 : -st.w * 0.17 * ease(clamp(T - 5)), tall ? st.h * 0.16 * ease(clamp(T - 5)) : 0, st.w, st.h); else if (cam.view?.enabled) cam.clearViewOffset();
  }
  return {
    gl, st, spreads,
    /** Build the scenes a piece at a time so the page stays responsive. */
    async build(onFirst) { for (let i = 0; i < 5; i++) { const job = buildSpread(i, await files(i)); while (!job.next().done) await new Promise((r) => (document.hidden ? setTimeout(r, 16) : requestAnimationFrame(r))); if (!i) onFirst?.(); } },
    resize(w, h) { st.w = w; st.h = h; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
    point(x, y) { st.tx = x; st.ty = y; },
    shake() { st.gust = 1; st.wob = 1.5; },
    /** Where a point on the table lands on the screen, in pixels. */
    spot(x, y, z) { const v = X.set(x, y, z).project(cam); return [((v.x + 1) / 2) * st.w, ((1 - v.y) / 2) * st.h]; },
    render(T, dt) { st.T = T; st.gust *= Math.exp(-dt * 1.6); if (seen++ > 20) { slow += dt; if (++frames === 40) { if (slow / 40 > (small ? 0.045 : 0.024) && ratio > 0.9) { ratio = Math.max(0.9, ratio - 0.2); gl.setPixelRatio(ratio); } slow = frames = 0; } } if (small) gl.shadowMap.needsUpdate = seen % 3 === 1; if (!still) st.time += dt; st.px = lerp(st.px, st.tx, still ? 1 : 1 - Math.exp(-dt * 4)); st.py = lerp(st.py, st.ty, still ? 1 : 1 - Math.exp(-dt * 4)); pose(T, dt); const d = light(T); fly(d); frame(T); gl.render(scene, cam); }
  };
}
