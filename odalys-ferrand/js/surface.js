// What things are made of: card with fibres and worn corners, foil, lacquered tin, glass, wood, rubber, and the light they stand in.
import * as THREE from '../vendor/three.min.js';
import { RoundedBoxGeometry } from '../vendor/three.min.js';

const { PI } = Math, small = () => innerWidth < 760, load = new THREE.TextureLoader();
const pic = (n, srgb) => { const t = load.load(new URL(`../img/surf/${n}.webp`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const GRAIN = { value: pic('grain') }; let woodMap = null; export const woodTex = () => (woodMap ??= pic('wood', true));

/* ---------- shadows that are sharp where things touch and soft further away ---------- */
const taps = small() ? [6, 9] : [12, 24];
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/#else\s+float getShadow\( sampler2D shadowMap[\s\S]*?return mix\( 1\.0, shadow, shadowIntensity \);\s*\}\s*#endif/, `#else
  float softNoise( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
  vec2 softDisk( int i, float n, float phi ) { float r = sqrt( ( float( i ) + 0.5 ) / n ), a = float( i ) * 2.39996323 + phi; return vec2( cos( a ), sin( a ) ) * r; }
  float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    shadowCoord.xyz /= shadowCoord.w; shadowCoord.z += shadowBias; if ( shadowCoord.x < 0.0 || shadowCoord.x > 1.0 || shadowCoord.y < 0.0 || shadowCoord.y > 1.0 || shadowCoord.z > 1.0 ) return 1.0;
    float phi = softNoise( gl_FragCoord.xy ) * 6.2831853, far = 0.0, n = 0.0, reach = shadowRadius * 0.085;
    for ( int i = 0; i < ${taps[0]}; i ++ ) { float d = textureLod( shadowMap, shadowCoord.xy + softDisk( i, ${taps[0]}.0, phi ) * reach, 0.0 ).r; if ( d < shadowCoord.z ) { far += d; n += 1.0; } }
    if ( n < 0.5 ) return 1.0; float soft = clamp( ( shadowCoord.z - far / n ) * shadowRadius, 1.1 / shadowMapSize.x, reach * 1.4 ), lit = 0.0;
    for ( int i = 0; i < ${taps[1]}; i ++ ) lit += step( shadowCoord.z, textureLod( shadowMap, shadowCoord.xy + softDisk( i, ${taps[1]}.0, phi ) * soft, 0.0 ).r );
    return mix( 1.0, lit / ${taps[1]}.0, shadowIntensity );
  }
#endif`);

// printed orange has to stay orange in the light
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/Desaturation = 0\.15/, 'Desaturation = 0.02').replace(/StartCompression = 0\.8/, 'StartCompression = 0.9');

/* ---------- the studio: a big north window, a white wall, a dark floor. Everything shiny reflects it. ---------- */
export function studio(renderer) {
  const s = new THREE.Scene(), add = (w, h, d, c, x, y, z, side = THREE.FrontSide) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side })); m.position.set(x, y, z); s.add(m); return m; };
  add(40, 24, 40, [0.5, 0.49, 0.48], 0, 6, 0, THREE.BackSide); add(40, 0.4, 40, [0.2, 0.19, 0.2], 0, -5.6, 0); add(0.4, 22, 38, [0.86, 0.84, 0.8], 19, 6, 0); add(38, 22, 0.4, [0.62, 0.62, 0.66], 0, 6, -19);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = add(3.5, 0.1, 5.2, [6.4, 6.5, 6.8], -10.2 + i * 3.9, 17.6, -10.5 + j * 5.7); p.rotation.z = 0; } // the window, six panes
  add(1.6, 0.1, 17, [3.4, 3.1, 2.7], 9, 17.6, 1); add(13, 0.1, 1.1, [2.4, 2.4, 2.6], 1, 17.6, 12);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.012).texture; pm.dispose(); s.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); return t;
}
/** A photographed studio (Poly Haven, CC0), stored as RGBE bytes. It replaces the built one when it has arrived. */
let PHOTO = null;
export function photo(renderer, scene, wake) {
  PHOTO ||= fetch(new URL('../img/light/studio.rgbe', import.meta.url)).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then((buf) => { const v = new DataView(buf), w = v.getUint16(4, true), h = v.getUint16(6, true), b = new Uint8Array(buf, 8), f = new Float32Array(w * h * 4); for (let i = 0; i < w * h; i++) { const e = b[i * 4 + 3], k = e ? Math.pow(2, e - 136) : 0; f[i * 4] = b[i * 4] * k; f[i * 4 + 1] = b[i * 4 + 1] * k; f[i * 4 + 2] = b[i * 4 + 2] * k; f[i * 4 + 3] = 1; } return { w, h, f }; });
  PHOTO.then(({ w, h, f }) => { const t = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.flipY = true; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; const pm = new THREE.PMREMGenerator(renderer), e = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); scene.environment = e; scene.environmentRotation.y = 2.2; wake?.(); }).catch(() => {});
}
/** The same light on the table and in the air. */
export function light(scene, renderer, env) { scene.environment = env; scene.environmentIntensity = 0.8; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.84; renderer.shadowMap.type = THREE.BasicShadowMap; }

