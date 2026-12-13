// One look on the dress form: turn it, change its colour, let the wind in.
import { $, $$, esc, params, REDUCE, onFrame, onScreen, kick } from './core.js';
import { LOOKS, look, collection, estimate, describe, money } from './data.js';
import { fabric, swatch } from './fabrics.js';
import './strip.js';

const l = look(params.get('id')), c = collection(l.of), spec = { ...l.spec }, f = fabric(spec.fabric);
document.title = `${l.name} | Amara Okoye`;
$('#look').style.cssText = `--bg:${c.bg};--on:${c.ink}`; document.documentElement.style.setProperty('--hdr', c.ink);
$('#name').textContent = l.name; $('#text').textContent = l.text; $('#back').textContent = c.name; $('#back').href = 'collections.html#' + c.id;
const fit = () => { const h = $('#name'); h.style.fontSize = ''; const r = document.createRange(); r.selectNodeContents(h); const w = r.getBoundingClientRect().width, z = parseFloat(getComputedStyle(h).fontSize), room = h.parentElement.clientWidth - parseFloat(getComputedStyle(h.parentElement).paddingRight) - parseFloat(getComputedStyle(h.parentElement).paddingLeft); const s = Math.max(h.scrollWidth, w); if (s > room) h.style.fontSize = z * room / s * .98 + 'px'; };
fit(); document.fonts.ready.then(fit); addEventListener('resize', fit);
$('#mine').href = 'measure.html?look=' + l.id; $('#still').src = `media/${l.id}.webp`; $('#still').alt = `${l.name} on a dress form`;

function fill() {
  const e = estimate(spec), s = spec.second && e.b ? fabric(spec.second) : null;
  $('#spec').innerHTML = [['Cut', describe(spec)], ['Price', `${money(e.total)}, made to measure`], ['Ready in', `${e.weeks} weeks`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('#made').innerHTML = [
    [`${e.a + e.b} m`, `of cloth: ${e.a} m of ${f.name.toLowerCase()} from ${f.from}${s ? ` and ${e.b} m of ${s.name.toLowerCase()}` : ''}.`],
    [`${e.hours} h`, 'at the table, from chalk to the last hook. One person sews it from start to finish.'],
    [`${f.gsm} g`, `per square metre. ${f.text}`],
  ].map(([a, b]) => `<div><b>${a}</b><p>${esc(b)}</p></div>`).join('');
}
fill();
$('#colours').innerHTML = f.colours.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === spec.colour}"><canvas width="132" height="132"></canvas><span>${x[0]}</span></button>`).join('');
$$('#colours canvas').forEach((q, i) => swatch(q, f.id, i, 22));
$('#more').innerHTML = LOOKS.filter(x => x.of === l.of && x !== l).map(x => `<a class="lk" href="look.html?id=${x.id}" style="--bg:${c.bg};--on:${c.ink}"><img src="media/${x.id}.webp" width="820" height="1100" alt="" loading="lazy"><span class="lk-name">${esc(x.name)}</span><span class="lk-price">${money(estimate(x.spec).total)}</span></a>`).join('');

let form = null, seen = true, last = 0, windy = false;
(async () => {
  try {
    const { Form } = await import('./form.js');
    form = new Form($('#form')); form.wear(spec); form.onresize = kick; form.onmove = () => { $('#hint').classList.add('off'); kick(); };
    onScreen($('#form'), v => { seen = v; kick(); }, '0px');
    onFrame(t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return false; form.render(dt); return !REDUCE || windy || Math.abs(form.aim - form.yaw) > .002; });
  } catch { $('#form').hidden = true; $('#still').hidden = false; $('#hint').hidden = $('#wind').hidden = true; }
})();
$('#wind').addEventListener('click', e => { windy = !windy; e.currentTarget.setAttribute('aria-pressed', windy); e.currentTarget.textContent = windy ? 'Close the window' : 'Open the window'; if (form) form.breeze = windy ? 3.4 : .5; kick(); });
$('#colours').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; spec.colour = +b.dataset.i; $$('#colours button').forEach(x => x.setAttribute('aria-pressed', x === b)); fill(); if (form) { form.wear(spec, undefined, 30); kick(); } });
