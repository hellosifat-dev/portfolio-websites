// The machine: eight lanes, sixteen steps, a link that remembers and a WAV to keep.
import { $, $$, store, toast, onFrame, REDUCE } from './core.js';
import { E } from './engine.js';
import { wav } from './synth.js';
import { TRACKS } from './data.js';
import { gridView, KEYS, PRESETS, preset, surprise, blank, toSource, encode, decode } from './grid.js';
import { liveDisc, toggle, wirePlay, setEnd } from './sound.js';

const saved = store.get('loop', ''), g = decode(location.hash.slice(1)) || decode(saved) || preset('House'), src = toSource(g), COLOURS = TRACKS.map(t => t), narrow = matchMedia('(max-width: 820px)').matches;
const look = () => COLOURS[[0, 2, 4, 3, 1][g.key]];
const disc = liveDisc($('#disc'), { track: look(), view: { tilt: narrow ? .62 : .66, dist: 4, fov: .5, y: -.06 }, fit: narrow ? 1.35 : 1.5, squash: .42 });
let t = 0; const keep = () => { clearTimeout(t); t = setTimeout(() => { const c = encode(g); store.set('loop', c); history.replaceState(null, '', '#' + c); }, 250); };
const view = gridView($('#grid'), g, [0, 1, 2, 3, 4, 5, 6, 7], keep);
$('#presets').innerHTML = Object.keys(PRESETS).map(n => `<button type="button">${n}</button>`).join(''); $('#keys').innerHTML = KEYS.map((k, i) => `<button type="button" data-i="${i}">${k[0]}</button>`).join('');
function ui() {
  for (const [id, v, s] of [['bpm', g.bpm, `${g.bpm}`], ['swing', g.swing, g.swing ? `${g.swing}%` : 'None']]) { const i = $('#' + id); i.value = v; i.style.setProperty('--f', (v - i.min) / (i.max - i.min)); $(`#${id}-o`).textContent = s; }
  $$('#keys button').forEach((b, i) => b.setAttribute('aria-pressed', i === g.key)); $('#m').style.setProperty('--bg', look().bg); $('#m').style.setProperty('--paint', look().paint); disc.colour(look()); setEnd(look());
}
ui(); E.load(src); if (!REDUCE) E.play();
wirePlay($('#play'), $('#play-t')); $('#play').addEventListener('click', () => toggle(src));
$('#bpm').addEventListener('input', e => { g.bpm = +e.target.value; if (E.rig) E.rig.tempo(g.bpm); ui(); keep(); });
$('#swing').addEventListener('input', e => { g.swing = +e.target.value; ui(); keep(); });
$('#cut').style.setProperty('--f', 1); $('#cut').addEventListener('input', e => { const v = e.target.value / 100; E.cutoff(v); e.target.style.setProperty('--f', v); $('#cut-o').textContent = v > .97 ? 'Open' : v < .25 ? 'Closed' : `${Math.round(v * 100)}%`; });
$('#presets').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; view.set(preset(b.textContent)); ui(); toast(`${b.textContent} is on the grid.`); });
$('#keys').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; g.key = +b.dataset.i; ui(); keep(); });
$('#rand').addEventListener('click', () => view.set(surprise(g)));
let undo = null; $('#clear').addEventListener('click', e => { if (undo) { view.set(undo); undo = null; e.currentTarget.textContent = 'Clear'; ui(); return; } undo = { rows: g.rows.map(x => [...x]) }; view.set({ rows: blank().rows }); e.currentTarget.textContent = 'Undo clear'; });
$('#grid').addEventListener('click', () => { if (undo) { undo = null; $('#clear').textContent = 'Clear'; } });
$('#share').addEventListener('click', async () => { const u = location.href.split('#')[0] + '#' + encode(g); history.replaceState(null, '', u); try { await navigator.clipboard.writeText(u); toast('Link copied. It holds the whole loop.'); } catch { toast('The link is in the address bar. Copy it from there.'); } });
$('#wav').addEventListener('click', async e => {
  const b = e.currentTarget; if (!g.rows.flat().some(Boolean)) return toast('The grid is empty. Add a step first.'); b.disabled = true; b.textContent = 'Making the file';
  try { const f = await wav(src, 64, 0), a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = `loop-${g.bpm}.wav`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast(`Saved, ${(f.size / 1e6).toFixed(1)} MB.`); } catch { toast('This browser could not make the file.'); }
  b.disabled = false; b.textContent = 'Save as WAV';
});
onFrame(() => { view.light(E.playing ? E.now : null); return false; });
addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggle(src); } });
