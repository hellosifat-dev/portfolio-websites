// One record: the disc, its parts, and a four-channel mixer.
import { $, $$, esc, params, REDUCE, onFrame, kick } from './core.js';
import { E } from './engine.js';
import { BUS } from './synth.js';
import { TRACKS, track, source, bars, seconds, clock, sectionAt } from './data.js';
import { liveDisc, toggle, hearing, wirePlay, setEnd } from './sound.js';

const t = track(params.get('id')), src = source(t), next = TRACKS[(TRACKS.indexOf(t) + 1) % TRACKS.length], total = bars(t) * 16;
document.title = `${t.name} | Juno Vance`; $('#one').style.setProperty('--bg', t.bg); $('#one').style.setProperty('--paint', t.paint); $('#one').style.setProperty('--shape', t.shape);
$('#name').textContent = t.name; $('#line').textContent = t.line; $('#text').textContent = t.text;
$('#spec').innerHTML = [['Released', `${t.year}, ${t.kind}`], ['Label', t.label], ['Made with', t.made], ['Mastered by', t.mastered], ['Cover', t.art], ['Tempo', `${t.bpm} beats a minute, ${clock(seconds(t))} long`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
$('#after').innerHTML = `<a style="--bg:${next.bg};--shape:${next.shape}" href="release.html?id=${next.id}"><span>Next record</span><b>${next.name}</b><img src="media/${next.id}.webp" width="900" height="900" alt="" loading="lazy"></a>`;

const narrow = matchMedia('(max-width: 820px)').matches;
const disc = liveDisc($('#disc'), { track: t, turn: true, view: { tilt: narrow ? 1 : 1.02, dist: 4.4, fov: .5, x: narrow ? 0 : -.22, y: narrow ? -.04 : .02 }, fit: narrow ? 1 : 1.28, squash: .9 });
setEnd(t); E.load(src, 0); if (!REDUCE) E.play();
wirePlay($('#play'), $('#play-t')); $('#play').addEventListener('click', () => toggle(src));

// Mixer
$('#mix').innerHTML = [['drums', 'Drums'], ['bass', 'Bass'], ['chords', 'Chords'], ['lead', 'Melody']].map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="true"><i aria-hidden="true"></i><span>${n}</span><small>On</small></button>`).join('');
const chan = $$('#mix button'), lev = { drums: 0, bass: 0, chords: 0, lead: 0 };
chan.forEach(b => b.addEventListener('click', () => { const off = !E.muted.has(b.dataset.k); E.mute(b.dataset.k, off); b.setAttribute('aria-pressed', !off); $('small', b).textContent = off ? 'Muted' : 'On'; }));

// Parts and position
let at = 0; $('#parts').innerHTML = t.form.map(([n, b]) => { const s = at; at += b; return `<button type="button" data-b="${s}" style="flex:${b}">${esc(n)}</button>`; }).join('');
const parts = $$('#parts button'), seek = $('#seek'); seek.max = total - 1; let hold = false;
const jump = s => { E.seek(s); kick(); };
parts.forEach(b => b.addEventListener('click', () => jump(b.dataset.b * 16)));
seek.addEventListener('input', () => { hold = true; jump(Math.round(seek.value / 4) * 4); }); seek.addEventListener('change', () => { hold = false; });
let label = '';
onFrame(() => {
  const s = E.now, sec = s * 15 / t.bpm; if (!hold) seek.value = s; seek.style.setProperty('--f', E.pos() / total);
  const txt = `${clock(sec)} of ${clock(seconds(t))}`; if (txt !== label) { label = txt; $('#time').textContent = txt; const p = sectionAt(t, s >> 4); seek.setAttribute('aria-valuetext', `${txt}, ${p[0]}`); parts.forEach((b, i) => b.classList.toggle('on', t.form[i] === p)); }
  for (const h of E.heard) lev[BUS[h.v]] = Math.max(lev[BUS[h.v]], h.v === 'hat' ? .45 : 1); chan.forEach(b => { const k = b.dataset.k; lev[k] *= .9; $('i', b).style.setProperty('--l', lev[k].toFixed(2)); });
  return hearing();
});
