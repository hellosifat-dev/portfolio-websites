// The cloth room: one cloth on the line, eight on the shelf, five in the box.
import { $, $$, esc, REDUCE, store, toast, wireForm, done, onFrame, onScreen, kick } from './core.js';
import { FABRICS, fabric, swatch } from './fabrics.js';
import './strip.js';

const root = document.documentElement, st = { id: location.hash.slice(1), c: 0 };
if (!FABRICS.some(f => f.id === st.id)) st.id = 'asooke';
const BG = { eleko: ['#f4b324', '#f7c9a0', '#bcd0f2'], oniko: ['#f39b7f', '#f3d873', '#e8d6f5'], asooke: ['#cbb8ea', '#9fd0c4', '#f4b324', '#f3e08a'], akwete: ['#9ed3cf', '#f3a6a0', '#b7c8f0'], silk: ['#ffb39d', '#bfe0dc', '#f2c0d4', '#b79bdc'], lace: ['#8c1c2e', '#2f5d50', '#f3cf7a'], brocade: ['#f4b324', '#d7e58a', '#e7a6d2', '#bfe3df'], organza: ['#3a2258', '#2f5d50', '#8c1c2e'] };
const DARK = /^#(8c|2f|3a)/;
$('#shelf').innerHTML = FABRICS.map(f => `<button type="button" data-id="${f.id}"><canvas width="260" height="200" aria-hidden="true"></canvas><span>${f.name}</span></button>`).join('');
$$('#shelf canvas').forEach((c, i) => swatch(c, FABRICS[i].id, 0, 34));
let line = null, seen = true, last = 0, box = store.get('box', []);
const drape = f => f.drape > .8 ? 'Slides and pours' : f.drape > .5 ? 'Falls in soft folds' : f.stiff > .7 ? 'Stands on its own' : 'Holds air';
const mark = () => { const it = box.some(b => b[0] === st.id && b[1] === st.c); $('#c-add').textContent = it ? 'In your box' : 'Put a swatch in my box'; $('#c-add').disabled = it; };

function show(now) {
  const f = fabric(st.id), bg = BG[f.id][st.c] || BG[f.id][0], ink = DARK.test(bg) ? '#fff3ea' : '#24103a';
  $('#room').style.cssText = `--bg:${bg};--on:${ink}`; root.style.setProperty('--hdr', ink);
  $('#c-name').textContent = f.name; $('#c-from').textContent = `${f.colours[st.c][0]}, from ${f.from}`;
  $('#c-colours').innerHTML = f.colours.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${i === st.c}" aria-label="${c[0]}"><canvas width="120" height="120"></canvas></button>`).join('');
  $$('#c-colours canvas').forEach((c, i) => swatch(c, f.id, i, 20));
  $$('#shelf button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === f.id));
  const rows = [['Made of', f.fibre], ['Weight', `${f.gsm} g per square metre`], ['Width', `${f.width} cm${f.width < 20 ? ', sewn strip to strip' : ''}`], ['On the body', drape(f)], ['We use it for', f.good], ['Care', f.care], ['Price', `$${f.price} a metre`]];
  $('#facts').innerHTML = `<div><h2 class="big">${f.name}</h2><p class="lead">${esc(f.text)}</p></div><dl class="spec">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
  mark();
  if (line) line.hang({ fabric: f.id, colour: st.c, gather: f.drape > .8 ? 1.22 : f.stiff > .7 ? 1.06 : 1.12, cover: .93 }, now);
  else if (root.classList.contains('flat-room')) swatch($('.flat canvas'), f.id, st.c, 180);
  kick();
}
function draw() {
  $('#slots').innerHTML = Array.from({ length: 5 }, (_, i) => box[i] ? `<button type="button" class="slot full" data-i="${i}" aria-label="Remove ${fabric(box[i][0]).name}, ${fabric(box[i][0]).colours[box[i][1]][0]}"><canvas width="150" height="190"></canvas><span>Remove</span></button>` : '<span class="slot"></span>').join('');
  $$('#slots canvas').forEach((c, i) => swatch(c, box[i][0], box[i][1], 20)); store.set('box', box);
}
$('#shelf').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.id === st.id) return;
  st.id = b.dataset.id; st.c = 0; history.replaceState(null, '', '#' + st.id); show();
  if (scrollY > innerHeight * .5) $('#room').scrollIntoView({ behavior: REDUCE ? 'instant' : 'smooth' });
});
$('#c-colours').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.c = +b.dataset.i; show(); $(`#c-colours [data-i="${st.c}"]`).focus(); });
$('#c-add').addEventListener('click', () => { if (box.length >= 5) return toast('Your box is full. Remove a swatch first.'); box.push([st.id, st.c]); draw(); mark(); toast(`${fabric(st.id).name} is in your box, ${box.length} of 5.`); });
$('#slots').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; box.splice(+b.dataset.i, 1); draw(); mark(); });
$('#c-wind').addEventListener('input', e => { const v = +e.target.value; if (line) line.breeze = v; $('#c-windout').textContent = v < .15 ? 'Still' : v < .8 ? 'A little' : v < 1.5 ? 'Breeze' : v < 2.4 ? 'Harmattan' : 'Storm'; kick(); });
wireForm($('#box-form'), (d, f) => {
  if (!box.length) return toast('Your box is empty. Choose a cloth above first.');
  const n = box.length; box = []; done(f, 'The box is on its way', `${n} ${n > 1 ? 'swatches' : 'swatch'} will be posted to ${d.get('name').trim().split(' ')[0]} this Friday.`); draw(); mark();
});
draw();
(async () => {
  try {
    const { Line } = await import('./line.js'); line = new Line($('#room .gl'), { cover: .93, pegs: 6 }); root.classList.add('lit');
    if (REDUCE) { line.breeze = .1; $('#c-wind').value = .1; $('#c-windout').textContent = 'Still'; }
  } catch { root.classList.add('flat-room'); }
  show(REDUCE); if (!line) return;
  onScreen($('#room'), v => { seen = v; kick(); }, '0px');
  onFrame(t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return false; line.render(dt); return !REDUCE || +$('#c-wind').value > .2 || line.sheets.some(s => s.t < 4 || s.gone); });
})();
