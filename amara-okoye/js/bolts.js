// Eight bolts of cloth on a rack. Pull one down by its tag: it unrolls, folds, and piles up on the floor.
import { $, $$, clamp, REDUCE, onFrame, onScreen, kick, store } from './core.js';
import { THREE, makeRenderer, SMALL } from './cloth.js';
import { FABRICS, paint } from './fabrics.js';

const HEAD = `uniform float uX, uW, uL, uD, uTop, uSway, uT, uSeed, uStiff; uniform vec3 uP; varying vec2 vC; varying vec3 vN; varying float vS, vDeep;`;
const VERT = HEAD + ` uniform vec2 uOff;
void main() { float u = uv.x, s = (1. - uv.y) * uL, hang = min(s, uD), a = mix(15., 7., uStiff) * smoothstep(0., 190., s), F = mix(6., 3.5, uStiff), ph = u * F * 6.2832 + uSeed + sin(s * .0065 + uT * .55 + uSeed) * .8;
  float w = sin(ph) + .35 * sin(ph * 1.9 + 1.3 + s * .004), z = a * w, dx = a * (cos(ph) + .66 * cos(ph * 1.9 + 1.3)) * F * 6.2832 / uW, k = hang / max(uD, 1.);
  vec2 p = vec2(uX + (u - .5) * uW * (1. - .06 * smoothstep(0., 260., s)) + z * .22, uTop - hang); p.x += uSway * k * k; p.y += abs(uSway) * k * k * .12;
  vec2 d = p - uP.xy; float b = exp(-dot(d, d) / 9000.) * uP.z * smoothstep(0., 120., s); p.x += b * sign(d.x + .01) * 9.; dx += -d.x * b * .02;
  float o = max(0., s - uD), q = o / 46., t = abs(fract(q) - .5) * 2.; if (o > 0.) { p.y += 6. + min(q, 9.) * 5. - t * 15. + w * 2.5; p.x += (u - .5) * (12. + 9. * min(q, 7.)) + sin(q * 4. + uSeed) * 6.; }
  vC = vec2(u * uW, uL - s); vN = normalize(vec3(-dx, o > 0. ? (fract(q) < .5 ? .8 : -.5) : .06, 1.)); vS = s; vDeep = w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p + uOff, position.z, 1.); }`;
const FRAG = HEAD + ` uniform sampler2D uMap, uHoles; uniform float uLace, uShine, uTile, uFlat; uniform vec3 uBack;
void main() { if (uFlat > 0.) { gl_FragColor = vec4(.14, .063, .227, uFlat); return; }
  vec2 c = vC / uTile; vec3 k = texture2D(uMap, c).rgb; if (uLace > 0.) k = mix(uBack, k, smoothstep(.3, .6, texture2D(uHoles, c).r));
  vec3 n = normalize(vN), l = normalize(vec3(-.55, .35, .8)); float f = clamp(dot(n, l), 0., 1.), sp = pow(clamp(dot(reflect(-l, n), vec3(0., 0., 1.)), 0., 1.), 14.);
  k *= .5 + .62 * f + .07 * vDeep; k *= .72 + .28 * smoothstep(0., 46., vS); k += sp * uShine; gl_FragColor = vec4(k, 1.); }`;
const ROLL = `uniform float uX, uW, uR, uTop; varying vec2 vC; varying float vY; void main() { vY = uv.y * 2. - 1.; vC = vec2(uv.x * uW, asin(vY) * uR); gl_Position = projectionMatrix * modelViewMatrix * vec4(uX + (uv.x - .5) * uW, uTop + vY * uR, position.z, 1.); }`;
const ROLLF = `uniform sampler2D uMap, uHoles; uniform float uLace, uTile, uL, uR, uShine; uniform vec3 uBack; varying vec2 vC; varying float vY;
void main() { float a = asin(clamp(vY, -1., 1.)); vec2 c = vec2(vC.x, uL + a * uR) / uTile; vec3 k = texture2D(uMap, c).rgb; if (uLace > 0.) k = mix(uBack, k, smoothstep(.3, .6, texture2D(uHoles, c).r)); float l = clamp(cos(a - .5), 0., 1.); gl_FragColor = vec4(k * (.34 + .78 * l) + pow(l, 18.) * uShine, 1.); }`;
const PLAIN = `uniform vec3 uC; varying vec2 vUv; void main() { gl_FragColor = vec4(uC * (.62 + .5 * sin(vUv.y * 3.14)), 1.); }`;

