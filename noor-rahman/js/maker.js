// Scene maker: pick pieces from the tray, arrange them on the desk, save the picture as a PNG.
import { $, $$, store, toast, clamp, isReel } from './core.js';
import { Desk, PIECES, SKIES, STARTS, surprise, thumb } from './desk.js';

const KEY = 'noor-scene', cv = $('#desk'), tray = $('#tray'), tabs = $('#tabs'), bar = $('#bar'), hint = $('#hint');
const past = []; let held = '';
const snap = () => JSON.stringify({ sky: desk.sky, items: desk.items });
const desk = new Desk(cv, {
  onChange() { const n = snap(); if (n === held) return; past.push(held); if (past.length > 60) past.shift(); held = n; store.set(KEY, JSON.parse(n)); $('#undo').disabled = !past.length; count(); },
  onSelect(it) { bar.classList.toggle('on', !!it); bar.inert = !it; hint.hidden = !!it; if (!it) return; $('#piece').textContent = PIECES[it.t][0]; $('#size').value = Math.round(it.s * 100); $('#turn').value = Math.round((it.r * 180) / Math.PI); const n = PIECES[it.t][3].length; $('#colours').innerHTML = n < 2 ? '' : PIECES[it.t][3].map((_, i) => `<button type="button" data-c="${i}" aria-label="Colour ${i + 1}" aria-pressed="${i === it.c}"></button>`).join(''); $$('#colours button').forEach((b, i) => b.append(thumb(it.t, i, 72))); }
});
const count = () => ($('#count').textContent = desk.items.length === 1 ? '1 piece' : `${desk.items.length} pieces`);
const open = (s, quiet) => { desk.load(s); if (!quiet) desk.onChange(); sky(); count(); };

/* skies */
$('#skies').innerHTML = Object.entries(SKIES).map(([k, [l, a, b]]) => `<button type="button" data-s="${k}" aria-pressed="false" style="--a:${a};--b:${b}"><i></i>${l}</button>`).join('');
const sky = () => $$('#skies button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === desk.sky));
$('#skies').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { desk.setSky(b.dataset.s); sky(); } });

/* tray */
const groups = [...new Set(Object.values(PIECES).map((p) => p[1]))];
tabs.innerHTML = groups.map((g, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="tray" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${g}</button>`).join('');
function show(i) { $$('button', tabs).forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; }); tray.setAttribute('aria-labelledby', `tab-${i}`); tray.innerHTML = ''; Object.entries(PIECES).filter(([, p]) => p[1] === groups[i]).forEach(([id, p], n) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = id; b.style.setProperty('--i', n); b.append(thumb(id, 0, 150)); const s = document.createElement('span'); s.textContent = p[0]; b.append(s); tray.append(b); }); }
tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show($$('button', tabs).indexOf(b)); });
tabs.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const l = $$('button', tabs), i = (l.indexOf(document.activeElement) + d + l.length) % l.length; show(i); l[i].focus(); });
let ghost = null;
tray.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.dragged) return; desk.add(b.dataset.t, 640 + Math.random() * 320, 560 + Math.random() * 120); });
tray.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') { ghost = { b, x: e.clientX, y: e.clientY }; delete b.dataset.dragged; } });
addEventListener('pointermove', (e) => { if (!ghost) return; if (!ghost.el && Math.hypot(e.clientX - ghost.x, e.clientY - ghost.y) > 8) { ghost.el = thumb(ghost.b.dataset.t, 0, 190); ghost.el.className = 'ghost'; document.body.append(ghost.el); } if (ghost.el) ghost.el.style.transform = `translate(${e.clientX - 95}px,${e.clientY - 95}px)`; });
addEventListener('pointerup', (e) => { if (!ghost) return; const g = ghost; ghost = null; if (!g.el) return; g.el.remove(); g.b.dataset.dragged = 1; setTimeout(() => delete g.b.dataset.dragged, 50); const r = cv.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { const p = desk.pos(e); desk.add(g.b.dataset.t, p.x, p.y); } });
tray.addEventListener('dragstart', (e) => e.preventDefault());

/* tools for the piece in hand */
$('#size').addEventListener('input', (e) => desk.edit((i) => (i.s = clamp(e.target.value / 100, 0.35, 3)))); $('#turn').addEventListener('input', (e) => desk.edit((i) => (i.r = (e.target.value * Math.PI) / 180)));
$('#colours').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { const n = Number(b.dataset.c); desk.edit((i) => (i.c = n)); $$('#colours button')[n]?.focus(); } });
const ACT = { flip: () => desk.edit((i) => (i.f *= -1)), up: () => desk.order(1), down: () => desk.order(-1), copy: () => desk.copy(), del: () => { desk.remove(); cv.focus(); } };
bar.addEventListener('click', (e) => ACT[e.target.closest('[data-do]')?.dataset.do]?.());
function undo() { if (!past.length) return; const p = past.pop(); held = p; desk.load(JSON.parse(p)); store.set(KEY, JSON.parse(p)); sky(); count(); $('#undo').disabled = !past.length; }
$('#undo').addEventListener('click', undo); addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input,textarea')) { e.preventDefault(); undo(); } });
$('#surprise').addEventListener('click', () => open(surprise())); $('#clear').addEventListener('click', () => { open({ sky: desk.sky, items: [] }); toast('Desk cleared. Undo brings it back.'); });
$('#starts').innerHTML = Object.entries(STARTS).map(([k, s]) => `<button type="button" class="chip" data-k="${k}">${s.name}</button>`).join(''); $('#starts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) open(STARTS[b.dataset.k]); });
$('#save').addEventListener('click', async () => { if (!desk.items.length) return toast('Put at least one piece on the desk first.'); const b = await desk.png(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-paper-scene.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Saved as my-paper-scene.png'); });
show(0); const kept = store.get(KEY, null); open(kept?.items?.length ? kept : STARTS.street, true); held = snap();

if (isReel) setTimeout(async () => { const w = (n) => new Promise((r) => setTimeout(r, n)); open(STARTS.river, true); for (const [t, x, y] of [['kite', 1060, 260], ['tiger', 560, 860], ['lamp', 360, 300], ['rainy', 1120, 800]]) { await w(900); desk.add(t, x, y); } await w(900); desk.setSky('dusk'); sky(); await w(1100); desk.setSky('night'); sky(); await w(1100); open(STARTS.roof, true); }, 900);
