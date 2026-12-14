// The rail: dress forms on wheels, chained together. Push one and it rolls into the next, the skirts swing behind.
// Tap one and the photograph is swapped for the real thing: simulated cloth you can turn round.
import { $, $$, esc, clamp, REDUCE, onFrame, onScreen, kick } from './core.js';
import { THREE, makeRenderer, SMALL } from './cloth.js';
import { collection, estimate, money } from './data.js';
import { LENGTHS } from './names.js';

const VERT = `uniform vec2 uAt, uSize; uniform float uLean, uHem, uWaist, uT; varying vec2 vUv;
void main() { vUv = uv; float s = clamp((1. - uv.y - uWaist) / (uHem - uWaist), 0., 1.), tail = 1. - smoothstep(uHem, uHem + .035, 1. - uv.y), f = s * s * tail;
  vec2 p = uAt + (uv - vec2(.5, 0.)) * uSize; p.x += f * uLean * (1. + .12 * sin(uv.x * 9. + uT * 5.)); p.y += f * abs(uLean) * .16 * sin(uv.x * 6.3 + uT * 3.); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, position.z, 1.); }`;
const FRAG = `uniform sampler2D uMap; uniform float uShow; varying vec2 vUv; void main() { vec4 c = texture2D(uMap, vUv); gl_FragColor = vec4(c.rgb, c.a * uShow * smoothstep(0., .1, vUv.x) * (1. - smoothstep(.9, 1., vUv.x))); if (gl_FragColor.a < .004) discard; }`;

