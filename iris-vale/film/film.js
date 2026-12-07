// The studio film. One full-bleed WebGL stage behind the page: an infinite porcelain
// cove, a turning plinth, the sculpture, display type inside the set and a library of
// material samples. A director maps smoothed scroll to a continuous chapter position
// (u) and evaluates every cue from keyed tracks.
import * as THREE from '../vendor/three.min.js';
import { EffectComposer, RenderPass, UnrealBloomPass, OutputPass } from '../vendor/three.min.js';
import { createRing, SHAPES, STUDY_KEYS, lerpShape } from './ring.js';
import { createProps } from './props.js';
import { createWord } from './type.js';
import { createSketches } from './sketches.js';
import { createMinis } from './minis.js';
import { clamp, lerp, ease, damp, lin, blobTexture, plinthGeometry } from './util.js';

const PIN = 0.85; // share of each chapter's u range that is pinned; the rest is the hand-over
const CHAPTERS = 7;
const STILL_T = [0.25, 0.5, 0.5, 0.6, 0.55, 0.5, 0.5];
const C0 = new THREE.Vector3(0, 2.95, 0);
const BILLBOARDS = ['iris', 'glass', 'ceramic', 'aluminium', 'film', 'inside', 'layers'];

const STUDY_GELS = {
  glass: ['#c7d6ff', '#e9f3ff'],
  ceramic: ['#c9e3d6', '#f4ead9'],
  aluminium: ['#d3d9e2', '#f2dccb'],
  film: ['#d2c8ff', '#ffd3c6'],
};
const STUDY_WORD = {
  glass: { text: 'Glass', color: '#16191d' },
  ceramic: { text: 'Ceramic', color: '#2c5549' },
  aluminium: { text: 'Aluminium', color: '#2b3036' },
  film: { text: 'Film', color: '#3a3fd4', italic: true },
};

function makeStudyMaterials() {
  const side = THREE.DoubleSide;
  return {
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.1, metalness: 0, side,
      transmission: 1, thickness: 1.1, ior: 1.5, dispersion: 3, specularIntensity: 1,
      attenuationColor: new THREE.Color('#d4e2ea'), attenuationDistance: 2.6,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2,
    }),
    ceramic: new THREE.MeshPhysicalMaterial({
      color: 0xbcd5cb, roughness: 0.42, metalness: 0, side,
      clearcoat: 1, clearcoatRoughness: 0.05,
      sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff),
    }),
    aluminium: new THREE.MeshPhysicalMaterial({
      color: 0xd8dde1, metalness: 1, roughness: 0.3, side,
      anisotropy: 0.85, anisotropyRotation: 0, envMapIntensity: 1.15,
    }),
    film: new THREE.MeshPhysicalMaterial({
      color: 0xd9dbe8, metalness: 0.78, roughness: 0.12, side,
      iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 320, iridescenceThicknessMaximum: 900,
      clearcoat: 1, clearcoatRoughness: 0.04,
    }),
  };
}

// Reflections come from a small studio of softboxes and black flags, rendered to a
// cube map and prefiltered. One strip light can travel, which is the "light sweep".
function createStudioEnv(renderer) {
  const env = new THREE.Scene();
  const geo = new THREE.SphereGeometry(40, 48, 24);
  const cols = [];
  const p = geo.attributes.position;
  const top = new THREE.Color('#c9ced3'), hor = new THREE.Color('#9fa6ad'), floor = new THREE.Color('#d9dde0');
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 40;
    if (y > 0) c.lerpColors(hor, top, Math.pow(y, 0.6)); else c.lerpColors(hor, floor, Math.min(1, -y * 3));
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  env.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true })));
  const box = (w, h, k, az, el, r = 18) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(k), side: THREE.DoubleSide }));
    const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    m.position.set(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r);
    m.lookAt(0, 0, 0);
    env.add(m);
    return m;
  };
  box(18, 18, 2.6, 0, 84);
  box(9, 15, 5.0, -48, 14);
  box(11, 11, 1.5, 72, 8);
  box(3, 22, 6.5, 165, 4);
  box(8, 20, 0.03, 112, 0);
  box(7, 20, 0.03, -118, 2);
  const strip = box(1.7, 26, 9, -150, 0);
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const cam = new THREE.CubeCamera(0.1, 100, cubeRT);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let target = null;
  let lastAz = NaN, lastK = NaN;
  function update(az, k = 9) {
    if (Math.abs(az - lastAz) < 0.15 && Math.abs(k - lastK) < 0.05) return false;
    lastAz = az; lastK = k;
    const a = THREE.MathUtils.degToRad(az);
    strip.position.set(Math.sin(a) * 18, 0, Math.cos(a) * 18);
    strip.lookAt(0, 0, 0);
    strip.material.color.setScalar(k);
    cam.update(renderer, env);
    target = pmrem.fromCubemap(cubeRT.texture, target);
    return true;
  }
  update(-150);
  return { get texture() { return target.texture; }, update };
}

