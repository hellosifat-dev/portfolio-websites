// The hero toy box: glossy clay shapes in WebGL that assemble on load, float, dodge the cursor,
// squash when poked and scatter as the hero scrolls away. Returns null if WebGL is unavailable.
import * as THREE from '../vendor/three.min.js';
import { RoomEnvironment, RoundedBoxGeometry } from '../vendor/three.min.js';

const COL = { tangerine: 0xFF6A2B, bubble: 0xFF8FD8, butter: 0xFFD84D, blue: 0x5A4BFF, lilac: 0xEDE8FF, chrome: 0xE9E5FF };

export function createHero(canvas, host, { reduce = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  if (!renderer || !renderer.getContext()) return null;

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 24);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;

  const key = new THREE.DirectionalLight(0xfff1e6, 2.4); key.position.set(-6, 9, 10); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9f96ff, 3.2); rim.position.set(9, -3, -6); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xd8d2ff, 0x2a1bd8, 0.7));

  const clay = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, ...o });
  const chrome = new THREE.MeshPhysicalMaterial({ color: COL.chrome, metalness: 1, roughness: 0.1, iridescence: 0.55, iridescenceIOR: 1.6 });

  /* ---------------- build the cast */
  const shapes = [];
  const add = (obj, cfg) => { const g = new THREE.Group(); g.add(obj); scene.add(g); const s = { g, obj, ...cfg, sc: reduce ? 1 : 0, scV: 0, sq: 0, sqV: 0, off: new THREE.Vector2(), offV: new THREE.Vector2(), par: new THREE.Vector2(), yDrop: 0, vy: 0, spin: 0, spinV: 0, started: reduce }; shapes.push(s); return s; };

  // planet: orb + chrome ring
  const planet = new THREE.Group();
  const orb = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), clay(COL.tangerine, { roughness: 0.34 }));
  orb.scale.setScalar(2.1);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.27, 40, 180), chrome);
  const ringPivot = new THREE.Group();
  ringPivot.rotation.set(1.18, 0.12, 0);
  ringPivot.add(ring);
  planet.add(orb, ringPivot);
  planet.rotation.z = -0.22;
  const sPlanet = add(planet, { name: 'planet', L: [0.17, 0.2, 0, 1], P: [0.1, 0.24, 0, 0.92], depth: 0.5, at: 0.22, intro: 'pop', fl: [0.16, 0.9, 0], rot: [0, 0.12, 0] });

  // squiggle tube that draws itself
  const pts = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector3(-2.5 + 5 * u, 0.95 * Math.sin(u * Math.PI * 2.2 + 0.35), 0.25 * Math.cos(u * 6))); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tubeGeo = new THREE.TubeGeometry(curve, 220, 0.42, 24, false);
  const squigMat = clay(COL.butter, { roughness: 0.28 });
  const tube = new THREE.Mesh(tubeGeo, squigMat);
  const capGeo = new THREE.SphereGeometry(0.42, 24, 16);
  const capA = new THREE.Mesh(capGeo, squigMat); capA.position.copy(curve.getPointAt(0));
  const capB = new THREE.Mesh(capGeo, squigMat); capB.position.copy(curve.getPointAt(1));
  const squig = new THREE.Group(); squig.add(tube, capA, capB);
  squig.rotation.z = 0.08;
  const sSquig = add(squig, { name: 'squiggle', L: [-0.075, 0.31, -1, 0.9], P: [-0.24, 0.4, -1, 0.6], depth: -0.35, at: 0.45, intro: 'grow', fl: [0.12, 1.1, 1.3], rot: [0.05, 0.08, 0] });
  const tubeCount = tubeGeo.index.count;
  sSquig.grow = reduce ? 1 : 0;

  // capsule
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.74, 2.2, 12, 40), clay(COL.bubble));
  cap.rotation.z = 1.12;
  const sCap = add(cap, { name: 'capsule', L: [-0.37, -0.16, 1, 1], P: [0.31, -0.05, 1, 0.66], depth: -0.7, at: 0.62, intro: 'pop', fl: [0.2, 0.8, 2.1], rot: [0, 0, 0.06] });

  // beads
  const bead1 = new THREE.Mesh(new THREE.SphereGeometry(0.56, 40, 28), clay(COL.blue, { roughness: 0.25 }));
  const sB1 = add(bead1, { name: 'bead', L: [-0.09, -0.06, 2, 1], P: [-0.3, 0.02, 2, 0.95], depth: 0.9, at: 0.85, intro: 'drop', fl: [0.14, 1.4, 0.6], rot: [0, 0, 0] });
  const bead2 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), clay(COL.butter, { roughness: 0.25 }));
  const sB2 = add(bead2, { name: 'bead', L: [0.055, -0.33, 1.5, 1], P: [-0.36, 0.25, 1.5, 0.9], depth: -0.6, at: 1.0, intro: 'drop', fl: [0.14, 1.2, 3.1], rot: [0, 0, 0] });

  // soft cube
  const cube = new THREE.Mesh(new RoundedBoxGeometry(1.45, 1.45, 1.45, 5, 0.36), clay(COL.lilac, { roughness: 0.35 }));
  const sCube = add(cube, { name: 'cube', L: [0.415, 0.13, 0.5, 0.72], P: [0.34, 0.41, 0.5, 0.62], depth: 0.6, at: 1.12, intro: 'tumble', fl: [0.18, 0.7, 4.2], rot: [0.25, 0.35, 0.1] });

  /* ---------------- layout */
  let W = 1, H = 1, portrait = false, unit = 1, vw = 1, vh = 1;
  const dpr = () => Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 2);
  function resize() {
    const r = host.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setPixelRatio(dpr());
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    vw = vh * camera.aspect;
    portrait = W / H < 0.9;
    unit = portrait ? vw / 7.4 : Math.min(vh / 12.86, vw / 18);
    if (reduce) frame(0);
  }

  /* ---------------- input */
  const ptr = new THREE.Vector2(9, 9), ptrPx = new THREE.Vector2(-9999, -9999);
  let hasPtr = false;
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    ptrPx.set(e.clientX - r.left, e.clientY - r.top);
    ptr.set((ptrPx.x / r.width) * 2 - 1, -(ptrPx.y / r.height) * 2 + 1);
    hasPtr = e.pointerType === 'mouse';
  }, { passive: true });
  host.addEventListener('pointerleave', () => { hasPtr = false; ptrPx.set(-9999, -9999); });
  const ray = new THREE.Raycaster();
  host.addEventListener('pointerdown', (e) => {
    if (reduce) return;
    const r = host.getBoundingClientRect();
    const p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(p, camera);
    const hit = ray.intersectObjects(shapes.map((s) => s.g), true)[0];
    if (!hit) return;
    const s = shapes.find((sh) => { let o = hit.object; while (o) { if (o === sh.g) return true; o = o.parent; } return false; });
    if (s) poke(s);
  });
  function poke(s) { s.sqV += 7.5; s.spinV += (Math.random() > 0.5 ? 1 : -1) * 7; s.offV.y += 3; }

  /* ---------------- motion */
  let t0 = -1, last = 0, scrollP = 0;
  const proj = new THREE.Vector3();
  function start() { t0 = performance.now(); }
  function frame(now) {
    const t = t0 < 0 ? 0 : (now - t0) / 1000;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    scrollP = Math.min(1, Math.max(0, scrollY / Math.max(1, host.offsetHeight)));

    for (const s of shapes) {
      const lay = portrait ? s.P : s.L;
      const bx = lay[0] * vw, by = lay[1] * vh, bz = lay[2];
      const base = lay[3] * unit;

      if (!reduce) {
        // intro
        if (!s.started && t0 >= 0 && t >= s.at) {
          s.started = true;
          if (s.intro === 'drop') { s.sc = 1; s.yDrop = vh * 0.75; s.vy = 0; }
          else if (s.intro === 'tumble') { s.sc = 0; s.spin = 5; }
          else if (s.intro === 'grow') { s.sc = 1; }
          else { s.sc = 0; s.sq = -0.35; }
        }
        if (s.started) {
          // scale spring
          s.scV += (-(170) * (s.sc - 1) - 11 * s.scV) * dt; s.sc += s.scV * dt;
          // squash spring
          s.sqV += (-(260) * s.sq - 9 * s.sqV) * dt; s.sq += s.sqV * dt;
          // spin spring
          s.spinV += (-(40) * s.spin - 6 * s.spinV) * dt; s.spin += s.spinV * dt;
          // drop with gravity and bounce
          if (s.yDrop > 0 || s.vy !== 0) {
            s.vy -= 70 * dt; s.yDrop += s.vy * dt;
            if (s.yDrop <= 0) { s.yDrop = 0; if (Math.abs(s.vy) > 2.2) { s.sqV += Math.abs(s.vy) * 0.12; s.vy = -s.vy * 0.42; } else s.vy = 0; }
          }
          if (s.intro === 'grow' && s.grow < 1) s.grow = Math.min(1, (t - s.at) / 0.95);
        }
        // parallax + cursor repel
        const tx = hasPtr ? ptr.x * s.depth * 0.5 : 0, ty = hasPtr ? ptr.y * s.depth * 0.35 : 0;
        s.par.x += (tx - s.par.x) * 0.06; s.par.y += (ty - s.par.y) * 0.06;
        let fx = 0, fy = 0;
        if (hasPtr) {
          proj.set(bx + s.off.x, by + s.off.y, bz).project(camera);
          const sx = (proj.x * 0.5 + 0.5) * W, sy = (-proj.y * 0.5 + 0.5) * H;
          const dx = sx - ptrPx.x, dy = sy - ptrPx.y, d = Math.hypot(dx, dy), R = 120 + base * 40;
          if (d < R && d > 0.001) { const f = (1 - d / R) * 2.2; fx = (dx / d) * f; fy = (-dy / d) * f; }
        }
        s.offV.x += ((fx - s.off.x) * 60 - 8 * s.offV.x) * dt; s.offV.y += ((fy - s.off.y) * 60 - 8 * s.offV.y) * dt;
        s.off.x += s.offV.x * dt; s.off.y += s.offV.y * dt;
      }

      const fl = reduce ? 0 : Math.sin(t * s.fl[1] + s.fl[2]) * s.fl[0] * unit * 1.6;
      // scatter as the hero scrolls away
      const dir = Math.hypot(bx, by) || 1;
      const scat = scrollP * scrollP * 7;
      s.g.position.set(bx + s.par.x + s.off.x + (bx / dir) * scat, by + s.par.y + s.off.y + fl + s.yDrop + (by / dir) * scat + scrollP * 2, bz);
      const sc = Math.max(0, s.sc) * base * (1 + scrollP * 0.35);
      const q = Math.max(-0.45, Math.min(0.45, s.sq));
      s.g.scale.set(sc * (1 + q), sc * (1 - q), sc * (1 + q));
      const k = reduce ? 0.6 : t;
      s.g.rotation.set(s.rot[0] * Math.sin(k * 0.6), s.rot[1] * k + s.spin * 0.6, s.rot[2] * Math.sin(k * 0.8) + s.spin * 0.25 + scrollP * 0.8);
    }
    // ring settles with a swing, then drifts
    ringPivot.rotation.z = reduce ? 0.4 : (t0 < 0 ? 0 : t * 0.25) + (sPlanet.started ? Math.exp(-Math.max(0, t - sPlanet.at) * 2.6) * 3.4 : 3.4);
    ringPivot.rotation.x = 1.18 + Math.sin(reduce ? 0 : t * 0.5) * 0.06;
    // the squiggle draws itself; its end cap rides the tip
    const g = sSquig.grow;
    tube.geometry.setDrawRange(0, Math.min(tubeCount, Math.ceil((tubeCount * g) / 6) * 6));
    capB.position.copy(curve.getPointAt(Math.max(0.001, Math.min(1, g))));
    capA.visible = capB.visible = g > 0.01;
    renderer.render(scene, camera);
  }

  let raf = 0, visible = true, onScreen = true;
  const loop = (now) => { frame(now); raf = visible && onScreen ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (!reduce && !raf && visible && onScreen) { last = 0; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; kick(); });
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; kick(); }).observe(host);
  new ResizeObserver(resize).observe(host);
  resize();
  if (reduce) frame(0); else kick();

  return { start, poke: () => poke(sCap), render: () => frame(performance.now()) };
}
