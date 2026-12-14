// The ending, on every page: the strip from the projector winds into a can, and the can wants a title.
import { $, clamp, smooth, lerp, REDUCE, store, onFrame, onScreen, kick } from './core.js';

const foot = $('.foot'), box = foot && $('.can', foot), input = foot && $('#film-title');
const PACK = 1.95, HUB = .62, SW = .46;                    // full pack, hub and film width
const title = () => input.value.trim() || 'Untitled';
if (foot) {
  input.value = store.get('title', '');
  let V = null, seen = false, asked = false, shut = false; const keep = () => store.set('title', input.value.trim());
  input.addEventListener('input', () => { keep(); if (V) { V.label(title()); V.wobble = 1; kick(); } });
  const go = () => { location.href = $('.end-go', foot).href; };
  const close = e => { keep(); if (!V || REDUCE || shut) return; e.preventDefault(); shut = true; V.closing = performance.now(); kick(); setTimeout(go, 620); };
  $('.end-go', foot).addEventListener('click', e => { if (!e.metaKey && !e.ctrlKey) close(e); });
  $('form', foot).addEventListener('submit', e => { e.preventDefault(); keep(); if (V) { V.wobble = 1; kick(); } if (e.isTrusted) $('.end-go', foot).focus(); });
  addEventListener('pageshow', () => { shut = false; if (V) { V.closing = 0; kick(); } });
  const make = async () => {
    if (asked) return; asked = true;
    try { await document.fonts.load('900 100px "Darker Grotesque"'); V = await build(); V.label(title()); } catch { foot.classList.add('no-can'); return; }
    foot.classList.add('lit-can'); onFrame(now => seen && V.render(now)); kick();
  };
  onScreen(foot, v => { seen = v; kick(); if (v) make(); }, '20% 0px');
  addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(make), 3200)); // made ready while nobody is looking
}

