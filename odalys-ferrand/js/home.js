// The home page is one long table. Scrolling moves along it.
import { $, $$, reduced, isReel, clamp, wait, spot, first, form, shaker, seg } from './core.js';
import { PROJECTS, byId } from './data.js';
import { Table, Body } from './table.js';
import { build } from './things.js';
import { Carton, INKS } from './carton.js';
import { Tape, sticker, stamp, inkpad, Parcel } from './props.js';

const root = document.documentElement, main = $('#main'), desk = $('#desk'), phone = () => innerWidth < 760, relay = [];
let T = null, press = () => {}; try { T = new Table(main); root.classList.add('has3d'); } catch { root.classList.add('no3d'); }

/* ---------- where things lie: x, y (parts of the table), angle ---------- */
const MESS = {
  'radio-calanque': [0.1, 0.33, -0.2], 'atlas-des-toits': [0.905, 0.3, 0.16], 'tata-rosa': [0.79, 0.72, -0.22], 'nuit-blanche': [0.375, 0.74, 0.95], vague: [0.6, 0.145, 0.1], 'trois-soeurs': [0.5, 0.56, -0.12], 'petit-feu': [0.655, 0.455, 0.34], bloc: [0.245, 0.585, 0.3], kiosque: [0.335, 0.165, 0.5], 'fete-du-port': [0.105, 0.74, 0.14], 'belote-de-nuit': [0.59, 0.79, 0.42], semis: [0.93, 0.665, -0.3], pencil: [0.3, 0.42, -0.5], cup: [0.415, 0.94, 2.2], tape: [0.765, 0.2, 0],
}, PHONE = {
  'radio-calanque': [0.19, 0.205, -0.16], 'atlas-des-toits': [0.83, 0.2, 0.14], 'tata-rosa': [0.82, 0.69, -0.16], 'nuit-blanche': [0.4, 0.655, 1.1], vague: [0.47, 0.118, 0.1], 'trois-soeurs': [0.62, 0.475, -0.1], 'petit-feu': [0.16, 0.5, 0.3], bloc: [0.9, 0.5, 0.3], kiosque: [0.49, 0.222, 0.5], 'fete-du-port': [0.24, 0.775, 0.1], 'belote-de-nuit': [0.6, 0.765, 0.34], semis: [0.14, 0.625, -0.2], pencil: [0.62, 0.575, -0.16], cup: [0.9, 0.3, 2.2], tape: [0.47, 0.6, 0],
};
const items = new Map(); let size = 1, zone = [0.7, 8], packed = false, tidy = null, box, tape;
const measure = () => { size = phone() ? 0.5 * (innerWidth / 390) : clamp(Math.min(innerWidth / 1440, innerHeight / 860), 0.62, 1.35) * 0.96; zone = [phone() ? 0.62 : 0.66, (desk.offsetHeight - (phone() ? 150 : 92)) / 100]; };
const place = (id) => { const [x, y, a] = (phone() ? PHONE : MESS)[id]; return [(x * T.vw) / 100, (y * desk.offsetHeight) / 100, a]; };

/* ---------- the card that says what you are holding ---------- */
const card = $('#card'), openB = $('#c-open'); let cur = null, lookY = 0;
function look(b) {
  const p = byId(b.id); if (!p) return; if (T.shown && T.shown !== b) T.unshow(); b.home = [b.x, b.z]; cur = b; lookY = scrollY; T.show(b); $('.c-what', card).textContent = `${p.what}, ${p.year}`; $('.c-name', card).textContent = p.name; $('.c-line', card).textContent = p.line; openB.textContent = p.open; $('#c-link').href = `project.html?id=${p.id}`;
  card.hidden = false; card.style.setProperty('--c', p.bg); card.style.setProperty('--ci', p.ink); void card.offsetWidth; card.classList.add('on'); root.classList.add('looking');
}
function putBack() { if (!cur) return; T.unshow(); cur = null; card.classList.remove('on'); root.classList.remove('looking'); setTimeout(() => { if (!cur) card.hidden = true; }, 260); }
const toggle = () => { if (!cur) return; const p = byId(cur.id), o = cur.to < 0.5; cur.to = o ? 1 : 0; openB.textContent = o ? p.close : p.open; T.wake(); };
openB.addEventListener('click', toggle); $('#c-x').addEventListener('click', putBack); addEventListener('keydown', (e) => { if (e.key === 'Escape') putBack(); });
addEventListener('scroll', () => { if (cur && Math.abs(scrollY - lookY) > 130) putBack(); }, { passive: true });

if (T) start(); else fallback();

