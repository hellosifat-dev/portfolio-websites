// Finish one yourself: a pencil drawing made from the painting, and wet colour that only goes where the brush went.
import { art } from './shots.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], W = 1200, H = 800;
const view = $('#easel'), out = view.getContext('2d'); view.width = W; view.height = H;
const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: false }); };
const pencil = layer(), colour = layer(), mask = layer(), tint = layer(), mix = layer();
let pigment = 'real', size = 46, last = null, dirty = false, ready = false, touched = false, seed = 1, current = '';
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('paused');
async function open(name) { ready = false; current = name; const im = new Image(); im.src = art(name + '.webp').img; await im.decode(); if (current !== name) return;
  colour.drawImage(im, 0, 0, W, H); const s = document.createElement('canvas'); s.width = W; s.height = H; const g = s.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(1.4px)'; g.drawImage(im, 0, 0, W, H);
  const p = g.getImageData(0, 0, W, H).data, l = new Float32Array(W * H); for (let i = 0; i < l.length; i++) l[i] = (p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11) / 255;
  const o = pencil.createImageData(W, H), d = o.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = l[i - 1] ?? l[i], b = l[i + 1] ?? l[i], c = l[i - W] ?? l[i], e = l[i + W] ?? l[i];
    let k = Math.min(1, Math.max(0, Math.hypot(b - a, e - c) * 4.6 - .16)); const grain = .55 + .45 * Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5 % 1); k *= grain; if (l[i] < .42 && (x + y * 2) % 9 < 3) k = Math.max(k, (.42 - l[i]) * 1.15 * grain);
    d[i * 4] = 246 - k * 190; d[i * 4 + 1] = 239 - k * 190; d[i * 4 + 2] = 224 - k * 180; d[i * 4 + 3] = 255; }
  pencil.putImageData(o, 0, 0); wipe(); ready = true; dirty = true; show(); }
function wipe() { mask.clearRect(0, 0, W, H); tint.clearRect(0, 0, W, H); dirty = true; show(); }
let raf = 0; const show = () => { if (!raf) raf = requestAnimationFrame(compose); };
function compose() { raf = 0; if (!dirty) return; dirty = false; out.globalCompositeOperation = 'source-over'; out.drawImage(pencil.canvas, 0, 0);
  mix.globalCompositeOperation = 'copy'; mix.drawImage(mask.canvas, 0, 0); mix.globalCompositeOperation = 'source-in'; mix.drawImage(colour.canvas, 0, 0); out.drawImage(mix.canvas, 0, 0);
  out.globalCompositeOperation = 'multiply'; out.drawImage(tint.canvas, 0, 0); out.globalCompositeOperation = 'source-over'; }
// one stroke is forty bristles, each with its own load of paint
const hairs = Array.from({ length: 40 }, () => [rnd() * 2 - 1, .25 + rnd() * .75]);
function stroke(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n, target = pigment === 'real' ? [mask] : pigment === 'water' ? [mask, tint] : [tint];
  for (const g of target) { g.globalCompositeOperation = pigment === 'water' ? 'destination-out' : 'source-over'; g.lineCap = 'round'; g.strokeStyle = pigment === 'real' || pigment === 'water' ? '#000' : pigment;
    for (const [o, load] of hairs) { const k = o * w * .5, j = (rnd() - .5) * 3; g.globalAlpha = load * (pigment === 'real' ? .8 : pigment === 'water' ? .5 : .22); g.lineWidth = w / 14 + load * w / 12; g.beginPath(); g.moveTo(a[0] + nx * k, a[1] + ny * k); g.lineTo(b[0] + nx * k + j, b[1] + ny * k + j); g.stroke(); } g.globalAlpha = 1; }
  dirty = true; show(); }
const pos = (e) => [e.offsetX / view.clientWidth * W, e.offsetY / view.clientHeight * H];
view.addEventListener('pointerdown', (e) => { if (!ready) return; touched = true; view.setPointerCapture(e.pointerId); last = pos(e); stroke(last, [last[0] + 1, last[1] + 1], size * W / 1200); });
view.addEventListener('pointermove', (e) => { if (!last) return; const p = pos(e); if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 3) return; stroke(last, p, size); last = p; });
const lift = () => last = null; view.addEventListener('pointerup', lift); view.addEventListener('pointercancel', lift);
const pick = (list, b) => list.forEach((x) => x.setAttribute('aria-pressed', x === b));
const pots = $$('.pot'), brushes = $$('.brushes button'), thumbs = $$('.choose button'), told = $('#told');
pots.forEach((b) => b.addEventListener('click', () => { pigment = b.value; pick(pots, b); told.textContent = b.dataset.say; }));
brushes.forEach((b) => b.addEventListener('click', () => { size = +b.value; pick(brushes, b); }));
thumbs.forEach((b) => b.addEventListener('click', () => { pick(thumbs, b); touched = false; open(b.value).then(demo); }));
$('#wash').addEventListener('click', () => { touched = true; wipe(); told.textContent = 'Clean pencil again. Start anywhere.'; });
$('#fill').addEventListener('click', () => { touched = true; const p = pigment; pigment = 'real'; let y = 30, dir = 1; const row = () => { for (let i = 0; i < 12; i++) stroke([dir > 0 ? i * 100 : W - i * 100, y + rnd() * 16], [dir > 0 ? (i + 1) * 100 : W - (i + 1) * 100, y + rnd() * 16], 96); y += 46; dir = -dir; if (y < H + 40) setTimeout(row, reduce() ? 0 : 42); else pigment = p; }; row(); });
$('#save').addEventListener('click', () => view.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'painted-with-bonna.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); told.textContent = 'Saved as painted-with-bonna.png. Sign the back.'; }, 'image/png'));
// the first strokes are hers
function demo() { if (touched) return; const f = art(current + '.webp').focus, cx = f[0] * W, cy = f[1] * H - 30, n = 150; let i = 0, a = null; const at = (k) => { const u = k / n; return [cx + Math.sin(u * 34) * (150 + 90 * u), cy - 190 + u * 480]; };
  const go = () => { if (touched) return; for (let q = 0; q < (reduce() ? n : 2) && i < n; q++) { const b = at(i++); if (a) stroke(a, b, 74); a = b; } if (i < n) requestAnimationFrame(go); }; go(); }
new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); open(thumbs[0].value).then(() => setTimeout(demo, 500)); }, { rootMargin: '10% 0px' }).observe(view);
