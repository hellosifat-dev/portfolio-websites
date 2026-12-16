// The projector: a 35mm strip runs through a lit gate in front of a painted wall.
// Scroll pulls the strip; the camera moves into the frame in the light until it fills the screen.
import * as THREE from '../vendor/three.min.js';
import { clamp, lerp, smooth, easeIO, REDUCE, FINE } from './core.js';
import { room, gateMaps, enamel, wear, wash, screw } from './metal.js';

const FW = 1.6, FH = 1.2, PITCH = 1.32, SW = 2.16;      // frame width, height, frame pitch, film width
const HOP = 6;                                           // frames pulled between two films (one full loop of five, plus one)
export const PLAN = { hero: .35, travel: .95, hold: .6, exit: .7 };
export const total = n => PLAN.hero + n * (PLAN.travel + PLAN.hold) + PLAN.exit;

/** Side profile of the film path, top to bottom, as [y, z]. It is flat where it crosses the gate. */
const PROFILE = [[5.6, -1.1], [4.7, .5], [3.75, 1.5], [2.75, 1.25], [1.95, .35], [1.35, 0], [.7, 0], [0, 0], [-.7, 0], [-1.35, 0], [-1.95, .35], [-2.7, 1.2], [-3.55, 1.35], [-4.3, .5], [-5.4, -.9]];

