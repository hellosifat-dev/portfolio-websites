// Work index: each project as a small object on its own plinth, in a row the camera
// glides along. Everything is modelled from primitives, lathes and tubes.
import * as THREE from '../vendor/three.min.js';
import { RoundedBoxGeometry } from '../vendor/three.min.js';
import { createRing, SHAPES } from './ring.js';
import { plinthGeometry } from './util.js';

const V2 = (x, y) => new THREE.Vector2(x, y);

function mats() {
  return {
    glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.28, transmission: 1, thickness: 0.4, ior: 1.5, attenuationColor: new THREE.Color('#dfe9ee'), attenuationDistance: 1.2, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide }),
    green: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.06, transmission: 1, thickness: 0.3, ior: 1.52, dispersion: 2, attenuationColor: new THREE.Color('#8fc4a6'), attenuationDistance: 0.55, clearcoat: 1 }),
    film: new THREE.MeshPhysicalMaterial({ color: '#d9dbe8', metalness: 0.78, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 320, iridescenceThicknessMaximum: 900, clearcoat: 1, clearcoatRoughness: 0.04 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: '#b9d3c9', roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.3, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffffff') }),
    clay: new THREE.MeshStandardMaterial({ color: '#d8cbb8', roughness: 0.92 }),
    alu: new THREE.MeshPhysicalMaterial({ color: '#d5dade', metalness: 1, roughness: 0.3 }),
    copper: new THREE.MeshPhysicalMaterial({ color: '#d08d67', metalness: 1, roughness: 0.26, clearcoat: 0.4 }),
    linen: new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.95, side: THREE.DoubleSide }),
    ash: new THREE.MeshStandardMaterial({ color: '#dcc6a2', roughness: 0.62 }),
    oak: new THREE.MeshStandardMaterial({ color: '#b88d5c', roughness: 0.55 }),
    ink: new THREE.MeshPhysicalMaterial({ color: '#202429', metalness: 0.55, roughness: 0.34, clearcoat: 0.5 }),
    felt: new THREE.MeshPhysicalMaterial({ color: '#80858b', roughness: 1, sheen: 1, sheenRoughness: 0.8, sheenColor: new THREE.Color('#c9ccd0') }),
    steel: new THREE.MeshPhysicalMaterial({ color: '#2d4a5c', metalness: 0.3, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd7a8').multiplyScalar(5) }),
    cord: new THREE.MeshStandardMaterial({ color: '#2a2e33', roughness: 0.6 }),
  };
}

const lathe = (pts, mat, seg = 64) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => V2(x, y)), seg), mat);
const tube = (pts, r, mat, closed = false) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), 64, r, 12, closed), mat);
const cyl = (rt, rb, h, mat, seg = 32) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);

function hang(g, m, y, x = 0) {
  const c = cyl(0.008, 0.008, 6, m.cord, 6);
  c.position.set(x, y + 3, 0);
  g.add(c);
}

