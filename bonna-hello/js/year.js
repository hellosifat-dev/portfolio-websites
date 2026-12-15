// The Bengali year on a wheel. Push it, let it run, and read the day under the needle.
import { SEASONS } from './data.js';
const $ = (s) => document.querySelector(s), NS = 'http://www.w3.org/2000/svg', wheel = $('#wheel'), svg = $('#disc'), turn = $('#turn');
const MONTHS = [['বৈশাখ', 'Boishakh', 31], ['জ্যৈষ্ঠ', 'Joishtho', 31], ['আষাঢ়', 'Asharh', 31], ['শ্রাবণ', 'Srabon', 31], ['ভাদ্র', 'Bhadro', 31], ['আশ্বিন', 'Ashshin', 31], ['কার্তিক', 'Kartik', 30], ['অগ্রহায়ণ', 'Ogrohayon', 30], ['পৌষ', 'Poush', 30], ['মাঘ', 'Magh', 30], ['ফাল্গুন', 'Falgun', 29], ['চৈত্র', 'Choitro', 30]];
const BN = ['গ্রীষ্ম', 'বর্ষা', 'শরৎ', 'হেমন্ত', 'শীত', 'বসন্ত'], digits = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const el = (n, a, p = turn) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
const at = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [(Math.cos(a) * r).toFixed(1), (Math.sin(a) * r).toFixed(1)]; };
const defs = el('defs', {}, svg), [x0, y0] = at(392, -29.6), [x1, y1] = at(392, 29.6), [x2, y2] = at(128, 29), [x3, y3] = at(128, -29);
el('path', { d: `M${x0} ${y0}A392 392 0 0 1 ${x1} ${y1}L${x2} ${y2}A128 128 0 0 0 ${x3} ${y3}Z` }, el('clipPath', { id: 'slice' }, defs));
el('circle', { r: 492, fill: '#e9c069' }); el('circle', { r: 478, fill: '#5a1d12' }); el('circle', { r: 400, fill: '#f3e3bb' });
SEASONS.forEach((s, k) => { const g = el('g', { transform: `rotate(${k * 60 + 30})` }), c = el('g', { 'clip-path': 'url(#slice)' }, g), w = 620, h = w / 1.5;
  el('image', { href: s.img, width: w, height: h, x: Math.max(200 - w, Math.min(-200, -s.eyes[0] * w)), y: Math.max(-126 - h, Math.min(-396, -290 - s.eyes[1] * h)), preserveAspectRatio: 'none' }, c); });
MONTHS.forEach(([bn], m) => { const id = 'arc' + m, [a, b] = at(428, m * 30 + 1), [c, d] = at(428, m * 30 + 29); el('path', { id, d: `M${a} ${b}A428 428 0 0 1 ${c} ${d}` }, defs);
  const t = el('text', { fill: '#ffe2a0', 'font-size': 38, 'text-anchor': 'middle', style: 'font-family:var(--bn)' }); const p = el('textPath', { href: '#' + id, startOffset: '50%' }, t); p.textContent = bn;
  for (let i = 0; i < 10; i++) { const r = m * 30 + i * 3, [p1, q1] = at(i ? 468 : 402, r), [p2, q2] = at(478, r); el('line', { x1: p1, y1: q1, x2: p2, y2: q2, stroke: '#e9c069', 'stroke-width': i ? 1.6 : 3 }); } });
el('circle', { r: 122, fill: '#e9c069' }); el('circle', { r: 112, fill: '#5a1d12' }); for (let i = 0; i < 12; i++) el('ellipse', { cy: -66, rx: 13, ry: 36, transform: `rotate(${i * 30})`, fill: i % 2 ? '#e9c069' : '#fff4da' }); el('circle', { r: 20, fill: '#c7452a' });
// day of the Bengali year for a date: 1 Boishakh is 14 April
const day0 = (d) => { let y = d.getFullYear(); let s = new Date(y, 3, 14); if (d < s) s = new Date(--y, 3, 14); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - s) / 864e5); };
const angleOf = (n) => { let m = 0; while (m < 11 && n >= MONTHS[m][2]) n -= MONTHS[m++][2]; return m * 30 + Math.min(n + .5, MONTHS[m][2]) / MONTHS[m][2] * 30; };
const today = angleOf(day0(new Date())), [tx, ty] = at(440, today); el('circle', { cx: tx, cy: at(487, today)[1], r: 0 }); { const [a, b] = at(485, today); el('circle', { cx: a, cy: b, r: 11, fill: '#ff5a36', stroke: '#fff4da', 'stroke-width': 4 }); }
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('paused');
let angle = today, speed = 0, goal = null, hold = null, raf = 0, shown = -1, label = '';
function paint() { turn.setAttribute('transform', `rotate(${-angle})`); const a = ((angle % 360) + 360) % 360, m = Math.floor(a / 30) % 12, d = Math.min(MONTHS[m][2], Math.floor((a - m * 30) / 30 * MONTHS[m][2]) + 1), k = Math.floor(m / 2), s = SEASONS[k];
  const t = `${digits(d)} ${MONTHS[m][0]}`; if (t !== label) { label = t; $('#date').textContent = t; let n = d - 1; for (let i = 0; i < m; i++) n += MONTHS[i][2]; const g = new Date(2026, 3, 14 + n); $('#greg').textContent = `${d} ${MONTHS[m][1]}, around ${g.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`; wheel.setAttribute('aria-valuenow', n + 1); wheel.setAttribute('aria-valuetext', `${d} ${MONTHS[m][1]}, ${s.en}`); }
  if (k !== shown) { shown = k; $('#yname').textContent = `${s.name}, ${s.en.toLowerCase()}`; $('#yline').textContent = s.line; $('.year').style.setProperty('--ground', s.ground); [...$('#paints').children].forEach((li, i) => li.style.background = s.swatches[i]); $('#yopen').href = 'season.html?s=' + s.id; } }
function run() { raf = 0; if (hold) return; if (goal !== null) { const d = goal - angle; speed = speed * .82 + d * .035; if (Math.abs(d) < .05 && Math.abs(speed) < .02) { angle = goal; goal = null; speed = 0; } } else speed *= .975; angle += speed; paint(); if (Math.abs(speed) > .004 || goal !== null) raf = requestAnimationFrame(run); }
const go = () => { if (!raf) raf = requestAnimationFrame(run); };
const bearing = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
wheel.addEventListener('pointerdown', (e) => { wheel.setPointerCapture(e.pointerId); goal = null; speed = 0; hold = { a: bearing(e), t: e.timeStamp }; });
wheel.addEventListener('pointermove', (e) => { if (!hold) return; const b = bearing(e); let d = b - hold.a; if (d > 180) d -= 360; if (d < -180) d += 360; angle -= d; const dt = Math.max(4, e.timeStamp - hold.t); speed = speed * .6 - d / dt * 16 * .4; hold = { a: b, t: e.timeStamp }; paint(); });
const drop = () => { if (!hold) return; hold = null; if (reduce()) speed = 0; go(); }; wheel.addEventListener('pointerup', drop); wheel.addEventListener('pointercancel', drop);
const send = (v) => { goal = v; if (reduce()) { angle = v; goal = null; speed = 0; paint(); } else go(); };
wheel.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[e.key]; if (!k) return; e.preventDefault(); send((goal ?? angle) + k); });
$('#today').addEventListener('click', () => { const turns = Math.round((angle - today) / 360); send(today + turns * 360); });
paint(); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (!reduce()) { angle = today - 150; paint(); send(today); } } }, { threshold: .35 }).observe(wheel);
