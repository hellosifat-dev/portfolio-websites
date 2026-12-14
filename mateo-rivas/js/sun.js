// A small courtyard lit by the real sun over Mexico City (19.43 N, 99.13 W, UTC-6).
import * as THREE from '../vendor/three.min.js';
import { $, clamp, lerp, smooth, onScreen, onFrame, kick, REDUCE } from './core.js';

const RAD = Math.PI / 180, LAT = 19.43 * RAD, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Sun altitude and azimuth in degrees for the 15th of a month (0-11) at a clock hour. */
export function sunAt(month, hour) {
  const N = Math.round(month * 30.44 + 15), B = (N - 81) * 360 / 365 * RAD;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const dec = -23.44 * Math.cos((N + 10) * 360 / 365 * RAD) * RAD;
  const solar = hour - 9.13 / 15 + eot / 60, H = (solar - 12) * 15 * RAD;
  const alt = Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(LAT) - Math.cos(dec) * Math.sin(LAT) * Math.cos(H));
  return { alt: alt / RAD, az };
}
const clock = h => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const sunset = m => { for (let h = 16; h < 20; h += 1 / 60) if (sunAt(m, h).alt < -.8) return h; return 19; };
const kelvinRGB = k => { k /= 100; const c = v => clamp(v, 0, 255) / 255; return [c(k <= 66 ? 255 : 329.7 * Math.pow(k - 60, -.133)), c(k <= 66 ? 99.47 * Math.log(k) - 161.1 : 288.1 * Math.pow(k - 60, -.0755)), c(k >= 66 ? 255 : k <= 19 ? 0 : 138.5 * Math.log(k - 10) - 305)]; };

