// The "sample library": CMF chips, aluminium and copper offcuts, glass beads and small
// rings that drift around the set at several depths. Every chapter has a formation;
// the pieces regroup between them with a small stagger, lift as they fly, and part
// around the cursor.
import * as THREE from '../vendor/three.min.js';
import { RoundedBoxGeometry } from '../vendor/three.min.js';
import { mulberry, clamp, smooth, damp } from './util.js';

const C = new THREE.Vector3(0, 2.95, 0); // the sculpture's centre
export const FORMS = ['hero', 'orbit', 'library', 'dome', 'layers', 'floor', 'stream'];
const FLOAT = [1, 0.55, 0.08, 1, 0.35, 0, 0.9];
const SPIN = [0.02, 0.16, 0, 0.015, 0, 0, 0];

export function createProps(scene, { small, rowX = [], rowZ = 2.2 }) {
  const rng = mulberry(31);
  const types = [
    {
      name: 'chip', count: small ? 46 : 112,
      geo: new RoundedBoxGeometry(0.34, 0.22, 0.045, 2, 0.018),
      mat: new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0.15 }),
      colors: ['#f4f5f6', '#f4f5f6', '#e2e6e9', '#c3d6cf', '#3a3fd4', '#f1d0c1', '#d9c3a0', '#1f2328', '#bfc0f3', '#e9eef0', '#9fb8af'],
    },
    {
      name: 'rod', count: small ? 12 : 26,
      geo: new THREE.CylinderGeometry(0.035, 0.035, 0.6, 18, 1),
      mat: new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.28 }),
      colors: ['#d6dade', '#d6dade', '#c98b62', '#b9bec3'],
    },
    {
      name: 'bead', count: small ? 12 : 28,
      geo: new THREE.SphereGeometry(0.11, 24, 16),
      mat: new THREE.MeshPhysicalMaterial({
        roughness: 0.04, transmission: 1, thickness: 0.22, ior: 1.5, dispersion: 2,
        attenuationColor: new THREE.Color('#cfe3ea'), attenuationDistance: 0.8, clearcoat: 1,
      }),
      colors: ['#ffffff'],
    },
    {
      name: 'ring', count: small ? 8 : 16,
      geo: new THREE.TorusGeometry(0.13, 0.035, 14, 40),
      mat: new THREE.MeshPhysicalMaterial({ metalness: 0.2, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }),
      colors: ['#3a3fd4', '#f4f5f6', '#c3d6cf', '#1f2328'],
    },
  ];

  const items = [];
  const group = new THREE.Group();
  scene.add(group);
  const col = new THREE.Color();
  for (const t of types) {
    const mesh = new THREE.InstancedMesh(t.geo, t.mat, t.count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = t.name !== 'bead';
    for (let k = 0; k < t.count; k++) {
      col.set(t.colors[Math.floor(rng() * t.colors.length)]);
      mesh.setColorAt(k, col);
      items.push({ mesh, k, type: t.name, idx: k, n: t.count });
    }
    mesh.instanceColor.needsUpdate = true;
    t.mesh = mesh;
    group.add(mesh);
  }

  const total = items.length;
  const F = FORMS.length;
  const pos = new Float32Array(F * total * 3);
  const rot = new Float32Array(F * total * 4);
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  const set = (f, i, p, r) => {
    const o = (f * total + i) * 3;
    pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = p[2];
    q.setFromEuler(e.set(r[0], r[1], r[2]));
    const w = (f * total + i) * 4;
    rot[w] = q.x; rot[w + 1] = q.y; rot[w + 2] = q.z; rot[w + 3] = q.w;
  };
  const randRot = () => [rng() * 6.28, rng() * 6.28, rng() * 6.28];

  items.forEach((it, i) => {
    it.seed = rng();
    it.scale = 0.7 + rng() * 0.7;
    it.axis = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
    it.w = 0.15 + rng() * 0.35;
    it.ph = rng() * 6.28;
    it.off = new THREE.Vector3();

    // 0 hero: a loose cloud at several depths, clear of the sculpture and the copy.
    {
      let p;
      for (let tries = 0; tries < 40; tries++) {
        const th = rng() * Math.PI * 2, ph = Math.acos(2 * rng() - 1);
        const r = 3.0 + Math.pow(rng(), 0.7) * 8.5;
        p = [C.x + Math.sin(ph) * Math.cos(th) * r * 1.35, C.y + Math.cos(ph) * r * 0.62, C.z + Math.sin(ph) * Math.sin(th) * r];
        if (p[1] < 0.3) p[1] = 0.3 + rng() * 0.6;
        const front = p[2] > 1.2;
        const nearAxis = Math.abs(p[0]) < 2.6 && Math.abs(p[1] - C.y) < 2.2;
        if (front && (nearAxis || p[2] > 7.5)) continue;
        if (Math.hypot(p[0], p[1] - C.y, p[2]) < 2.3) continue;
        if (p[0] < -1.2 && p[1] < 2.5 && p[2] > -4) continue; // the copy, lower left
        if (p[1] > 5.2 && p[2] > -3) continue; // the header
        break;
      }
      set(0, i, p, randRot());
    }
    // 1 orbit: an inclined ring around the form.
    {
      const a = (i / total) * Math.PI * 2 + rng() * 0.05;
      const r = 2.15 + rng() * 0.55;
      const y = (rng() - 0.5) * 0.35;
      const tilt = 0.5;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      set(1, i, [x, C.y + y + z * Math.sin(tilt) * 0.6, z * Math.cos(tilt)], [rng() * 0.6, -a, rng() * 0.6]);
    }
    // 2 library: chips pinned in a grid on a board far behind; the rest hang above it.
    if (it.type === 'chip') {
      const cols = small ? 8 : 14;
      const cx = it.idx % cols, cy = Math.floor(it.idx / cols);
      const sx = small ? 0.62 : 0.6, sy = 0.42;
      set(2, i, [(small ? 0 : 2.6) + (cx - (cols - 1) / 2) * sx, 4.5 - cy * sy, -6.6], [0, 0, (rng() - 0.5) * 0.08]);
    } else {
      const a = rng() * Math.PI * 2;
      set(2, i, [Math.cos(a) * (7 + rng() * 4), 5.6 + rng() * 2.4, -7 - rng() * 4], randRot());
    }
    // 3 dome: far away, out of the way.
    {
      const th = rng() * Math.PI * 2, r = 10 + rng() * 6;
      set(3, i, [Math.cos(th) * r, 1 + rng() * 9, Math.sin(th) * r - 2], randRot());
    }
    // 4 layers: stacked rings, like slices of a print.
    {
      const L = 9, l = i % L;
      const a = (Math.floor(i / L) / Math.ceil(total / L)) * Math.PI * 2 + l * 0.37;
      const r = 0.95 + (l % 2) * 0.28;
      const cx = small ? 0 : -3.5, cz = small ? -3.6 : -0.4;
      set(4, i, [cx + Math.cos(a) * r, 0.6 + l * 0.48, cz + Math.sin(a) * r], [Math.PI / 2, 0, -a]);
    }
    // 5 floor: scattered on the studio floor along the path of hanging sketches.
    {
      const x = (rng() - 0.5) * 9, z = 1.5 + rng() * 13;
      const lie = it.type === 'rod' ? [Math.PI / 2, 0, rng() * 6.28] : it.type === 'ring' ? [Math.PI / 2, 0, 0] : [-Math.PI / 2, 0, rng() * 6.28];
      const h = it.type === 'chip' ? 0.025 : it.type === 'rod' ? 0.036 : it.type === 'bead' ? 0.11 : 0.035;
      set(5, i, [x + Math.sign(x || 1) * 1.6, h, z], lie);
    }
    // 6 stream: a slow river of samples above the row of plinths.
    {
      const x0 = rowX.length ? rowX[0] - 3 : -14, x1 = rowX.length ? rowX[rowX.length - 1] + 3 : 14;
      const x = x0 + rng() * (x1 - x0);
      set(6, i, [x, 2.6 + Math.sin(x * 0.7) * 0.4 + rng() * 1.6, rowZ - 2.2 - rng() * 2.6], randRot());
    }
  });

  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const qt = new THREE.Quaternion(), m = new THREE.Matrix4(), sc = new THREE.Vector3(), pp = new THREE.Vector3();
  const rel = new THREE.Vector3(), push = new THREE.Vector3();

  function formPos(f, i, time, out) {
    const o = (f * total + i) * 3;
    out.set(pos[o], pos[o + 1], pos[o + 2]);
    const s = SPIN[f];
    if (s) {
      const a = time * s;
      const x = out.x - C.x, z = out.z - C.z;
      out.x = C.x + x * Math.cos(a) - z * Math.sin(a);
      out.z = C.z + x * Math.sin(a) + z * Math.cos(a);
    }
    return out;
  }
  function formRot(f, i, out) {
    const w = (f * total + i) * 4;
    return out.set(rot[w], rot[w + 1], rot[w + 2], rot[w + 3]);
  }

  // a, b: formation indices; t: progress from a to b.
  function update({ a, b, t, time, dt, ray, still, cam }) {
    for (let i = 0; i < total; i++) {
      const it = items[i];
      const st = it.seed * 0.4;
      let lt = smooth(clamp((t - st) / 0.6));
      if (a === b) lt = 0;
      formPos(a, i, time, tmpA);
      formPos(b, i, time, tmpB);
      pp.lerpVectors(tmpA, tmpB, lt);
      pp.y += Math.sin(lt * Math.PI) * (0.5 + it.seed * 0.8);
      const fl = FLOAT[a] + (FLOAT[b] - FLOAT[a]) * lt;
      if (!still) {
        pp.x += Math.sin(time * it.w + it.ph) * 0.12 * fl;
        pp.y += Math.sin(time * it.w * 1.3 + it.ph * 2) * 0.16 * fl;
        pp.z += Math.cos(time * it.w * 0.9 + it.ph) * 0.1 * fl;
      }
      // part around the cursor ray
      if (ray && fl > 0.05) {
        rel.subVectors(pp, ray.origin);
        const along = rel.dot(ray.direction);
        push.copy(ray.direction).multiplyScalar(along).sub(rel).negate();
        const d = push.length();
        const R = 1.5;
        if (along > 0 && d < R && d > 1e-4) push.multiplyScalar(((R - d) / d) * 0.75 * fl);
        else push.set(0, 0, 0);
      } else push.set(0, 0, 0);
      it.off.lerp(push, damp(5, dt));
      pp.add(it.off);

      formRot(a, i, qa); formRot(b, i, qb);
      qa.slerp(qb, lt);
      if (!still && fl > 0.01) {
        qt.setFromAxisAngle(it.axis, time * it.w * 1.4 * fl + it.ph * fl);
        qa.multiply(qt);
      }
      // shrink anything that drifts right up to the lens
      let k = 1;
      if (cam) { const d = pp.distanceTo(cam); k = d < 1.2 ? 0 : d < 3 ? smooth((d - 1.2) / 1.8) : 1; }
      sc.setScalar(it.scale * k);
      m.compose(pp, qa, sc);
      it.mesh.setMatrixAt(it.k, m);
    }
    for (const t of types) t.mesh.instanceMatrix.needsUpdate = true;
  }

  return { group, update, meshes: types.map(t => t.mesh) };
}