/* ---------- one skin for every material ----------
   grain  fibres you can nearly feel      warp  a sheet is never quite flat      wear  ink cracked off at the corners
   gloss  patches that shine differently  foil  a printed colour that is really metal      deep  [from, to] it gets dark inside
   kind   'ring' wound tape, 'flute' the waves in corrugated board, 'leaf' the edges of pages      wh  size of a sheet that bends */
export function real(o = {}) {
  const { grain = 1, scale = 0.9, warp = 1, wear = 0, gloss = 0.25, ink = 1, foil = null, deep = null, kind = '', wh = null, ring = 0, edge = '#f1e9da', foilRough = 0.24, physical = false, ...m } = o;
  const M = new (physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ roughness: 0.72, metalness: 0, ...m }), U = { uGrain: GRAIN, uA: { value: new THREE.Vector4(grain * 0.0015, warp * 0.012, wear, gloss) }, uB: { value: new THREE.Vector4(scale, ink, ring, foilRough) }, uDeep: { value: new THREE.Vector2(...(deep || [0, 1])) }, uEdge: { value: new THREE.Color(edge) }, uFoil: { value: new THREE.Color(foil || 0) }, uWH: { value: new THREE.Vector2(...(wh || [1, 1])) } };
  M.defines = { ...M.defines, ...(foil && { FOIL: 1 }), ...(deep && { DEEP: 1 }), ...(wh && { BENDS: 1 }), ...(wear && { WEAR: 1 }), ...(ring && { RINGWEAR: 1 }), ...(kind && { [`KIND_${kind.toUpperCase()}`]: 1 }) }; M.userData.skin = U;
  M.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;\n#ifdef BENDS\nuniform vec2 uWH;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef BENDS\nvOP = vec3( uv.x * uWH.x, 0.0, uv.y * uWH.y ); vON = vec3( 0.0, 1.0, 0.0 );\n#else\nvOP = position; vON = normal;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON; uniform sampler2D uGrain; uniform vec4 uA, uB; uniform vec2 uDeep; uniform vec3 uEdge, uFoil;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 aN = abs( normalize( vON ) ); vec2 gP = aN.y > max( aN.x, aN.z ) ? vOP.xz : aN.x > aN.z ? vOP.zy + 3.7 : vOP.xy + 7.1; vec3 g1 = texture2D( uGrain, gP * uB.x ).rgb, g2 = texture2D( uGrain, gP * uB.x * 0.23 + 0.31 ).rgb; float bump = g1.r * uA.x + g2.g * uA.y;
      diffuseColor.rgb *= 1.0 + ( ( g1.r - 0.5 ) * 0.2 + ( g2.g - 0.5 ) * 0.13 ) * uB.y; roughnessFactor = clamp( roughnessFactor + ( g2.g - 0.5 ) * uA.w + ( g1.r - 0.5 ) * 0.12, 0.04, 1.0 );
      #ifdef KIND_RING
        float rr = length( vOP.xz ) * 150.0; diffuseColor.rgb *= 0.9 + 0.12 * sin( rr ) + 0.1 * sin( rr * 0.31 + g2.g * 3.0 ); bump += sin( rr ) * 0.0011;
      #endif
      #ifdef KIND_LEAF
        float lf = vOP.y * 260.0 + g2.g * 3.0; diffuseColor.rgb *= 0.9 + 0.1 * sin( lf ) * sin( lf * 0.37 + 1.0 ); bump += sin( lf ) * 0.0009;
      #endif
      #ifdef KIND_FLUTE
        float fl = sin( ( aN.x > aN.z ? vOP.z : vOP.x ) * 46.0 ); diffuseColor.rgb *= 0.6 + 0.4 * smoothstep( -0.6, 0.5, fl ); bump += fl * 0.004;
      #endif
      #ifdef FOIL
        float fo = 1.0 - smoothstep( 0.05, 0.15, distance( diffuseColor.rgb, uFoil ) ); metalnessFactor = mix( metalnessFactor, 1.0, fo ); roughnessFactor = mix( roughnessFactor, uB.w, fo ); diffuseColor.rgb = mix( diffuseColor.rgb, uFoil * 1.7, fo ); bump -= fo * 0.004;
      #endif
      #ifdef RINGWEAR
        float rw = exp( - pow( ( length( vOP.xz ) - uB.z ) * 22.0, 2.0 ) ) * smoothstep( 0.42, 0.66, g2.g ) * 0.5; diffuseColor.rgb = mix( diffuseColor.rgb, uEdge, rw * 0.4 ); roughnessFactor = mix( roughnessFactor, 0.85, rw );
      #endif
      #ifdef WEAR
        float bend = smoothstep( 0.03, 0.2, 1.0 - max( aN.x, max( aN.y, aN.z ) ) ), bare = bend * smoothstep( 0.46, 0.78, g1.r * 0.3 + g2.g * 0.7 ) * uA.z * 0.7; bare = max( bare, g1.b * 0.3 * uA.z * smoothstep( 0.45, 0.7, g2.g ) ); diffuseColor.rgb = mix( diffuseColor.rgb, uEdge, min( 1.0, bare ) ); roughnessFactor = mix( roughnessFactor, 0.9, min( 1.0, bare ) );
      #endif
      #ifdef DEEP
        diffuseColor.rgb *= mix( 0.3, 1.0, smoothstep( uDeep.x, uDeep.y, vOP.y ) );
      #endif
      { vec3 sx = dFdx( - vViewPosition ), sy = dFdy( - vViewPosition ), r1 = cross( sy, normal ), r2 = cross( normal, sx ); float det = dot( sx, r1 ) * faceDirection; vec3 gr = sign( det ) * ( dFdx( bump ) * r1 + dFdy( bump ) * r2 ); normal = normalize( abs( det ) * normal - gr ); }`);
  };
  M.customProgramCacheKey = () => 'skin'; return M;
}

/* ---------- shapes with the thickness of the real thing ---------- */
const ORDER = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
/** A printed box made of board: rounded folds, open ends, an inside and a raw edge. Stands on y = 0. */
export function board(w, h, d, { r = 0.03, t = 0.035, open = [], skin, inner = null, rim = null, seg = 2 }) {
  const g = new THREE.Group(), geo = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, h * 0.45)), by = new Map(); geo.translate(0, h / 2, 0); const one = skin.isMaterial ? skin : null;
  for (const q of geo.groups) { const k = ORDER[q.materialIndex]; if (open.includes(k)) continue; const m = one || skin[k] || skin.rest; if (!by.has(m)) by.set(m, []); const a = by.get(m); for (let i = 0; i < q.count; i++) a.push(q.start + i); }
  const mats = [...by.keys()], idx = []; geo.clearGroups(); mats.forEach((m, i) => { const a = by.get(m); geo.addGroup(idx.length, a.length, i); for (const v of a) idx.push(v); }); geo.setIndex(idx); g.add(new THREE.Mesh(geo, mats));
  if (inner) { const i = new THREE.BoxGeometry(w - t * 2, h - t * 2, d - t * 2), keep = [], src = i.index.array; for (const q of i.groups) if (!open.includes(ORDER[q.materialIndex])) for (let k = 0; k < q.count; k++) keep.push(src[q.start + k]); i.clearGroups(); i.setIndex(keep); for (const k of open) { const ax = k[1], s = k[0] === 'p' ? 1 : -1, p = i.attributes.position, a = 'xyz'.indexOf(ax), full = [w, h, d][a] / 2; for (let v = 0; v < p.count; v++) if (p.array[v * 3 + a] * s > 0) p.array[v * 3 + a] = s * (full - 0.004); } i.translate(0, h / 2, 0); inner.side = THREE.BackSide; const m = new THREE.Mesh(i, inner); m.userData.noCast = true; g.add(m); }
  for (const k of open) if (rim) { const ax = k[1], s = k[0] === 'p' ? 1 : -1, [a, b, f] = ax === 'x' ? [d, h, w] : ax === 'z' ? [w, h, d] : [w, d, h], e = r * 0.3, sh = rect(a - e, b - e, r); sh.holes.push(rect(a - t * 2, b - t * 2, Math.max(0.002, r - t))); const q = new THREE.Mesh(new THREE.ShapeGeometry(sh, 3), rim); if (ax === 'x') q.rotation.y = (s * PI) / 2; else if (ax === 'z') q.rotation.y = s > 0 ? 0 : PI; else q.rotation.x = (-s * PI) / 2; q.position.set(ax === 'x' ? s * (f / 2 - 0.004) : 0, ax === 'y' ? (s > 0 ? h - 0.004 : 0.004) : h / 2, ax === 'z' ? s * (f / 2 - 0.004) : 0); q.userData.noCast = true; g.add(q); }
  return g;
}
const rect = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
/** A rolled edge that follows an outline. */
export const bead = (pts, r, m, y = 0, seg = 110) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, 0, p.y)), true, 'centripetal'), seg, r, 7, true), m); o.position.y = y; return o; };
export const turned = (pts, m, n = 48) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n), m);
export const metal = (o = {}) => real({ color: '#dfe2e8', metalness: 1, roughness: 0.26, grain: 0.35, warp: 0.5, ink: 0.3, gloss: 0.2, ...o });
export const wood = (o = {}) => real({ map: woodTex(), roughness: 0.46, grain: 0.5, warp: 0.4, ink: 0.4, ...o });

/* ---------- glass over something to drink ---------- */
export function glass(o = {}) {
  const M = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.045, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.5, ...o });
  M.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fz = 1.0 - abs( dot( normalize( vViewPosition ), normal ) ); float shine = max( max( reflectedLight.directSpecular.r, reflectedLight.indirectSpecular.r ) - 0.03, 0.0 ); float edgeG = smoothstep( 0.5, 0.95, fz ), rimG = 0.07 + pow( fz, 2.2 ) * 0.62, aG = clamp( rimG + shine * 2.4, 0.0, 1.0 ); outgoingLight = ( ( reflectedLight.directSpecular + reflectedLight.indirectSpecular ) * 2.4 + mix( vec3( 0.75, 0.82, 0.8 ), vec3( 0.1, 0.2, 0.18 ), edgeG * 0.85 ) * rimG * 0.8 ) / aG; diffuseColor.a = aG;\n#include <opaque_fragment>`); }; M.customProgramCacheKey = () => 'glass'; return M;
}
/** Lemonade: pale where you look through little of it, strong where you look through a lot. */
export function drink(thin, deep) {
  const M = new THREE.MeshStandardMaterial({ color: thin, roughness: 0.2 }); const D = { value: new THREE.Color(deep) };
  M.onBeforeCompile = (s) => { s.uniforms.uDk = D; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDk;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nfloat lk = abs( dot( normalize( vViewPosition ), normal ) ); diffuseColor.rgb = mix( uDk, diffuseColor.rgb, smoothstep( 0.1, 0.95, lk ) * 0.8 + 0.1 ); totalEmissiveRadiance += diffuseColor.rgb * 0.34 * ( 1.0 - lk * 0.6 );'); }; M.customProgramCacheKey = () => 'drink'; return M;
}

/* ---------- the dark line where a thing touches the table ---------- */
const unit = new THREE.PlaneGeometry(1, 1); unit.rotateX(-PI / 2);
export function touch(w, d, round) {
  const m = new THREE.Mesh(unit, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uS: { value: new THREE.Vector3(w / 2, d / 2, round ? Math.min(w, d) / 2 : 0.08) }, uK: { value: 1 }, uM: { value: 0.55 } }, vertexShader: 'varying vec2 vP; uniform vec3 uS; uniform float uM; void main(){ vP = position.xz * 2.0 * ( uS.xy + uM ); gl_Position = projectionMatrix * modelViewMatrix * vec4( vP.x, 0.0, vP.y, 1.0 ); }', fragmentShader: 'varying vec2 vP; uniform vec3 uS; uniform float uK; void main(){ vec2 q = abs( vP ) - uS.xy + uS.z; float d = length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - uS.z; float a = d < 0.0 ? 0.62 : 0.4 * exp( - d * 16.0 ) + 0.2 * exp( - d * 5.0 ); a *= smoothstep( 0.55, 0.3, d ); gl_FragColor = vec4( 0.03, 0.02, 0.06, a * uK ); }' })); m.frustumCulled = false; m.renderOrder = -1; return m;
}
/** Light that came through a coloured bottle and lies on the table. */
export function caustic(w, d, color) {
  const m = new THREE.Mesh(unit, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { uC: { value: new THREE.Color(color).convertLinearToSRGB() }, uK: { value: 1 }, uW: { value: new THREE.Vector2(w, d) } }, vertexShader: 'varying vec2 vU; uniform vec2 uW; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4( position.x * uW.x, 0.0, position.z * uW.y, 1.0 ); }', fragmentShader: 'varying vec2 vU; uniform vec3 uC; uniform float uK; void main(){ float l = smoothstep( 1.0, 0.45, abs( vU.x ) ), b = exp( - pow( vU.y * 2.0, 2.0 ) ) * 0.5 + exp( - pow( ( vU.y + 0.12 + sin( vU.x * 5.0 ) * 0.05 ) * 9.0, 2.0 ) ) * 0.8; gl_FragColor = vec4( uC, l * b * uK * 0.7 ); }' })); m.renderOrder = 1; m.frustumCulled = false; return m;
}

