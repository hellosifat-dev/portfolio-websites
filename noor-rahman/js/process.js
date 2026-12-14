// How I work: the fold lab (a real V-fold, solved live) and a cutting template you can print.
import { $, reduced, toast, watch, clamp } from './core.js';
import { STEPS, FAQ } from './data.js';
import { C, at, cut, svg, rect, layerCanvas, palm, tree, house, boat, tiger, waves, palace } from './paper.js';

$('#steps').innerHTML = STEPS.map((s) => `<li><span class="days">${s.days}</span><h3>${s.name}</h3><p>${s.text}</p></li>`).join('');
$('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

/* ---------- the five steps are one long strip, folded like a concertina: scroll or pull to open it ---------- */
import('./concertina.js').then((m) => m.concertina($('#steps')));

/* ---------- fold lab ---------- */
const PX = 2.1; // screen px per millimetre before scaling
const ART = {
  palace: ['Pink palace', (c) => { at(c, 0, -8, 1, (k) => palace(k)); [-280, 280].forEach((x) => at(c, x, -6, 0.9, (k) => palm(k, { h: 230 }))); cut(c, waves(760, 24, 12, 7), C.aqua, 6); }],
  tiger: ['Tiger', (c) => { [-270, 270].forEach((x, i) => at(c, x, -10, 1.3, (k) => tree(k, { seed: i + 3 }))); at(c, 0, -16, 2, (k) => tiger(k)); cut(c, svg('M-380 0V-26C-200-50 200-50 380-26V0Z'), '#7a4a3a', 6); }],
  street: ['Street', (c) => { [[-285, C.lemon, 320, 2], [-95, C.rose, 390, 5], [95, C.aqua, 340, 9], [285, C.orange, 300, 12]].forEach(([x, a, h, seed]) => at(c, x, 0, 1, (k) => house(k, { w: 186, h, a, seed, shut: C.leaf }))); cut(c, rect(-380, -14, 760, 14), C.violet, 5); }],
  boat: ['Boat', (c) => { cut(c, svg('M-330 0A330 330 0 0 1 330 0Z'), C.marigold, 10); cut(c, svg('M-240 0A240 240 0 0 1 240 0Z'), C.lemon, 8); at(c, 0, -30, 1.2, (k) => boat(k, { sail: C.teal, hood: C.pink })); cut(c, waves(760, 44, 12, 9), C.river, 7); }]
};
const st = { art: 'palace', open: 180, phi: 56, h: 90 }, L = $('#half-l'), R = $('#half-r'), pl = $('#page-l'), pr = $('#page-r'), world = $('#world');
const rad = (d) => (d * Math.PI) / 180;
$('#l-art').innerHTML = Object.entries(ART).map(([k, [l]]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === st.art}">${l}</button>`).join('');
const m3 = (x, y, z, p) => `matrix3d(${[x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1].map((v) => v.toFixed(5)).join(',')})`;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function art() { const cv = layerCanvas(ART[st.art][1], 760, 470, 1); [L, R].forEach((e, i) => { const c = e.getContext('2d'); e.width = 380; e.height = 470; c.drawImage(cv, i * -380, 0); }); }
function fold() { // CSS has y pointing down, so every "up" is negative here
  const h = rad(clamp(st.open, 4, 180) / 2), p = rad(180 - st.phi), sp = Math.sin(p), cp = Math.cos(p), sh = Math.sin(h), ch = Math.cos(h);
  let y = -cp, z = sp * ch; const n = Math.hypot(y, z) || 1; y /= n; z /= n;
  const down = [0, y, -z], r = [sp * sh, -sp * ch, cp], l = [sp * sh, sp * ch, -cp], at0 = [0, 0, -70];
  R.style.transform = m3(r, down, cross(r, down), at0); L.style.transform = m3(l, down, cross(l, down), at0);
  const k = st.h / 90; R.style.setProperty('--k', k); [L, R].forEach((e) => { e.style.width = `${95 * PX}px`; e.style.height = `${117 * PX * k}px`; e.style.top = `${-117 * PX * k}px`; });
  pl.style.transform = `rotateZ(${90 - st.open / 2}deg) rotateX(90deg)`; pr.style.transform = `rotateZ(${-(90 - st.open / 2)}deg) rotateX(90deg)`;
  const lean = Math.round((Math.atan2(z, y) * 180) / Math.PI), tall = Math.round(117 * k * y); $('#say').textContent = st.open > 174 ? `Fully open: the piece stands up straight, ${Math.round(117 * k)} mm tall.` : st.open < 12 ? 'Closed: everything lies flat between the covers.' : `Open ${st.open}°: the crease leans ${lean}° forward and the top is ${tall} mm above the page.`;
  const need = Math.round(117 * k - 70); $('#warn').textContent = 117 * k > 145 ? `Too tall: when the book closes it would stick out ${need - 75} mm past the edge.` : 'It fits inside the book when closed.'; $('#warn').classList.toggle('bad', 117 * k > 145);
}
['open', 'phi', 'h'].forEach((k) => $(`#l-${k}`).addEventListener('input', (e) => { st[k] = Number(e.target.value); $(`#v-${k}`).textContent = `${st[k]}${k === 'h' ? '%' : '°'}`; fold(); }));
$('#l-art').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.art = b.dataset.k; $('#l-art').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); art(); play(); });
let anim = 0;
function play() { const o = $('#l-open'); cancelAnimationFrame(anim); if (reduced) return fold(); const t0 = performance.now(); const f = (t) => { const k = clamp((t - t0) / 1700), e = k < 0.42 ? 1 - Math.sin((k / 0.42) * Math.PI / 2) * 0.98 : 0.02 + (1 - Math.pow(1 - (k - 0.42) / 0.58, 3)) * 0.98; st.open = Math.round(180 * e); o.value = st.open; $('#v-open').textContent = `${st.open}°`; fold(); if (k < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); }
$('#l-play').addEventListener('click', play);
/* or take the page by its edge */
const lv = $('.lab-view'); let held = null; lv.addEventListener('pointerdown', (e) => { cancelAnimationFrame(anim); held = [e.clientX, st.open, e.clientX < lv.getBoundingClientRect().left + lv.clientWidth / 2 ? -1 : 1]; if (e.pointerType === 'mouse') lv.setPointerCapture(e.pointerId); });
lv.addEventListener('pointermove', (e) => { if (!held) return; st.open = Math.round(clamp(held[1] + (e.clientX - held[0]) * held[2] * 0.5, 4, 180)); $('#l-open').value = st.open; $('#v-open').textContent = `${st.open}°`; fold(); }); ['pointerup', 'pointercancel'].forEach((n) => lv.addEventListener(n, () => (held = null)));
document.fonts.ready.then(() => { art(); fold(); }); art(); fold(); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); play(); } }, { threshold: 0.5 }).observe(world);

