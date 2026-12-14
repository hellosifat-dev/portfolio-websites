// The dress form: a body made from measurements, a cut bodice, sleeves, and skirts that are real simulated cloth.
import { THREE, Cloth, clothMaterial, freeMaterial, studio, makeRenderer, tex, SMALL, ticks, cost } from './cloth.js';
import { fabric, paint, REPEAT } from './fabrics.js';
import { BASE, LENGTHS } from './names.js';
import { clamp, lerp, smooth, REDUCE } from './core.js';

const U = .026, PI = Math.PI;                                  // world units per centimetre
const ell = (C, r) => { const k = PI * (3 * (r + 1) - Math.sqrt((3 * r + 1) * (r + 3))); const b = C / k; return [b * r, b]; };

/** Body surface from measurements, in centimetres. y = 0 is the floor. */
export class Body {
  constructor(m = BASE) {
    this.m = m; const k = this.k = m.height / 170, [ba, bb] = ell(m.bust - 5, 1.36), [ua, ub] = ell(m.bust - 13, 1.34), [wa, wb] = ell(m.waist, 1.38), [ha, hb] = ell(m.hip, 1.42), s = Math.pow(m.bust / 92, .4);
    this.rows = [[0, ha * .62, hb * .66], [48, ha * .72, hb * .76], [78, ha * .97, hb * .97], [85, ha, hb], [95, lerp(ha, wa, .45), lerp(hb, wb, .5)], [105, wa, wb], [114, ua, ub], [123, ba, bb], [129, ba * 1.02, bb * .95], [133.5, 17.6 * s, 9.2 * s], [136.5, 15.6 * s, 8.2 * s], [139, 12.1 * s, 7.2 * s], [141, 8.6 * s, 6.5], [143, 6.5, 6], [147, 5.7, 5.5], [153, 5.5, 5.3]].map(([y, a, b]) => [y * k, a, b]);
    this.bustY = 122 * k; this.waistY = 105 * k; this.hipY = 85 * k; this.cup = clamp((m.bust - 70) * .115, .8, 5);
  }
  ring(y) {
    const R = this.rows; let i = 0; while (i < R.length - 2 && y > R[i + 1][0]) i++;
    const p = R[Math.max(0, i - 1)], a = R[i], b = R[i + 1], n = R[Math.min(R.length - 1, i + 2)], t = clamp((y - a[0]) / (b[0] - a[0])), h = b[0] - a[0];
    const c = j => { const m0 = i ? (b[j] - p[j]) / (b[0] - p[0]) * h : b[j] - a[j], m1 = n === b ? b[j] - a[j] : (n[j] - a[j]) / (n[0] - a[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[j] + (t3 - t2) * m1; };
    return [c(1), c(2)];
  }
  /** Point on the skin at angle th (0 = front) and height y, off centimetres away from it. */
  at(th, y, off, o) {
    const [a, b] = this.ring(y), s = Math.sin(th), c = Math.cos(th); let z = c * (b + off), x = s * (a + off);
    if (c > 0 && y > 98 * this.k) { const dy = (y - this.bustY) / (y > this.bustY ? 7.5 : 5.6); for (const q of [-1, 1]) { const dx = (x - q * a * .5) / 5.8; z += this.cup * Math.exp(-dx * dx - dy * dy) * smooth(0, .35, c); } }
    if (c < 0 && y < 100 * this.k) z -= 2.2 * Math.exp(-Math.pow((y - 86 * this.k) / 8, 2)) * -c;
    o[0] = x; o[1] = y; o[2] = z; return o;
  }
}

// Signed distance in cm to the edge of the cloth: positive means there is cloth here.
function cutter(g, B) {
  const k = B.k, sl = g.sleeve && g.sleeve !== 'none', neck = g.neck;
  return (x, y, z) => {
    y /= k; const front = z > 0, ax = Math.abs(x); let d = 99;
    if (neck === 'off') d = 128.5 + (front ? -Math.pow(Math.max(0, 1 - ax / 9), 2) * 3.4 + .9 * Math.sin(Math.min(ax / 9, 1) * PI) : 0) - y;
    else if (neck === 'high') d = 149 - y;
    else {
      d = 141.4 - y;
      if (front) {
        if (neck === 'v') d = Math.min(d, (ax * 2.15 + 118.5 - y) * .42);
        if (neck === 'scoop') d = Math.min(d, (Math.hypot(ax / 10.2, (y - 142) / 15) - 1) * 10);
        if (neck === 'square') d = Math.min(d, Math.max(ax - 9.2, 127.2 - y));
      } else d = Math.min(d, (Math.hypot(ax / 9.6, (y - 142.5) / 7) - 1) * 7);
    }
    if (neck !== 'off') { const e = (Math.hypot((z + .4) / 8.4, (y - 130.5) / (sl ? 7.4 : 9.2)) - 1) * 8; if (ax > 10.5) d = Math.min(d, e); }
    return d;
  };
}


const PHYS = { silk: [.988, .02, 1], lace: [.972, .1, .8], organza: [.965, .22, 1.5], asooke: [.965, .5, .5], akwete: [.965, .45, .5], eleko: [.972, .16, .8], oniko: [.972, .16, .8], brocade: [.965, .4, .7] };

export class Form {
  constructor(canvas, { turn = true, zoom = 1, shadow = 2048, preserve = false } = {}) {
    this.canvas = canvas; const r = this.r = makeRenderer(canvas, { preserve }); this.zoom = zoom;
    const s = this.scene = new THREE.Scene(); s.environment = studio(r); s.environmentIntensity = .62;
    this.cam = new THREE.PerspectiveCamera(22, 1, .1, 60);
    const sun = this.sun = new THREE.DirectionalLight('#fff3e0', 2.45); sun.position.set(-2.9, 7.6, 5); sun.target.position.set(0, 1.9, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(SMALL ? 1024 : shadow); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.4, bottom: -3.2, near: 1, far: 20 }); s.add(sun, sun.target);
    const rim = new THREE.DirectionalLight('#dfe6ff', .9); rim.position.set(4, 4, -4); s.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .26 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; s.add(floor);
    this.body = new THREE.Group(); this.stand = new THREE.Group(); s.add(this.body, this.stand); this.fixed = []; this.cloths = [];
    this.linen = new THREE.MeshStandardMaterial({ color: '#d9c8ae', roughness: .95, bumpMap: tex(paint('eleko').height), bumpScale: 0 });
    this.yaw = .35; this.aim = .35; this.spin = 0; this.auto = turn && !REDUCE; this.breeze = .5; this.time = 0; this.measures = { ...BASE };
    this.resize(); new ResizeObserver(() => { this.resize(); this.onresize && this.onresize(); }).observe(canvas); if (turn) this.listen();
    this.makeStand();
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h;
    const a = w / h, need = 4.86 / this.zoom, hh = Math.max(need, 3.3 / this.zoom / a), d = hh / 2 / Math.tan(11 * PI / 180);
    this.cam.position.set(0, 2.7, d); this.cam.lookAt(0, 2.2 + (hh - need) * .04, 0); this.cam.updateProjectionMatrix();
  }
  listen() {
    const c = this.canvas; c.style.touchAction = 'pan-y'; let x = null;
    c.addEventListener('pointerdown', e => { x = e.clientX; c.setPointerCapture(e.pointerId); this.auto = false; c.classList.add('held'); });
    c.addEventListener('pointermove', e => { if (x === null) return; this.aim += (e.clientX - x) * .011; x = e.clientX; this.onmove && this.onmove(); });
    const up = () => { x = null; c.classList.remove('held'); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }
  makeStand() {
    const brass = new THREE.MeshStandardMaterial({ color: '#b98a45', roughness: .35, metalness: .8 }), wood = new THREE.MeshStandardMaterial({ color: '#4b2417', roughness: .5 }), add = (g, m, y, p = this.stand) => { const o = new THREE.Mesh(g, m); o.position.y = y * U; o.castShadow = true; p.add(o); return o; };
    add(new THREE.CylinderGeometry(1.1 * U, 1.1 * U, 90 * U, 16), brass, 45); add(new THREE.CylinderGeometry(15 * U, 17 * U, 2.4 * U, 48), wood, 1.2); add(new THREE.CylinderGeometry(4 * U, 7 * U, 4 * U, 32), wood, 4);
    this.cap = add(new THREE.CylinderGeometry(4.6 * U, 5.7 * U, 2.6 * U, 40), wood, 154, this.body); this.knob = add(new THREE.SphereGeometry(2.1 * U, 24, 16), brass, 157, this.body);
  }
  surface(y0, y1, nu, nv, off) {
    const B = this.B, P = [], UVs = [], UV1 = [], ix = [], o = [0, 0, 0], C = 2 * PI * 14;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const th = -PI + i / nu * 2 * PI, y = lerp(y0, y1, j / nv); B.at(th, y, off, o); P.push(o[0] * U, o[1] * U, o[2] * U); UVs.push(i / nu * C / REPEAT, y / REPEAT); UV1.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i; ix.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UVs, 2)); g.setAttribute('uv1', new THREE.Float32BufferAttribute(UV1, 2)); g.setIndex(ix); g.computeVertexNormals();
    const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3().fromBufferAttribute(N, a).add(new THREE.Vector3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  clear() { for (const m of this.fixed) { m.parent.remove(m); m.geometry.dispose(); if (m.material !== this.linen) freeMaterial(m.material); } for (const c of this.cloths) { this.scene.remove(c.mesh, c.inner); c.cloth.dispose(); freeMaterial(c.mesh.material); c.inner && c.inner.material.dispose(); } this.fixed = []; this.cloths = []; }
  fix(g, m, shadow = true) { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; this.body.add(o); this.fixed.push(o); return o; }
  plain(id, c, tone = 3) { return new THREE.MeshStandardMaterial({ color: fabric(id).colours[c][tone], roughness: .8, side: THREE.DoubleSide }); }

  /** spec: { top, neck, sleeve, skirt, length, fabric, colour, second, secondColour, sash } */
  settle(n) { const was = this.breeze; this.breeze = .15; for (let i = 0; i < n; i++) this.step(1 / 60); this.breeze = was; for (const c of this.cloths) c.cloth.sync(); }
  wear(g, m = this.measures, settle = 50) {
    this.spec = g; this.measures = m; this.clear(); const B = this.B = new Body(m), k = B.k;
    this.fix(this.surface(72 * k, 153 * k, 96, 90, 0), this.linen); this.cap.position.y = 154 * k * U; this.knob.position.y = 157 * k * U;
    const f2 = g.second || g.fabric, c2 = g.second ? g.secondColour || 0 : g.colour;
    if (g.top === 'boubou') this.cape(g.fabric, g.colour, { boubou: true });
    else {
      this.bodice(g); if (g.sleeve !== 'none' && g.neck !== 'off') this.sleeves(g, f2, c2);
      this.skirt(g); if (g.sash !== undefined) this.sash(g);
      if (g.top === 'cape') this.cape(f2, c2, {});
    }
    this.settle(settle);
  }
  bodice(g) {
    const B = this.B, k = B.k, y0 = (g.skirt === 'full' || g.skirt === 'aline' ? 104 : 103) * k, y1 = 150 * k, geo = this.surface(y0, y1, 128, 110, .75), W = 1024, H = 512, cut = cutter(g, B);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), o = [0, 0, 0], lace = fabric(g.fabric).holes && paint(g.fabric, g.colour).holes, ld = lace && lace.getContext('2d').getImageData(0, 0, 1024, 1024).data;
    for (let j = 0; j < H; j++) { const y = lerp(y1, y0, (j + .5) / H); if (y > 141.5 * k && g.neck !== 'high' || (g.neck === 'off' && y > 131 * k)) { for (let i = 0; i < W; i++) im.data[(j * W + i) * 4 + 3] = 255; continue; }
      for (let i = 0; i < W; i++) { B.at(-PI + i / W * 2 * PI, y, .75, o); const d = cut(o[0], o[1], o[2]); let v = clamp(.5 + d * 1.1) * 255; if (ld && d > .9) { const lx = (i / W * 2 * PI * 14 * 16 | 0) & 1023, ly = 1023 - ((y * 16 | 0) & 1023); v = Math.min(v, ld[(ly * 1024 + lx) * 4]); } const q = (j * W + i) * 4; im.data[q] = im.data[q + 1] = im.data[q + 2] = v; im.data[q + 3] = 255; } }
    x.putImageData(im, 0, 0);
    const mat = clothMaterial(g.fabric, g.colour, { rep: [1, 1] }), a = tex(c, false, 16); a.channel = 1; a.wrapS = THREE.RepeatWrapping; a.wrapT = THREE.ClampToEdgeWrapping; mat.alphaMap = a; mat.alphaTest = .5;
    if (fabric(g.fabric).sheer) { mat.transparent = false; mat.opacity = 1; mat.depthWrite = true; }
    this.fix(geo, mat);
    if (ld) { const L = this.plain(g.fabric, g.colour, 1); L.color.multiplyScalar(.86); const c3 = document.createElement('canvas'); c3.width = W / 2; c3.height = H / 2; const q = c3.getContext('2d'), i2 = q.createImageData(W / 2, H / 2); for (let j = 0; j < H / 2; j++) for (let i = 0; i < W / 2; i++) { B.at(-PI + i / (W / 2) * 2 * PI, lerp(y1, y0, (j + .5) / (H / 2)), .4, o); const v = clamp(.5 + (cut(...o) - .4)) * 255, n = (j * W / 2 + i) * 4; i2.data[n] = i2.data[n + 1] = i2.data[n + 2] = v; i2.data[n + 3] = 255; } q.putImageData(i2, 0, 0); const t = tex(c3); t.channel = 1; t.wrapT = THREE.ClampToEdgeWrapping; L.alphaMap = t; L.alphaTest = .5; this.fix(this.surface(y0, y1, 96, 80, .35), L, false); }
  }
  sleeves(g, f, c) {
    const k = this.B.k, s = Math.pow(this.measures.bust / 92, .4), T = g.sleeve, sh = this.B.ring(134 * k)[0], folds = { cap: 0, puff: 15, bell: 7, long: 0 }[T];
    const path = { cap: [[-5, 134.5], [0, 134], [4.5, 131.5], [8, 127]], puff: [[-5, 133], [2, 133.5], [9, 128], [10.5, 115], [9.5, 108]], bell: [[-5, 133.5], [1, 133], [6, 125], [9, 108], [13, 90], [17, 76]], long: [[-5, 133.5], [.5, 133], [4.5, 125], [7, 108], [9, 92], [10.5, 78]] }[T];
    const rad = { cap: [8, 8.6, 8.8, 9.2], puff: [8, 10.5, 14.5, 11.5, 6], bell: [8, 8.8, 8.4, 9.5, 14, 19], long: [8, 8.4, 7.2, 5.9, 5, 4.6] }[T];
    for (const q of [-1, 1]) {
      const cv = new THREE.CatmullRomCurve3(path.map(([x, y], i) => new THREE.Vector3(q * (sh + x * s), y * k, T === 'bell' || T === 'long' ? i * .55 : 0))), nu = 112, nv = 64, P = [], V = [], ix = [], p = new THREE.Vector3(), t = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1), b = new THREE.Vector3(), L = cv.getLength();
      const R = v => { const e = v * (rad.length - 1), i = Math.min(e | 0, rad.length - 2), w = e - i; return lerp(rad[i], rad[i + 1], w * w * (3 - 2 * w)); };
      for (let j = 0; j <= nv; j++) { const v = j / nv; cv.getPoint(v, p); cv.getTangent(v, t); b.crossVectors(z, t).normalize(); const r = R(v) * s;
        for (let i = 0; i <= nu; i++) { const a = i / nu * 2 * PI, w = T === 'puff' ? .075 * Math.sin(v * PI) + .05 : .13 * v * v, dr = folds ? 1 + w * Math.cos(a * folds + q + Math.sin(a * 3) * .7) * (T === 'puff' ? .7 + .3 * Math.sin(a * 5 + 1) : 1) : 1 + .02 * Math.sin(v * 21 + Math.sin(a) * 3) * (1 - v); const ca = Math.cos(a) * r * dr, sa = Math.sin(a) * r * dr; P.push((p.x + b.x * ca) * U, (p.y + b.y * ca) * U, (p.z + sa) * U); V.push(i / nu * 2 * PI * 9 / REPEAT * (T === 'puff' ? 1.4 : T === 'bell' ? 1.2 : 1), -v * L / REPEAT); if (i < nu && j < nv) { const n = j * (nu + 1) + i; ix.push(n, n + nu + 1, n + 1, n + 1, n + nu + 1, n + nu + 2); } } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); geo.setIndex(ix); geo.computeVertexNormals();
      { const n = geo.attributes.normal, m = 20 * (nu + 1), dx = P[m * 3] - P[(m + nu / 2) * 3], dy = P[m * 3 + 1] - P[(m + nu / 2) * 3 + 1]; if (n.getX(m) * dx + n.getY(m) * dy < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; geo.setIndex(ix); geo.computeVertexNormals(); } }
      const N = geo.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), e = a + nu, n = new THREE.Vector3().fromBufferAttribute(N, a).add(new THREE.Vector3().fromBufferAttribute(N, e)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(e, n.x, n.y, n.z); }
      const o = this.fix(geo, clothMaterial(f, c)); o.userData.sway = q;
      if (T === 'puff') { const band = this.fix(new THREE.CylinderGeometry(6.1 * s * U, 6.1 * s * U, 2.2 * U, 48, 1, true), this.plain(f, c, 3)); cv.getPoint(.985, p); cv.getTangent(1, t); band.position.set(p.x * U, p.y * U, p.z * U); band.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), t); }
    }
  }
  sash(g) {
    const k = this.B.k, [id, c, tone] = g.sash === true ? [g.fabric, g.colour, 2] : g.sash, m = new THREE.MeshStandardMaterial({ color: fabric(id).colours[c][tone || 1], roughness: .6, side: THREE.DoubleSide }), geo = this.surface(103.6 * k, 109 * k, 96, 14, 2.1), P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const v = (i / 97 | 0) / 14, s = 1 + .022 * Math.abs(Math.sin(v * PI * 3 + Math.sin((i % 97) / 96 * PI * 4) * .7)); P.setX(i, P.getX(i) * s * 1.01); P.setZ(i, P.getZ(i) * s); } geo.computeVertexNormals(); this.fix(geo, m);
  }
  addCloth(cloth, id, c, rep, lining) {
    const d = PHYS[id]; cloth.drag = d[0]; cloth.bend = d[1]; cloth.lift = d[2] * .8; cloth.iter = SMALL ? 5 : 6; cloth.memory = .008 + .022 * fabric(id).stiff;
    const mesh = new THREE.Mesh(cloth.geo, clothMaterial(id, c, { rep })); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; this.scene.add(mesh);
    let inner = null; if (lining) { const m = this.plain(id, c, fabric(id).sheer ? 2 : 1); m.color.multiplyScalar(.82); m.polygonOffset = true; m.polygonOffsetFactor = 2; m.polygonOffsetUnits = 2; inner = new THREE.Mesh(cloth.geo, m); inner.frustumCulled = false; inner.receiveShadow = true; this.scene.add(inner); }
    const o = { cloth, mesh, inner, local: cloth.home.slice() };
    { const cs = Math.cos(this.yaw), sn = Math.sin(this.yaw), p = cloth.p; for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2]; p[i] = x * cs + z * sn; p[i + 2] = -x * sn + z * cs; } cloth.q.set(p); cloth.normals(); } // start facing the way the form is turned
    this.cloths.push(o); cloth.wind = this.wind(); cloth.collide = this.collider(cloth.skin || 1, cloth.flare); return o;
  }
  skirt(g) {
    const B = this.B, k = B.k, m = this.measures, top = 104.5 * k, hem = LENGTHS[g.length][1] * k, len = top - hem, T = g.skirt, fine = this.fine || (SMALL ? .55 : .84), nu = Math.round(60 * fine) * 2, nv = Math.round((g.length === 'knee' ? 34 : 46) * fine), st = fabric(g.fabric).stiff;
    const hipV = (top - B.hipY) / len, hip = m.hip + 7, w0 = m.waist + 6, kneeV = (top - 52 * k) / len;
    const circ = v => T === 'full' ? lerp(w0 * 2.2, w0 * 2.4 + len * 2.1, v) : T === 'aline' ? (v < hipV ? lerp(w0, hip + 6, Math.sin(v / hipV * PI / 2)) : lerp(hip + 6, hip + len * 1.15, (v - hipV) / (1 - hipV))) : T === 'column' ? (v < hipV ? lerp(w0, hip, Math.sin(v / hipV * PI / 2)) : lerp(hip, hip * 1.06, (v - hipV) / (1 - hipV))) : v < hipV ? lerp(w0, hip, Math.sin(v / hipV * PI / 2)) : v < kneeV ? lerp(hip, hip * .84, smooth(hipV, kneeV, v)) : lerp(hip * .84, hip * 2.35, Math.pow((v - kneeV) / Math.max(.12, 1 - kneeV), 1.1));
    const o = [0, 0, 0], gathers = T === 'full' ? 20 : 0;
    const cloth = new Cloth({ nu, nv, w: 1, h: len * U * 1.012, loop: true, restU: j => circ(j / (nv - 1)) * U / nu, place: (u, v, p) => {
      const th = -PI + u * 2 * PI, y = top - v * len, R = circ(v) / (2 * PI), [a, b] = B.ring(Math.max(y, 80 * k)), over = Math.max(1.1, R * (T === 'full' ? .8 : 1) - (a + b) / 2);
      B.at(th, Math.max(y, 80 * k), over * (v === 0 ? 0 : 1) + (v === 0 ? .9 : 0), o); const rip = gathers ? 1 + (.05 + .1 * v) * Math.cos(th * gathers) * (v === 0 ? .15 : 1) : 1 + .05 * Math.max(0, v - hipV) * Math.cos(th * 9 + 1);
      p[0] = o[0] * rip * U; p[1] = y * U; p[2] = o[2] * rip * U;
    } });
    for (let i = 0; i < nu; i++) { cloth.pin(i); cloth.pin(i + nu, false); }
    const dv = len * U * 1.012 / (nv - 1); cloth.hang(i => i < nu ? -1 : i % nu, i => (i / nu | 0) * dv * 1.01);
    cloth.skin = fabric(g.fabric).stiff > .7 ? 1.3 : .9;
    const soft = .55 + st * .6; // net underskirts, cut to suit the fabric
    cloth.flare = y => T === 'full' ? 34 * soft * Math.pow(clamp((top - y) / (102 * k)), .75) : T === 'aline' ? 17 * soft * clamp((86 * k - y) / (86 * k)) : T === 'trumpet' ? 21 * soft * Math.pow(clamp((50 * k - y) / (48 * k)), 1.2) : 0;
    this.addCloth(cloth, g.fabric, g.colour, [Math.max(1, Math.round((circ(.4)) / REPEAT * 1)), len / REPEAT], fabric(g.fabric).holes || fabric(g.fabric).sheer);
  }
  cape(id, c, { boubou }) {
    const B = this.B, k = B.k, fine = this.fine || (SMALL ? .55 : .84), nu = Math.round(66 * fine) * 2, nv = Math.round((boubou ? 64 : 34) * fine), y0 = 141 * k, r0 = 9, len = boubou ? 142 * k : 58 * k, full = boubou ? .62 : .72, o = [0, 0, 0];
    const cloth = new Cloth({ nu, nv, w: 1, h: len * U, loop: true, restU: j => 2 * PI * (r0 + j / (nv - 1) * len * full) * U / nu, place: (u, v, p) => {
      const th = -PI + u * 2 * PI, s = v * len, y = s < 14 ? y0 - s * .42 : y0 - 5.9 - (s - 14) * .985, [a, b] = B.ring(Math.max(y, 84 * k)); B.at(th, Math.max(y, 84 * k), 1.6 + s * .13, o);
      const fan = 1 + .1 * v * Math.cos(th * 8); p[0] = o[0] * fan * U * (s < 14 ? 1 : 1); p[1] = Math.max(y, .4) * U; p[2] = o[2] * fan * U;
    } });
    for (let i = 0; i < nu; i++) cloth.pin(i);
    const dv = len * U / (nv - 1); cloth.hang(i => i < nu ? -1 : i % nu, i => (i / nu | 0) * dv * 1.012); cloth.skin = boubou ? 1.2 : 2.6;
    this.addCloth(cloth, id, c, [4, len / REPEAT], fabric(id).holes);
    const m = this.plain(id, c, 3), geo = this.surface(139.6 * k, 143 * k, 96, 8, 1.4); this.fix(geo, m);
  }
  wind() { return (x, y, z, t, f) => { const g = this.breeze, a = Math.sin(x * 1.1 - t * 1.4 + y) + .5 * Math.sin(z * 1.9 + t * 2.1); f[0] = (.9 + a * .7) * g + (this.push || 0); f[1] = 0; f[2] = (a * .8 - .2) * g; }; }
  collider(off, flare = () => 0) {
    const B = this.B, top = 141 * B.k, o = [0, 0, 0], n = 160, tab = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const r = B.ring(i); const e = flare(i); tab[i * 2] = r[0] + e; tab[i * 2 + 1] = r[1] + e; }
    return (p, q, free, N) => {
      const cs = Math.cos(this.yaw), sn = Math.sin(this.yaw), fl = .35 * U;
      for (let k = 0; k < N; k++) {
        if (!free[k]) continue; const i = k * 3; let y = p[i + 1] / U;
        if (p[i + 1] < fl) { p[i + 1] = fl; q[i] += (p[i] - q[i]) * .5; q[i + 2] += (p[i + 2] - q[i + 2]) * .5; y = .35; }
        if (y > top) continue;
        const wx = p[i] / U, wz = p[i + 2] / U, x = wx * cs - wz * sn, z = wx * sn + wz * cs, yi = Math.min(y | 0, n - 2) * 2, fr = y - (y | 0), a = tab[yi] + (tab[yi + 2] - tab[yi]) * fr + off, b = tab[yi + 1] + (tab[yi + 3] - tab[yi + 1]) * fr + off;
        let b2 = b; if (z > 0 && y > 108 * B.k && y < 134 * B.k) b2 += B.cup * .9 * Math.exp(-Math.pow((y - B.bustY) / 7.5, 2)) * clamp(1.5 - Math.abs(x) / 11);
        if (z < 0 && y < 100 * B.k && y > 70 * B.k) b2 += 2 * Math.exp(-Math.pow((y - 86 * B.k) / 8, 2));
        const e = x * x / (a * a) + z * z / (b2 * b2); if (e >= 1) continue;
        const s = 1 / Math.sqrt(e || 1e-6), nx = x * s, nz = z * s, X = (nx * cs + nz * sn) * U, Z = (-nx * sn + nz * cs) * U;
        p[i] = X; p[i + 2] = Z; q[i] += (X - q[i]) * .25; q[i + 2] += (Z - q[i + 2]) * .25; q[i + 1] += (p[i + 1] - q[i + 1]) * .12;
      }
    };
  }
  step(dt) {
    if (this.auto) this.aim += dt * .32; const v = clamp((this.aim - this.yaw) * 7, -7, 7); this.yaw += v * dt; this.spin = v;
    const cs = Math.cos(this.yaw), sn = Math.sin(this.yaw);
    for (const { cloth, local } of this.cloths) { for (let i = 0; i < cloth.nu; i++) { const k = i * 3, x = local[k], z = local[k + 2]; cloth.p[k] = x * cs + z * sn; cloth.p[k + 2] = -x * sn + z * cs; }
      // the cut remembers its shape: gathers come back after a swing instead of collapsing into one fold
      const m = cloth.memory || 0, p = cloth.p, n = cloth.n * 3; if (m) for (let k = cloth.nu * 3; k < n; k += 3) { const x = local[k], z = local[k + 2]; p[k] += (x * cs + z * sn - p[k]) * m; p[k + 1] += (local[k + 1] - p[k + 1]) * m * .5; p[k + 2] += (-x * sn + z * cs - p[k + 2]) * m; }
      cloth.normals(); cloth.step(dt); }
  }
  render(dt) {
    let n = ticks(this, dt); const did = n > 0, k = n, t0 = performance.now(); while (n--) this.step(1 / 60); if (did) cost(this, (performance.now() - t0) / k);
    if (did) for (const c of this.cloths) c.cloth.sync();
    this.body.rotation.y = this.yaw; this.time += dt;
    for (const m of this.fixed) if (m.userData.sway) m.rotation.z = Math.sin(this.time * 1.1 + m.userData.sway) * .002 * this.breeze;
    this.r.render(this.scene, this.cam);
  }
}
