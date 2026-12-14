// Studio: one scene, four scores.
import { $, $$, REDUCE } from './core.js';
import { E } from './engine.js';
import { track, source } from './data.js';
import { liveDisc, sound, setEnd } from './sound.js';
import { street } from './street.js';

const O = '................', M = {
  Nothing: { from: 'quitte', why: 'Nothing happens. She drives home and has soup. Two chords, no drums.', t: { form: [['', 8, 'sl']], bpm: 76 } },
  Trouble: { from: 'kaltwasser', why: 'Somebody is in the back seat. The bass stays on one note and the wood block is her keys.', t: { form: [['', 8, 'rbs']], bpm: 92, r: 'x.....x.........', b: [0, null, null, null, null, null, null, null, 1, null, null, null, null, null, null, null], tone: .2 } },
  Love: { from: 'softeis', why: 'He remembered the umbrella. The bell arrives four steps before he does.', t: { form: [['', 8, 'hlsb']], bpm: 98, h: '..x...x...x...x.', tone: .4 } },
  Robbery: { from: 'halogen', why: 'It is not her shop. Sixteen hats in a bar, so the audience breathes faster.', t: { form: [['', 8, 'khrb']], bpm: 138, c: O } },
};
const mk = k => ({ ...track(M[k].from), ...M[k].t, id: 'mood-' + k }), disc = liveDisc($('#disc'), { track: mk('Nothing'), view: innerWidth > 820 ? { tilt: .95, dist: 4.4, fov: .5, x: -.22 } : { tilt: .95, dist: 4.4, fov: .5 }, fit: innerWidth > 820 ? 1.3 : 1.05, squash: .85 });
$('#moods').innerHTML = Object.keys(M).map(k => `<button type="button" aria-pressed="false">${k}</button>`).join('');
const film = street($('#street'));
function set(k) { const t = mk(k); setEnd(t); film.mood(k, t); disc.colour(t); $('#mood').style.setProperty('--bg', t.bg); $$('#moods button').forEach(b => b.setAttribute('aria-pressed', b.textContent === k)); $('#why').textContent = M[k].why; E.load(source(t)); if (!REDUCE || E.on) E.play(); }
set('Nothing'); $('#moods').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { set(b.textContent); sound(true); } });