async function start() {
  measure(); const ids = Object.keys(MESS), made = await Promise.all(ids.map((id) => build(id, T.env))), drop = !reduced && scrollY < innerHeight && (first || isReel);
  ids.forEach((id, i) => { const b = new Body(made[i], { id, scale: size }); b.zone = zone; const [x, z, a] = place(id); b.put(x, z, a + (drop ? (Math.random() - 0.5) * 1.6 : 0), drop ? 3.2 + i * 0.62 : 0.02 + i * 0.12); if (drop) { b.vy = -6; b.va = (a - b.a) * 2.2; } T.add(b); items.set(id, b); }); cancelAnimationFrame(T.raf); T.raf = 1; await T.renderer.compileAsync(T.scene, T.cam).catch(() => {}); T.raf = 0; T.wake(); root.classList.add('ready');
  const h1 = $('h1', desk); let nudge = 0; T.onThud = (b, v) => { if (b.stamp) return press(b); if (reduced || v < 7 || packed) return; const n = performance.now(); if (n - nudge < 90) return; nudge = n; h1.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - 0.5) * 5}px,${3 * b.mass}px)` }, { transform: 'none' }], { duration: 140 }); };
  T.onTap = (b) => { if (byId(b.id)) look(b); else if (!b.st) { b.vy = 5; b.va = 4; b.awake = true; } }; T.onShownTap = (on) => (on ? toggle() : putBack()); T.onGrab = (b) => { if (tidy && b.id) untidy(); b.zone = null; }; T.onDrop = (b) => { b.zone = b.cage ? b.zoneC : b.z < (desk.offsetTop + desk.offsetHeight) / 100 ? zone : null; };
  addEventListener('pointerup', shaker((f) => T.shake(f)), { once: true });
  tape = await Tape.make(T); for (const [s, d] of [['#fold', 1], ['#stick', -1], ['#send', 1]]) tape.strip($(s), d, phone() ? 0.7 : 1); T.ticks.add((dt) => tape.tick(dt));
  folding(); shelf(); await stickers(); stamping(); parcel(); T.onSize = resized; tidying(); keys(); T.wake(); window.__ready = true; T.warm(); if (isReel) reel();
}
function resized() { measure(); putBack(); items.forEach((b, id) => { if (packed) return; b.setScale(size); b.zone = zone; const [x, z, a] = place(id); b.put(x, z, a, 0.02); }); if (tidy && !packed) arrange(tidy, 0); for (const f of relay) f(); }
function keys() { $$('#things a').forEach((a) => a.addEventListener('focus', () => { const b = items.get(a.dataset.id); if (b && !packed && b.mode === 'free' && a.matches(':focus-visible')) { b.vy = 6; b.awake = true; T.wake(); } })); }

/* ---------- tidy by year, client or colour ---------- */
const labels = $('#labels');
function arrange(by, stag = 1) {
  const P = [...PROJECTS].sort((a, b) => (by === 'year' ? b.year - a.year : by === 'client' ? a.client.localeCompare(b.client) : a.hue - b.hue)), cols = phone() ? 3 : 6, rows = Math.ceil(P.length / cols), W = T.vw / 100, m = phone() ? 0.14 : 0.5, z0 = zone[0] + (phone() ? 0.15 : 0.25), cw = (W - m * 2) / cols, ch = (zone[1] - z0 - 0.1) / rows; labels.textContent = ''; let last = null;
  P.forEach((p, i) => {
    const b = items.get(p.id), c = i % cols, r = (i / cols) | 0, x = m + cw * (c + 0.5), z = z0 + ch * (r + (phone() ? 0.47 : 0.46)), up = p.id === 'vague', fw = up ? b.thing.d : b.thing.w, fd = up ? b.thing.w : b.thing.d; b.to = 0; b.zone = zone; b.away = false; b.want = Math.min(size, (cw * 0.84) / fw, (ch * (phone() ? 0.62 : 0.7)) / fd); T.send(b, x, z, up ? Math.PI / 2 : 0, { delay: i * 0.035 * stag, time: 0.62, hop: 1.6 });
    const key = by === 'year' ? p.year : by === 'client' ? p.client : null, l = document.createElement('span'); l.style.cssText = `left:${(x - cw / 2) * 100 + 4}px;top:${(z0 + ch * r) * 100}px;width:${cw * 100 - 8}px;height:${ch * 100}px`; l.innerHTML = `${key !== null && key !== last ? `<b>${key}</b>` : ''}<i>${p.name}</i>`; last = key; labels.append(l);
  });
  ['pencil', 'cup', 'tape'].forEach((id, i) => { const b = items.get(id); T.send(b, W + 2.4, 1.5 + i * 2, b.a, { delay: i * 0.05, time: 0.5 }); b.away = true; setTimeout(() => { if (b.away) { b.hidden = true; T.wake(); } }, 420 + i * 50); }); tidy = by; desk.classList.add('tidied');
}
function untidy() { tidy = null; desk.classList.remove('tidied'); $$('.tidy button').forEach((b) => b.setAttribute('aria-pressed', 'false')); }
function mess() { untidy(); [...items].forEach(([id, b], i) => { const [x, z, a] = place(id); b.want = size; b.to = 0; b.zone = zone; if (b.away) { b.hidden = b.away = false; b.put(T.vw / 100 + 1, z, a, 0); } T.send(b, x + (Math.random() - 0.5) * 0.3, z + (Math.random() - 0.5) * 0.2, a + (Math.random() - 0.5) * 0.5, { delay: i * 0.02, time: 0.55, hop: 2 }); }); }
function tidying() {
  seg($('.tidy'), (v, x) => { putBack(); if (v !== 'mess') return arrange(v); if (tidy) mess(); else T.shake(1.2); x.setAttribute('aria-pressed', 'false'); });
  T.ticks.add((dt) => { let live = false; items.forEach((b) => { if (b.want && Math.abs(b.want - b.scale) > 0.002) { b.setScale(b.scale + (b.want - b.scale) * Math.min(1, dt * 7)); live = true; } }); return live; });
}

/* ---------- a flat sheet becomes a box ---------- */
function folding() {
  const el = $('#net'), inp = $('#fold-r'), c = new Carton(1.5, 0.72, 2.05, { pattern: 'fish', inks: INKS[0], name: 'Odalys' }), g = c.g; let want = 0, t = 0, touched = false, down = null; T.scene.add(g); document.fonts.load('40px Caprasimo').then(() => { c.paint(); T.wake(); });
  const lay = () => { const s = spot(el); g.position.set(s.x, 0, s.z); g.scale.setScalar(Math.min(s.w / 4.75, s.d / 4.3)); }; lay(); relay.push(lay); g.rotation.y = -0.12;
  T.ticks.add((dt) => { const s = spot(el), H = innerHeight / 100, y = s.z - scrollY / 100; if (y < -5 || y > H + 5) { g.visible = false; return false; } g.visible = true; g.position.set(s.x, 0, s.z); if (!touched) want = clamp((H * (phone() ? 0.4 : 0.5) - y) / (H * 0.36)); const d = want - t; if (Math.abs(d) < 0.0008) return false; t += reduced ? d : d * Math.min(1, dt * 6); c.fold(t); g.rotation.y = -0.12 - t * 0.22; if (document.activeElement !== inp) inp.value = Math.round(want * 100); return true; });
  inp.addEventListener('input', () => { touched = true; want = inp.value / 100; T.wake(); });
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, w: want, m: 0 }; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', (e) => { if (!down) return; const d = e.clientX - down.x; down.m = Math.max(down.m, Math.abs(d)); if (down.m > 5) { touched = true; want = clamp(down.w - d / (el.offsetWidth * 0.55)); T.wake(); } });
  el.addEventListener('pointerup', () => { if (down && down.m < 6) { touched = true; want = want > 0.5 ? 0 : 1; T.wake(); } down = null; }); el.addEventListener('pointercancel', () => (down = null));
}

/* ---------- three seconds in the shop ---------- */
const DULL = [['Biscuits', '#dcd6c8', '#8d8676'], ['Crackers', '#d3d9dc', '#7f8a90'], ['Rice', '#e3e0da', '#948f86'], ['Oat bars', '#d9d0bf', '#8a7d66'], ['Noodles', '#e0dcd2', '#9a8f7c'], ['Muesli', '#cfd3c8', '#7d836f'], ['Toast', '#e2d8ca', '#95866f']];
const cv2 = (THREE, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** The back of a box nobody printed: kraft board, a glued seam, a bar code and the small signs. Seen when the box lies on its face, so it is drawn turned round. */
/** Kraft as it really is: mottled liner, loose fibres, the flutes showing through, handling scuffs and a strip of brown tape. */
const kraft = (x, k) => { let q = 977 + k * 131; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); x.save();
  for (let i = 0; i < 70; i++) { const u = r() * 650, v = r() * 900, R = 20 + r() * 90, g = x.createRadialGradient(u, v, 0, u, v, R), lt = r() < 0.5; g.addColorStop(0, lt ? 'rgba(255,236,200,.07)' : 'rgba(90,50,15,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(u - R, v - R, R * 2, R * 2); }
  for (let u = 0; u < 650; u += 1) { const f = Math.sin((u / 15.5) * Math.PI * 2); x.fillStyle = f > 0 ? 'rgba(255,240,215,' + (f * 0.035).toFixed(3) + ')' : 'rgba(70,38,10,' + (-f * 0.045).toFixed(3) + ')'; x.fillRect(u, 0, 1, 900); }
  x.lineCap = 'round'; for (let i = 0; i < 2600; i++) { const u = r() * 650, v = r() * 900, l = 2 + r() * 9, t = r() * 6.3, dk = r() < 0.7; x.strokeStyle = dk ? 'rgba(80,44,12,' + (0.08 + r() * 0.18).toFixed(2) + ')' : 'rgba(255,238,205,' + (0.1 + r() * 0.2).toFixed(2) + ')'; x.lineWidth = 0.6 + r() * 0.8; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(t) * l, v + Math.sin(t) * l); x.stroke(); }
  for (let i = 0; i < 260; i++) { x.fillStyle = 'rgba(60,32,8,' + (0.15 + r() * 0.3).toFixed(2) + ')'; x.beginPath(); x.arc(r() * 650, r() * 900, 0.6 + r() * 1.4, 0, 7); x.fill(); }
  for (let i = 0; i < 5; i++) { const u = r() * 650, v = r() * 900; x.strokeStyle = 'rgba(255,240,215,.16)'; x.lineWidth = 2 + r() * 5; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + (r() - 0.5) * 160, v + (r() - 0.5) * 60, u + (r() - 0.5) * 240, v + (r() - 0.5) * 90); x.stroke(); }
  const ty = k % 2 ? 0 : 900 - 104, tg = x.createLinearGradient(0, ty, 0, ty + 104); tg.addColorStop(0, 'rgba(150,92,36,.62)'); tg.addColorStop(0.5, 'rgba(170,108,44,.5)'); tg.addColorStop(1, 'rgba(140,84,30,.64)'); x.fillStyle = tg; x.fillRect(0, ty, 650, 104);
  for (let i = 0; i < 26; i++) { const u = r() * 650, w = 4 + r() * 22; x.fillStyle = r() < 0.5 ? 'rgba(255,230,190,.16)' : 'rgba(60,30,6,.14)'; x.beginPath(); x.moveTo(u, ty); x.lineTo(u + w, ty); x.lineTo(u + w * 0.4 + (r() - 0.5) * 30, ty + 104); x.lineTo(u - w * 0.3 + (r() - 0.5) * 30, ty + 104); x.fill(); }
  x.fillStyle = 'rgba(255,245,225,.35)'; x.fillRect(0, ty + (k % 2 ? 102 : 0), 650, 2);
  const e = x.createLinearGradient(0, 0, 650, 0); e.addColorStop(0, 'rgba(60,32,8,.18)'); e.addColorStop(0.04, 'rgba(0,0,0,0)'); e.addColorStop(0.96, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(60,32,8,.18)'); x.fillStyle = e; x.fillRect(0, 0, 650, 900); x.restore(); };
const plain = (THREE, k) => cv2(THREE, 650, 900, (x) => { x.save(); x.scale(2, 2); plainArt(x, k); x.restore(); kraft(x, k); });
const plainArt = (x, k) => { x.translate(325, 450); x.rotate(Math.PI); x.fillStyle = ['#d8ab73', '#d3a56c', '#dcb07a', '#cfa069'][k]; x.fillRect(0, 0, 325, 450); const s = [206, 120, 228, 96][k], g = x.createLinearGradient(s, 0, s + 10, 0); g.addColorStop(0, 'rgba(60,30,5,.5)'); g.addColorStop(0.3, 'rgba(60,30,5,.12)'); g.addColorStop(1, 'rgba(255,235,200,.2)'); x.fillStyle = 'rgba(255,240,210,.12)'; x.fillRect(s, 0, 325 - s, 450); x.fillStyle = g; x.fillRect(s, 0, 10, 450); x.fillStyle = x.strokeStyle = 'rgba(74,42,16,.86)'; const bx = s > 160 ? 26 : 190, by = [348, 30, 352, 340][k]; let u = bx; x.fillStyle = 'rgba(250,236,210,.8)'; x.fillRect(bx - 8, by - 8, 112, 74); x.fillStyle = 'rgba(40,20,8,.9)'; for (let i = 0; u < bx + 92; i++) { const w = 1 + ((i * 7 + k) % 4); x.fillRect(u, by, w, 46); u += w + 1 + ((i * 5) % 3); } x.font = '600 11px "Albert Sans"'; x.fillText('3 760 14 ' + (2040 + k * 113), bx + 4, by + 60); x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; const ax = s > 160 ? 262 : 40, ay = [40, 390, 46, 60][k]; x.beginPath(); for (const o of [0, 24]) { x.moveTo(ax + o, ay + 34); x.lineTo(ax + o, ay); x.moveTo(ax + o - 8, ay + 9); x.lineTo(ax + o, ay); x.lineTo(ax + o + 8, ay + 9); } x.moveTo(ax - 8, ay + 42); x.lineTo(ax + 32, ay + 42); x.stroke(); x.font = '600 14px "Albert Sans"'; x.textAlign = 'center'; x.fillText(['Net 500 g', 'Net 300 g', 'Net 250 g', 'Net 400 g'][k], s > 160 ? 76 : 246, [322, 130, 326, 316][k]); if (k === 1 || k === 3) { x.save(); x.translate(k === 1 ? 60 : 250, k === 1 ? 250 : 130); x.rotate(-0.2); x.strokeStyle = 'rgba(176,40,30,.6)'; x.strokeRect(-46, -17, 92, 34); x.fillStyle = 'rgba(176,40,30,.65)'; x.font = '700 15px "Albert Sans"'; x.fillText('LOT ' + (412 + k), 0, 5); x.restore(); } };
const price = (THREE, i) => cv2(THREE, 200, 40, (x) => { x.fillStyle = i % 4 === 2 ? '#ffd23f' : '#fffdf6'; x.fillRect(0, 0, 200, 40); x.fillStyle = '#1d1330'; x.font = '800 30px "Albert Sans"'; x.fillText('€' + (1.2 + ((i * 7) % 11) * 0.35).toFixed(2), 10, 31); for (let u = 112, j = 0; u < 190; j++) { const w = 1 + ((j * 7 + i) % 4); x.fillRect(u, 7, w, 26); u += w + 2; } });
async function shelf() {
  const THREE = await import('../vendor/three.min.js'), { tex, paper, flat, sheet } = await import('./things.js'), { board, wood, touch, real, pack } = await import('./surface.js'), sec = $('#shelf'), el = $('#rack'), btn = $('#shop'), out = $('#count'), msg = $('#shelf-p'), ids = ['tata-rosa', 'nuit-blanche', 'atlas-des-toits'], art = ['pasta-front', 'choc-front', 'book-front'];
  const label = ([n, a, b], k) => { const c = document.createElement('canvas'); c.width = 180; c.height = 250; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 180, 250); x.fillStyle = b; x.globalAlpha = 0.35; if (k % 3 === 0) x.fillRect(0, 170, 180, 80); else if (k % 3 === 1) { x.beginPath(); x.arc(90, 165, 46, 0, 7); x.fill(); } else x.fillRect(20, 120, 140, 90); x.globalAlpha = 1; x.font = '600 27px "Albert Sans"'; x.textAlign = 'center'; x.fillText(n, 90, 64); x.font = '500 12px "Albert Sans"'; x.fillText('Quality since always', 90, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  await document.fonts.load('600 27px "Albert Sans"'); const ink = { roughness: 0.6, wear: 0.8 }, side = flat('#cfa067', { grain: 2, ink: 2.2, roughness: 0.92 }), backs = [0, 1, 2, 3].map((k) => real({ map: plain(THREE, k), grain: 2, ink: 2.2, warp: 1.8, roughness: 0.92, wear: 0.7, edge: '#e8c795' })), cells = []; let n = 0, good = 0, round = 0, state = 'shut', cols = 7; const dull = DULL.map((d, i) => paper(label(d, i), ink)), fine = await Promise.all(art.map(async (a) => paper(await tex(a), { ...ink, roughness: 0.44, wear: 0.4 })));
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(), o = board(1.3, 0.32, 1.8, { r: 0.026, skin: { py: dull[0], ny: backs[(i * 5 + ((i / 7) | 0)) % 4], rest: side } }), m = o.children[0], at = m.material.indexOf(dull[0]), s = touch(1.3, 1.8); o.position.y = -0.16; m.castShadow = m.receiveShadow = true; pack(o); g.add(o); g.rotation.z = Math.PI; T.scene.add(g, s); cells.push({ g, s, m: { set material(v) { m.material[at] = v; } }, a: Math.PI, to: Math.PI, at: 0 }); }
  const planks = [0, 1, 2].map(() => { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 0.2), wood({ roughness: 0.6 })), rail = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.12), flat('#f6f2ff', { roughness: 0.35 })); rail.position.set(0, 0.26, 0.01); for (const o of [p, rail]) { o.castShadow = o.receiveShadow = true; g.add(o); } p.material.map = p.material.map.clone(); p.material.map.needsUpdate = true; T.scene.add(g); return g; }), tags = cells.map((_, i) => { const t = sheet(0.5, 0.1, real({ map: price(THREE, i), roughness: 0.5 })); t.receiveShadow = true; T.scene.add(t); return t; });
  const grid = () => { const s = spot(el); cols = phone() ? 4 : 7; const rows = phone() ? 3 : 2; n = cols * rows; cells.forEach((c, i) => { c.g.visible = i < n; const cw = s.w / cols, ch = s.d / rows, k = Math.min((cw * 0.86) / 1.3, (ch * 0.88) / 1.8); c.x = s.left + cw * ((i % cols) + 0.5); c.z = s.top + ch * (((i / cols) | 0) + 1) - 0.13 - 0.9 * k; c.s.visible = tags[i].visible = i < n; c.s.position.set(c.x, 0.003, c.z); c.s.scale.setScalar(k); tags[i].position.set(c.x, 0.283, s.top + ch * (((i / cols) | 0) + 1) + 0.01); tags[i].scale.setScalar(Math.min(1, cw * 1.4)); c.k = k; c.g.scale.setScalar(k); c.g.position.set(c.x, 0.17 * k, c.z); }); planks.forEach((p, r) => { p.visible = r < rows; p.position.set(s.x, 0, s.top + (s.d / rows) * (r + 1)); p.scale.x = s.w + 0.24; p.children[0].material.map.repeat.set(1, 0.06); p.children[0].material.map.offset.y = r * 0.31; }); T.wake(); }; grid(); relay.push(grid); new ResizeObserver(grid).observe(main);
  T.ticks.add((dt) => { let live = false; const now = performance.now(); for (const c of cells) if (Math.abs(c.a - c.to) > 0.003) { live = true; if (now < c.at) continue; c.a += reduced ? c.to - c.a : Math.sign(c.to - c.a) * Math.min(Math.abs(c.to - c.a), dt * 9); c.g.rotation.z = c.a; c.g.position.y = (0.17 + Math.abs(Math.sin(c.a)) * 0.75) * c.k; } return live; }); const flip = (i, up, d = 0) => { cells[i].to = up ? 0 : Math.PI; cells[i].at = performance.now() + d; T.wake(); };
  btn.addEventListener('click', async () => {
    if (state === 'look') return; state = 'look'; btn.disabled = true; sec.classList.add('lit'); good = (Math.random() * n) | 0; const w = round++ % 3; el.dataset.good = ids[w]; cells.forEach((c, i) => { c.m.material = i === good ? fine[w] : dull[(i * 3 + round) % 7]; if (i < n) flip(i, true, ((i % cols) + ((i / cols) | 0)) * 45); }); msg.textContent = 'Look.'; for (const s of [3, 2, 1]) { out.textContent = s; await wait(1000); }
    out.textContent = ''; for (let i = 0; i < n; i++) flip(i, false, (i % cols) * 25); sec.classList.remove('lit'); msg.textContent = 'Shop closed. Which one do you remember? Turn it over.'; state = 'ask'; btn.disabled = false; btn.textContent = 'Let me look again';
  });
  el.addEventListener('click', (e) => { const x = e.clientX / 100, z = (e.clientY + scrollY) / 100, i = cells.findIndex((c, j) => j < n && Math.abs(x - c.x) < 0.65 * c.k && Math.abs(z - c.z) < 0.9 * c.k); if (i < 0 || state === 'look') return; if (state === 'shut') return btn.click(); flip(i, true); if (i === good) { state = 'done'; const p = byId(el.dataset.good); msg.innerHTML = `That one is mine. <a href="project.html?id=${p.id}">Read how ${p.name} was made</a>`; btn.textContent = 'Open the shop again'; } else if (state === 'ask') msg.textContent = 'You found a plain one. Nobody remembers those, that is the point. Try another.'; });
}

/* ---------- stickers ---------- */
async function stickers() {
  const im = $$('#sheet img'), th = await Promise.all(im.map((e) => sticker(e.dataset.s))), B = th.map((t, i) => { const b = new Body(t, { st: true, ghost: true }); b.im = im[i]; T.add(b); return b; });
  const lay = () => B.forEach((b, i) => { if (b.gone || b.mode !== 'free') return; const s = spot(im[i]); b.setScale(s.w / 1.8); b.put(s.x, s.z, ((i * 37) % 11 - 5) * 0.02, 0.004 * i); }); lay(); relay.push(lay); $('#sheet').classList.add('on'); new ResizeObserver(lay).observe(main);
  const drop = T.onDrop; T.onDrop = (b, v) => { if (b.st) { b.vx *= 0.25; b.vz *= 0.25; b.gone = true; } else drop(b, v); };
  T.ticks.add((dt) => { let live = false; for (const b of B) { if (b.mode !== 'held' && !b.awake && !b.curl) continue; const held = b.mode === 'held', s = held && !b.gone ? spot(b.im) : null, near = s && Math.hypot(b.x - s.x, b.z - s.z) < 1.4; b.curl = b.thing.peel(held ? (near ? 0.75 : 0.32) : b.y > 0.3 ? 0.2 : 0, dt); live = b.curl || live; } return live; });
}

/* ---------- the stamp ---------- */
function stamping() {
  const pad = $('#pad'), q = $$('.ink', pad), b = new Body(stamp(), { stamp: true }), tin = new Body(inkpad(), { fixed: true, pick: false }); let i = 0, busy = false; const rest = () => { const s = spot(pad); return [Math.min(T.vw / 100 - b.w * 0.5, s.left + s.w - b.w * 0.4), s.top + s.d - b.d * 0.12]; }, lay = () => { if (b.mode !== 'free') return; const k = q[0].offsetWidth / 210; tin.setScale(k); tin.put(...rest(), -0.2); b.setScale(k); b.put(...rest(), -0.2, tin.h + 0.01); }; T.add(tin); T.add(b); lay(); relay.push(lay); new ResizeObserver(lay).observe(main); pad.classList.add('on');
  press = () => {
    const s = spot(pad); if (busy || !b.hot || b.x < s.left || b.x > s.left + s.w || b.z < s.top || b.z > s.top + s.d) return; b.hot = 0; busy = true; const e = q[i % q.length]; i++; const w = e.offsetWidth / 100, h = e.offsetHeight / 100, x = clamp(b.x - s.left, w / 2 + 0.1, Math.max(w / 2 + 0.1, s.w - w / 2 - 0.1)), z = clamp(b.z - s.top, h / 2 + 0.1, s.d - h / 2 - 0.1), a = clamp((-b.a * 180) / Math.PI, -12, 12);
    e.classList.remove('wet'); void e.offsetWidth; e.style.cssText = `left:${x * 100}px;top:${z * 100}px;--a:${a}deg;z-index:${i}`; e.classList.add('wet', 'down'); pad.animate([{ transform: 'none' }, { transform: 'translateY(4px)' }, { transform: 'none' }], 130); b.vx = b.vz = b.vy = 0; setTimeout(() => { if (b.mode === 'free') T.send(b, ...rest(), -0.2, { time: 0.6, hop: 1.5 }); busy = false; }, 420);
  };
  const grab = T.onGrab; T.onGrab = (o) => { if (o === b) b.hot = 1; else grab(o); }; const drop = T.onDrop; T.onDrop = (o, v) => { if (o === b) { o.vx *= 0.2; o.vz *= 0.2; o.vy = -9; } else drop(o, v); };
  $('#stampit').addEventListener('click', () => { if (busy || b.mode !== 'free') return; const s = spot(pad), P = [[0.3, 0.26], [0.66, 0.46], [0.34, 0.74], [0.64, 0.18]][i % 4]; T.send(b, s.left + s.w * P[0], s.top + s.d * P[1], (Math.random() - 0.5) * 0.4, { time: 0.5, hop: 2.2 }); setTimeout(() => { Object.assign(b, { hot: 1, y: 0.5, vy: -9, awake: true, mode: 'free', on: null }); T.wake(); }, reduced ? 30 : 520); });
}

/* ---------- everything goes in the parcel ---------- */
function parcel() {
  const el = $('#boxspot'), sec = $('#send'); box = new Parcel(T); let shut = 0, want = 0, seal = 0, go = 0, back = 0, sent = false; const lay = () => { if (go && back < 1) return; const s = spot(el), x = box.x, z = box.z; box.put(s.x, s.z, Math.min(s.w / 6.6, s.d / 5.6)); if (packed && x !== undefined) items.forEach((b) => { if (!b.cage) return; const u = box.x - x, v = box.z - z; b.x += u; b.z += v; b.cage = b.cage.map((q) => q + u); b.zone = b.zoneC = b.zone.map((q) => q + v); b.awake = true; }); }; lay(); relay.push(lay); new ResizeObserver(lay).observe(main);
  const pack = (on) => {
    packed = on; putBack(); if (on && tidy) untidy(); const k = box.s, w = (box.w / 2) * k, d = (box.d / 2) * k; let i = 0;
    items.forEach((b, id) => { Object.assign(b, { to: 0, mode: 'free', want: 0, away: false, hidden: on && sent, pick: !(on && sent) }); if (on) { b.setScale(k * 0.66); b.cage = [box.x - w, box.x + w]; b.zone = b.zoneC = [box.z - d, box.z + d]; b.put(box.x + (Math.random() - 0.5) * w * 1.1, box.z + (Math.random() - 0.5) * d * 0.9, Math.random() * 6, reduced ? 0.1 + i * 0.1 : 4 + i * 0.75); b.vy = -5; } else { b.cage = null; b.zone = zone; b.setScale(size); b.put(...place(id), 0.02 + i * 0.12); } i++; });
  };
  T.ticks.add((dt) => { box.shade.position.x = box.g.position.x;
    const top = spot(sec).top - scrollY / 100, H = innerHeight / 100; if (!packed && top < H * 0.62) pack(true); else if (packed && top > H * 1.6) pack(false);
    if (packed) items.forEach((b) => { if (!b.cage || b.mode !== 'free') return; const [x0, x1] = b.cage, m = Math.max(Math.min(b.w, b.d) * 0.5, Math.min((x1 - x0) * 0.3, Math.abs(Math.cos(b.a)) * b.w * 0.46)); if (b.x < x0 + m) { b.x = x0 + m; b.vx = Math.abs(b.vx) * 0.3; } if (b.x > x1 - m) { b.x = x1 - m; b.vx = -Math.abs(b.vx) * 0.3; } });
    let live = false; if (shut !== want) { shut += Math.sign(want - shut) * Math.min(Math.abs(want - shut), reduced ? 1 : dt / 1.1); box.set(shut); live = true; if (sent && shut > 0.25) items.forEach((b) => { if (b.mode === 'free') { const top = box.h * box.s * 0.8; if (b.y + b.h > top) b.y = Math.max(0.01, top - b.h); b.vy = 0; b.awake = false; } }); } if (sent && sent !== 'next' && shut === 1 && seal < 1) { if (!seal) items.forEach((b) => (b.hidden = true)); seal = Math.min(1, seal + dt / 0.8); box.seal(seal); live = true; }
    if (seal === 1 && go < 1) { go = Math.min(1, go + dt / 1.6); const v = Math.max(0, go - 0.35) / 0.65; box.g.position.x = box.x + (v * v * T.vw) / 100; box.g.rotation.y = -v * 0.25; live = true; if (go === 1) { sent = 'next'; box.set(0); box.seal(0); } } if (sent === 'next' && back < 1) { back = Math.min(1, back + dt / 0.9); const v = 1 - Math.pow(1 - back, 3); box.g.position.x = box.x - ((1 - v) * T.vw) / 100; box.g.rotation.y = (1 - v) * 0.3; live = true; } return live;
  });
  form($('.ship'), (d, f) => { sent = true; items.forEach((b) => (b.pick = false)); want = 1; const s = $('#sent'); s.textContent = `Taped and on its way, ${d.name.trim().split(' ')[0]}. I will write to ${d.email} within two working days.`; setTimeout(() => { f.hidden = true; s.hidden = false; s.focus({ preventScroll: true }); }, reduced ? 0 : 700); T.wake(); });
}

/* ---------- no WebGL: the same work as pictures ---------- */
function fallback() {
  seg($('.tidy'), (v) => { const ul = $('#things'), P = (l) => byId($('a', l).dataset.id); [...ul.children].sort((a, b) => { const p = P(a), q = P(b); return v === 'year' ? q.year - p.year : v === 'client' ? p.client.localeCompare(q.client) : v === 'hue' ? p.hue - q.hue : Math.random() - 0.5; }).forEach((l) => ul.append(l)); });
  form($('.ship'), (d, f) => { f.hidden = true; const s = $('#sent'); s.hidden = false; s.textContent = `Thank you, ${d.name.trim().split(' ')[0]}. I will write to ${d.email} within two working days.`; }); $('#shelf').hidden = true; $('#stampit').hidden = true;
}

/* ---------- ?reel: an unattended tour ---------- */
async function reel() {
  root.classList.add('reel'); const go = (y, ms) => new Promise((r) => { const a = scrollY, t0 = performance.now(), f = (t) => { const k = clamp((t - t0) / ms), e = k * k * (3 - 2 * k); scrollTo(0, a + (y - a) * e); if (k < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }), to = (s, ms = 1500) => { const e = $(s); return go(e.offsetTop + Math.max(0, e.offsetHeight - innerHeight) * 0.5, ms); };
  await wait(2600); for (const id of ['trois-soeurs', 'tata-rosa', 'belote-de-nuit']) { look(items.get(id)); await wait(900); toggle(); await wait(1700); putBack(); await wait(450); }
  for (const v of ['hue', 'year', 'mess', 'mess']) { $(`.tidy [data-v=${v}]`).click(); await wait(1600); }
  await to('#fold', 2600); await wait(1200); await to('#shelf'); $('#shop').click(); await wait(4600); await to('#stick'); await wait(900); await to('#say'); for (let i = 0; i < 3; i++) { $('#stampit').click(); await wait(1500); } await to('#send', 1700); await wait(2600);
}