function stripGeometry() {
  const curve = new THREE.CatmullRomCurve3(PROFILE.map(([y, z]) => new THREE.Vector3(0, y, z)), false, 'centripetal');
  const N = 420, pts = curve.getSpacedPoints(N), len = curve.getLength();
  let gate = 0, best = 9;
  pts.forEach((p, i) => { if (Math.abs(p.y) + Math.abs(p.z) < best) { best = Math.abs(p.y) + Math.abs(p.z); gate = i / N * len; } });
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
    const t = new THREE.Vector3().subVectors(b, a).normalize();
    const n = new THREE.Vector3(0, t.z, -t.y);
    const s = gate - i / N * len;                        // film coordinate: 0 at the gate, positive above it
    for (const x of [-SW / 2, -SW / 4, 0, SW / 4, SW / 2]) { pos.push(x, pts[i].y, pts[i].z); nor.push(n.x, n.y, n.z); uv.push(x, s); }
    if (i < N) for (let k = 0; k < 4; k++) { const q = i * 5 + k; idx.push(q, q + 5, q + 1, q + 1, q + 5, q + 6); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

const FILM_GLSL = `
uniform sampler2D f0,f1,f2,f3,f4,edge,worn; float rub,dust; uniform float off,lamp,full,tm,focus; uniform vec2 ar;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 pick(float i, vec2 u, vec2 dx, vec2 dy){
  if(i<.5) return textureGrad(f0,u,dx,dy).rgb; if(i<1.5) return textureGrad(f1,u,dx,dy).rgb;
  if(i<2.5) return textureGrad(f2,u,dx,dy).rgb; if(i<3.5) return textureGrad(f3,u,dx,dy).rgb; return textureGrad(f4,u,dx,dy).rgb; }
float rbox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float perf(vec2 uv){ float y=fract((uv.y+off*${PITCH.toFixed(3)})/${(PITCH / 4).toFixed(4)}-.0)-.5; y*=${(PITCH / 4).toFixed(4)};
  return rbox(vec2(abs(uv.x)-.955,y),vec2(.062,.086),.028); }
`;

export class Projector {
  constructor(canvas, films, { onReady } = {}) {
    this.canvas = canvas; this.films = films; this.p = 0; this.ptr = { x: 0, y: 0, cx: 0, cy: 0 }; this.idle = 0; this.idleT = 0; this.wallI = -1; this.lit = 1; this.q = 1; this.slow = 0;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.debug.checkShaderErrors = false;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(32, 1, .05, 60);

    this.sun = new THREE.DirectionalLight(0xfff1dc, 2.7);
    this.sun.position.set(5.5, 5.2, 7.5); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 26 });
    this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .02; this.sun.shadow.radius = 2.2;
    this.sky = new THREE.HemisphereLight(0xffffff, 0xffc7b0, 1.35);
    this.scene.add(this.sun, this.sky);

    const env = room(r);
    // Wall, painted lettering and a free-standing slab, like a courtyard in full sun
    const plaster = this.plaster();
    this.wallMat = new THREE.MeshStandardMaterial({ color: 0xe0217e, roughness: 1, map: wash(), bumpMap: plaster, bumpScale: 1.35 });
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), this.wallMat);
    this.wall.position.z = -1.7; this.wall.receiveShadow = true; this.scene.add(this.wall);
    this.textCanvas = document.createElement('canvas'); this.textCanvas.width = 2048; this.textCanvas.height = 1280;
    this.textTex = new THREE.CanvasTexture(this.textCanvas); this.textTex.colorSpace = THREE.SRGBColorSpace; this.textTex.anisotropy = 8;
    this.textMat = new THREE.MeshStandardMaterial({ map: this.textTex, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });
    this.text = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), this.textMat);
    this.text.position.z = -1.69; this.text.receiveShadow = true; this.scene.add(this.text);
    this.slabMat = new THREE.MeshStandardMaterial({ color: 0xf2a516, roughness: 1, bumpMap: plaster, bumpScale: .8 });
    this.slab = new THREE.Mesh(new THREE.BoxGeometry(.7, 20, 3.4), this.slabMat);
    this.slab.position.set(4.6, 0, -.6); this.slab.castShadow = this.slab.receiveShadow = true; this.scene.add(this.slab);

    // Film strip
    this.u = { off: { value: 0 }, lamp: { value: 1 }, full: { value: 0 }, tm: { value: 0 }, focus: { value: 0 }, edge: { value: this.edgeTexture() }, worn: { value: wear() }, ar: { value: new THREE.Vector2(1, 1) } };
    const blank = new THREE.DataTexture(new Uint8Array([60, 40, 50, 255]), 1, 1); blank.needsUpdate = true;
    for (let i = 0; i < 5; i++) this.u['f' + i] = { value: blank };
    this.filmMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .24, metalness: 0, envMap: env, envMapIntensity: .8 });
    this.filmMat.defines = { USE_UV: '' };
    const inject = sh => { Object.assign(sh.uniforms, this.u); sh.fragmentShader = sh.fragmentShader.replace('void main() {', FILM_GLSL + 'void main() {'); };
    this.filmMat.onBeforeCompile = sh => {
      inject(sh);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <map_fragment>', `
          vec2 q=vUv; float hole=perf(q); if(hole<0.) discard;
          float fy=q.y/${PITCH.toFixed(3)}+off; float id=floor(fy+.5); float loc=(fy-id)*${PITCH.toFixed(3)};
          vec2 w=vec2(sin(tm*9.1)+sin(tm*5.3),sin(tm*7.7)+sin(tm*3.1))*.0009*full;
          vec2 fuv=vec2(q.x/${FW.toFixed(2)}+.5,loc/${FH.toFixed(2)}+.5);
          float z=1.-.05*focus; vec2 suv=(fuv+w-.5)*z+.5;
          vec2 base=vec2(q.x/${FW.toFixed(2)},q.y/${FH.toFixed(2)});
          vec3 img=pick(mod(id,5.),clamp(suv,0.,1.),dFdx(base),dFdy(base));
          float fr=1.-smoothstep(-.004,.004,rbox(vec2(q.x,loc),vec2(${(FW / 2).toFixed(3)},${(FH / 2).toFixed(3)}),.035));
          vec3 mask=vec3(.80,.27,.07);
          vec3 neg=mask*pow(1.-.95*pow(img,vec3(.72)),vec3(1.5));
          vec4 ed=texture2D(edge,vec2(q.x/${SW.toFixed(2)}+.5,fract(fy/2.)));
          vec3 rim=mask*mix(1.,.28,ed.a);
          float gate=(1.-smoothstep(.60,.63,abs(q.y)))*(1.-smoothstep(.80,.815,abs(q.x)))*lamp;
          vec3 film=mix(rim,neg,fr);
          float g=(hash(q*431.+fract(tm*13.))-.5)*.075*full;
          vec3 lit=mix(vec3(.012,.008,.012),img+g*(.35+img),fr);
          lit*=1.+.018*sin(tm*31.)*full;
          vec4 wr=texture2D(worn,vec2(q.x/2.16+.5,fy*.5)); rub=wr.r; dust=wr.g;
          film=mix(film,film*1.25+vec3(.12,.1,.09),rub*.6); film=mix(film,vec3(.86,.8,.76),dust*.5);
          lit=mix(lit,vec3(1.,.97,.92)*max(.35,dot(lit,vec3(.4))*1.6),rub*.16*(1.-.6*full)); lit*=1.-dust*.5*(1.-.55*full);
          diffuseColor.rgb=film*(1.-gate);`)
        .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=lit*gate+film*.04*(1.-gate);`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(clamp(roughness+rub*.35+dust*.5,0.,1.),1.,gate);`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n reflectedLight.directSpecular*=1.-gate; reflectedLight.indirectSpecular*=1.-gate;`);
    };
    this.film = new THREE.Mesh(stripGeometry(), this.filmMat); this.film.castShadow = true; this.film.receiveShadow = false;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    depth.defines = { USE_UV: '' };
    depth.onBeforeCompile = sh => { inject(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'if(perf(vUv)<0.) discard;'); };
    this.film.customDepthMaterial = depth;
    this.scene.add(this.film);

    // Gate plate and sprockets
    this.metal = new THREE.MeshStandardMaterial({ color: 0xffffff, ...gateMaps(), roughness: .72, metalness: .82, envMap: env, envMapIntensity: 1.15 }); const steel = new THREE.MeshStandardMaterial({ color: 0xc9c6c2, roughness: .3, metalness: 1, envMap: env }), slot = new THREE.MeshStandardMaterial({ color: 0x0d090c, roughness: .9 });
    const plate = new THREE.Shape(); const pw = 1.32, ph = .98, R = .16;
    plate.moveTo(-pw + R, -ph); plate.lineTo(pw - R, -ph); plate.quadraticCurveTo(pw, -ph, pw, -ph + R); plate.lineTo(pw, ph - R); plate.quadraticCurveTo(pw, ph, pw - R, ph); plate.lineTo(-pw + R, ph); plate.quadraticCurveTo(-pw, ph, -pw, ph - R); plate.lineTo(-pw, -ph + R); plate.quadraticCurveTo(-pw, -ph, -pw + R, -ph);
    const win = new THREE.Path(); win.moveTo(-.84, -.64); win.lineTo(-.84, .64); win.lineTo(.84, .64); win.lineTo(.84, -.64); win.closePath(); plate.holes.push(win);
    this.plate = new THREE.Mesh(new THREE.ExtrudeGeometry(plate, { depth: .07, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), this.metal);
    this.plate.position.z = .03; this.plate.castShadow = this.plate.receiveShadow = true; this.scene.add(this.plate);
    // four screws, and a polished frame where the film rides
    [[-1.17, .83, .5], [1.17, .83, 2.1], [-1.17, -.83, 1.2], [1.17, -.83, -.3]].forEach(([x, y, a]) => { const s = screw(steel, slot, a); s.position.set(x, y, .118); s.traverse(o => { o.castShadow = o.receiveShadow = true; }); this.scene.add(s); });
    { const ring = new THREE.Shape(), b = (p, w, h) => { p.moveTo(-w, -h); p.lineTo(w, -h); p.lineTo(w, h); p.lineTo(-w, h); p.closePath(); return p; }; b(ring, .872, .672); ring.holes.push(b(new THREE.Path(), .828, .628)); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: .012, bevelSize: .006, bevelThickness: .007, bevelSegments: 2 }), steel); f.position.z = .112; f.castShadow = f.receiveShadow = true; this.scene.add(f); }
    this.rollers = [];
    this.rollMat = enamel({ color: 0xfff3f6, roughness: .62, clearcoat: .35, clearcoatRoughness: .35, envMap: env, envMapIntensity: .7 }, 2, 1);
    for (const s of [1, -1]) {
      const g = new THREE.Group();
      const drum = new THREE.CylinderGeometry(.36, .36, 2.5, 48); drum.rotateZ(Math.PI / 2);
      const cap = new THREE.LatheGeometry([[.1, .035], [.3, .035], [.33, .05], [.44, .05], [.465, .035], [.47, .015], [.47, -.03], [.45, -.05], [.1, -.05]].reverse().map(p => new THREE.Vector2(...p)), 48); cap.rotateZ(Math.PI / 2); const axle = new THREE.CylinderGeometry(.12, .13, .16, 24); axle.rotateZ(Math.PI / 2);
      const bolt = new THREE.BoxGeometry(.04, .5, .09);
      g.add(new THREE.Mesh(drum, this.rollMat));
      for (const x of [-1.28, 1.28]) {
        const c = new THREE.Mesh(cap, this.rollMat); c.position.x = x; if (x > 0) c.rotation.y = Math.PI; c.rotation.y += Math.PI; g.add(c); const ax = new THREE.Mesh(axle, steel); ax.position.x = x; g.add(ax);
        const b = new THREE.Mesh(bolt, slot); b.position.x = x + Math.sign(x) * .06; g.add(b);
      }
      const teeth = new THREE.InstancedMesh(new THREE.CylinderGeometry(.018, .046, .12, 4, 1).rotateY(Math.PI / 4), steel, 24), m = new THREE.Matrix4(), e = new THREE.Euler();
      for (let k = 0; k < 24; k++) { const a = (k % 12) / 12 * Math.PI * 2; e.set(a, 0, 0); m.makeRotationFromEuler(e); m.setPosition(k < 12 ? -.955 : .955, Math.cos(a) * .39, Math.sin(a) * .39); teeth.setMatrixAt(k, m); }
      g.add(teeth);
      g.traverse(o => { o.castShadow = true; o.receiveShadow = true; });
      g.position.set(0, s * 1.62, -.4); this.rollers.push(g); this.scene.add(g);
    }

    // Light leaving the gate
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } },
      vertexShader: 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 v; uniform float k; void main(){ float d=length(max(abs(v*vec2(7.,5.6))-vec2(.8,.6),0.)); gl_FragColor=vec4(vec3(1.,.86,.72)*exp(-d*2.1)*.42*k,1.); }' }));
    this.glow.position.z = -.25; this.scene.add(this.glow);

    this.resize();
    const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas);
    if (FINE) addEventListener('pointermove', e => { this.ptr.x = e.clientX / innerWidth - .5; this.ptr.y = e.clientY / innerHeight - .5; }, { passive: true });

    const loader = new THREE.TextureLoader();
    this.ready = Promise.all([
      ...films.map((f, i) => new Promise(res => loader.load(f.frame, t => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy(); this.u['f' + i].value = t; r.initTexture(t); res();
      }, undefined, res))),
      document.fonts.load('900 200px "Darker Grotesque"').catch(() => {}),
    ]).then(() => { this.setWall(0, true); this.render(0); onReady && onReady(); });
  }

  plaster() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { const l = rnd() > .5 ? 255 : 0; x.strokeStyle = `rgba(${l},${l},${l},${.03 + rnd() * .05})`; x.lineWidth = 1 + rnd() * 5; x.beginPath(); const a = rnd() * 512, b = rnd() * 512, t = rnd() * 6.3, L = 10 + rnd() * 50; x.arc(a, b, L, t, t + .9); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 5.4); return t;
  }

  edgeTexture() {
    const c = document.createElement('canvas'); c.width = 432; c.height = 528; const x = c.getContext('2d');
    x.fillStyle = '#000'; x.font = '700 15px "Hanken Grotesk", sans-serif'; x.textBaseline = 'middle';
    const put = (px, txt, y) => { x.save(); x.translate(px, y); x.rotate(-Math.PI / 2); x.fillText(txt, 0, 0); x.restore(); };
    put(40, 'RIVAS 5219', 250); put(40, '14A', 480); put(394, 'SAFETY FILM', 300); put(394, '15', 490);
    for (let i = 0; i < 26; i++) if ((i * 7919) % 5 > 1) x.fillRect(388, 20 + i * 5, 12, 3);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
  }

  /** Paint the wall for film i. i = 0 carries the director's own name. */
  setWall(i, force) {
    if (this.wallI === i && !force) return; this.wallI = i;
    const n = this.films.length, f = this.films[Math.min(i, n - 1)], last = i >= n;
    const wall = last ? '#fff1f4' : f.wall, slab = last ? '#e0217e' : f.slab;
    this.wallMat.color.set(wall); this.slabMat.color.set(slab);
    this.rollMat.color.set(last ? '#f2a516' : f.roll);
    const c = this.textCanvas, x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = last ? '#e0217e' : f.paint; x.textBaseline = 'alphabetic';
    const lines = i === 0 ? ['Mateo', 'Rivas'] : last ? ['Fin,', 'for now'] : f.lines;
    let size = 900; x.font = `900 ${size}px "Darker Grotesque", sans-serif`;
    const w = Math.max(...lines.map(l => x.measureText(l).width));
    size = Math.min(size * 2000 / w, 1190 / lines.length / .62); x.font = `900 ${size}px "Darker Grotesque", sans-serif`;
    if ('letterSpacing' in x) x.letterSpacing = `${-size * .03}px`;
    const lh = size * .62;
    lines.forEach((l, k) => x.fillText(l, 10, 640 + lh * (k + 1 - lines.length / 2) - size * .06));
    this.inkW = Math.max(...lines.map(l => x.measureText(l).width));
    this.textTex.needsUpdate = true; this.placed = '';
  }

  resize() {
    const el = this.canvas, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    this.w = w; this.h = h;
    this.r.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 1.5 : 1.75) * this.q); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    const a = w / h, tan = Math.tan(this.cam.fov * Math.PI / 360);
    this.fullZ = Math.min(FW * .985 / a, FH * .985) / 2 / tan;       // distance where the frame covers the screen
    this.tall = a < .8;
  }

  /** Camera position and target for each resting view. */
  view(i) {
    const v = this.tall
      ? [[-.9, -.75, 11.4, 0, -1.2], [1.5, .6, 11, 0, -.1], [-1.8, -.4, 11, 0, 0], [1.3, -.6, 11, 0, .1], [-1.5, .5, 11, 0, 0], [0, 0, 12, 0, 0]]
      : [[-3.3, .35, 8.1, -1.62, 0], [-4.2, -1.3, 7.2, -1.5, 0], [-2.2, 1.6, 7.8, -1.6, .1], [-4.6, .6, 7, -1.5, 0], [-2.9, -1.5, 7.6, -1.6, -.05], [-3.0, 0, 9, -1.4, 0]];
    return v[Math.min(i, v.length - 1)];
  }

  /** Fit the lettering between the left margin and the strip, as seen from this film's resting view. */
  placeText(i, V) {
    if (this.placed === i + '/' + this.w + '/' + this.h) return; this.placed = i + '/' + this.w + '/' + this.h;
    const c = this.probe || (this.probe = this.cam.clone()); c.aspect = this.cam.aspect; c.updateProjectionMatrix();
    c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], 0); c.updateMatrixWorld(true);
    const hit = (x, y) => { const p = new THREE.Vector3(x, y, .5).unproject(c).sub(c.position); return p.multiplyScalar((-1.69 - c.position.z) / p.z).add(c.position); };
    const m = this.tall ? .9 : .925, a = hit(-m, this.tall ? .5 : .12), b = hit(this.tall ? m : i ? .02 : .09, this.tall ? .5 : .12), full = (b.x - a.x) * 2048 / this.inkW;
    // short windows: keep the name clear of the copy below it
    const room = this.h - (this.h <= 720 ? 330 : 400), fit = !i && !this.tall ? Math.min(1, room / .52 / (this.w * .507)) : 1, w = full * fit;
    this.text.scale.setScalar(w / 8); this.text.position.set(a.x + w / 2 - w * .004, this.tall ? hit(0, .52).y : fit < 1 ? hit(0, 1 - 2 * (92 + room / 2) / this.h).y : a.y, -1.69);
    this.slab.position.x = hit(.9, 0).x * .8 + .35;
  }

  /** progress in "plan units"; see PLAN */
  layout(u) {
    const n = this.films.length, { hero, travel, hold } = PLAN, seg = travel + hold;
    const x = u - hero;
    if (x <= 0) return { i: 0, t: 0, h: 0 };
    const i = Math.min(Math.floor(x / seg), n), r = x - i * seg;
    if (i === n) return { i: n, t: clamp(r / PLAN.exit), h: 0 };
    return { i, t: clamp(r / travel), h: clamp((r - travel) / hold) };
  }

  strike(done) { this.strikeAt = performance.now(); this.onlit = done; }

  render(now = performance.now(), u = this.p) {
    const { i, t, h } = this.layout(u), n = this.films.length, P = this.ptr;
    const tm = now / 1000;
    // the strip: an intermittent pull, the way a claw moves film
    const pull = clamp((t - .06) / .7), target = easeIO(pull) * (HOP), k = Math.floor(target);
    const claw = REDUCE ? target : k + smooth(.12, .88, target - k);
    // film 0 starts five frames back so that the hero shows the same loop
    let off = i * HOP - HOP + (i === n ? clamp(t * 1.2) * 3.0 : claw);
    // in the hero the projector keeps running on its own
    if (!REDUCE) {
      const dt = Math.min(.05, tm - (this.last || tm));
      if (i === 0 && t < .02 && !this.hold) this.idleT += dt * .62; else this.idleT = Math.ceil(this.idleT / 5 - .001) * 5;
      const d = this.idleT - this.idle; this.idle += d * Math.min(1, dt * 5);
      if (Math.abs(d) < .002) this.idle = this.idleT;
      if (this.idle >= 5 && this.idle === this.idleT) { this.idle -= 5; this.idleT -= 5; }
    }
    const raw = tm - (this.last || tm); this.last = tm;
    if (raw > 0 && raw < .12) { this.slow += ((raw > .024 ? 1 : 0) - this.slow) * .03; if (this.slow > .6 && this.q > .6) { this.q -= .15; this.slow = 0; this.resize(); } }
    // the lamp strikes: a few failed flickers, then the wall is in full sun and the film runs up to speed
    let lit = 1, run = 0; if (this.strikeAt) { const s = (now - this.strikeAt) / 1150; if (s >= 1) { this.strikeAt = 0; this.onlit && this.onlit(); } else { const g = Math.max(0, s); lit = g < .34 ? [0, .55, .08, .8, .2, .9][Math.floor(g / .0567)] ?? 1 : 1; this.lit = smooth(.3, .95, g); run = -5 * Math.pow(1 - smooth(.1, 1, g), 2); } } if (!this.strikeAt) this.lit = 1;
    const fl = Math.floor(this.idle), idle = fl + smooth(.6, 1, this.idle - fl);
    off += idle;
    // frames run 0..4 downwards; film i sits in the gate at off = i * HOP
    off += run; this.u.off.value = off + 600; this.u.tm.value = tm % 50;
    this.rollers.forEach(g => { g.rotation.x = off * PITCH / .4; });

    // wall colours change only while a frame covers the whole screen
    this.setWall(h > .5 ? i + 1 : i);

    const V = this.view(i), zoomIn = i === n ? 0 : easeIO(clamp((t - .62) / .38)), zoomOut = i === 0 ? 0 : 1 - easeIO(clamp(t / .42));
    const z = Math.max(zoomIn, zoomOut, h > 0 ? 1 : 0);
    if (this.r.domElement.dataset.full !== String(z > .98)) this.r.domElement.dataset.full = z > .98;
    P.cx += (P.x - P.cx) * .06; P.cy += (P.y - P.cy) * .06;
    const px = REDUCE ? 0 : P.cx, py = REDUCE ? 0 : P.cy, q = 1 - z;
    const fz = this.fullZ * (1 - .04 * (h || (zoomOut ? 1 : 0)) * (i === 0 && !h ? 0 : 1));
    // move in on an arc: straighten first, then approach on a log scale so that speed feels constant
    const turn = smooth(0, .8, z), dist = Math.exp(lerp(Math.log(V[2]), Math.log(fz), z));
    this.cam.position.set(lerp(V[0], 0, turn) * Math.min(1, dist / V[2] * 1.2) + px * 1.1 * q, lerp(V[1], 0, turn) * Math.min(1, dist / V[2] * 1.2) - py * .8 * q, dist);
    this.cam.lookAt(lerp(V[3], 0, turn), lerp(V[4], 0, turn), 0);
    // lettering sits left of the strip
    this.placeText(i, V);
    this.u.full.value = smooth(.6, 1, z); this.u.focus.value = h + (zoomOut && i ? zoomOut : 0) * 0;
    this.u.lamp.value = lit; this.glow.material.uniforms.k.value = (1 - z) * lit * (1 + (1 - this.lit) * 1.6); this.sun.intensity = 2.7 * this.lit; this.sky.intensity = .1 + 1.25 * this.lit;
    this.sun.position.x = 5.5 + px * 3; this.sun.position.y = 5.2 - py * 2;
    this.slab.visible = !this.tall;
    this.r.render(this.scene, this.cam);
    return { i, t, h, z };
  }
}