// The photographs and the live form share this framing, so one can replace the other
export const ZOOM = 1;
const FEET = .5 - 2.2 * ZOOM / 4.86;
export function rail(el, looks, { title = true } = {}) {
  const n = looks.length;
  el.classList.add('live-rail'); el.innerHTML = `${title ? '<p class="rail-name" aria-hidden="true"></p>' : ''}<canvas class="rail-gl" aria-hidden="true"></canvas><canvas class="form rail-form" aria-hidden="true" hidden></canvas><ul class="rail-tags">${looks.map(l => `<li><a href="look.html?id=${l.id}" draggable="false"><b>${esc(l.name)}</b> <span>${money(estimate(l.spec).total)}</span></a></li>`).join('')}</ul><div class="rail-do"><button type="button" class="btn rail-b" data-d="-1" aria-label="Previous look">‹</button><button type="button" class="btn" data-turn>Turn it round</button><button type="button" class="btn rail-b" data-d="1" aria-label="Next look">›</button></div>`;
  const c = $('.rail-gl', el), liveC = $('.rail-form', el), tags = $$('.rail-tags li', el), name = $('.rail-name', el), v = makeRenderer(c), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10), geo = new THREE.PlaneGeometry(1, 1, 8, 26);
  const x = new Float32Array(n), vel = new Float32Array(n), pre = new Float32Array(n), old = new Float32Array(n), lean = new Float32Array(n), lv = new Float32Array(n);
  let W = 0, Hh = 0, h = 0, floor = 0, G = 0, M = 0, seen = false, ready = false, entered = false, grab = -1, off = 0, px = 0, goal = -1, at = -1, last = 0, T = 0, form = null, live = -1, shown = false, moved = 0;
  const figs = looks.map((l, i) => { const s = l.spec, cape = s.top !== 'dress', up = cm => 1 - FEET - cm * .026 * ZOOM / 4.86, hem = up(s.top === 'boubou' ? 2 : LENGTHS[s.length][1]), m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, uniforms: { uMap: { value: null }, uAt: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2() }, uLean: { value: 0 }, uHem: { value: hem }, uWaist: { value: up(cape ? 132 : 100) }, uT: { value: 0 }, uShow: { value: 0 } } })); m.frustumCulled = false; m.renderOrder = i; scene.add(m); return m; });
  const fitName = () => { if (name) { name.style.fontSize = '200px'; name.style.fontSize = Math.min(Hh * .3, 200 * W * .94 / name.scrollWidth) + 'px'; } };
  const size = () => { const w = el.clientWidth, q = el.clientHeight; if (!w || (w === W && q === Hh)) return; const k = W ? w / W : 0; W = w; Hh = q; h = Hh * (W < 700 ? .74 : .79); floor = Hh * (W < 700 ? .205 : .175); el.style.setProperty('--floor', floor + 'px'); G = h * .46; M = h * .56; v.setPixelRatio(devicePixelRatio); v.setSize(W, Hh); cam.right = W; cam.top = Hh; cam.updateProjectionMatrix(); if (!k || k !== 1) for (let i = 0; i < n; i++) x[i] = (W < 700 || n < 5 ? W * .5 - (W < 700 ? 0 : (n - 1) * M * .5) : W * .2) + i * M + (entered || REDUCE ? 0 : W * .9); liveC.style.width = h * 820 / 1100 + 'px'; liveC.style.height = h + 'px'; liveC.style.bottom = floor - h * FEET + 'px'; fitName(); kick(); };
  size(); new ResizeObserver(size).observe(el);
  async function load() { ready = true; for (let i = 0; i < n; i++) { try { const b = await (await fetch(`media/${SMALL ? 'm/' : ''}${looks[i].id}.webp`)).blob(), bmp = await createImageBitmap(b, { imageOrientation: 'flipY' }), t = new THREE.Texture(bmp); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; await new Promise(r => setTimeout(r, seen ? 30 : 90)); if (SMALL) await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 300 })); v.prepare(scene, cam, [t]); figs[i].material.uniforms.uMap.value = t; figs[i].material.uniforms.uShow.value = 1; kick(); } catch { /* the name below still opens the look */ } } }
  setTimeout(() => ready || load(), 900);
  onScreen(el, s => { seen = s; if (s && !ready) load(); if (s && !entered) { entered = true; if (!REDUCE) for (let i = 0; i < n; i++) vel[i] = -W * 1.36; } kick(); }, '12% 0px');

  const near = p => { let b = 0; for (let i = 1; i < n; i++) if (Math.abs(x[i] - p) < Math.abs(x[b] - p)) b = i; return b; };
  const mark = () => { const i = near(W / 2); if (i === at) return; at = i; const s = collection(looks[i].of); el.style.setProperty('--bg', s.bg); el.style.setProperty('--on', s.ink); tags.forEach((t, k) => t.classList.toggle('on', k === i)); if (name && name.textContent !== s.name) { name.textContent = s.name; fitName(); if (!REDUCE) name.animate([{ opacity: 0, translate: '-46% 0' }, { opacity: .16, translate: '-50% 0' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' }); } };
  async function turn(i) {
    goal = i; kick(); if (live === i) { form.aim += Math.PI * 2; return; }
    const back = live; live = i; shown = false; liveC.hidden = false; if (back >= 0) figs[back].material.uniforms.uShow.value = 1; liveC.style.opacity = 0;
    try { if (!form) { const { Form } = await import('./form.js'); form = new Form(liveC, { shadow: 1024, zoom: ZOOM }); form.auto = false; form.onmove = form.onresize = kick; } } catch { live = -1; liveC.hidden = true; return; }
    if (live !== i) return; form.yaw = form.aim = .35; form.wear(looks[i].spec, undefined, SMALL ? 16 : 40); form.render(.02); shown = true; liveC.style.opacity = 1; figs[i].material.uniforms.uShow.value = 0; if (!REDUCE) form.aim += Math.PI * 2; kick();
  }
  el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button,.rail-form')) return; px = e.clientX - el.getBoundingClientRect().left; grab = near(px); off = x[grab] - px; moved = 0; goal = -1; el.classList.add('drag'); kick(); });
  addEventListener('pointermove', e => { if (grab < 0) return; const q = e.clientX - el.getBoundingClientRect().left; moved += Math.abs(q - px); px = q; kick(); });
  const up = e => { if (grab < 0) return; const g = grab; grab = -1; el.classList.remove('drag'); if (e.type === 'pointerup' && moved < 7 && Math.abs(x[g] - px) < h * .3) turn(g); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); goal = -1; for (let i = 0; i < n; i++) vel[i] -= e.deltaX * 6; kick(); }, { passive: false });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) { goal = clamp((goal < 0 ? near(W / 2) : goal) + +b.dataset.d, 0, n - 1); kick(); } else turn(near(W / 2)); });
  el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && !e.target.closest('input')) { e.preventDefault(); goal = clamp((goal < 0 ? near(W / 2) : goal) + d, 0, n - 1); kick(); } });
  tags.forEach((t, i) => $('a', t).addEventListener('focus', () => { el.scrollLeft = 0; goal = i; kick(); }));

  function step(dt) {
    const hold = grab >= 0 ? grab : goal; old.set(vel); pre.set(x);
    for (let i = 0; i < n; i++) { vel[i] *= Math.exp(-dt * 1.5); x[i] += vel[i] * dt; }
    if (grab >= 0) x[grab] = pre[grab] + (px + off - pre[grab]) * Math.min(1, dt * 18);
    else if (goal >= 0) { x[goal] = pre[goal] + (W / 2 - pre[goal]) * Math.min(1, dt * 5.5); if (Math.abs(x[goal] - W / 2) < .3) goal = -1; }
    else { const a = x[0] - W / 2, b = x[n - 1] - W / 2; if (n > 4 || W < 700) { if (a > 0) x[0] -= a * dt * 7; if (b < 0) x[n - 1] -= b * dt * 7; } else { const m = (x[0] + x[n - 1]) / 2 - W / 2; for (let i = 0; i < n; i++) x[i] -= m * dt * 3; } }
    for (let k = 0; k < 10; k++) for (let i = 0; i < n - 1; i++) { const d = x[i + 1] - x[i], e = d < G ? d - G : d > M ? d - M : 0; if (!e) continue; const a = i === hold ? 0 : 1, b = i + 1 === hold ? 0 : 1, w = a + b || 1; x[i] += e * a / w; x[i + 1] -= e * b / w; }
    let busy = grab >= 0 || goal >= 0;
    for (let i = 0; i < n; i++) { vel[i] = clamp((x[i] - pre[i]) / dt, -4200, 4200); const a = clamp((vel[i] - old[i]) / dt, -9000, 9000); lv[i] += (-95 * lean[i] - 5.2 * lv[i] - a * .5 - vel[i] * 2.2) * dt; lean[i] = clamp(lean[i] + lv[i] * dt, -h * .17, h * .17); if (Math.abs(vel[i]) > 3 || Math.abs(lv[i]) > 2 || Math.abs(lean[i]) > .4) busy = true; }
    return busy;
  }
  onFrame(now => {
    const dt = clamp((now - last) / 1000, .004, .05); last = now; if (!seen || !W) return false; T += dt; const busy = step(dt); mark();
    for (let i = 0; i < n; i++) { const u = figs[i].material.uniforms; u.uAt.value.set(x[i], floor - h * FEET); u.uSize.value.set(h * 820 / 1100, h); u.uLean.value = REDUCE ? 0 : lean[i]; u.uT.value = T; figs[i].visible = x[i] > -h * .5 && x[i] < W + h * .5; tags[i].style.transform = `translate(${x[i]}px) translate(-50%)`; tags[i].style.visibility = figs[i].visible ? '' : 'hidden'; }
    v.render(scene, cam); let f = false;
    if (live >= 0 && shown) { liveC.style.transform = `translate(${x[live] - h * 820 / 2200}px)`; if (x[live] < -h || x[live] > W + h) { figs[live].material.uniforms.uShow.value = 1; live = -1; liveC.hidden = true; } else { form.push = clamp(-vel[live] * .004, -5, 5); form.render(dt); f = true; } }
    return busy || (f && !REDUCE) || (REDUCE && f && Math.abs(form.aim - form.yaw) > .002);
  });
  return { turn, get i() { return near(W / 2); }, go(i) { goal = clamp(i, 0, n - 1); kick(); } };
}