export function bolts(el, say) {
  const n = FABRICS.length; el.classList.add('rack');
  el.innerHTML = `<canvas class="rack-gl" aria-hidden="true"></canvas>${FABRICS.map((f, i) => `<button type="button" class="bolt-tag" data-i="${i}" aria-pressed="false"><b>${f.name}</b><span>${f.from}</span></button>`).join('')}`;
  const c = $('canvas', el), tags = $$('.bolt-tag', el), v = makeRenderer(c), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10), geo = new THREE.PlaneGeometry(1, 1, SMALL ? 30 : 44, SMALL ? 70 : 110), q1 = new THREE.PlaneGeometry(1, 1);
  const uni = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, { value: x }])), tex = cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }, blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;
  const add = (g, vs, fs, u, z) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, transparent: true, depthTest: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = z; scene.add(m); return m; };
  const rod = add(q1, 'uniform vec4 uBox; varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(uBox.xy + uv * uBox.zw, 0., 1.); }', PLAIN, uni({ uBox: new THREE.Vector4(), uC: new THREE.Color('#b98a45') }), 2);
  const B = FABRICS.map((f, i) => {
    const s = uni({ uX: 0, uW: 1, uL: 0, uD: 1, uTop: 0, uSway: 0, uT: 0, uSeed: i * 2.1, uStiff: f.stiff, uP: new THREE.Vector3(), uOff: new THREE.Vector2(), uMap: blank, uHoles: blank, uLace: 0, uShine: f.sheen * .22 + (f.id === 'silk' ? .2 : 0), uTile: 1, uFlat: 0, uBack: new THREE.Vector3(.5, .4, .55), uR: 30 });
    return { f, i, u: s, shade: add(geo, VERT, FRAG, { ...s, uOff: { value: new THREE.Vector2(20, -16) }, uFlat: { value: .2 } }, 1), cloth: add(geo, VERT, FRAG, s, 4), roll: add(q1, ROLL, ROLLF, s, 5), L: 0, v: 0, to: null, sway: 0, sv: 0, x: 0 };
  });
  let W = 0, H = 0, cw = 0, top = 0, D = 0, max = 0, ox = 0, ov = 0, seen = false, dyed = false, hold = null, pan = null, last = 0, T = 0, lit = -1; const P = { x: -999, y: -999, z: 0, lx: 0 };
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; cw = W < 820 ? W * .46 : W / n; top = W < 820 ? 64 : 78; D = H - top - 34; max = D + 520; v.setPixelRatio(devicePixelRatio); v.setSize(W, H); cam.right = W; cam.bottom = -H; cam.updateProjectionMatrix(); kick(); };
  size(); new ResizeObserver(size).observe(el);
  function dye() { dyed = true; let i = 0; const one = () => { const b = B[i], p = paint(b.f.id, 0); b.u.uMap.value = b.tm || tex(p.map); if (p.holes) { b.u.uHoles.value = b.th || tex(p.holes); b.u.uLace.value = 1; const k = new THREE.Color(b.f.colours[0][3]).convertLinearToSRGB(); b.u.uBack.value.set(k.r * .62, k.g * .5, k.b * .62); } b.dyed = true; b.to = D * (.34 + .2 * Math.abs(Math.sin(i * 2.4))); kick(); if (++i < n) setTimeout(one, REDUCE ? 0 : 90); }; one(); }
  // the cloths are woven in quiet moments before the rack comes into view, so arriving costs nothing
  { const idle = window.requestIdleCallback || (f => setTimeout(f, 120)); let k = 0; const next = () => { if (k < n) { const b = B[k++], p = paint(b.f.id, 0); b.tm = tex(p.map); b.th = p.holes && tex(p.holes); v.upload([b.tm, b.th]); idle(next, { timeout: 900 }); } }; idle(next, { timeout: 900 }); } // painted, and sent to the graphics card, which is when a canvas is really drawn
  v.warm(scene, cam, () => new Promise(r => setTimeout(r, 30))); // and the shader is built off the main thread
  onScreen(el, s => { seen = s; if (s && !dyed) dye(); kick(); }, '4% 0px');
  const metres = b => b.L / 200, tell = b => { store.set('cloth', b.f.id); dispatchEvent(new CustomEvent('cloth', { detail: b.f.id })); const m = metres(b); say.innerHTML = `<span>${b.f.name} from ${b.f.from}. ${m.toFixed(1)} metres, $${Math.round(m * b.f.price)}.</span> <a class="btn" href="fabrics.html#${b.f.id}">Feel this cloth</a>`; };
  const pull = (b, L) => { b.to = L; b.v = 0; lit = b.i; tags.forEach((t, i) => t.setAttribute('aria-pressed', i === b.i && L > 60)); kick(); };
  const local = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const start = (e, b) => { const [x, y] = local(e); hold = { b, x, y, oy: b.L - y, moved: 0, t: performance.now() }; b.to = null; b.v = 0; el.classList.add('drag'); kick(); };
  tags.forEach((t, i) => { t.addEventListener('pointerdown', e => { if (e.button) return; start(e, B[i]); }); t.addEventListener('click', e => { if (e.detail && t.dataset.drag) { delete t.dataset.drag; return; } const b = B[i]; pull(b, b.L > D * .8 ? 46 : Math.min(max, b.L + D * .42)); b.told = false; }); t.addEventListener('keydown', e => { const d = { ArrowDown: 90, ArrowUp: -90 }[e.key]; if (d) { e.preventDefault(); pull(B[i], clamp((B[i].to ?? B[i].L) + d, 46, max)); B[i].told = false; } }); t.addEventListener('focus', () => { if (W < 820) { ox = clamp(-(i * cw - W * .27), W - n * cw, 0); kick(); } }); });
  c.addEventListener('pointerdown', e => { if (e.button) return; const [x, y] = local(e); if (e.pointerType === 'mouse') { const b = B.find(b => Math.abs(b.x - x) < cw * .46 && y < top + Math.min(b.L, D) + 20); if (b) start(e, b); } else pan = { x, v: 0 }; });
  addEventListener('pointermove', e => { const [x, y] = local(e); if (hold) { const { b } = hold, dy = y + hold.oy - b.L, now = performance.now(); hold.moved += Math.abs(x - hold.x) + Math.abs(y - hold.y); b.v = b.v * .6 + (dy / Math.max(.008, (now - hold.t) / 1000)) * .4; hold.t = now; b.L = clamp(b.L + dy, 46, max); b.sv += (x - hold.x) * 9; hold.x = x; hold.y = y; } else if (pan) { pan.v = pan.v * .5 + (x - pan.x) * .5; ox = clamp(ox + x - pan.x, W - n * cw, 0); pan.x = x; } else if (e.pointerType === 'mouse' && seen) { const d = x - P.lx; for (const b of B) if (Math.abs(b.x - x) < cw * .5 && y > top && y < top + Math.min(b.L, D)) b.sv += clamp(d, -40, 40) * 1.6; } P.lx = x; P.x = x; P.y = y; P.z = y > 0 && y < H ? 1 : 0; if (seen) kick(); });
  const up = () => { if (hold) { const { b, moved } = hold; if (performance.now() - hold.t > 110) b.v = 0; hold = null; el.classList.remove('drag'); if (moved > 8) { tags[b.i].dataset.drag = 1; setTimeout(() => delete tags[b.i].dataset.drag, 60); lit = b.i; tags.forEach((t, i) => t.setAttribute('aria-pressed', i === b.i)); b.told = false; } } if (pan) { ov = pan.v; pan = null; } kick(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  onFrame(now => {
    const dt = clamp((now - last) / 1000, .004, .04); last = now; if (!seen || !W || !dyed) return false; T += dt; let busy = !!hold || !!pan; P.z *= .97; if (!pan && Math.abs(ov) > .2) { ox = clamp(ox + ov, W - n * cw, 0); ov *= .94; busy = true; }
    for (const b of B) {
      if (b.to !== null) { if (REDUCE) { b.L = b.to; b.to = null; b.v = 0; } else { b.v += ((b.to - b.L) * 46 - b.v * 8.5) * dt; b.L += b.v * dt; if (Math.abs(b.to - b.L) < .5 && Math.abs(b.v) < 4) { b.L = b.to; b.to = null; b.v = 0; } } busy = true; }
      else if (hold?.b !== b && Math.abs(b.v) > 6) { b.L += b.v * dt; b.v *= Math.exp(-dt * 2.4); if (b.L < 46 || b.L > max) { b.L = clamp(b.L, 46, max); b.v *= -.15; } busy = true; }
      else if (b.told === false && hold?.b !== b) { b.told = true; tell(b); }
      b.sv += (-26 * b.sway - 1.9 * b.sv) * dt; b.sway = clamp(b.sway + b.sv * dt, -cw * .9, cw * .9); if (Math.abs(b.sv) > 1 || Math.abs(b.sway) > .5) busy = true;
      const u = b.u, shut = b.dyed ? 1 : 0; b.x = ox + (b.i + .5) * cw; b.roll.visible = b.cloth.visible = b.shade.visible = !!shut && b.x > -cw && b.x < W + cw; u.uX.value = b.x; u.uW.value = cw * .86; u.uL.value = b.L; u.uD.value = D; u.uTop.value = -top; u.uSway.value = REDUCE ? 0 : b.sway; u.uT.value = REDUCE ? 0 : T; u.uP.value.set(P.x, -P.y, REDUCE ? 0 : P.z); u.uR.value = 16 + 24 * Math.sqrt(1 - b.L / (max + 260)); u.uTile.value = W < 820 ? 230 : Math.max(250, cw * 1.35);
      tags[b.i].style.transform = `translate(${b.x + (REDUCE ? 0 : b.sway) * Math.min(1, b.L / D)}px, ${top + Math.min(b.L, D - (b.L > D ? 44 : 0))}px) translate(-50%, -62%) rotate(${clamp(b.sway * .05, -9, 9)}deg)`; tags[b.i].style.visibility = b.x > -cw && b.x < W + cw ? '' : 'hidden';
    }
    rod.material.uniforms.uBox.value.set(0, -top - 5, W, 10); v.render(scene, cam); return busy || !REDUCE;
  });
}
