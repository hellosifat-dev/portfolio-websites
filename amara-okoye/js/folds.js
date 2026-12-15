// Hands the folds and seams worked out in sew.js to the materials.
import { THREE } from './cloth.js';
import * as sew from './sew.js';
export { pleats, noise } from './sew.js';

let worker = null, n = 0; const wait = new Map();
try { worker = new Worker(new URL('./sew-worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { const f = wait.get(e.data.id); wait.delete(e.data.id); f && f.done(e.data); }; worker.onerror = () => { worker = null; for (const f of wait.values()) f.done(sew[f.kind](f.o)); wait.clear(); }; } catch { worker = null; }
const ask = (kind, o) => new Promise(done => { if (!worker) { setTimeout(() => done(sew[kind](o)), 30); return; } const id = ++n; wait.set(id, { done, kind, o }); worker.postMessage({ id, kind, o }); });
const texture = ({ d, W, H }) => { const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
const flat = texture({ d: new Uint16Array([0, 0, 0, 0x3c00]), W: 1, H: 1 }), kept = new Map(), last = {};

/** Asks for a field. Until it is ready the part wears the last one of its kind, so a change never flashes. share = keep it for other dresses of the same cut. */
export function field(kind, o, { share = true, part = kind } = {}) {
  const key = share && part + JSON.stringify(Object.entries(o).map(([k, v]) => k === 'round' || k === 'len' ? Math.round(v / 6) : v)); let f = key && kept.get(key);
  if (!f) { f = { t: last[part] || flat, share, users: new Set(), ready: null }; f.ready = ask(kind, o).then(r => { if (f.dead) return; f.t = last[part] = texture(r); for (const u of f.users) u.value = f.t; }); if (key) kept.set(key, f); }
  return f;
}
export const letGo = f => { if (f.share) return; f.dead = true; if (f.t !== flat) setTimeout(() => { if (!Object.values(last).includes(f.t)) f.t.dispose(); }, 3000); };

/** Teaches a material to read a fold field and the shade of the folds kept in the corners of the net. */
// A photographed linen weave, used as fine relief on every sewn cloth: slubs, thick and thin threads
let weave = null; export const loaded = [];
function weaveMap() {
  if (weave) return weave; const c = document.createElement('canvas'); c.width = c.height = 2; const g = c.getContext('2d'); g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, 2, 2);
  weave = new THREE.CanvasTexture(c); weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.anisotropy = 4; const i = new Image(); loaded.push(new Promise(r => { i.onerror = r; i.onload = () => { weave.image = i; weave.needsUpdate = true; r(); }; })); i.src = 'media/tex/linen-n.webp'; return weave;
}
export function sewn(m, f) {
  const W = { value: weaveMap() }, K = { value: m.userData.weave ?? .4 }, Rp = { value: m.userData.weaveRep ?? 4 };
  const u = { value: f.t }; f.users.add(u); f.ready.then(() => { u.value = f.t; }); m.userData.fold = f;
  m.onBeforeCompile = s => {
    s.uniforms.uFold = u; s.uniforms.uWeave = W; s.uniforms.uWeaveK = K; s.uniforms.uWeaveRep = Rp;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aF; attribute float aDark; varying vec2 vF; varying float vDark;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = aF; vDark = aDark;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uFold, uWeave; uniform float uWeaveK, uWeaveRep; varying vec2 vF; varying float vDark; float shade;
vec3 weave(vec3 N, vec3 p, vec2 uv) { vec3 t = texture2D(uWeave, uv).xyz * 2. - 1.; vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 bp = cross(b, N), ap = cross(N, a), T = bp * c.x + ap * d.x, B = bp * c.y + ap * d.y; float s = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return normalize(N + uWeaveK * (t.x * T + t.y * B) * s); }
vec3 crease(vec3 N, vec3 p) { vec2 a = dFdx(vF), b = dFdy(vF); if (abs(a.x) > .5) a.x -= sign(a.x); if (abs(b.x) > .5) b.x -= sign(b.x); float h = texture2D(uFold, vF).r; vec2 d = vec2(texture2D(uFold, vF + a).r - h, texture2D(uFold, vF + b).r - h) * .026; vec3 X = dFdx(p), Y = dFdy(p), r1 = cross(Y, N), r2 = cross(N, X); float k = dot(X, r1); return normalize(abs(k) * N - sign(k) * (d.x * r1 + d.y * r2)); }`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nshade = clamp(texture2D(uFold, vF).g, 0., 1.); shade = 1. - (1. - shade * .8) * (1. - vDark); diffuseColor.rgb *= mix(vec3(1.), pow(clamp(diffuseColor.rgb, .02, 1.), vec3(.45)) * .42, shade);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = crease(normal, -vViewPosition);\n#ifdef USE_MAP\nnormal = weave(normal, -vViewPosition, vMapUv * uWeaveRep);\n#endif')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= 1. - .45 * shade; reflectedLight.indirectSpecular *= 1. - .75 * shade;');
  };
  m.customProgramCacheKey = () => 'sewn'; return m;
}
/** Gives a geometry the two attributes sewn() reads. dark may be a function of the vertex number. */
export function wearable(g, uv, dark) { const n = g.attributes.position.count, d = new Float32Array(n); if (dark) for (let i = 0; i < n; i++) d[i] = dark(i); g.setAttribute('aF', uv); g.setAttribute('aDark', new THREE.BufferAttribute(d, 1)); return g; }
