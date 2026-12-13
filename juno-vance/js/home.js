// Home: the disc, the records, a small beat maker, next dates.
import { $, $$, esc, clamp, REDUCE, REEL, onFrame, kick, reelScroll, store } from './core.js';
import { E } from './engine.js';
import { TRACKS, source, sectionAt, GIGS } from './data.js';
import { liveDisc, sound, toggle, hearing, wirePlay } from './sound.js';
import { gridView, preset, surprise, toSource, encode, isMine } from './grid.js';
import { gigRow, wireGigs } from './gigrow.js';

const hero = $('#hero'), name = $('#nm'), letters = [];
$$('span', name).forEach(s => { s.setAttribute('aria-hidden', 'true'); s.innerHTML = [...s.textContent].map(c => `<b>${c}</b>`).join(''); letters.push(...$$('b', s)); }); name.setAttribute('aria-label', 'Juno Vance');
let cur = 0;
const narrow = matchMedia('(max-width: 820px)');
const disc = liveDisc($('#disc'), { view: narrow.matches ? { tilt: .78, dist: 4.1, fov: .52, y: -.2 } : { tilt: .6, dist: 3.85, fov: .52, y: -.36 }, fit: narrow.matches ? .92 : 1.55, squash: .55 });
function choose(i, hold) {
  cur = (i + TRACKS.length) % TRACKS.length; const t = TRACKS[cur];
  disc.colour(t); hero.style.setProperty('--bg', t.bg); name.style.setProperty('--shape', t.shape); $('#now').textContent = t.name; $('#now').href = 'release.html?id=' + t.id;
  if (!hold) { E.load(source(t), t.form[0][1] * 16); if (!REDUCE || E.on) E.play(); }
}
choose(0); wirePlay($('#play'), $('#play-t'), () => !isMine(), ['Turn the sound on', 'Pause']);
$('#play').addEventListener('click', () => { const t = TRACKS[cur]; toggle(E.src && E.src.id === t.id ? E.src : source(t), t.form[0][1] * 16); });
$('#prev').addEventListener('click', () => choose(cur - 1)); $('#next').addEventListener('click', () => choose(cur + 1));
// the letters breathe with the kick drum
let said = '';
disc.onframe = lv => {
  if (!REDUCE) letters.forEach((b, i) => { const k = disc.disc ? disc.disc.hist[(((disc.disc.head - i * 5) % 256 + 256) % 256) * 4] : lv[0]; b.style.setProperty('--w', Math.round(460 + clamp(k, 0, 1.1) * 400)); b.style.setProperty('--y', (-k * 9).toFixed(1) + '%'); });
  const t = TRACKS[cur], mine = E.src && E.src.id === t.id, p = !mine ? '' : `${sectionAt(t, E.now >> 4)[0]}, ${t.bpm} bpm`; if (p !== said) { said = p; $('#part').textContent = p; }
};

// Records
$('#rows').innerHTML = TRACKS.map(t => `<article class="rec" data-id="${t.id}" style="--bg:${t.bg};--paint:${t.paint};--shape:${t.shape}"><a class="rec-a" href="release.html?id=${t.id}"><h3>${t.name}</h3><p>${esc(t.line)}</p></a><img src="media/${t.id}.webp" width="900" height="900" alt="" loading="lazy"><button class="play solo" type="button" aria-label="Play ${t.name}"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="go" d="M12 7l22 13-22 13z"/><path class="no" d="M10 8h7v24h-7zM23 8h7v24h-7z"/></svg></button><span class="rec-y">${t.kind}, ${t.year}</span></article>`).join('');
const recs = $$('.rec');
recs.forEach((r, i) => $('button', r).addEventListener('click', () => { const t = TRACKS[i]; if (!(E.src && E.src.id === t.id && hearing())) choose(i, true); toggle(source(t), t.form[0][1] * 16); }));
E.sub(() => recs.forEach((r, i) => { const on = hearing() && E.src.id === TRACKS[i].id; r.classList.toggle('on', on); $('button', r).classList.toggle('on', on); $('button', r).setAttribute('aria-label', `${on ? 'Pause' : 'Play'} ${TRACKS[i].name}`); }));
if (!REDUCE) onFrame(() => { recs.forEach(r => { const b = r.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) return; r.style.setProperty('--p', clamp(1 - (b.top + b.height * .4) / innerHeight, 0, 1).toFixed(3)); if (r.classList.contains('on')) r.style.setProperty('--k', E.env[0].toFixed(2)); }); return hearing(); });

// Your turn
const g = { ...preset('House') }; g.rows[6] = Array(16).fill(0); g.rows[3] = Array(16).fill(0); g.rows[4] = Array(16).fill(0); g.rows[7] = [0, 0, 3, 0, 0, 0, 4, 0, 0, 2, 0, 0, 5, 0, 0, 0];
const link = () => { $('#pads-more').href = 'machine.html#' + encode(g); }, view = gridView($('#grid'), g, [0, 1, 2, 7], link), src = toSource(g); link();
wirePlay($('#pads-play'), $('#pads-play'), isMine, ['Play my beat', 'Stop']);
$('#pads-play').addEventListener('click', () => toggle(src)); $('#pads-new').addEventListener('click', () => { const n = surprise(g); for (const k of [3, 4, 5, 6]) n.rows[k] = g.rows[k]; view.set(n); if (!(isMine() && hearing())) toggle(src); });
onFrame(() => { view.light(isMine() && E.playing ? E.now : null); return false; });

// Dates
const soon = GIGS.filter(x => new Date(x.date + 'T23:59') > new Date()).slice(0, 4); $('#soon').innerHTML = soon.map(gigRow).join('') || '<li>New dates come in spring.</li>'; wireGigs($('#soon'));
kick();

if (REEL) addEventListener('load', async () => {
  const wait = s => new Promise(r => setTimeout(r, s * 1000)), poke = (x, z) => disc.disc && (disc.disc.poke(x, z, 1.1), disc.disc.splash(5));
  await wait(2.6); poke(.4, .3); await wait(1.4);
  for (const i of [1, 2, 3, 4]) { choose(i); await wait(1.3); poke(-.4 + i * .2, .2); await wait(1.1); }
  choose(0); await wait(.8);
  const row = i => recs[i].getBoundingClientRect().top + scrollY - innerHeight * .25;
  await reelScroll([[() => row(0), 1.2, .5], [() => row(2), 1.3, .4], [() => row(5), 1.6, .4], [() => $('#pads').offsetTop, 1, .3]]);
  E.load(src); E.play(); await wait(1.6); for (const [k, i] of [[0, 6], [2, 5], [1, 15], [7, 8], [7, 14], [0, 11]]) { $(`#grid [data-k="${k}"][data-i="${i}"]`).click(); await wait(.35); } $('#pads-new') && view.set(surprise(g)); await wait(2);
  await reelScroll([[() => $('.soon').offsetTop, 1.1, 1.2], [() => $('.me').offsetTop, 1.2, 1.5]]);
});