const BUILD = {
  halo(m) {
    const g = new THREE.Group();
    const ring = createRing(120, 32);
    ring.build(SHAPES.film, 0.4, 1);
    const mesh = new THREE.Mesh(ring.geo, m.film);
    mesh.scale.setScalar(0.4);
    mesh.position.y = 0.66;
    mesh.rotation.set(-0.3, 0.5, 0.2);
    g.add(mesh);
    g.userData.spin = mesh;
    return g;
  },
  nimbus(m) {
    const g = new THREE.Group();
    const shade = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20; shade.push([0.05 + Math.sin(t * Math.PI / 2) * 0.42, 0.42 - Math.pow(t, 1.5) * 0.42]); }
    const s = lathe(shade, m.glass);
    s.position.y = 0.55;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), m.glow);
    bulb.position.y = 0.72;
    const cap = cyl(0.05, 0.06, 0.08, m.alu);
    cap.position.y = 1.0;
    g.add(s, bulb, cap);
    hang(g, m, 1.04);
    return g;
  },
  tidelight(m) {
    const g = new THREE.Group();
    [[-0.28, 0.95, 0.85], [0.05, 0.62, 1.0], [0.32, 0.82, 0.7]].forEach(([x, y, k]) => {
      const prof = [[0.03, 0.22], [0.08, 0.2], [0.17, 0.1], [0.24, 0.0]].map(([a, b]) => [a * k, b * k]);
      const sh = lathe(prof, m.copper);
      sh.material = m.copper;
      sh.position.set(x, y, (x * 3) % 0.2);
      const inner = lathe(prof.map(([a, b]) => [a * 0.96, b - 0.004]), m.linen);
      inner.position.copy(sh.position);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045 * k, 14, 10), m.glow);
      bulb.position.set(x, y + 0.03, sh.position.z);
      g.add(sh, inner, bulb);
      const c = cyl(0.006, 0.006, 6, m.cord, 6);
      c.position.set(x, y + 0.22 * k + 3, sh.position.z);
      g.add(c);
    });
    return g;
  },
  hum(m) {
    const g = new THREE.Group();
    const body = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const y = 0.06 + t * 0.86;
      const r = 0.16 + Math.sin(t * Math.PI * 0.92) * 0.22 - t * t * 0.06;
      body.push([Math.max(0.09, r), y]);
    }
    body.push([0.085, 0.93], [0.0, 0.93]);
    const b = lathe([[0, 0.06], ...body], m.ceramic);
    const foot = lathe([[0, 0], [0.15, 0], [0.165, 0.03], [0.165, 0.065], [0, 0.065]], m.clay);
    const grille = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 8, 40), m.ink);
    grille.rotation.x = Math.PI / 2;
    grille.position.y = 0.93;
    g.add(b, foot, grille);
    return g;
  },
  stem(m) {
    const g = new THREE.Group();
    const base = cyl(0.26, 0.28, 0.05, m.ink, 48);
    base.position.y = 0.025;
    const t = tube([[0, 0.04, 0], [0, 0.6, 0], [0, 1.05, 0], [0.08, 1.24, 0], [0.26, 1.3, 0], [0.4, 1.22, 0]], 0.022, m.alu);
    const sh = lathe([[0.02, 0.0], [0.06, -0.02], [0.13, -0.11], [0.16, -0.2]], m.alu);
    sh.material = m.alu;
    sh.position.set(0.42, 1.21, 0);
    sh.rotation.z = 0.35;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), m.glow);
    bulb.position.set(0.44, 1.12, 0);
    g.add(base, t, sh, bulb);
    g.scale.setScalar(0.86);
    return g;
  },
  'glass-memory'(m) {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const d = new THREE.Mesh(new RoundedBoxGeometry(0.74 - i * 0.06, 0.07, 0.5 - i * 0.03, 2, 0.02), m.green);
      d.position.set((i % 2 ? 0.03 : -0.03), 0.06 + i * 0.12, 0);
      d.rotation.y = i * 0.18 - 0.3;
      g.add(d);
    }
    return g;
  },
  trin(m) {
    const g = new THREE.Group();
    const seat = cyl(0.31, 0.31, 0.06, m.ash, 48);
    seat.position.y = 0.82;
    g.add(seat);
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2 + 0.3;
      const top = new THREE.Vector3(Math.cos(a) * 0.2, 0.8, Math.sin(a) * 0.2);
      const bot = new THREE.Vector3(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3);
      const leg = cyl(0.025, 0.03, top.distanceTo(bot), m.ash, 12);
      leg.position.copy(top).add(bot).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize());
      g.add(leg);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.016, 10, 48), m.ash);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.3;
    g.add(ring);
    return g;
  },
  ode(m) {
    const g = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.026, 12, 48, Math.PI), m.alu);
    band.position.y = 0.5;
    g.add(band);
    for (const s of [-1, 1]) {
      const cup = cyl(0.15, 0.15, 0.1, m.ink, 40);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(s * 0.33, 0.42, 0);
      const pad = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.045, 14, 32), m.felt);
      pad.rotation.y = Math.PI / 2;
      pad.position.set(s * 0.27, 0.42, 0);
      g.add(cup, pad);
    }
    g.rotation.y = -0.5;
    g.position.y = 0.06;
    return g;
  },
  kaj(m) {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const slat = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.035, 0.09, 2, 0.012), m.oak);
      slat.position.set(0, 0.42, -0.11 + i * 0.11);
      g.add(slat);
    }
    for (const s of [-1, 1]) {
      g.add(tube([[s * 0.42, 0, 0.16], [s * 0.42, 0.38, 0.16], [s * 0.42, 0.4, 0.0], [s * 0.42, 0.38, -0.16], [s * 0.42, 0, -0.16]], 0.018, m.steel));
    }
    g.add(tube([[-0.5, 0.42, -0.2], [-0.45, 0.62, -0.26], [0, 0.68, -0.29], [0.45, 0.62, -0.26], [0.5, 0.42, -0.2]], 0.02, m.steel));
    g.rotation.y = 0.35;
    return g;
  },
};

export function createMinis(scene, projects, { spacing = 2.7, z = 2.2 } = {}) {
  const m = mats();
  const group = new THREE.Group();
  scene.add(group);
  const plinthMat = new THREE.MeshPhysicalMaterial({ color: '#e1e4e7', roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const n = projects.length;
  const items = projects.map((p, i) => {
    const h = [0.95, 0.8, 1.05][i % 3];
    const x = (i - (n - 1) / 2) * spacing;
    const holder = new THREE.Group();
    holder.position.set(x, 0, z);
    const plinth = new THREE.Mesh(plinthGeometry(0.62, h, 0.04, 64), plinthMat);
    plinth.castShadow = true; plinth.receiveShadow = true;
    holder.add(plinth);
    const model = (BUILD[p.id] || BUILD.halo)(m);
    model.position.y += h;
    model.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== m.glow; o.receiveShadow = false; } });
    holder.add(model);
    group.add(holder);
    return { id: p.id, holder, model, x, h, top: new THREE.Vector3(x, h + 0.55, z) };
  });

  function update(rise, time, still) {
    group.visible = rise > 0.001;
    if (!group.visible) return;
    items.forEach((it, i) => {
      const d = Math.min(1, Math.max(0, rise * 1.6 - (i % 3) * 0.12 - Math.abs(i - 4) * 0.05));
      it.holder.position.y = -(1 - d) * (it.h + 1.6);
      if (!still) it.model.rotation.y = Math.sin(time * 0.25 + i) * 0.35;
    });
  }
  return { group, items, update, materials: m };
}
