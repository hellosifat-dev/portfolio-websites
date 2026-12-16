// A small courtyard lit by the real sun over Mexico City (19.43 N, 99.13 W, UTC-6).
import * as THREE from '../vendor/three.min.js';
import { $, clamp, lerp, smooth, onScreen, onFrame, kick, REDUCE } from './core.js';
import { yard, surroundings, heaven } from './yard.js';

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
  const SMALL = innerWidth < 820; let scene, cam, r, sun, sky, water, place, air, cur = null, visible = false, built = false, building = null;

  try {
    r = new THREE.WebGLRenderer({ canvas, antialias: true }); r.debug.checkShaderErrors = false;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; // the shadow is drawn again only when the sun has moved
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .1, 80);
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
    sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(SMALL ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -10, near: 1, far: 70 });
    sky = new THREE.HemisphereLight('#bcd8ff', '#f0b8a0', 1.2);
    scene.add(sun, sun.target, sky); scene.background = new THREE.Color('#9cc8f2');
    const size = () => { const W = box.clientWidth, H = box.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, W < 800 ? 1.35 : 1.75)); r.setSize(W, H, false); cam.aspect = W / H; const n = W / H; cam.position.set(1.5, 3.1, n < 1 ? 21 : 17.5); cam.lookAt(n < 1 ? -1.6 : n > 1.5 ? 1.2 : -.6, n < 1 ? 3.1 : 2.2, -1); cam.updateProjectionMatrix(); cur = null; kick(); };
    new ResizeObserver(size).observe(box); size();
  } catch { box.classList.add('no-gl'); r = null; }

  let cast = 0; // on a phone the shadow is drawn again at most twelve times a second
  const paint = (m, h, now) => {
    const { alt, az } = sunAt(m, h), a = Math.max(alt, -4), up = smooth(-3, 12, alt), day = smooth(-1, 26, alt);
    const K = alt < 0 ? lerp(12000, 2400, smooth(-6, 1, alt)) : lerp(2300, 5600, Math.pow(clamp(alt / 32), .55));
    const [R, G, B] = kelvinRGB(Math.min(K, 6600));
    const A = Math.max(alt, 1.2) * RAD;
    sun.position.set(Math.cos(A) * Math.sin(az) * 30, Math.sin(A) * 30, -Math.cos(A) * Math.cos(az) * 30);
    sun.color.setRGB(R, G, B, THREE.SRGBColorSpace); sun.intensity = 4.4 * up; scene.environmentIntensity = lerp(.16, .55, day); place.tick(now);
    sky.intensity = lerp(.5, .95, day); sky.color.set('#5a6fd0').lerp(new THREE.Color('#c4dcff'), day); sky.groundColor.set('#5b3a6a').lerp(new THREE.Color('#f0b8a0'), day);
    const low = new THREE.Color('#3b3f8f').lerp(new THREE.Color('#ffa37a'), smooth(-5, 3, alt)); air.low.value.copy(low).lerp(new THREE.Color('#cfe4f4'), smooth(3, 24, alt)); air.top.value.set('#1d2360').lerp(new THREE.Color('#3f86d0'), smooth(-4, 20, alt)); scene.fog.color.copy(air.low.value); scene.background.copy(air.low.value);
    const g = water.geometry.attributes, p = g.position.array, n = g.normal.array; // two waves and their slopes
    for (let i = 0; i < p.length; i += 3) { const u = p[i] * 5 + now * 1.6, v = p[i + 2] * 7 - now * 1.2 + p[i] * 2, c = Math.cos(v); p[i + 1] = Math.sin(u) * .005 + Math.sin(v) * .004; n[i] = -(Math.cos(u) * .06 + c * .02); n[i + 1] = 1; n[i + 2] = -c * .07; }
    g.position.needsUpdate = g.normal.needsUpdate = true;
    const at = m * 100 + h; if (cur === null || Math.abs(at - cur) > .002 && (!SMALL || performance.now() - cast > 80)) { cur = at; cast = performance.now(); r.shadowMap.needsUpdate = true; }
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
  let drawn = 0, tw = { m: +month.value, h: 8.2 };
  // The shaders are built in the background while the page stands still, long before anybody gets here
  const build = () => building ||= (async () => { scene.environment = surroundings(r); place = await yard(scene, SMALL); water = place.water; air = heaven(scene); await r.compileAsync(scene, cam); })().then(() => { built = true; kick(); }, () => { box.classList.add('no-gl'); });
  if (r) { let moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true }); const quiet = fn => { const t = () => performance.now() - moved > 400 && !document.hidden ? (window.requestIdleCallback || setTimeout)(fn, { timeout: 900 }) : setTimeout(t, 250); t(); }; setTimeout(() => quiet(() => build().then(() => quiet(() => { if (!visible) paint(tw.m, tw.h, 0); }))), 2400); }
  onScreen(box, v => { visible = v; if (v && r) { build(); kick(); } });
  onFrame(now => {
    if (!r || !visible || !built) return false;
    if (SMALL && now - drawn < 28) return true; drawn = now; // thirty pictures a second are plenty for petals and water on a phone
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