// Let the page breathe between two heavy steps
const rest = () => new Promise(r => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 220 }) : r()), 30));
async function build() {
  const THREE = await import('../vendor/three.min.js'), canvas = $('canvas', box), r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 80), world = new THREE.Group(); scene.add(world);
  const sun = new THREE.DirectionalLight('#fff1dc', 3.1); sun.position.set(-5, 9, 5); sun.castShadow = true; sun.shadow.mapSize.setScalar(innerWidth < 800 ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 2; scene.add(sun, new THREE.HemisphereLight('#fff', '#ffb0d0', 1.5));
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...o }), add = (g, m, p = world) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: .34 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // the can: a floor, a wall and a rolled lip
  const tin = std('#f2a516', { roughness: .42, metalness: .12, side: THREE.DoubleSide }); add(new THREE.LatheGeometry([[0, .03], [2.22, .03], [2.3, .08], [2.3, .62], [2.27, .66], [2.23, .62], [2.23, .1], [0, .1]].map(p => new THREE.Vector2(...p)), 96), tin);
  await rest();
  // the pack of film: its top shows every turn
  const spiral = document.createElement('canvas'); spiral.width = spiral.height = 1024; { const g = spiral.getContext('2d'); g.fillStyle = '#2a1023'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 150; i++) { g.strokeStyle = i % 7 === 3 ? 'rgba(242,150,80,.5)' : `rgba(255,190,150,${.05 + (i * 37 % 10) * .017})`; g.lineWidth = 1 + (i * 13 % 3) * .6; g.beginPath(); g.arc(512, 512, 150 + i * 2.4, i, i + 5.7); g.stroke(); } }
  const top = new THREE.CanvasTexture(spiral); top.colorSpace = THREE.SRGBColorSpace; top.anisotropy = 8; const spin = new THREE.Group(); spin.position.y = .12; world.add(spin);
  const pack = add(new THREE.CylinderGeometry(1, 1, SW, 96), [std('#5a2415', { roughness: .35 }), std('#fff', { map: top, roughness: .38 }), std('#2a1023')], spin); pack.position.y = SW / 2;
  const hub = new THREE.Shape(); hub.absarc(0, 0, HUB, 0, 7); const ho = new THREE.Path(); ho.absarc(0, 0, .17, 0, 7, true); hub.holes.push(ho); for (let k = 0; k < 3; k++) { const a = k * 2.094, p = new THREE.Path(); p.absarc(Math.cos(a) * .4, Math.sin(a) * .4, .1, 0, 7, true); hub.holes.push(p); }
  const hm = add(new THREE.ExtrudeGeometry(hub, { depth: SW + .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, curveSegments: 40 }), std('#fff3ef'), spin); hm.rotation.x = -Math.PI / 2;
  await rest();
  // the strip that runs in: a standing ribbon with holes
  const tape = document.createElement('canvas'); tape.width = 512; tape.height = 128; { const g = tape.getContext('2d'); g.fillStyle = '#d9702a'; g.fillRect(0, 0, 512, 128); const im = ['#7a2b0c', '#8f3a12', '#6a2410', '#a04a18']; for (let k = 0; k < 4; k++) { g.fillStyle = im[k]; g.fillRect(k * 128 + 8, 26, 112, 76); g.fillStyle = 'rgba(255,200,150,.35)'; g.beginPath(); g.arc(k * 128 + 40 + k * 14, 70, 22, 0, 7); g.fill(); } g.globalCompositeOperation = 'destination-out'; for (let x = 0; x < 16; x++) for (const y of [6, 108]) { g.beginPath(); g.roundRect(x * 32 + 9, y, 14, 14, 3); g.fill(); } }
  const tt = new THREE.CanvasTexture(tape); tt.wrapS = THREE.RepeatWrapping; tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8; const N = 130, rg = new THREE.PlaneGeometry(1, 1, N, 1), ribbon = add(rg, std('#fff', { map: tt, alphaTest: .5, side: THREE.DoubleSide, roughness: .34 })); ribbon.frustumCulled = false;
  ribbon.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tt, alphaTest: .5, side: THREE.DoubleSide });
  await rest();
  // the lid, with the label you write
  const lid = new THREE.Group(); world.add(lid); add(new THREE.LatheGeometry([[0, .12], [2.3, .12], [2.4, .06], [2.4, -.34], [2.36, -.34], [2.36, .02], [0, .06]].reverse().map(p => new THREE.Vector2(...p)), 96), tin, lid);
  const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 360; const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8; const lab = add(new THREE.PlaneGeometry(3.7, 1.3), std('#fff', { map: lt, roughness: .9 }), lid); lab.rotation.x = -Math.PI / 2; lab.position.y = .128; lab.castShadow = false;
  let W = 0, H = 0, tall = false, q = 1, slow = 0, last = 0, wind = 0, vel = 0, ang = 0, drag = null, scrollK = 0, busyUntil = 0; const from = new THREE.Vector3(), LEAN = { p: new THREE.Vector3(), r: new THREE.Euler() };
  const size = () => { W = box.clientWidth; H = box.clientHeight; if (!W) return; tall = W / H < 1.05; r.setPixelRatio(Math.min(devicePixelRatio, W < 800 ? 1.5 : 1.75) * q); r.setSize(W, H, false); cam.aspect = W / H; const d = tall ? 17 : 16.5; cam.position.set(0, d * .62, d * .78); cam.lookAt(0, .2, tall ? -.5 : -.75); cam.updateProjectionMatrix(); const wide = Math.tan(13 * Math.PI / 180) * d * cam.aspect; world.position.set(tall ? -.2 : wide * .4, 0, tall ? 1 : .5); world.scale.setScalar(tall ? Math.min(1, wide / 3.3) : clamp(wide / 7.7, .58, .95)); from.set(-(wide * (tall ? 1.4 : 1.75)) / world.scale.x - world.position.x, 0, -5.4); LEAN.p.set(tall ? 1.15 : .7, 1.72, tall ? -3.1 : -3.3); LEAN.r.set(1.12, 0, tall ? -.1 : .07); kick(); };
  const V = {
    wobble: 0, closing: 0,
    label(t) { const g = lc.getContext('2d'); g.fillStyle = '#fff3ef'; g.fillRect(0, 0, 1024, 360); g.strokeStyle = '#e0217e'; g.lineWidth = 12; g.strokeRect(18, 18, 988, 324); g.fillStyle = '#1e0b1c'; g.textBaseline = 'alphabetic'; let s = 210; do { s -= 6; g.font = `900 ${s}px "Darker Grotesque", sans-serif`; } while (s > 60 && g.measureText(t).width > 920); g.fillText(t, 50, 150 + s * .3); g.font = '600 34px "Hanken Grotesk", sans-serif'; g.fillStyle = '#c71369'; g.fillText('Mateo Rivas, roll 1', 52, 308); lt.needsUpdate = true; },
    render(now) {
      const dt = clamp((now - last) / 1000, .004, .034), raw = now - last; last = now; if (!W) return false; if (raw < 120) { slow += ((raw > 24 ? 1 : 0) - slow) * .04; if (slow > .6 && q > .6) { q -= .15; slow = 0; size(); } }
      const b = foot.getBoundingClientRect(), k = clamp((innerHeight - b.top) / Math.min(b.height, innerHeight * 1.1)), dk = k - scrollK; scrollK = k; if (!REDUCE) vel += dk * 26; if (!drag) { vel *= Math.exp(-dt * 1.5); if (seenIdle()) vel += (.9 - vel) * dt * .8; } ang += vel * dt; wind = clamp(wind + Math.abs(vel) * dt * .022, 0, .35);
      const R = lerp(1.15, PACK, clamp(smooth(.05, 1, k) * .7 + wind)); pack.scale.set(R, 1, R); spin.rotation.y = -ang; run(R);
      this.wobble *= Math.exp(-dt * 4); const c = this.closing ? clamp((now - this.closing) / 480) : 0, e = c * c * (3 - 2 * c); lid.position.set(lerp(LEAN.p.x, 0, e), lerp(LEAN.p.y, .62, e * e) + Math.sin(c * 3.14) * 1.3, lerp(LEAN.p.z, 0, e)); lid.rotation.set(lerp(LEAN.r.x, 0, e) - Math.sin(now / 60) * .03 * this.wobble, 0, lerp(LEAN.r.z, 0, e) + Math.sin(now / 75) * .05 * this.wobble); ribbon.visible = c < .7;
      r.render(scene, cam); return !REDUCE;
    },
  };
  const seenIdle = () => !REDUCE;
  function run(R) { // from the left edge, round the pack on its far side, and in
    const p = rg.attributes.position, u = rg.attributes.uv, a0 = Math.PI * .5, arc = 2.4, L = Math.hypot(from.x, from.z + R), y0 = .12; let len = 0, px = 0, pz = 0;
    for (let i = 0; i <= N; i++) { const t = i / N; let x, z, y = y0; if (t < .72) { const s = t / .72; x = lerp(from.x, 0, s); const sag = Math.sin(s * 3.14) * .35; z = lerp(from.z, -R - .02, s * s * s * (1.6 - .6 * s)) - sag; y = y0 + Math.pow(1 - s, 2) * 1.5; } else { const a = a0 - (t - .72) / .28 * arc; x = Math.cos(a) * (R + .02); z = -Math.sin(a) * (R + .02); } if (i) len += Math.hypot(x - px, z - pz); px = x; pz = z; p.setXYZ(i, x, y + SW, z); p.setXYZ(i + N + 1, x, y, z); const s = len / (SW * 4) - ang * R / (SW * 4); u.setXY(i, s, 1); u.setXY(i + N + 1, s, 0); }
    p.needsUpdate = u.needsUpdate = true; rg.computeVertexNormals();
  }
  canvas.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, t: performance.now() }; box.classList.add('drag'); kick(); });
  addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x, t = performance.now(); drag.x = e.clientX; vel = vel * .6 + clamp(d / 90 / Math.max(.008, (t - drag.t) / 1000), -16, 16) * .4; drag.t = t; kick(); });
  const up = () => { drag = null; box.classList.remove('drag'); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  size(); new ResizeObserver(size).observe(box); run(1.5); await rest(); V.label(title()); for (const t of [top, tt, lt]) { r.initTexture(t); await rest(); } try { await r.compileAsync(scene, cam); } catch { /* compiled on first sight */ } await rest(); V.render(performance.now()); return V;
}