/** Faces of one box that wear the same material are drawn in one go instead of one by one. */
export function pack(root) {
  root.traverse((o) => {
    if (!o.isMesh || !Array.isArray(o.material) || !o.geometry.groups.length) return; const g = o.geometry, G = g.groups, seen = new Map(); for (const q of G) { const m = o.material[q.materialIndex]; if (!seen.has(m)) seen.set(m, []); seen.get(m).push(q); } if (seen.size === G.length) return;
    const ix = g.index, out = [], n = g.clone(); n.clearGroups(); for (const list of seen.values()) { const at = out.length; for (const q of list) for (let i = q.start; i < q.start + q.count; i++) out.push(ix ? ix.getX(i) : i); n.addGroup(at, out.length - at, list[0].materialIndex); } n.setIndex(out); o.geometry = n;
  });
}

/** Several still meshes become one: one part for every material. */
export function fuse(list) {
  const by = new Map(), pos = [], nor = [], uv = [], idx = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(); let base = 0;
  for (const o of list) { o.updateMatrix(); nm.getNormalMatrix(o.matrix); const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, ix = g.index; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
    const many = Array.isArray(o.material); for (const q of many ? g.groups : [{ start: 0, count: ix ? ix.count : P.count, materialIndex: 0 }]) { const m = many ? o.material[q.materialIndex] : o.material; if (!by.has(m)) by.set(m, []); const a = by.get(m); for (let i = q.start; i < q.start + q.count; i++) a.push(base + (ix ? ix.getX(i) : i)); } base += P.count; }
  const g = new THREE.BufferGeometry(), mats = [...by.keys()]; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); mats.forEach((m, i) => { const a = by.get(m); g.addGroup(idx.length, a.length, i); for (const k of a) idx.push(k); }); g.setIndex(idx); return new THREE.Mesh(g, mats.length > 1 ? mats : mats[0]);
}
