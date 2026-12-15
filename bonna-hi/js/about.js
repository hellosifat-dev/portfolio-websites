import { SEASONS } from './data.js';
import { $, reduce, eyeStrip, wear } from './core.js';
wear(SEASONS[3]);
const THINGS = [
  ['brush', 'Flat 12 squirrel', 'Eleven years old and bald on one side. Every ripple in the journal came off this brush.', 12, 18, -24, 'linear-gradient(90deg,#3a2f29 0 62%,#c9a24a 62% 72%,#6a4a2e 72%)', 220, 16],
  ['tube', 'Marigold yellow', 'The only tube I buy in threes. The lamps at the ghat took one and a half.', 46, 12, 14, 'linear-gradient(90deg,#e9e3d6 0 18%,#ffd23f 18% 88%,#d9d2c2 88%)', 130, 40],
  ['cup', 'The tea cup', 'Clay, from a stall at the launch terminal. It has crossed the Meghna nine times.', 72, 22, 0, 'radial-gradient(circle at 50% 40%,#6b3a1e 0 38%,#b5622f 40% 70%,#8a4720 72%)', 90, 90],
  ['book', 'Book eleven', 'The current journal. The bottom corner has been in the river and dried on a ferry roof.', 20, 56, 8, 'linear-gradient(135deg,#7a1f2b,#52131c)', 190, 240],
  ['leaf', 'A taro leaf', 'Pressed since the haor. It was a plate before it was a bookmark.', 58, 58, -30, 'radial-gradient(ellipse at 30% 30%,#5fa35a,#2f6b3a)', 150, 170],
  ['pencil', '4B pencil', 'Everything starts with this and none of it survives. The paint covers every line.', 80, 66, 52, 'linear-gradient(90deg,#1c1512 0 8%,#e3c64a 8% 88%,#f3b9a5 88%)', 210, 12],
];
const desk = $('#desk'), say = $('#say'); let top = 1;
THINGS.forEach(([id, name, text, x, y, rot, bg, w, h]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'thing ' + id; b.style.cssText = `left:${x}%;top:${y}%;width:${w}px;height:${h}px;background:${bg};--r:${rot}deg`;
  b.innerHTML = `<span class="sr">${name}</span>`; let ox = 0, oy = 0, dx = 0, dy = 0, down = false, moved = 0;
  const tell = () => { say.innerHTML = `<b>${name}.</b> ${text}`; b.style.zIndex = ++top; desk.querySelectorAll('.thing').forEach((t) => t.classList.toggle('held', t === b)); };
  b.addEventListener('pointerdown', (e) => { down = true; moved = 0; ox = e.clientX - dx; oy = e.clientY - dy; b.setPointerCapture(e.pointerId); tell(); });
  b.addEventListener('pointermove', (e) => { if (!down) return; dx = e.clientX - ox; dy = e.clientY - oy; moved += 1; b.style.setProperty('--x', dx + 'px'); b.style.setProperty('--y', dy + 'px'); });
  const up = () => { down = false; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  b.addEventListener('focus', tell); b.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if (!k) return; e.preventDefault(); dx += k[0]; dy += k[1]; b.style.setProperty('--x', dx + 'px'); b.style.setProperty('--y', dy + 'px'); });
  desk.appendChild(b); });
const SHOWN = [['2026', 'From the haor to the bay', 'Solo show, Kala Kendra, Dhaka'], ['2025', 'Covers for the Nodi Library', 'Twelve novels, Batighar Editions'], ['2024', 'Borders', 'Group show of textile drawings, Chattogram'], ['2023', 'Tea tins for a Sylhet estate', 'Packaging, four tins'], ['2021', 'First sketchbook sold', 'To a stranger, on a ferry']];
$('#shown').innerHTML = SHOWN.map(([y, t, w]) => `<li><span>${y}</span><b>${t}</b><em>${w}</em></li>`).join('');
const fs = $('#fstrips'); SEASONS.forEach((s) => { const a = document.createElement('a'); a.href = 'season.html?s=' + s.id; const i = document.createElement('i'); a.appendChild(i); const t = document.createElement('span'); t.textContent = s.name; a.appendChild(t); a.addEventListener('pointerenter', () => wear(s)); a.addEventListener('focus', () => wear(s)); fs.appendChild(a); eyeStrip(i, s, 1.25); });