export async function createFilm(opts) {
  const { stage, chapters, projects, reduced, onFrame = () => {}, onProgress = () => {}, onStudyScroll = () => {} } = opts;
  const small = Math.min(innerWidth, innerHeight) < 700 || (matchMedia('(pointer: coarse)').matches && innerWidth < 1100);
  const tick = () => new Promise(r => setTimeout(r, 0));

  // ---------- Renderer ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
  } catch (e) { throw new Error('WebGL unavailable'); }
  if (!renderer.getContext()) throw new Error('WebGL unavailable');
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.localClippingEnabled = true;
  renderer.transmissionResolutionScale = small ? 0.6 : 1;
  const canvasEl = renderer.domElement;
  canvasEl.setAttribute('aria-hidden', 'true');
  canvasEl.className = 'film-canvas';
  stage.prepend(canvasEl);

  const scene = new THREE.Scene();
  const porcelain = new THREE.Color('#e9ecef');
  scene.background = porcelain;
  scene.fog = new THREE.FogExp2(porcelain, 0.016);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 140);
  camera.position.set(0, 3.4, 12);

  onProgress(0.05, 'Lighting the studio');
  await tick();
  const env = createStudioEnv(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.95;

  // ---------- Cove: an infinite porcelain sweep, all the way round ----------
  const gel = {
    uGelA: { value: new THREE.Color('#cfd3ff') }, uGelB: { value: new THREE.Color('#ffe2d4') },
    uGelPA: { value: new THREE.Vector3(-8, 6.5, -20) }, uGelPB: { value: new THREE.Vector3(9, 3.5, -19) },
    uGelK: { value: 0.75 }, uGelR: { value: 8.5 },
  };
  {
    const pts = [];
    const Rf = 15, Rc = 8;
    [0, 3, 6, 9, 12, Rf].forEach(r => pts.push(new THREE.Vector2(r, 0)));
    for (let i = 1; i <= 20; i++) { const a = (i / 20) * Math.PI / 2; pts.push(new THREE.Vector2(Rf + Math.sin(a) * Rc, Rc - Math.cos(a) * Rc)); }
    [14, 22, 32, 44].forEach(y => pts.push(new THREE.Vector2(Rf + Rc, y)));
    const mat = new THREE.MeshStandardMaterial({ color: '#f1f3f5', roughness: 0.94, side: THREE.BackSide });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, gel);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nuniform vec3 uGelA; uniform vec3 uGelB; uniform vec3 uGelPA; uniform vec3 uGelPB; uniform float uGelK; uniform float uGelR;')
        .replace('#include <color_fragment>', `#include <color_fragment>
float ga = exp(-pow(length(vWPos - uGelPA) / uGelR, 2.0));
float gb = exp(-pow(length(vWPos - uGelPB) / uGelR, 2.0));
diffuseColor.rgb = mix(diffuseColor.rgb, uGelA, ga * uGelK);
diffuseColor.rgb = mix(diffuseColor.rgb, uGelB, gb * uGelK);
float pool = exp(-pow(length(vWPos.xz - vec2(0.0, -3.0)) / 24.0, 2.0));
diffuseColor.rgb *= mix(0.84, 1.0, pool) * mix(1.0, 0.78, smoothstep(6.0, 30.0, vWPos.y));`);
    };
    mat.customProgramCacheKey = () => 'cove';
    const cove = new THREE.Mesh(new THREE.LatheGeometry(pts, small ? 72 : 128), mat);
    cove.receiveShadow = true;
    scene.add(cove);
  }

  // ---------- Lights ----------
  const hemi = new THREE.HemisphereLight('#ffffff', '#d6dade', 0.55);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffffff', 2.1);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 768 : 1024, small ? 768 : 1024);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 40 });
  key.shadow.radius = small ? 4 : 6;
  key.shadow.blurSamples = small ? 6 : 10;
  key.shadow.bias = -0.0004;
  key.shadow.intensity = 0.62;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#eef1ff', 1.1);
  scene.add(rim, rim.target);

  onProgress(0.15, 'Building the plinth');
  await tick();

  // ---------- Plinth and turntable ----------
  const stageLift = new THREE.Group();
  scene.add(stageLift);
  const plinthMat = new THREE.MeshPhysicalMaterial({ color: '#e1e4e7', roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const plinth = new THREE.Mesh(plinthGeometry(1.25, 1.05, 0.05, small ? 64 : 112), plinthMat);
  plinth.castShadow = true; plinth.receiveShadow = true;
  stageLift.add(plinth);
  const turntable = new THREE.Group();
  turntable.position.y = 1.05;
  stageLift.add(turntable);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.045, small ? 64 : 112), new THREE.MeshPhysicalMaterial({ color: '#cfd4d8', metalness: 1, roughness: 0.34 }));
  disc.position.y = 0.0225;
  disc.receiveShadow = true;
  turntable.add(disc);
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 24), new THREE.MeshStandardMaterial({ color: '#3a3fd4', roughness: 0.4 }));
  dot.position.set(0, 0.05, 0.98);
  turntable.add(dot);
  const blobTex = blobTexture(0.9);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: '#1b2430', transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }));
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 1.098;
  contact.scale.set(2.6, 1.3, 1);
  stageLift.add(contact);
  const floorBlob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: '#1b2430', transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false }));
  floorBlob.rotation.x = -Math.PI / 2;
  floorBlob.position.y = 0.004;
  floorBlob.scale.set(3.6, 3.6, 1);
  scene.add(floorBlob);

  // ---------- Sculpture rig ----------
  onProgress(0.22, 'Shaping the form');
  await tick();
  const ring = createRing(small ? 168 : 240, small ? 48 : 72);
  const wireRing = createRing(small ? 64 : 96, small ? 16 : 24, { lines: true });
  const mats = makeStudyMaterials();
  const planeA = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);
  const planeB = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1000);
  const planeW = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1000);
  const matsB = {};
  for (const k of STUDY_KEYS) {
    mats[k].clippingPlanes = [planeA];
    mats[k].clipShadows = true;
    matsB[k] = mats[k].clone();
    matsB[k].clippingPlanes = [planeB];
    matsB[k].clipShadows = true;
  }
  const rig = new THREE.Group();
  rig.position.copy(C0);
  scene.add(rig);
  const tilt = new THREE.Group();
  rig.add(tilt);
  const spin = new THREE.Group();
  tilt.add(spin);
  const qStand = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.36, 0, 0.16));
  const qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.04, 0, 0));
  const parts = {};
  const orients = [];
  const part = name => {
    const h = new THREE.Group();
    const o = new THREE.Group();
    h.add(o);
    spin.add(h);
    orients.push(o);
    parts[name] = { holder: h, orient: o };
    return o;
  };
  let study = STUDY_KEYS.includes(opts.study) ? opts.study : 'glass';
  const shellA = new THREE.Mesh(ring.geo, mats[study]);
  shellA.castShadow = true;
  part('a').add(shellA);
  const shellB = new THREE.Mesh(ring.geo, matsB[study]);
  shellB.castShadow = true;
  shellB.visible = false;
  part('b').add(shellB);
  const wireMat = new THREE.LineBasicMaterial({ color: '#3a3fd4', transparent: true, opacity: 0.55, clippingPlanes: [planeW], depthWrite: false });
  const wire = new THREE.LineSegments(wireRing.geo, wireMat);
  wire.visible = false;
  parts.a.orient.add(wire);
  // inner layers, shown in the cross-section chapter
  const diffuser = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 20, small ? 120 : 180), new THREE.MeshPhysicalMaterial({ color: '#f4f5f7', roughness: 0.5, clearcoat: 0.4, emissive: '#fff0de', emissiveIntensity: 0.25 }));
  diffuser.castShadow = true;
  part('diffuser').add(diffuser);
  const led = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.032, 8, small ? 140 : 220), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffcf98').multiplyScalar(6) }));
  led.scale.z = 0.5;
  part('led').add(led);
  const spineG = part('spine');
  const spine = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.075, 8, small ? 120 : 180), new THREE.MeshPhysicalMaterial({ color: '#cdd3d8', metalness: 1, roughness: 0.32 }));
  spine.scale.z = 0.3;
  spine.castShadow = true;
  spineG.add(spine);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 16), new THREE.MeshPhysicalMaterial({ color: '#30353b', metalness: 1, roughness: 0.3 }));
    s.position.set(Math.cos(a), Math.sin(a), 0.03);
    s.rotation.x = Math.PI / 2;
    spineG.add(s);
  }
  const LAYER_OFF = { b: 1.3, diffuser: 0.44, led: 0, spine: -0.44, a: -1.3 };
  for (const n of ['diffuser', 'led', 'spine']) parts[n].holder.visible = false;

  // print head: a scanning plane at the height being printed
  const headMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#3a3fd4') } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uTime; uniform float uOpacity; uniform vec3 uColor;
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float fade = smoothstep(1.0, 0.3, r);
  vec2 g = abs(fract(vUv * 28.0) - 0.5);
  float grid = smoothstep(0.44, 0.5, max(g.x, g.y));
  float sx = fract(uTime * 0.32) * 2.6 - 1.3;
  float scan = exp(-pow((p.x - sx) * 16.0, 2.0));
  float edge = smoothstep(0.9, 0.98, max(abs(p.x), abs(p.y))) * (1.0 - smoothstep(0.98, 1.0, max(abs(p.x), abs(p.y))));
  float a = (grid * 0.22 + scan * 0.65 + edge * 0.5 + 0.05) * fade * uOpacity;
  vec3 col = mix(uColor, uColor * 5.0, scan);
  gl_FragColor = vec4(col, a);
}`,
  });
  const head = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), headMat);
  head.rotation.x = -Math.PI / 2;
  head.visible = false;
  scene.add(head);

  // ---------- Display type ----------
  onProgress(0.32, 'Setting the type');
  await tick();
  const portrait = () => innerWidth / Math.max(1, innerHeight) < 0.9;
  const fontReady = document.fonts && document.fonts.load
    ? Promise.race([
      Promise.all(['300 200px Newsreader', 'italic 300 200px Newsreader', 'italic 300 40px Newsreader'].map(f => document.fonts.load(f))),
      new Promise(r => setTimeout(r, 3000)),
    ]).catch(() => {})
    : Promise.resolve();
  await fontReady;
  const tsize = small ? 220 : 380;
  const words = {};
  let wasPortrait = portrait();
  function makeHeroWord() {
    if (words.iris) { scene.remove(words.iris.mesh); words.iris.dispose(); }
    words.iris = createWord(wasPortrait ? ['Iris', 'Vale'] : ['Iris Vale'], { size: wasPortrait ? tsize * 1.1 : tsize, color: '#15181c' });
    words.iris.mesh.position.set(0, 2.95, -4.2); words.iris.y = 2.95; words.iris.depth = 4.2;
    scene.add(words.iris.mesh);
  }
  makeHeroWord();
  for (const k of STUDY_KEYS) {
    const w = STUDY_WORD[k];
    words[k] = createWord([w.text], { size: tsize, color: w.color, italic: w.italic });
    words[k].mesh.position.set(0, 3.25, -4.2); words[k].y = 3.25; words[k].depth = 4.2;
    words[k].fade = k === study ? 1 : 0;
    scene.add(words[k].mesh);
  }
  words.inside = createWord(['Inside'], { size: tsize, italic: true, color: '#3a3fd4' });
  words.inside.mesh.position.set(0, 3.45, -4.8); words.inside.y = 3.45; words.inside.depth = 4.8;
  scene.add(words.inside.mesh);
  words.layers = createWord(['Layers'], { size: tsize, stroke: small ? 3 : 5, color: '#16191d' });
  words.layers.mesh.position.set(0, 3.0, -4.4); words.layers.y = 3.0; words.layers.depth = 4.4;
  scene.add(words.layers.mesh);

  // ---------- Work index ----------
  onProgress(0.42, 'Placing the work');
  await tick();
  const ROW_Z = 2.2, SPACING = 3.4;
  const minis = createMinis(scene, projects, { spacing: SPACING, z: ROW_Z });
  const frieze = projects.map((p, i) => {
    const name = p.id === 'glass-memory' ? 'Glass memory' : p.title.split(' ')[0];
    const w = createWord([name], { size: small ? 160 : 240, color: '#b8bfc6' });
    w.setHeight(Math.min(0.95, 2.35 / w.aspect));
    w.mesh.position.set(minis.items[i].x, 1.85, ROW_Z - 3.4);
    scene.add(w.mesh);
    return w;
  });

  // ---------- Process sketches ----------
  onProgress(0.5, 'Hanging the sketches');
  await tick();
  const sketches = createSketches(scene, { small });

  // ---------- Samples ----------
  const props = createProps(scene, { small, rowX: minis.items.map(it => it.x), rowZ: ROW_Z });

  // ---------- Post ----------
  let composer = null, bloom = null;
  function makeComposer() {
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.45, 3.0);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  if (!small) makeComposer();

  // ---------- Director ----------
  const c = (i, t) => i + PIN * t;
  let tracks = {};
  const sheetPos = sketches.sheets.map(s => s.center);
  const itemPos = minis.items.map(it => new THREE.Vector3(it.x, it.h + 0.5, ROW_Z));
  function buildTracks() {
    const T = {};
    const v = p => [p.x, p.y, p.z];
    // camera target
    const tgt = [[0, [0, 2.75, 0]], [c(0, 1), [0, 2.85, 0]], [1, [0, 2.9, 0]], [c(1, 1), [0, 2.9, 0]],
      [2, [0, 2.95, 0]], [c(2, 1), [0, 2.95, 0]], [3.1, [0, 3.35, 0]], [c(3, 1), [0, 3.35, 0]],
      [4, [0, 2.95, 0]], [c(4, 1), [0, 2.95, 0]]];
    const az = [[0, 0], [c(0, 1), -10], [1, -14], [c(1, 1), 330], [2, 360], [c(2, 1), 367], [3.1, 372], [c(3, 1), 394], [4, 398], [c(4, 1), 418]];
    sheetPos.forEach((p, k) => {
      const t = k / 4;
      const a = p.x > 0 ? 352 : 368;
      if (k === 0) { tgt.push([5, v(p)]); az.push([5, a]); }
      else { tgt.push([c(5, t - 0.07), v(p)]); az.push([c(5, t - 0.07), a]); }
      if (k === 4) { tgt.push([c(5, 1), v(p)]); az.push([c(5, 1), a]); }
      else { tgt.push([c(5, t + 0.07), v(p)]); az.push([c(5, t + 0.07), a]); }
    });
    itemPos.forEach((p, k) => {
      const t = k / 8;
      const h = 0.028;
      const a = 360 + (k - 4) * 1.5;
      if (k === 0) { tgt.push([6, v(p)]); az.push([6, a]); } else { tgt.push([c(6, t - h), v(p)]); az.push([c(6, t - h), a]); }
      if (k === 8) { tgt.push([c(6, 1), v(p)]); az.push([c(6, 1), a]); } else { tgt.push([c(6, t + h), v(p)]); az.push([c(6, t + h), a]); }
    });
    tgt.push([7, [itemPos[8].x - 2, 2.0, ROW_Z]]);
    az.push([7, 372]);
    T.target = tgt;
    T.az = az;
    T.el = [[0, 7], [c(0, 1), 9], [1, 10], [c(1, 0.5), 21], [c(1, 1), 12], [2, 6], [c(2, 1), 7], [3.1, 26], [c(3, 1), 30], [4, 9], [c(4, 1), 13], [5, 3], [c(5, 1), 4], [6, 6], [c(6, 1), 7], [7, 15]];
    T.fitH = [[0, 2.75], [c(0, 1), 2.85], [1, 2.7], [c(1, 1), 2.5], [2, 2.6], [c(2, 1), 2.55], [3.1, 3.0], [c(3, 1), 3.0], [4, 2.45], [c(4, 1), 2.45], [5, 1.18], [c(5, 1), 1.18], [6, 1.38], [c(6, 1), 1.38], [7, 3.2]];
    T.fitW = [[0, 2.0], [c(0, 1), 2.0], [1, 1.95], [c(1, 1), 1.9], [2, 1.95], [c(2, 1), 1.95], [3.1, 2.15], [c(3, 1), 2.15], [4, 1.8], [c(4, 1), 1.8], [5, 0.98], [c(5, 1), 0.98], [6, 1.05], [c(6, 1), 1.05], [7, 2.4]];
    T.ox = [[0, 0], [c(0, 1), 0], [1, 0.16], [c(1, 1), 0.16], [2, 0.17], [c(2, 1), 0.17], [3.1, 0.16], [c(3, 1), 0.16], [4, -0.17], [c(4, 1), -0.17], [5, 0.19], [c(5, 1), 0.19], [6, 0.17], [c(6, 1), 0.17], [7, 0.1]];
    T.oy = [[0, 0.03], [c(0, 1), 0.03], [1, 0], [2, 0], [7, 0]];
    T.oyP = [[0, 0.06], [c(0, 1), 0.06], [1, 0.12], [c(1, 1), 0.12], [2, 0.17], [c(2, 1), 0.17], [3.1, 0.16], [c(3, 1), 0.16], [4, 0.15], [c(4, 1), 0.15], [5, 0.2], [c(5, 1), 0.2], [6, 0.2], [c(6, 1), 0.2], [7, 0.1]];
    // sculpture
    T.lift = [[0, 0], [2.92, 0], [3.1, 0.45], [c(3, 1), 0.45], [3.97, 0]];
    T.sink = [[5.84, 0], [6.04, 1]];
    T.flat = [[2.86, 0], [3.09, 1], [c(3, 1), 1], [3.98, 0]];
    T.explode = [[3.08, 0], [c(3, 0.35), 1], [c(3, 0.94), 1], [3.97, 0]];
    T.print = [[3.86, 1], [4.02, 0], [c(4, 0.06), 0], [c(4, 0.9), 1]];
    T.alive = [[0, 1], [2.9, 1], [3.08, 0.3], [c(4, 1), 0.3], [4.97, 1]];
    T.spinRate = [[0, 1], [2.95, 1], [3.1, 0.22], [c(3, 1), 0.22], [3.99, 0], [c(4, 1), 0], [5.05, 0.6]];
    T.form = [[0, 0], [c(0, 1), 0], [1, 1], [c(1, 1), 1], [2, 2], [c(2, 1), 2], [3, 3], [c(3, 1), 3], [4, 4], [c(4, 1), 4], [5, 5], [c(5, 1), 5], [6, 6]];
    // type
    T.iris = [[0, 1], [c(0, 0.55), 1], [c(0, 1), 0]];
    T.studyWord = [[1.86, 0], [2.02, 1], [c(2, 1), 1], [2.96, 0]];
    T.inside = [[3.02, 0], [3.2, 1], [c(3, 1), 1], [3.96, 0]];
    T.layers = [[3.98, 0], [4.12, 1], [c(4, 1), 1], [4.97, 0]];
    T.frieze = [[5.9, 0], [6.06, 1]];
    // sets
    sheetPos.forEach((_, k) => { T['sheet' + k] = [[4.84 + k * 0.025, 0], [5.0 + k * 0.03, 1], [c(5, 1) + 0.02, 1], [5.97, 0]]; });
    T.rise = [[5.86, 0], [6.04, 1]];
    // light and colour
    T.keyAz = [[0, -42], [c(0, 1), -42], [1, -42], [c(1, 1), -372], [2, -402]];
    T.keyEl = [[0, 44], [c(1, 0.5), 22], [2, 44], [5, 50], [6, 46]];
    T.sweep = [[0, -150], [1, -150], [c(1, 1), 570]];
    T.gelA = [[0, lin('#cdd1ff')], [c(0, 1), lin('#cdd1ff')], [1, lin('#c9dcff')], [c(1, 1), lin('#c9dcff')], [3, lin('#a9aeff')], [c(3, 1), lin('#a9aeff')], [4, lin('#d5e4ec')], [c(4, 1), lin('#d5e4ec')], [5, lin('#f1e3cf')], [c(5, 1), lin('#f1e3cf')], [6, lin('#d9e0f3')]];
    T.gelB = [[0, lin('#ffe0d2')], [c(0, 1), lin('#ffe0d2')], [1, lin('#ffe9cc')], [c(1, 1), lin('#ffe9cc')], [3, lin('#e2d9ff')], [c(3, 1), lin('#e2d9ff')], [4, lin('#eef1f4')], [c(4, 1), lin('#eef1f4')], [5, lin('#f6eee2')], [c(5, 1), lin('#f6eee2')], [6, lin('#f4e2d8')]];
    T.gelK = [[0, 0.8], [3, 0.8], [3.15, 0.95], [c(3, 1), 0.95], [4, 0.7], [6, 0.8]];
    T.studies = [[1.88, 0], [2.02, 1], [c(2, 1), 1], [2.97, 0]];
    T.exposure = [[0, 1], [3.06, 1], [3.2, 0.93], [c(3, 1), 0.93], [3.97, 1]];
    T.bloom = [[0, 0.3], [3.05, 0.3], [3.2, 0.55], [c(3, 1), 0.55], [3.97, 0.3], [5.9, 0.3], [6.05, 0.4]];
    // DOM helpers
    T.step = [];
    sheetPos.forEach((_, k) => { const t = k / 4; T.step.push([c(5, Math.max(0, t - 0.07)), k], [c(5, Math.min(1, t + 0.07)), k]); });
    T.reel = [];
    itemPos.forEach((_, k) => { const t = k / 8; T.reel.push([c(6, Math.max(0, t - 0.028)), k], [c(6, Math.min(1, t + 0.028)), k]); });
    tracks = T;
  }
  buildTracks();

  function evalTrack(keys, u, out) {
    if (!keys) return 0;
    let i = 0;
    if (u <= keys[0][0]) return keys[0][1];
    const n = keys.length;
    if (u >= keys[n - 1][0]) return keys[n - 1][1];
    for (i = 1; i < n; i++) if (u <= keys[i][0]) break;
    const [u0, v0] = keys[i - 1], [u1, v1, e] = keys[i];
    const t = (ease[e || 'io'])(clamp((u - u0) / (u1 - u0 || 1)));
    if (typeof v0 === 'number') return v0 + (v1 - v0) * t;
    const o = out || [];
    for (let j = 0; j < v0.length; j++) o[j] = v0[j] + (v1[j] - v0[j]) * t;
    return o;
  }
  const P = {};
  const outs = {};
  function evaluate(u) {
    for (const k in tracks) {
      const first = tracks[k][0][1];
      P[k] = evalTrack(tracks[k], u, typeof first === 'number' ? null : (outs[k] || (outs[k] = [])));
    }
    return P;
  }

  // ---------- Scroll mapping ----------
  let metrics = null;
  function measure() {
    const vh = innerHeight;
    const top = [], end = [];
    chapters.forEach(el => {
      const r = el.getBoundingClientRect();
      const t = r.top + scrollY;
      top.push(t);
      end.push(t + Math.max(1, el.offsetHeight - vh));
    });
    metrics = { top, end, vh };
  }
  function scrollToU(y) {
    if (!metrics) return 0;
    const { top, end, vh } = metrics;
    const n = top.length;
    if (reduced) {
      let i = 0;
      for (let k = 0; k < n; k++) if (top[k] <= y + vh * 0.5) i = k;
      return i + PIN * STILL_T[i];
    }
    for (let i = 0; i < n; i++) {
      if (y < top[i]) {
        if (i === 0) return 0;
        return i - 1 + PIN + (1 - PIN) * clamp((y - end[i - 1]) / Math.max(1, top[i] - end[i - 1]));
      }
      if (y <= end[i]) return i + PIN * clamp((y - top[i]) / Math.max(1, end[i] - top[i]));
    }
    return n - 1 + PIN + (1 - PIN) * clamp((y - end[n - 1]) / vh);
  }
  function uToScroll(u) {
    if (!metrics) return 0;
    const i = clamp(Math.floor(u), 0, CHAPTERS - 1);
    const t = clamp((u - i) / PIN);
    return metrics.top[i] + t * (metrics.end[i] - metrics.top[i]);
  }

  // ---------- Layout ----------
  let W = 1, H = 1, aspect = 1;
  const vfov = THREE.MathUtils.degToRad(30);
  const tanV = Math.tan(vfov / 2);
  function planeWidth(fitH, fitW, depth) {
    const h = Math.max(fitH, fitW / aspect);
    const dist = h / tanV;
    return 2 * (dist + depth) * tanV * aspect;
  }
  function planeHeight(fitH, fitW, depth) {
    const h = Math.max(fitH, fitW / aspect);
    return 2 * (h / tanV + depth) * tanV;
  }
  function fitWord(w, fitH, fitW, depth, frac, maxHFrac = 0.55) {
    const pw = planeWidth(fitH, fitW, depth) * frac;
    const ph = planeHeight(fitH, fitW, depth) * maxHFrac;
    if (pw / w.aspect > ph) w.setHeight(ph); else w.setWidth(pw);
  }
  function layout() {
    W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight);
    aspect = W / H;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); }
    camera.aspect = aspect;
    if (portrait() !== wasPortrait) { wasPortrait = portrait(); makeHeroWord(); }
    const P0 = portrait();
    fitWord(words.iris, 2.75, 2.0, 4.2, P0 ? 0.92 : 0.9, P0 ? 0.62 : 0.5);
    for (const k of STUDY_KEYS) fitWord(words[k], 2.6, 1.95, 4.2, P0 ? 0.92 : 0.8, 0.5);
    fitWord(words.inside, 3.0, 2.15, 4.8, P0 ? 0.9 : 0.55, 0.34);
    fitWord(words.layers, 2.45, 1.8, 4.4, P0 ? 0.9 : 0.58, 0.36);
    measure();
    dirty = true;
  }

  // ---------- Studies ----------
  const shape = { ...SHAPES[study] };
  let trans = null;
  const studyGelA = new THREE.Color(STUDY_GELS[study][0]), studyGelB = new THREE.Color(STUDY_GELS[study][1]);
  function applyStudy(k) {
    shellA.material = mats[k];
    shellB.material = matsB[k];
    study = k;
  }
  function setStudy(k, { instant = false } = {}) {
    if (!mats[k]) return;
    if ((trans ? trans.name : study) === k) return;
    if (instant || reduced) {
      Object.assign(shape, SHAPES[k]);
      applyStudy(k);
      trans = null;
      for (const s of STUDY_KEYS) words[s].fade = s === k ? 1 : 0;
      studyGelA.set(STUDY_GELS[k][0]); studyGelB.set(STUDY_GELS[k][1]);
      dirty = true;
      kick();
      return;
    }
    trans = { from: { ...shape }, to: SHAPES[k], name: k, start: performance.now(), swapped: false };
    kick();
  }

  // ---------- Pointer ----------
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false };
  const ndc = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
    pointer.active = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.x = 0; pointer.y = 0; pointer.active = false; });

  // ---------- Loop state ----------
  let u = 0, raf = 0, last = performance.now(), clock = 0, dirty = true, running = true, visible = true;
  let introStart = null;
  const INTRO = 2400;
  let lastAzEnv = NaN;
  const camT = new THREE.Vector3(), tmp = new THREE.Vector3(), right = new THREE.Vector3();
  const anchors = [
    { part: 'b', v: new THREE.Vector3() }, { part: 'diffuser', v: new THREE.Vector3() },
    { part: 'led', v: new THREE.Vector3() }, { part: 'spine', v: new THREE.Vector3() },
  ];
  const anchorOut = anchors.map(() => ({ x: 0, y: 0 }));
  const perf = { n: 0, sum: 0, checked: false };
  let envFrame = 0;

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduced) clock += dt;

    // scroll
    const target = scrollToU(scrollY);
    if (reduced && !dirty && target === u) return;
    if (reduced) u = target;
    else {
      const gap = Math.abs(target - u);
      u += (target - u) * damp(gap > 1.2 ? 9 : 5.5, dt);
      if (Math.abs(target - u) < 1e-4) u = target;
    }
    evaluate(u);

    // intro
    let ip = 1;
    if (!reduced) ip = introStart === null ? 0 : clamp((now - introStart) / INTRO);
    const ie = ease.out(ip);

    // studies chosen by scroll
    if (!reduced && u >= 2 && u <= c(2, 1)) {
      const idx = clamp(Math.floor(((u - 2) / PIN) * 4), 0, 3);
      const k = STUDY_KEYS[idx];
      if ((trans ? trans.name : study) !== k) onStudyScroll(k);
    }

    // material transition and the light sweep that hides it
    let sweepPulse = 0, sweepAz = P.sweep;
    if (trans) {
      const t = clamp((now - trans.start) / 1200);
      lerpShape(shape, trans.from, trans.to, ease.io(t));
      if (!trans.swapped && t >= 0.5) { applyStudy(trans.name); trans.swapped = true; }
      sweepPulse = Math.sin(Math.PI * t);
      sweepAz = -115 + 230 * ease.io(t);
      if (t >= 1) trans = null;
    }
    if (ip < 1) { sweepAz = -120 + 260 * ease.io(clamp(ip * 1.3)); sweepPulse = Math.max(sweepPulse, Math.sin(Math.PI * clamp(ip * 1.3)) * 0.6); }

    // pointer smoothing
    const pk = damp(reduced ? 60 : 3, dt);
    pointer.sx += ((reduced ? 0 : pointer.x) - pointer.sx) * pk;
    pointer.sy += ((reduced ? 0 : pointer.y) - pointer.sy) * pk;

    // ----- camera -----
    const tg = P.target;
    camT.set(tg[0], tg[1], tg[2]);
    const azD = P.az + pointer.sx * 3 - (1 - ie) * 26;
    const elD = P.el - pointer.sy * 2 + (1 - ie) * 14;
    const h = Math.max(P.fitH, P.fitW / aspect);
    const dist = (h / tanV) * (1 + (1 - ie) * 0.4);
    const a = THREE.MathUtils.degToRad(azD), e = THREE.MathUtils.degToRad(elD);
    camera.position.set(camT.x + Math.sin(a) * Math.cos(e) * dist, camT.y + Math.sin(e) * dist, camT.z + Math.cos(a) * Math.cos(e) * dist);
    if (camera.position.y < 0.4) camera.position.y = 0.4;
    camera.lookAt(camT);
    const isP = portrait();
    const ox = isP ? 0 : P.ox;
    const oy = isP ? P.oyP : P.oy;
    camera.setViewOffset(W, H, -ox * W, oy * H, W, H);
    camera.updateProjectionMatrix();

    // ----- sculpture -----
    const sink = P.sink;
    stageLift.position.y = -sink * 5.4;
    floorBlob.visible = sink < 0.5;
    floorBlob.material.opacity = 0.28 * (1 - sink);
    const sculptVisible = sink < 0.98;
    rig.visible = sculptVisible;
    contact.visible = sculptVisible;
    const alive = P.alive;
    const breath = reduced ? 1 : 1 + 0.07 * alive * Math.sin(clock * 0.85 + 0.6);
    const phi = reduced ? 0 : clock * 0.11 * alive;
    const bob = reduced ? 0 : Math.sin(clock * 0.85) * 0.05 * alive;
    if (sculptVisible) {
      const explode = P.explode, flat = P.flat, print = P.print;
      if (!reduced || dirty || trans) ring.build(shape, phi, breath);
      rig.position.set(0, C0.y + P.lift + bob - (1 - ie) * 0.9 - sink * 5.4, 0);
      rig.scale.setScalar((0.9 + 0.1 * ie) * (1 - 0.05 * sweepPulse * (trans ? 1 : 0)));
      tilt.rotation.y = pointer.sx * 0.32;
      tilt.rotation.x = pointer.sy * 0.18;
      spin.rotation.y += reduced ? 0 : dt * 0.22 * P.spinRate;
      if (reduced) spin.rotation.y = 0.3;
      turntable.rotation.y = spin.rotation.y;
      const q = tmpQ.copy(qStand).slerp(qFlat, flat);
      for (const o of orients) o.quaternion.copy(q);
      const layered = explode > 0.002;
      for (const n of ['diffuser', 'led', 'spine']) parts[n].holder.visible = layered;
      shellB.visible = layered;
      for (const n in LAYER_OFF) parts[n].holder.position.y = LAYER_OFF[n] * ease.io(explode);
      rig.updateMatrixWorld(true);
      // clipping
      if (layered) {
        planeA.normal.set(0, -1, 0); planeA.constant = parts.a.holder.getWorldPosition(tmp).y;
        planeB.normal.set(0, 1, 0); planeB.constant = -parts.b.holder.getWorldPosition(tmp).y;
      } else if (print < 0.999) {
        const yc = rig.position.y;
        const y = yc - 1.7 + print * 3.4;
        planeA.normal.set(0, -1, 0); planeA.constant = y;
        planeW.normal.set(0, 1, 0); planeW.constant = -y;
        head.position.set(0, y, 0);
      } else {
        planeA.constant = 1000;
      }
      const printing = !layered && print < 0.999;
      wire.visible = printing;
      if (printing) wireRing.build(shape, phi, breath);
      head.visible = printing;
      headMat.uniforms.uOpacity.value = printing ? Math.min(1, Math.min(print, 1 - print) * 12 + 0.25) : 0;
      headMat.uniforms.uTime.value = clock;
      contact.material.opacity = 0.34 * (1 - P.lift) * (1 - explode * 0.5) * ie;
    } else {
      head.visible = false;
    }

    // ----- type: the display words stand behind the subject, square to the camera -----
    {
      const a0 = THREE.MathUtils.degToRad(P.az);
      for (const key of BILLBOARDS) {
        const w = words[key];
        w.mesh.position.set(camT.x - Math.sin(a0) * w.depth, w.y, camT.z - Math.cos(a0) * w.depth);
        w.mesh.rotation.y = a0;
      }
    }
    const introType = clamp((ip - 0.3) / 0.55);
    words.iris.reveal = P.iris * (reduced ? 1 : introType);
    const shownStudy = trans ? (trans.swapped ? trans.name : study) : study;
    for (const k of STUDY_KEYS) {
      const w = words[k];
      const tgtFade = k === shownStudy ? 1 : 0;
      w.fade += (tgtFade - w.fade) * (reduced ? 1 : damp(tgtFade ? 3.2 : 7, dt));
      w.reveal = P.studyWord * w.fade;
    }
    words.inside.reveal = P.inside;
    words.layers.reveal = P.layers;
    frieze.forEach(w => { w.reveal = P.frieze; });

    // ----- sets -----
    sketches.update(sketchDrops(), clock, reduced);
    minis.update(P.rise, clock, reduced);

    // ----- samples -----
    let fa = Math.floor(P.form), fb = Math.min(6, fa + 1), ft = P.form - fa;
    if (ip < 1 && P.form < 0.01) { fa = 3; fb = 0; ft = ie; }
    let ray = null;
    if (pointer.active && !reduced) {
      ndc.set(pointer.sx, -pointer.sy);
      raycaster.setFromCamera(ndc, camera);
      ray = raycaster.ray;
    }
    props.update({ a: fa, b: fb, t: ft, time: clock, dt, ray, still: reduced, cam: camera.position });

    // ----- light and colour -----
    const ka = THREE.MathUtils.degToRad(P.keyAz + azD * 0.35), ke = THREE.MathUtils.degToRad(P.keyEl);
    key.target.position.copy(camT);
    key.position.set(camT.x + Math.sin(ka) * Math.cos(ke) * 16, camT.y + Math.sin(ke) * 16, camT.z + Math.cos(ka) * Math.cos(ke) * 16);
    key.intensity = (2.1 + sweepPulse * 0.9) * (0.75 + 0.25 * ie);
    rim.target.position.copy(camT);
    rim.position.set(camT.x - Math.sin(ka) * 10, camT.y + 6, camT.z - 12);
    tmpC.fromArray(P.gelA); tmpC2.fromArray(P.gelB);
    const sw = P.studies;
    if (!reduced) {
      const gk = damp(2.5, dt);
      studyGelA.lerp(tmpC3.set(STUDY_GELS[shownStudy][0]), gk);
      studyGelB.lerp(tmpC3.set(STUDY_GELS[shownStudy][1]), gk);
    } else {
      studyGelA.set(STUDY_GELS[study][0]); studyGelB.set(STUDY_GELS[study][1]);
    }
    gel.uGelA.value.copy(tmpC).lerp(studyGelA, sw);
    gel.uGelB.value.copy(tmpC2).lerp(studyGelB, sw);
    gel.uGelK.value = P.gelK;
    renderer.toneMappingExposure = P.exposure + sweepPulse * 0.06;
    if (bloom) bloom.strength = P.bloom + sweepPulse * 0.12;
    // reflections: the travelling strip
    const envAz = sweepAz;
    envFrame++;
    if (!small || envFrame % 3 === 0 || dirty) {
      if (env.update(envAz, 9 + sweepPulse * 6)) scene.environment = env.texture;
    }

    // ----- render -----
    if (composer) composer.render(); else renderer.render(scene, camera);
    dirty = false;

    // ----- report to the page -----
    if (P.explode > 0.01) {
      camera.updateMatrixWorld();
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      anchors.forEach((an, i) => {
        parts[an.part].holder.getWorldPosition(an.v);
        an.v.addScaledVector(right, -1.75);
        an.v.project(camera);
        anchorOut[i].x = (an.v.x * 0.5 + 0.5) * W;
        anchorOut[i].y = (-an.v.y * 0.5 + 0.5) * H;
      });
    }
    onFrame({
      u, intro: ip, explode: P.explode, anchors: anchorOut,
      print: P.print, step: P.step, reel: P.reel, study: shownStudy,
    });

    // adaptive resolution
    if (!reduced && ip >= 1 && !perf.checked) {
      perf.n++; perf.sum += dt;
      if (perf.n >= 90) {
        const avg = perf.sum / perf.n;
        perf.n = 0; perf.sum = 0;
        if (avg > 1 / 40 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); layout(); }
        else if (avg > 1 / 40 && composer) { composer = null; bloom = null; perf.checked = true; }
        else if (avg <= 1 / 50) perf.checked = true;
      }
    }

    if (running && visible && (!reduced || ip < 1)) raf = requestAnimationFrame(frame);
  }
  const tmpQ = new THREE.Quaternion();
  const tmpC = new THREE.Color(), tmpC2 = new THREE.Color(), tmpC3 = new THREE.Color();
  const drops = [0, 0, 0, 0, 0];
  function sketchDrops() { for (let k = 0; k < 5; k++) drops[k] = P['sheet' + k]; return drops; }

  function kick() {
    if (!raf && visible && running) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  // ---------- Compile everything before the curtain lifts ----------
  onProgress(0.6, 'Compiling materials');
  layout();
  evaluate(0);
  const rack = [];
  for (const k of STUDY_KEYS) {
    const m1 = new THREE.Mesh(ring.geo, mats[k]); m1.castShadow = true;
    const m2 = new THREE.Mesh(ring.geo, matsB[k]); m2.castShadow = true;
    m1.position.set(0, 3, 0); m2.position.set(0, 3, 0);
    rack.push(m1, m2);
    scene.add(m1, m2);
  }
  const hidden = [];
  scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } });
  for (const k in words) if (words[k].mesh) words[k].uniforms.uReveal.value = 1;
  try {
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
    else renderer.compile(scene, camera);
  } catch (e) { /* compile lazily instead */ }
  onProgress(0.9, 'First light');
  await tick();
  if (composer) composer.render(); else renderer.render(scene, camera);
  rack.forEach(m => scene.remove(m));
  hidden.forEach(o => { o.visible = false; });
  for (const k in words) if (words[k].mesh) words[k].uniforms.uReveal.value = 0;

  // first real frame
  u = scrollToU(scrollY);
  frame(performance.now());
  onProgress(1, 'Ready');

  // ---------- Lifecycle ----------
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) kick(); });
  addEventListener('scroll', () => { kick(); }, { passive: true });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); kick(); });
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(layout, 120); }).observe(stage);

  return {
    startIntro() { introStart = performance.now(); kick(); },
    setStudy,
    get study() { return study; },
    setRunning(v) { running = v; if (v) kick(); },
    layout() { measure(); dirty = true; kick(); },
    uToScroll,
    scrollForStudy(k) { const i = STUDY_KEYS.indexOf(k); return uToScroll(2 + PIN * ((i + 0.5) / 4)); },
    scrollForStep(n) { return uToScroll(c(5, n / 4)); },
    scrollForItem(n) { return uToScroll(c(6, n / 8)); },
    capture() {
      return new Promise(resolve => {
        if (composer) composer.render(); else renderer.render(scene, camera);
        canvasEl.toBlob(b => resolve(b), 'image/png');
      });
    },
  };
}
