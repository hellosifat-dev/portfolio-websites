// Things that stand in the courtyard: plastered walls, a jacaranda in flower, pots, a chair with a hat on it.
import * as THREE from '../vendor/three.min.js';

const load = (u, srgb) => { const t = new THREE.TextureLoader().load(u); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const wind = { value: 0 };

/** Coloured lime plaster. The pattern sits in the world, so walls of any size get the same grain, and the foot of every wall is a little damp. */
function plaster(color, o = {}) {
  const key = color + !!o.ground + o.scale; if (plaster[key]) return plaster[key];
  const T = plaster.t ??= { w: load('img/yard/painted_plaster_wall.webp'), wn: load('img/yard/painted_plaster_wall-n.webp'), g: load('img/yard/clay_plaster.webp'), gn: load('img/yard/clay_plaster-n.webp') };
  const m = new THREE.MeshStandardMaterial({ color, roughness: .94, map: o.ground ? T.g : T.w, normalMap: o.ground ? T.gn : T.wn, normalScale: new THREE.Vector2(o.ground ? .9 : .7, o.ground ? .9 : .7), envMapIntensity: .5 });
  m.customProgramCacheKey = () => 'plaster' + !!o.ground + (o.scale || '');
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <uv_vertex>', `vec4 wq=modelMatrix*vec4(position,1.);vW=wq.xyz;vec3 an=abs(mat3(modelMatrix)*normal);vec2 wu=an.y>.6?wq.xz:an.x>.6?wq.zy:wq.xy;
#ifdef USE_MAP
vMapUv=wu*${(o.scale || .26).toFixed(3)};
#endif
#ifdef USE_NORMALMAP
vNormalMapUv=wu*${(o.scale || .26).toFixed(3)};
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}').replace('#include <map_fragment>', `vec2 wp=vMapUv/${(o.scale || .26).toFixed(3)};float cloud=ns(wp*.55)*.5+ns(wp*1.7+4.)*.3+ns(wp*5.3+9.)*.2,trowel=ns(wp*vec2(2.2,9.)+ns(wp)*3.);float g1=texture2D(map,vMapUv).r,g2=texture2D(map,vMapUv*.23+.37).r;
float tone=clamp(1.+(g1-${o.ground ? '.5' : '.62'})*${o.ground ? '.85' : '.7'}+(g2-${o.ground ? '.5' : '.62'})*${o.ground ? '.8' : '.9'},.55,1.25)*(${o.ground ? '.80+.40*cloud' : '.74+.44*cloud+.10*trowel'});diffuseColor.rgb*=tone;${o.ground ? 'float seam=min(abs(fract(wp.x/1.9+.5*step(1.,mod(wp.y/1.9,2.)))-.5),abs(fract(wp.y/1.9)-.5));diffuseColor.rgb*=(.93+.14*h1(floor(vec2(wp.x/1.9+.5*step(1.,mod(wp.y/1.9,2.))+.5,wp.y/1.9+.5))))*(1.-.35*(1.-smoothstep(.004,.013,seam)));' : 'float run=smoothstep(.62,.95,ns(vec2(wp.x*3.1,wp.y*.35)))*smoothstep(1.5,4.6,vW.y);diffuseColor.rgb*=1.-.24*run;'}
${o.ground ? '' : 'float damp=exp(-max(vW.y,0.)*3.2)*(.55+.9*g2);diffuseColor.rgb*=1.-.42*clamp(damp,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.7+vec3(.10,.085,.075),smoothstep(.72,.80,g2*.6+g1*.4)*.35);'}`);
  };
  return plaster[key] = m;
}

const breathe = () => new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 120 })); // a pause between the heavy steps, so the page never stops

export async function yard(scene, small) {
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const wall = (w, h, d, c, x, z, y = 0) => add(new THREE.RoundedBoxGeometry(w, h, d, 3, Math.min(.045, d / 5)), plaster(c), x, y + h / 2, z);
  let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, span = (a, b) => a + (b - a) * rnd();
  add(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), plaster('#dca78f', { ground: 1, scale: .17 })).castShadow = false;
  wall(11, 4.6, .4, '#d51f76', -2.2, -4.2); wall(.4, 6.4, 5.4, '#eb9a12', 3.5, -2.4); wall(7, 3, .4, '#8259cc', 7.2, -5.6);
  wall(1.6, .42, 1.6, '#f4e2d4', -6.6, -1.2); wall(.9, .42, 1.6, '#f4e2d4', -7, -1.2, .42);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(5.4, 0); s.lineTo(5.4, 3.5); s.lineTo(0, 3.5); s.closePath();
  const d = new THREE.Path(); d.moveTo(3.1, 0); d.lineTo(3.1, 2.4); d.lineTo(4.3, 2.4); d.lineTo(4.3, 0); d.closePath(); s.holes.push(d);
  const w = add(new THREE.ExtrudeGeometry(s, { depth: .35, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), plaster('#f0502f'), -8.2, 0, 2); w.rotation.y = Math.PI / 2;
  // water trough
  const st = '#efdccd'; wall(5.6, .5, .18, st, -.6, .95); wall(5.6, .5, .18, st, -.6, -.75); wall(.18, .5, 1.88, st, -3.4, .1); wall(.18, .5, 1.88, st, 2.2, .1);
  const water = add(new THREE.PlaneGeometry(5.5, 1.7, small ? 48 : 80, small ? 14 : 24).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#0d4a5c', roughness: .04, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.9 }), -.6, .4, .1); water.castShadow = false;
  // spout: a beam of dark timber set in the ochre wall, with water falling from it
  const wood = new THREE.MeshStandardMaterial({ color: '#4a2d20', roughness: .82 }), iron = new THREE.MeshStandardMaterial({ color: '#1c1719', roughness: .5, metalness: .7 });
  add(new THREE.RoundedBoxGeometry(1.35, .13, .26, 2, .02), wood, 2.65, 1.62, .0);
  const fall = add(new THREE.CylinderGeometry(.035, .02, 1.15, 10, 1, true), new THREE.MeshPhysicalMaterial({ color: '#dff3ff', transparent: true, opacity: .5, roughness: .05, envMapIntensity: 1.6, depthWrite: false }), 1.99, .98, .0); fall.castShadow = false;

  await breathe();
  // jacaranda: a trunk that forks, and clusters of real-sized flowers
  const bark = new THREE.MeshStandardMaterial({ color: '#a88c80', roughness: 1, map: load('img/yard/clay_plaster.webp', true), normalMap: load('img/yard/clay_plaster-n.webp'), normalScale: new THREE.Vector2(1.6, 1.6) });
  const limb = (pts, r0, r1) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n = 14, g = new THREE.TubeGeometry(c, n, 1, 9), p = g.attributes.position, q = V(0, 0, 0); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const r = (r0 + (r1 - r0) * Math.pow(i / n, .7)) * (1 + .5 * Math.exp(-i * .9) * (r0 > .12)); for (let j = 0; j <= 9; j++) { const k = i * 10 + j; p.setXYZ(k, q.x + (p.getX(k) - q.x) * r, q.y + (p.getY(k) - q.y) * r, q.z + (p.getZ(k) - q.z) * r); } } g.computeVertexNormals(); add(g, bark); };
  limb([[-5.15, 0, -2.3], [-5.2, .8, -2.28], [-5.32, 1.55, -2.34], [-5.28, 2.2, -2.3]], .17, .12);
  const blobs = [[-5.3, 3.85, -2.3, 1.05], [-6.4, 3.35, -2.0, .85], [-4.3, 3.35, -2.6, .9], [-5.0, 4.6, -2.5, .78], [-5.9, 4.25, -2.75, .7], [-4.55, 4.05, -1.8, .72], [-6.05, 3.0, -2.8, .55], [-3.75, 2.95, -2.2, .5]];
  blobs.forEach((b, i) => limb([[-5.28, 2.05 + i % 3 * .08, -2.3], [(-5.28 + b[0]) / 2 + (i % 2 ? .1 : -.08), 2.2 + (b[1] - 2.2) * .42, (-2.3 + b[2]) / 2], [b[0], b[1] + b[3] * .2, b[2]]], .085, .016));
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 74; i++) { const a = rnd() * 6.283, R = Math.sqrt(rnd()) * 98; x.save(); x.translate(128 + Math.cos(a) * R, 128 + Math.sin(a) * R); x.rotate(rnd() * 6.283); const k = span(.8, 1.25), hue = span(256, 272), L = span(54, 76); const g = x.createLinearGradient(0, -15, 0, 16); g.addColorStop(0, `hsl(${hue} 48% ${L - 16}%)`); g.addColorStop(1, `hsl(${hue} 62% ${L + 6}%)`); x.fillStyle = g; x.scale(k, k); x.beginPath(); x.moveTo(-2.5, -16); x.quadraticCurveTo(-5, 2, -10, 9); x.quadraticCurveTo(-9, 17, -3.5, 13); x.quadraticCurveTo(0, 20, 4, 13); x.quadraticCurveTo(10, 16, 10, 8); x.quadraticCurveTo(5, 2, 2.5, -16); x.fill(); x.fillStyle = `hsl(${hue} 50% ${L - 26}%)`; x.beginPath(); x.ellipse(0, 8, 3.2, 2.2, 0, 0, 7); x.fill(); x.restore(); }
  const ft = new THREE.CanvasTexture(c); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 4;
  await breathe();
  const N = small ? 460 : 1150, fm = new THREE.MeshStandardMaterial({ map: ft, alphaTest: .45, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .5 }), fg = new THREE.PlaneGeometry(.5, .5), out = new Float32Array(N * 3), fl = new THREE.InstancedMesh(fg, fm, N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), col = new THREE.Color();
  for (let i = 0; i < N; i++) { const b = blobs[[0, 0, 1, 2, 3, 4, 5, 0, 1, 2, 6, 7][i % 12]], a = rnd() * 6.283, u = 2 * rnd() - 1, R = b[3] * Math.cbrt(.35 + .65 * rnd()), q = Math.sqrt(1 - u * u), n = V(q * Math.cos(a), u, q * Math.sin(a)); Q.setFromEuler(E.set(span(-.9, .9), rnd() * 6.283, rnd() * 6.283)); const k = span(.6, 1.2); M.compose(V(b[0] + n.x * R, b[1] + n.y * R * .78, b[2] + n.z * R), Q, V(k, k, k)); fl.setMatrixAt(i, M); n.y += .35; n.normalize().toArray(out, i * 3); fl.setColorAt(i, col.setScalar(.62 + .38 * (R / b[3]) * (.72 + .28 * (u * .5 + .5)))); }
  fg.setAttribute('aOut', new THREE.InstancedBufferAttribute(out, 3));
  fm.onBeforeCompile = s => { s.uniforms.uWind = wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aOut;uniform float uWind;').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalMatrix*aOut;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*2.1+instanceMatrix[3].y*1.3;transformed.xy+=vec2(sin(uWind*1.3+ph),cos(uWind*1.7+ph*1.4))*.035;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  fl.castShadow = fl.receiveShadow = true; scene.add(fl);
  await breathe();
  // petals on the ground, and a few still on their way down
  const pg = new THREE.CircleGeometry(.045, 6).rotateX(-Math.PI / 2); pg.scale(1, 1, 1.6); const pm = new THREE.MeshStandardMaterial({ color: '#9a78e6', side: THREE.DoubleSide, roughness: .9 }), lie = new THREE.InstancedMesh(pg, pm, 260);
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, R = Math.pow(rnd(), .7) * 2.5; Q.setFromEuler(E.set(span(-.2, .2), rnd() * 6.283, span(-.2, .2))); const k = span(.7, 1.3); M.compose(V(-5.1 + Math.cos(a) * R, .012, -1.9 + Math.sin(a) * R * .8), Q, V(k, k, k)); lie.setMatrixAt(i, M); lie.setColorAt(i, col.setHSL(span(.71, .75), .6, span(.6, .85))); } lie.receiveShadow = true; scene.add(lie);
  const air = new THREE.InstancedMesh(pg, pm, 16), P = Array.from({ length: 16 }, () => [span(-6.6, -3.6), rnd(), span(-2.9, -1.4), span(.05, .09), rnd() * 6]); air.frustumCulled = false; scene.add(air);

  await breathe();
  // clay pots with agaves
  const clay = plaster('#b4552f', { scale: .9 }), leaf = new THREE.MeshStandardMaterial({ color: '#5f8c78', roughness: .55, side: THREE.DoubleSide, vertexColors: true });
  const pot = (px, pz, k, n) => { add(new THREE.LatheGeometry([[0, 0], [.2, 0], [.23, .02], [.31, .38], [.335, .4], [.335, .46], [.3, .465], [.285, .4], [0, .38]].map(([a, b]) => new THREE.Vector2(a * k, b * k)), 28), clay, px, 0, pz); const pos = [], cl = [], ix = []; for (let i = 0; i < n; i++) { const a = i * 2.399, t = i / n, L = k * (.5 + .34 * (1 - t)), up = .35 + 1.0 * t, b0 = pos.length / 3; for (let j = 0; j <= 8; j++) { const v = j / 8, r = L * v * Math.cos(up) * (1 - .12 * v), y = k * .4 + L * v * Math.sin(up) - L * .16 * v * v * (1 - t), wd = k * .075 * Math.pow(Math.sin(Math.PI * Math.min(1, .28 + v * .72)), .8) * (v > .98 ? 0 : 1); for (const s of [-1, 0, 1]) { pos.push(Math.cos(a) * r - Math.sin(a) * wd * s, y + (s ? .022 * k : 0), Math.sin(a) * r + Math.cos(a) * wd * s); const e = s ? 1.25 : .9; cl.push(e * (.7 + .3 * v), e * (.75 + .25 * v), e * (.7 + .2 * v)); } if (j) { const q = b0 + (j - 1) * 3; ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, leaf, px, 0, pz); };
  pot(2.55, -3.1, 1.35, 22); pot(1.75, -3.45, .9, 17); pot(-7.3, .6, 1.05, 18);

  await breathe();
  // the director's chair, with a straw hat left on the seat
  const chair = new THREE.Group(), part = (g, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = o.receiveShadow = true; chair.add(o); return o; }, oak = new THREE.MeshStandardMaterial({ color: '#b07a45', roughness: .6 }), cloth = new THREE.MeshStandardMaterial({ color: '#1b3fae', roughness: .95, side: THREE.DoubleSide }), bar = (l, t = .035) => new THREE.RoundedBoxGeometry(t, l, t, 2, .008);
  for (const z of [-.24, .24]) { part(bar(.82), oak, 0, .36, z, .78); part(bar(.82), oak, 0, .36, z + .03 * Math.sign(z), -.78); part(bar(.66), oak, -.29, .06, z, Math.PI / 2); } for (const X of [-.31, .31]) { part(new THREE.RoundedBoxGeometry(.035, .035, .6, 2, .008), oak, X, .645, 0); part(bar(.62), oak, X, .95, -.24); part(bar(.28), oak, X, .78, .24); part(new THREE.RoundedBoxGeometry(.06, .03, .6, 2, .01), oak, X, .92, .02); }
  chair.children[2].position.x = chair.children[5].position.x = 0; const seat = new THREE.PlaneGeometry(.62, .5, 14, 2).rotateX(-Math.PI / 2), sp = seat.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, -.055 * (1 - (sp.getX(i) / .31) ** 2)); seat.computeVertexNormals(); part(seat, cloth, 0, .655, 0); const back = new THREE.PlaneGeometry(.64, .2, 14, 1), bp = back.attributes.position; for (let i = 0; i < bp.count; i++) bp.setZ(i, -.05 * (1 - (bp.getX(i) / .32) ** 2)); back.computeVertexNormals(); part(back, cloth, 0, 1.13, -.24);
  const straw = new THREE.MeshStandardMaterial({ color: '#e8cf9b', roughness: .95, side: THREE.DoubleSide }), hat = new THREE.Mesh(new THREE.LatheGeometry([[.001, .135], [.06, .14], [.095, .125], [.108, .02], [.12, .004], [.2, -.004], [.235, .012], [.237, .016]].map(([a, b]) => new THREE.Vector2(a, b)), 36), straw); hat.position.set(.04, .64, .03); hat.rotation.set(.08, 0, -.1); hat.castShadow = true; chair.add(hat); const band = new THREE.Mesh(new THREE.CylinderGeometry(.1, .109, .035, 36, 1, true), new THREE.MeshStandardMaterial({ color: '#2a1420', roughness: .8 })); band.position.set(.043, .68, .03); band.rotation.copy(hat.rotation); chair.add(band);
  chair.position.set(.75, 0, -2.2); chair.rotation.y = -.42; chair.scale.setScalar(1.22); scene.add(chair);
  // a small film camera on wooden legs beside it
  const rig = new THREE.Group(), rp = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; rig.add(o); return o; }; for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, l = rp(new THREE.CylinderGeometry(.018, .013, 1.5, 8), oak, Math.cos(a) * .22, .71, Math.sin(a) * .22); l.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.cos(a) * .3, 1, -Math.sin(a) * .3).normalize()); }
  rp(new THREE.CylinderGeometry(.05, .07, .1, 16), iron, 0, 1.45, 0); const black = new THREE.MeshStandardMaterial({ color: '#191719', roughness: .42, metalness: .35 }); rp(new THREE.RoundedBoxGeometry(.36, .26, .18, 3, .02), black, 0, 1.63, 0); for (const X of [-.1, .12]) { const m = rp(new THREE.CylinderGeometry(.125, .125, .07, 32), black, X, 1.86, 0); m.rotation.x = Math.PI / 2; } const lens = rp(new THREE.CylinderGeometry(.06, .05, .17, 24), iron, -.26, 1.63, 0); lens.rotation.z = Math.PI / 2; rp(new THREE.RoundedBoxGeometry(.02, .17, .2, 2, .006), black, -.36, 1.65, 0); rig.position.set(1.85, 0, -2.0); rig.rotation.y = .25; scene.add(rig);

  await breathe();
  // everything that stands still and shares a material becomes one object: far fewer things to draw on a phone
  scene.updateMatrixWorld(true); const same = new Map(); scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o === water || o === fall) return; const k = o.material.uuid + o.castShadow + o.receiveShadow; (same.get(k) || same.set(k, []).get(k)).push(o); });
  for (const list of same.values()) { if (list.length < 2) continue; await breathe(); const geo = THREE.mergeGeometries(list.map(o => { let g = o.geometry.clone().applyMatrix4(o.matrixWorld); if (g.index) g = g.toNonIndexed(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n) && !(n === 'color' && o.material.vertexColors)) g.deleteAttribute(n); if (o.material.vertexColors) g.deleteAttribute('uv'); return g; })); const m = new THREE.Mesh(geo, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; list.forEach(o => { o.removeFromParent(); o.geometry.dispose(); }); scene.add(m); }
  const still = new THREE.Vector3(1.2, 1.2, 1.2), at = new THREE.Vector3(); let last = -1;
  return { water, tick(now) { wind.value = now; if (small && now - last < .03 && now > last) return; last = now; for (let i = 0; i < P.length; i++) { const q = P[i], t = (q[1] + now * q[3]) % 1, y = 3.6 * (1 - t) + .02; Q.setFromEuler(E.set(Math.sin(now * 2.1 + q[4]) * 1.1, now * .9 + q[4], Math.cos(now * 1.7 + q[4]) * 1.1)); M.compose(at.set(q[0] + Math.sin(now * .9 + q[4]) * .22 + t * .5, y, q[2] + Math.cos(now * .7 + q[4]) * .15), Q, still); air.setMatrixAt(i, M); } air.instanceMatrix.needsUpdate = true; } };
}

/** The sky over the wall, with the hills around the valley. Colours come from the hour. */
export function heaven(scene) {
  const u = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } }, m = new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, fog: false, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform vec3 top,low;float h(float n){return fract(sin(n*91.7)*4375.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}float h2(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*4375.5);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float y=p.y;vec3 c=mix(low,top,smoothstep(0.,17.,y));float w=n2(p*vec2(.16,.5)+3.)*.55+n2(p*vec2(.42,1.3))*.3+n2(p*vec2(1.1,2.9))*.15;c=mix(c,mix(low,vec3(1.),.55),smoothstep(.56,.86,w)*smoothstep(2.,8.,y)*.55);
float r1=2.4+n1(p.x*.16)*2.2+n1(p.x*.6)*.5+n1(p.x*2.6)*.10,r2=1.1+n1(p.x*.27+7.)*1.5+n1(p.x*1.1)*.35+n1(p.x*4.)*.07;vec3 k=top*vec3(.62,.62,.78);c=mix(c,mix(low,k,.38),smoothstep(.05,-.05,y-r1));c=mix(c,mix(low,k,.62),smoothstep(.05,-.05,y-r2));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }), o = new THREE.Mesh(new THREE.PlaneGeometry(110, 60), m); o.position.set(0, 0, -29); o.renderOrder = -1; scene.add(o); scene.fog = new THREE.Fog('#fff', 24, 46); return u;
}

/** What shiny things see: sky above, the pink wall behind, warm ground below. */
export function surroundings(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 24), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(), a = new THREE.Color('#5f9fe0'), b = new THREE.Color('#e6f2ff'), e = new THREE.Color('#c98c72');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; y > 0 ? k.copy(b).lerp(a, Math.min(1, y * 1.5)) : k.copy(b).lerp(e, Math.min(1, -y * 5)); k.toArray(c, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const w = new THREE.Mesh(new THREE.BoxGeometry(13, 4.2, .2), new THREE.MeshBasicMaterial({ color: '#d51f76' })); w.position.set(-2, 1.4, -6); s.add(w); const o = new THREE.Mesh(new THREE.BoxGeometry(.2, 6, 5), new THREE.MeshBasicMaterial({ color: '#eb9a12' })); o.position.set(5, 2, -3); s.add(o);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .015).texture; pm.dispose(); return t;
}