export function initSun() {
  const box = $('.sun-stage'), canvas = $('canvas', box), hour = $('#hour'), month = $('#month');
  const SMALL = innerWidth < 820; let scene, cam, r, sun, sky, water, cur = null, visible = false, built = false, building = null;

  try {
    r = new THREE.WebGLRenderer({ canvas, antialias: true });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; // the shadow is drawn again only when the sun has moved
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .1, 80);
    const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, ...o });
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
    const bx = (w, h, d, c, x, z, y = 0) => add(new THREE.BoxGeometry(w, h, d), mat(c), x, y + h / 2, z);
    add(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), mat('#e9b9a4'), 0, 0, 0).castShadow = false;
    bx(11, 4.6, .4, '#e0217e', -2.2, -4.2);                // pink back wall
    bx(.4, 6.4, 5.4, '#f2a516', 3.5, -2.4);                // tall ochre wall
    bx(7, 3, .4, '#8a63d8', 7.2, -5.6);                    // violet wall, behind
    bx(1.6, .42, 1.6, '#fff0e6', -6.6, -1.2); bx(.9, .42, 1.6, '#fff0e6', -7, -1.2, .42);
    // wall with a door, on the left
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(5.4, 0); s.lineTo(5.4, 3.5); s.lineTo(0, 3.5); s.closePath();
    const d = new THREE.Path(); d.moveTo(3.1, 0); d.lineTo(3.1, 2.4); d.lineTo(4.3, 2.4); d.lineTo(4.3, 0); d.closePath(); s.holes.push(d);
    const w = add(new THREE.ExtrudeGeometry(s, { depth: .35, bevelEnabled: false }), mat('#ff5638'), -8.2, 0, 1.4); w.rotation.y = Math.PI / 2; w.position.z = 2;
    // water trough
    bx(5.6, .5, .18, '#fff0e6', -.6, .95); bx(5.6, .5, .18, '#fff0e6', -.6, -.75); bx(.18, .5, 1.88, '#fff0e6', -3.4, .1); bx(.18, .5, 1.88, '#fff0e6', 2.2, .1);
    water = add(new THREE.PlaneGeometry(5.5, 1.7, SMALL ? 48 : 80, SMALL ? 14 : 24).rotateX(-Math.PI / 2), mat('#1f7fa8', { roughness: .08, metalness: .25 }), -.6, .4, .1); water.castShadow = false;
    bx(.22, .16, 1, '#1b0d1a', 3.2, .1, 1.5);
    // jacaranda
    add(new THREE.CylinderGeometry(.09, .17, 3, 10), mat('#5a3b46'), -5.2, 1.5, -2.3).rotation.z = .08;
    let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const leaves = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.2, 0), mat('#a07bea', { flatShading: true }), 620), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c = new THREE.Color();
    const blobs = [[-5.3, 3.7, -2.3, 1.15], [-6.3, 3.3, -2.0, .85], [-4.4, 3.4, -2.6, .9], [-5.1, 4.5, -2.5, .8]];
    for (let i = 0; i < 620; i++) {
      const b = blobs[i % 4], a = rnd() * 6.283, p = Math.acos(2 * rnd() - 1), R = b[3] * Math.cbrt(.25 + .75 * rnd()), k = .55 + rnd() * .8;
      Q.setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, 0));
      M.compose(new THREE.Vector3(b[0] + R * Math.sin(p) * Math.cos(a), b[1] + R * Math.cos(p) * .8, b[2] + R * Math.sin(p) * Math.sin(a)), Q, new THREE.Vector3(k, k * .7, k));
      leaves.setMatrixAt(i, M); leaves.setColorAt(i, c.set(['#8a63d8', '#a583ee', '#b99bf7', '#7750c4'][i % 4]));
    }
    leaves.castShadow = leaves.receiveShadow = true; scene.add(leaves);
    // a person for scale, and for company
    const body = mat('#1f3fd1'), skin = mat('#8d5a41');
    add(new THREE.CapsuleGeometry(.2, .75, 6, 16), body, 1.1, 1.02, -2.2); add(new THREE.CapsuleGeometry(.09, .62, 4, 10), mat('#1b0d1a'), 1.02, .36, -2.2); add(new THREE.CapsuleGeometry(.09, .62, 4, 10), mat('#1b0d1a'), 1.2, .36, -2.2);
    add(new THREE.SphereGeometry(.15, 20, 16), skin, 1.1, 1.78, -2.2); add(new THREE.CylinderGeometry(.33, .33, .03, 24), mat('#fff0e6'), 1.1, 1.88, -2.2); add(new THREE.CylinderGeometry(.15, .17, .15, 20), mat('#fff0e6'), 1.1, 1.96, -2.2);
    sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(SMALL ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -10, near: 1, far: 70 });
    sky = new THREE.HemisphereLight('#bcd8ff', '#f0b8a0', 1.2);
    scene.add(sun, sun.target, sky); scene.background = new THREE.Color('#9cc8f2');
    const size = () => { const W = box.clientWidth, H = box.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, W < 800 ? 1.35 : 1.75)); r.setSize(W, H, false); cam.aspect = W / H; const n = W / H; cam.position.set(1.5, 3.1, n < 1 ? 21 : 17.5); cam.lookAt(n < 1 ? -1.6 : n > 1.5 ? 1.2 : -.6, n < 1 ? 3.1 : 2.2, -1); cam.updateProjectionMatrix(); cur = null; kick(); };
    new ResizeObserver(size).observe(box); size();
  } catch { box.classList.add('no-gl'); r = null; }

  const paint = (m, h, now) => {
    const { alt, az } = sunAt(m, h), a = Math.max(alt, -4), up = smooth(-3, 12, alt), day = smooth(-1, 26, alt);
    const K = alt < 0 ? lerp(12000, 2400, smooth(-6, 1, alt)) : lerp(2300, 5600, Math.pow(clamp(alt / 32), .55));
    const [R, G, B] = kelvinRGB(Math.min(K, 6600));
    const A = Math.max(alt, 1.2) * RAD;
    sun.position.set(Math.cos(A) * Math.sin(az) * 30, Math.sin(A) * 30, -Math.cos(A) * Math.cos(az) * 30);
    sun.color.setRGB(R, G, B, THREE.SRGBColorSpace); sun.intensity = 3.6 * up;
    sky.intensity = lerp(.55, 1.25, day); sky.color.set('#5a6fd0').lerp(new THREE.Color('#c4dcff'), day); sky.groundColor.set('#5b3a6a').lerp(new THREE.Color('#f0b8a0'), day);
    const low = new THREE.Color('#3b3f8f').lerp(new THREE.Color('#ffa37a'), smooth(-5, 3, alt)); scene.background.copy(low).lerp(new THREE.Color('#8fc3f2'), smooth(3, 24, alt));
    const g = water.geometry.attributes, p = g.position.array, n = g.normal.array; // two waves and their slopes
    for (let i = 0; i < p.length; i += 3) { const u = p[i] * 5 + now * 1.6, v = p[i + 2] * 7 - now * 1.2 + p[i] * 2, c = Math.cos(v); p[i + 1] = Math.sin(u) * .012 + Math.sin(v) * .01; n[i] = -(Math.cos(u) * .06 + c * .02); n[i + 1] = 1; n[i + 2] = -c * .07; }
    g.position.needsUpdate = g.normal.needsUpdate = true;
    const at = m * 100 + h; if (cur === null || Math.abs(at - cur) > .002) { cur = at; r.shadowMap.needsUpdate = true; }
    r.render(scene, cam);
  };
  const label = () => {
    const m = +month.value, h = +hour.value, { alt } = sunAt(m, h), set = sunset(m);
    $('#hour-out').textContent = clock(h); $('#month-out').textContent = MONTHS[m];
    const K = alt < 0 ? lerp(12000, 2400, smooth(-6, 1, alt)) : lerp(2300, 5600, Math.pow(clamp(alt / 32), .55));
    const ev = alt < 0 ? lerp(5, 10, smooth(-7, 0, alt)) : lerp(10, 15, Math.pow(clamp(alt / 30), .5)), n = Math.sqrt(Math.pow(2, ev) / 48);
    const stops = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22], f = stops.reduce((a, b) => Math.abs(Math.log(b / n)) < Math.abs(Math.log(a / n)) ? b : a);
    const nd = Math.round(Math.log2((n / 2.8) ** 2));
    $('#r-alt').textContent = alt < -.8 ? 'Below the horizon' : Math.round(Math.max(0, alt)) + '°';
    $('#r-k').textContent = (Math.round(K / 100) * 100).toLocaleString('en') + ' K';
    $('#r-f').textContent = 'f/' + f + (nd >= 1 ? `, or f/2.8 with ${nd} stops of ND` : '');
    const left = Math.round((set - h) * 60);
    $('#r-left').textContent = left < 0 ? 'Gone' : left < 90 ? left + ' minutes' : 'Sunset at ' + clock(set);
    $('#r-say').textContent = alt < -.8 ? (h < 12 ? 'Coffee. Nobody speaks yet.' : 'Blue hour. You have about twenty minutes, so stop talking and roll.') : alt < 12 ? 'This is the hour. Long shadows, warm walls, everyone looks like they have a secret.' : alt < 32 ? 'Good working light. Put the sun behind them and let the wall fill their faces.' : alt < 60 ? 'Usable. Keep people near a wall or under the tree.' : 'Lunch. The sun is straight overhead and everyone has raccoon eyes.';
    document.documentElement.style.setProperty('--h', (h - 5.5) / 13.5);
  };
  let tw = { m: +month.value, h: 8.2 };
  // The shaders are built in the background while the page stands still, long before anybody gets here
  const build = () => building ||= Promise.resolve(r.compileAsync(scene, cam)).catch(() => {}).then(() => { built = true; kick(); });
  if (r) { let moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true }); const quiet = fn => { const t = () => performance.now() - moved > 400 && !document.hidden ? (window.requestIdleCallback || setTimeout)(fn, { timeout: 900 }) : setTimeout(t, 250); t(); }; setTimeout(() => quiet(() => build().then(() => quiet(() => { if (!visible) paint(tw.m, tw.h, 0); }))), 2400); }
  onScreen(box, v => { visible = v; if (v && r) { build(); kick(); } });
  onFrame(now => {
    if (!r || !visible || !built) return false;
    const m = +month.value, h = +hour.value;
    tw.h += (h - tw.h) * (REDUCE ? 1 : .07); tw.m += (m - tw.m) * (REDUCE ? 1 : .1);
    paint(tw.m, tw.h, REDUCE ? 0 : now / 1000);
    return !REDUCE;
  });
  const on = () => { label(); kick(); };
  hour.addEventListener('input', on); month.addEventListener('input', on); label();
  // Drag across the courtyard: the sun follows your hand
  let grab = null; canvas.addEventListener('pointerdown', e => { if (e.button) return; grab = { x: e.clientX, h: +hour.value }; box.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!grab) return; hour.value = clamp(grab.h + (e.clientX - grab.x) / box.clientWidth * 13, 5.5, 19); on(); }); const drop = () => { grab = null; box.classList.remove('drag'); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  return { set(h) { hour.value = h; on(); } };
}
