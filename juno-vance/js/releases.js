// All records, in three orders. Press play on a cover without leaving the page.
import { $, $$, esc, REDUCE } from './core.js';
import { E } from './engine.js';
import { TRACKS, source, seconds, clock } from './data.js';
import { toggle, hearing } from './sound.js';

const box = $('#covers'), hue = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), m = Math.max(r, g, b), d = m - Math.min(r, g, b) || 1; return ((m === r ? (g - b) / d : m === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; };
box.innerHTML = TRACKS.map(t => `<article class="cov" data-id="${t.id}" style="--bg:${t.bg};--paint:${t.paint};--shape:${t.shape};view-transition-name:c-${t.id}"><a href="release.html?id=${t.id}"><img src="media/${t.id}.webp" width="900" height="900" alt="" ><h2>${t.name}</h2><p>${esc(t.kind)}, ${t.year}</p><p>${t.bpm} beats a minute, ${clock(seconds(t))}</p></a><button class="play solo" type="button" aria-label="Play ${t.name}"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="go" d="M12 7l22 13-22 13z"/><path class="no" d="M10 8h7v24h-7zM23 8h7v24h-7z"/></svg></button></article>`).join('');
const els = $$('.cov');
els.forEach((c, i) => $('button', c).addEventListener('click', () => toggle(source(TRACKS[i]), TRACKS[i].form[0][1] * 16)));
E.sub(() => { let n = ''; els.forEach((c, i) => { const on = hearing() && E.src.id === TRACKS[i].id; if (on) n = TRACKS[i].name; c.classList.toggle('on', on); $('button', c).classList.toggle('on', on); $('button', c).setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${TRACKS[i].name}`); }); $('#found').textContent = n ? `Playing ${n}` : 'Six records, nothing playing'; });
const SORT = { year: () => 0, bpm: (a, b) => a.bpm - b.bpm, paint: (a, b) => hue(a.paint) - hue(b.paint) };
$('#sort').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; $$('#sort button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const go = () => [...TRACKS].sort(SORT[b.dataset.k]).forEach(t => box.append(els[TRACKS.indexOf(t)])); document.startViewTransition && !REDUCE ? document.startViewTransition(go) : go();
});
