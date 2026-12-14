// Page not found: an empty parcel you can shut again.
import { $, reduced, spot } from './core.js';
import { Table, Body } from './table.js';
import { build } from './things.js';
import { Parcel } from './props.js';
try {
  const T = new Table($('#main')), el = $('#empty'), P = new Parcel(T), b = new Body(await build('pencil', T.env), { id: 'pencil' }); document.documentElement.classList.add('has3d'); let k = 0, to = 0;
  const lay = () => { const s = spot(el); P.put(s.x, s.z, Math.min(s.w / 6.6, s.d / 5.6)); b.setScale(P.s * 0.9); if (b.mode === 'free') b.put(s.x, s.z, 0.7, reduced ? 0.1 : 5); T.wake(); }; T.add(b); T.onTap = () => (b.vy = 6); lay(); T.onSize = lay;
  T.ticks.add((dt) => { if (k === to) return false; k += Math.sign(to - k) * Math.min(Math.abs(to - k), reduced ? 1 : dt); P.set(k); b.hidden = k > 0.9; return true; }); $('#shut').addEventListener('click', (e) => { to = to ? 0 : 1; e.target.textContent = to ? 'Open it again' : 'Shut the box'; T.wake(); });
} catch { $('#shut').hidden = true; }
