// Flat two-ink drawings of the things each identity lives on. They use the same living mark as the logo.
import { MARKS } from './marks.js';
import { FAMILIES, paint } from './letters.js';

const bar = (c, x, y, w, h) => c.fillRect(x, y, w, h);
const word = (c, text, x, y, w, h, ink, fam = FAMILIES.brygga) => { const T = [...text], g = w * 0.02, lw = (w - g * (T.length - 1)) / T.length; T.forEach((ch, i) => paint(c, ch, x + i * (lw + g), y, lw, h, lw * 0.26, h * 0.17, fam, ink)); };
const poly = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const text = (c, s, x, y, px, weight = 600, align = 'left') => { c.font = `${weight} ${px}px "Schibsted Grotesk", sans-serif`; c.textAlign = align; c.fillText(s, x, y); };
const flip = (a, b, inv) => (inv ? [b, a] : [a, b]);

export const MOCKS = {
  ferry: { name: 'The express boat, port side', draw(c, W, H, k, v, t, [P, I]) {
    const s = W / 1000, y = H * 0.62 + Math.sin(t * 1.2) * 4 * s; c.fillStyle = I; const top = y - 150 * s;
    poly(c, [[250 * s, top - 96 * s], [640 * s, top - 96 * s], [700 * s, top], [210 * s, top]]); bar(c, 300 * s, top - 150 * s, 220 * s, 60 * s); bar(c, 400 * s, top - 210 * s, 12 * s, 70 * s);
    poly(c, [[60 * s, top], [960 * s, top], [890 * s, y + 40 * s], [110 * s, y + 40 * s]]);
    c.fillStyle = P; for (let i = 0; i < 9; i++) bar(c, (270 + i * 41) * s, top - 68 * s, 27 * s, 34 * s); for (let i = 0; i < 5; i++) bar(c, (318 + i * 40) * s, top - 132 * s, 24 * s, 22 * s);
    MARKS[k.id](c, 130 * s, top + 22 * s, 730 * s, 118 * s, v, t, P);
    c.fillStyle = P; bar(c, 0, y + 18 * s, W, H); c.strokeStyle = I; c.lineWidth = 7 * s; for (let j = 0; j < 5; j++) { c.beginPath(); for (let x = -80; x <= 1080; x += 8) { const yy = y + (34 + j * 34) * s + Math.sin(x / 34 + j * 1.4 + t * (1 + v * 5)) * (7 - j) * s; x < -72 ? c.moveTo(x * s, yy) : c.lineTo(x * s, yy); } c.stroke(); }
  } },
  bag: { name: 'Morning bag and evening bag', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 1000, H / 700), ox = (W - 1000 * s) / 2, oy = H - 660 * s; [[110, 1, v], [540, 0, Math.max(0, v * 0.35)]].forEach(([x, inv, q]) => { const [a, b] = flip(P, I, inv); const X = ox + x * s, Y = oy + 40 * s, w = 350 * s, h = 560 * s; c.fillStyle = inv ? a : b; if (!inv) { c.fillStyle = I; bar(c, X - 6 * s, Y - 6 * s, w + 12 * s, h + 12 * s); c.fillStyle = P; } c.beginPath(); c.moveTo(X, Y + h); for (let i = 0; i <= 14; i++) c.lineTo(X + (w / 14) * i, Y + (i % 2 ? 0 : 16 * s)); c.lineTo(X + w, Y + h); c.fill(); const ink = inv ? b : I; c.save(); c.translate(X + w * 0.5, Y + h * 0.53); c.rotate(-Math.PI / 2); MARKS[k.id](c, -h * 0.41, -w * 0.39, h * 0.82, w * 0.78, q, t, ink); c.restore(); });
  } },
  panel: { name: 'Button panel, floors one to eight', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 800, H / 760), ox = (W - 800 * s) / 2, oy = (H - 700 * s) / 2; c.fillStyle = I; bar(c, ox + 60 * s, oy, 330 * s, 700 * s); const on = Math.round(v * 24) % 8; for (let i = 0; i < 8; i++) { const x = ox + (90 + (i % 2) * 140) * s, y = oy + (180 + Math.floor((7 - i) / 2) * 128) * s; c.fillStyle = P; if (i === on) bar(c, x, y, 130 * s, 116 * s); word(c, String(i + 1), x + 38 * s, y + 24 * s, 54 * s, 68 * s, i === on ? I : P); }
    MARKS[k.id](c, ox + 92 * s, oy + 34 * s, 266 * s, 110 * s, v, t, P); c.fillStyle = I; const f = String(Math.round(v * 24)).padStart(2, '0'); word(c, f, ox + 440 * s, oy, 300 * s, 440 * s, I); c.fillStyle = I; poly(c, [[ox + 590 * s, oy + 490 * s], [ox + 740 * s, oy + 700 * s], [ox + 440 * s, oy + 700 * s]]);
  } },
  van: { name: 'Service van', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 1000, H / 560), ox = (W - 1000 * s) / 2, y = (H - 480 * s) / 2; c.fillStyle = I; poly(c, [[ox + 60 * s, y], [ox + 720 * s, y], [ox + 830 * s, y + 160 * s], [ox + 940 * s, y + 200 * s], [ox + 940 * s, y + 380 * s], [ox + 60 * s, y + 380 * s]]); c.fillStyle = P; poly(c, [[ox + 660 * s, y + 46 * s], [ox + 706 * s, y + 46 * s], [ox + 782 * s, y + 162 * s], [ox + 660 * s, y + 162 * s]]); MARKS[k.id](c, ox + 100 * s, y + 50 * s, 500 * s, 270 * s, v, t, P);
    for (const x of [230, 770]) { c.fillStyle = P; c.beginPath(); c.arc(ox + x * s, y + 380 * s, 84 * s, 0, 7); c.fill(); c.fillStyle = I; c.beginPath(); c.arc(ox + x * s, y + 380 * s, 68 * s, 0, 7); c.fill(); c.fillStyle = P; c.beginPath(); c.arc(ox + x * s, y + 380 * s, 22 * s, 0, 7); c.fill(); } c.fillStyle = I; bar(c, ox, y + 448 * s, 1000 * s, 8 * s);
  } },
  phone: { name: 'The app at three in the morning', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 700, H / 800), w = 380 * s, h = 740 * s, x = (W - w) / 2, y = (H - h) / 2; c.fillStyle = I; bar(c, x - 14 * s, y - 14 * s, w + 28 * s, h + 28 * s); c.fillStyle = P; bar(c, x, y, w, h); c.save(); c.translate(x + w / 2, y + h * 0.36); c.rotate(-Math.PI / 2); MARKS[k.id](c, -h * 0.32, -w * 0.42, h * 0.64, w * 0.84, v, t, I); c.restore();
    c.fillStyle = I; text(c, 'On air: Aili until four', x + 30 * s, y + h * 0.765, 25 * s, 700); for (let i = 0; i < 32; i++) { const q = (0.2 + Math.abs(Math.sin(i * 1.7 + t * 2.4) * Math.sin(i * 0.6 + t)) * v) * 60 * s; bar(c, x + (30 + i * 10.1) * s, y + h * 0.86 - q / 2, 5 * s, q); } bar(c, x + 30 * s, y + h * 0.93, 320 * s, 5 * s); bar(c, x + (30 + ((t * 4) % 300)) * s, y + h * 0.93 - 9 * s, 12 * s, 23 * s);
  } },
  tent: { name: 'Two-person tent, printed fly', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 1000, H / 620), ox = (W - 1000 * s) / 2, y = H * 0.5 + 220 * s, l = (v * 90 + Math.sin(t * 5) * 7 * v) * s; c.fillStyle = I; poly(c, [[ox + 90 * s, y], [ox + 330 * s + l, y - 400 * s], [ox + 720 * s + l, y - 400 * s], [ox + 910 * s, y]]); c.fillStyle = P; poly(c, [[ox + 720 * s + l, y - 372 * s], [ox + 880 * s, y], [ox + 690 * s, y]]); c.save(); c.transform(1, 0, -l / (400 * s), 1, (l / (400 * s)) * y, 0); MARKS[k.id](c, ox + 300 * s, y - 250 * s, 350 * s, 190 * s, 0, t, P); c.restore(); c.strokeStyle = I; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(ox + 330 * s + l, y - 400 * s); c.lineTo(ox + 10 * s, y); c.moveTo(ox + 720 * s + l, y - 400 * s); c.lineTo(ox + 990 * s, y); c.stroke(); c.fillStyle = I; bar(c, 0, y, W, 8 * s); const n = 5; for (let i = 0; i < n; i++) { const yy = y - (460 + (i % 3) * 44) * s, xx = ((t * (80 + v * 900) + i * 260) % 1300) * s + ox - 150 * s; bar(c, xx, yy, (30 + v * 150) * s, 6 * s); }
  } },
  ticket: { name: 'Ticket, row four', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 1000, H / 600); c.save(); c.translate(W / 2, H / 2); c.rotate(-0.07); c.translate(-470 * s, -210 * s); c.fillStyle = I; bar(c, 0, 0, 940 * s, 420 * s); c.fillStyle = P; for (let i = 0; i < 11; i++) bar(c, 700 * s, (12 + i * 38) * s, 5 * s, 20 * s); MARKS[k.id](c, 34 * s, 34 * s, 630 * s, 352 * s, v, t, P); c.fillStyle = P; text(c, 'Row 4', 734 * s, 74 * s, 34 * s, 700); text(c, 'Seat 17', 734 * s, 114 * s, 34 * s, 700); text(c, 'Sat 14 March', 734 * s, 178 * s, 25 * s, 500); text(c, '19.30', 734 * s, 210 * s, 25 * s, 500); for (let i = 0; i < 22; i++) bar(c, (734 + i * 7.6) * s, 270 * s, ((i * 7) % 4 + 1.5) * s, 112 * s); c.restore();
  } },
  poster: { name: 'Poster, 70 by 100 cm', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 760, H / 1060), w = 700 * s, h = 1000 * s, x = (W - w) / 2, y = (H - h) / 2; c.fillStyle = I; bar(c, x, y, w, h); MARKS[k.id](c, x + 40 * s, y + 40 * s, w - 80 * s, h - 200 * s, v, t, P); c.fillStyle = P; text(c, k.what, x + 40 * s, y + h - 86 * s, 40 * s, 700); text(c, `${k.part}: ${k.unit(v)}`, x + 40 * s, y + h - 40 * s, 30 * s, 500);
  } },
  card: { name: 'Cards, front and back', draw(c, W, H, k, v, t, [P, I]) {
    const s = Math.min(W / 900, H / 640), w = 560 * s, h = 330 * s; c.save(); c.translate(W / 2, H / 2); c.save(); c.translate(-130 * s, -110 * s); c.rotate(-0.1); c.fillStyle = I; bar(c, -w / 2, -h / 2, w, h); MARKS[k.id](c, -w / 2 + 30 * s, -h / 2 + 30 * s, w - 60 * s, h - 60 * s, v, t, P); c.restore(); c.translate(130 * s, 130 * s); c.rotate(0.06); c.fillStyle = I; bar(c, -w / 2 - 5 * s, -h / 2 - 5 * s, w + 10 * s, h + 10 * s); c.fillStyle = P; bar(c, -w / 2, -h / 2, w, h); c.fillStyle = I; const [a, role] = k.by.split(', '); text(c, a, -w / 2 + 34 * s, -h / 2 + 66 * s, 34 * s, 700); text(c, role[0].toUpperCase() + role.slice(1), -w / 2 + 34 * s, -h / 2 + 104 * s, 25 * s, 500); MARKS[k.id](c, -w / 2 + 34 * s, h / 2 - 92 * s, 210 * s, 58 * s, v * 0.4, t, I); c.restore();
  } }
};