/* a true-to-size template: solid = cut, dashed = fold, grey = glue tab */
$('#l-save').addEventListener('click', () => {
  const k = st.h / 90, w = 95, h = 117 * k, a = st.phi, x = 148.5, y = 30 + h, t = 9, drop = Math.cos(rad(a)) * w, sx = Math.sin(rad(a)) * w;
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210" font-family="sans-serif" font-size="4"><g fill="none" stroke="#000" stroke-width=".35"><path d="M${x - w} ${30}H${x + w}V${y}L${x + w - 5} ${y + t}H${x + 5}L${x} ${y}L${x - 5} ${y + t}H${x - w + 5}L${x - w} ${y}Z"/><path stroke-dasharray="3 2" d="M${x} 30V${y}M${x - w} ${y}H${x + w}"/></g><g transform="translate(0 ${Math.min(176, y + 26)})"><path d="M${x} -6V22" stroke="#d00" stroke-width=".35" stroke-dasharray="3 2"/><path d="M${x} 0L${x + sx} ${-drop}M${x} 0L${x - sx} ${-drop}" stroke="#888" stroke-width=".6"/><text x="${x + 4}" y="20">Glue the tabs along the grey lines on your folded card, ${a}° from the centre fold.</text></g><text x="12" y="14">Pop-up template by Noor Rahman. Print at 100 %. Solid: cut. Dashed: fold.</text></svg>`;
  const u = document.createElement('a'); u.href = URL.createObjectURL(new Blob([out], { type: 'image/svg+xml' })); u.download = 'pop-up-template.svg'; u.click(); setTimeout(() => URL.revokeObjectURL(u.href), 4000); toast('Template saved. Print it at 100 %.');
});
watch();
