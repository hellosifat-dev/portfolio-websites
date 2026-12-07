// Display type that lives inside the set: large serif words printed on cut-out
// planes. They are opaque (alpha-tested), so the glass refracts them, the sculpture
// casts shadows on them and the floating samples pass in front and behind.
// A wipe uniform lets each line rise out of an invisible slot.
import * as THREE from '../vendor/three.min.js';
import { canvas, texture } from './util.js';

const SERIF = '"Newsreader", "Iowan Old Style", Georgia, serif';

// lines: array of strings. Returns { canvas, lines } with the box of each line in UV space.
function paint(lines, { size = 360, italic = false, weight = 300, stroke = 0, tracking = -0.035, maxW = 4096 }) {
  const font = `${italic ? 'italic ' : ''}${weight} ${size}px ${SERIF}`;
  const probe = canvas(8, 8).getContext('2d');
  probe.font = font;
  if ('letterSpacing' in probe) probe.letterSpacing = `${tracking * size}px`;
  const widths = lines.map(l => probe.measureText(l).width);
  const lead = size * 0.9;
  const pad = Math.round(size * 0.12);
  let W = Math.ceil(Math.max(...widths) + pad * 2);
  let H = Math.ceil(lead * lines.length + size * 0.32 + pad * 2);
  const k = Math.min(1, maxW / W);
  const c = canvas(Math.ceil(W * k), Math.ceil(H * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  g.font = font;
  if ('letterSpacing' in g) g.letterSpacing = `${tracking * size}px`;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'center';
  const boxes = [];
  lines.forEach((l, i) => {
    const base = pad + size * 0.98 + i * lead;
    if (stroke) { g.lineWidth = stroke; g.strokeStyle = '#fff'; g.strokeText(l, W / 2, base); }
    else { g.fillStyle = '#fff'; g.fillText(l, W / 2, base); }
    // UV (0 at bottom): the slot each line rises out of
    const top = (base - size * 0.98) / H, bottom = (base + size * 0.26) / H;
    boxes.push([1 - bottom, 1 - top]);
  });
  return { canvas: c, aspect: W / H, boxes };
}

export function createWord(lines, opts = {}) {
  const { canvas: c, aspect, boxes } = paint(lines, opts);
  const map = texture(c);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  const uniforms = {
    uReveal: { value: 0 },
    uLines: { value: new THREE.Vector4(...[0, 1, 2, 3].map(i => (boxes[i] ? boxes[i][0] : 2))) },
    uLinesTop: { value: new THREE.Vector4(...[0, 1, 2, 3].map(i => (boxes[i] ? boxes[i][1] : 2))) },
    uCount: { value: lines.length },
  };
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(opts.color || '#16191d'),
    roughness: 0.82, metalness: 0,
    alphaMap: map, alphaTest: 0.5, alphaToCoverage: true,
    side: THREE.FrontSide,
  });
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vWordUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvWordUv = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uReveal; uniform vec4 uLines; uniform vec4 uLinesTop; uniform float uCount;
varying vec2 vWordUv;
float lineCut(float lo, float hi, float idx) {
  // each line rises from its own baseline slot, the first line first
  float t = clamp(uReveal * (1.0 + 0.35 * (uCount - 1.0)) - idx * 0.35, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  float h = hi - lo;
  // shift the sampling down so the glyphs appear to rise; cut below the slot
  return lo + h * (1.0 - t);
}`)
      .replace('#include <alphamap_fragment>', `
vec2 wuv = vWordUv;
float keep = 0.0;
for (int i = 0; i < 4; i++) {
  if (float(i) >= uCount) break;
  float lo = i == 0 ? uLines.x : i == 1 ? uLines.y : i == 2 ? uLines.z : uLines.w;
  float hi = i == 0 ? uLinesTop.x : i == 1 ? uLinesTop.y : i == 2 ? uLinesTop.z : uLinesTop.w;
  if (wuv.y >= lo - 0.02 && wuv.y <= hi + 0.02) {
    float shift = lineCut(lo, hi, float(i)) - lo;
    vec2 suv = vec2(wuv.x, wuv.y + shift);
    if (suv.y <= hi + 0.02) keep = texture2D(alphaMap, suv).a;
  }
}
diffuseColor.a *= keep;`);
  };
  mat.customProgramCacheKey = () => 'word';
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.userData.aspect = aspect;
  mesh.receiveShadow = true;
  mesh.visible = false;
  mesh.renderOrder = -1;
  const word = {
    mesh, aspect, uniforms,
    setWidth(w) { mesh.scale.set(w, w / aspect, 1); },
    setHeight(h) { mesh.scale.set(h * aspect, h, 1); },
    set reveal(v) { uniforms.uReveal.value = v; mesh.visible = v > 0.001; },
    get reveal() { return uniforms.uReveal.value; },
    dispose() { mesh.geometry.dispose(); mat.dispose(); map.dispose(); },
  };
  return word;
}
