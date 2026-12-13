// Made to measure: every choice changes the form, the metres, the hours and the price.
import { $, $$, esc, params, store, toast, REDUCE, onFrame, onScreen, kick } from './core.js';
import { LOOKS, look, collection, estimate, describe, money } from './data.js';
import { FABRICS, fabric, swatch } from './fabrics.js';
import { NECKS, SLEEVES, SKIRTS, LENGTHS, TOPS, SIZES, BASE } from './names.js';
import './strip.js';

const saved = store.get('design', null), from = params.get('look') ? look(params.get('look')) : null;
const g = from ? { ...from.spec } : saved ? { ...saved.g } : { ...look('abeokuta').spec }, m = { ...BASE, ...(saved ? saved.m : {}) };
let unit = store.get('unit', 'cm'), form = null;
Object.assign(g, { neck: g.neck || 'square', sleeve: g.sleeve || 'none', skirt: g.skirt || 'full', length: g.length || 'floor' });
const CUTS = [['top', 'Garment', TOPS], ['neck', 'Neckline', NECKS], ['sleeve', 'Sleeves', SLEEVES], ['skirt', 'Skirt', SKIRTS], ['length', 'Length', Object.fromEntries(Object.entries(LENGTHS).map(([k, v]) => [k, v[0]]))]];
const TAPES = [['bust', 'Bust', 76, 134], ['waist', 'Waist', 56, 120], ['hip', 'Hip', 82, 142], ['height', 'Height', 148, 190]];
const BG = { eleko: '#f4b324', oniko: '#f3c66b', asooke: '#cbb8ea', akwete: '#a9d6d2', silk: '#ffb39d', lace: '#c98a94', brocade: '#f2cf5b', organza: '#a99bd0' };

$('#from').innerHTML = LOOKS.map(l => `<button type="button" data-id="${l.id}" style="--bg:${collection(l.of).bg}" aria-label="Start from ${esc(l.name)}"><img src="media/${l.id}.webp" width="82" height="110" alt="" loading="lazy"></button>`).join('');
$('#cuts').innerHTML = CUTS.map(([k, t, o]) => `<fieldset data-cut="${k}"><legend>${t}</legend><div class="picks">${Object.entries(o).map(([v, n]) => `<button type="button" data-v="${v}">${n}</button>`).join('')}</div></fieldset>`).join('') + '<label class="tick"><input type="checkbox" id="sash"><span>Add a silk sash</span></label>';
$('#m-cloth').innerHTML = FABRICS.map(f => `<button type="button" data-id="${f.id}"><canvas width="150" height="110"></canvas><span>${f.name}</span></button>`).join('');
$$('#m-cloth canvas').forEach((c, i) => swatch(c, FABRICS[i].id, 0, 26));
$('#m-cloth2').innerHTML = '<button type="button" data-id=""><canvas width="120" height="120"></canvas><span>Same</span></button>' + [['organza', 0], ['organza', 1], ['lace', 0], ['silk', 1]].map(([f, c]) => `<button type="button" data-id="${f}" data-c="${c}"><canvas width="120" height="120"></canvas><span>${fabric(f).colours[c][0]}</span></button>`).join('');
$$('#m-cloth2 button').slice(1).forEach(b => swatch($('canvas', b), b.dataset.id, +b.dataset.c, 20));
$('#size').innerHTML = '<option value="">My own</option>' + SIZES.map((s, i) => `<option value="${i}">${s[0]}</option>`).join('');
$('#unit').innerHTML = ['cm', 'in'].map(u => `<button type="button">${u}</button>`).join('');
$('#tapes').innerHTML = TAPES.map(([k, t, a, b]) => `<div class="tape"><label for="t-${k}">${t}</label><input type="range" id="t-${k}" min="${a}" max="${b}" step="1"><output for="t-${k}" id="o-${k}"></output></div>`).join('');

let wait = 0;
const dress = settle => { clearTimeout(wait); wait = setTimeout(() => { if (form) { form.wear({ ...g, sash: g.sash || undefined }, m, settle); kick(); } }, 20); };
const said = (k, v) => unit === 'cm' ? `${v} cm` : k === 'height' ? `${Math.floor(Math.round(v / 2.54) / 12)} ft ${Math.round(v / 2.54) % 12} in` : `${Math.round(v / 2.54 * 2) / 2} in`;

function paint(settle = 26) {
  const boubou = g.top === 'boubou', off = g.neck === 'off', e = estimate(g, m), f = fabric(g.fabric), press = (s, t) => $$(s).forEach(b => b.setAttribute('aria-pressed', t(b)));
  for (const [k] of CUTS) { press(`[data-cut=${k}] button`, b => b.dataset.v === g[k]); if (k !== 'top') $(`[data-cut=${k}]`).hidden = boubou || (k === 'sleeve' && off); }
  $('.tick').hidden = boubou; $('#sash').checked = !!g.sash;
  press('#m-cloth button', b => b.dataset.id === g.fabric);
  const mc = $('#m-colour');
  if (mc.dataset.f !== f.id) { mc.dataset.f = f.id; mc.innerHTML = f.colours.map((c, i) => `<button type="button" data-i="${i}"><canvas width="120" height="120"></canvas><span>${c[0]}</span></button>`).join(''); $$('canvas', mc).forEach((c, i) => swatch(c, f.id, i, 20)); }
  press('#m-colour button', b => +b.dataset.i === g.colour);
  const two = !boubou && (g.top === 'cape' || (!off && g.sleeve !== 'none'));
  $('#m-second').hidden = !two; $('#m-second-name').textContent = g.top === 'cape' ? 'Cloth for the cape' : 'Cloth for the sleeves';
  press('#m-cloth2 button', b => b.dataset.id === (g.second || '') && (!g.second || +b.dataset.c === (g.secondColour || 0))); swatch($('#m-cloth2 canvas'), g.fabric, g.colour, 20);
  press('#unit button', b => b.textContent === unit);
  for (const [k, , a, b] of TAPES) { const i = $('#t-' + k), s = said(k, m[k]); i.value = m[k]; i.style.setProperty('--f', (m[k] - a) / (b - a)); $('#o-' + k).textContent = s; i.setAttribute('aria-valuetext', s); }
  const si = SIZES.findIndex(s => s[1] === m.bust && s[2] === m.waist && s[3] === m.hip); $('#size').value = si < 0 ? '' : si;
  $('#bill-rows').innerHTML = [['Cloth', `${e.a + e.b} m`, money(e.cloth)], ['Sewing', `${e.hours} hours`, money(e.work)], ['Fittings and hooks', '2 visits', '$60']].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd><dd>${r[2]}</dd></div>`).join('') + `<div class="sum"><dt>About</dt><dd>${e.weeks} weeks</dd><dd>${money(e.total)}</dd></div>`;
  $('#say').textContent = describe(g); $('.mk').style.setProperty('--bg', BG[g.fabric]);
  store.set('design', { g, m }); store.set('unit', unit); dress(settle);
  if (document.documentElement.classList.contains('flat-form')) swatch($('#nogl'), g.fabric, g.colour, 70);
}
const pick = (s, f) => $(s).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { f(b); paint(); } });
pick('#cuts', b => { g[b.closest('fieldset').dataset.cut] = b.dataset.v; });
pick('#from', b => { const s = look(b.dataset.id).spec; delete g.second; delete g.secondColour; delete g.sash; Object.assign(g, s); });
pick('#m-cloth', b => { g.fabric = b.dataset.id; g.colour = 0; });
pick('#m-colour', b => { g.colour = +b.dataset.i; });
pick('#m-cloth2', b => { if (b.dataset.id) { g.second = b.dataset.id; g.secondColour = +b.dataset.c; } else { delete g.second; delete g.secondColour; } });
pick('#unit', b => { unit = b.textContent; });
$('#sash').addEventListener('change', e => { if (e.target.checked) g.sash = ['silk', g.fabric === 'silk' ? 3 : 1, 1]; else delete g.sash; paint(); });
$('#size').addEventListener('change', e => { if (e.target.value === '') return; [m.bust, m.waist, m.hip] = SIZES[e.target.value].slice(1); paint(); });
TAPES.forEach(([k]) => $('#t-' + k).addEventListener('input', e => { m[k] = +e.target.value; if (k === 'waist') { m.bust = Math.max(m.bust, m.waist + 4); m.hip = Math.max(m.hip, m.waist + 4); } else m.waist = Math.min(m.waist, m.bust - 4, m.hip - 4); paint(14); }));
$('#mk').addEventListener('submit', e => e.preventDefault());

$('#png').addEventListener('click', () => {
  if (!form) return toast('The picture needs WebGL, which this browser has switched off.');
  form.render(0);
  const s = form.canvas, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 1600;
  x.fillStyle = BG[g.fabric]; x.fillRect(0, 0, 1200, 1600);
  const k = Math.max(1200 / s.width, 1380 / s.height); x.drawImage(s, 600 - s.width * k / 2, 60, s.width * k, s.height * k);
  x.fillStyle = '#24103a'; x.font = '600 54px Kalnia, serif'; x.fillText('Amara Okoye', 60, 100); x.font = '500 30px Figtree, sans-serif';
  let row = '', y = 1512; for (const w of describe(g).split(' ')) { if (x.measureText(row + w).width > 1070) { x.fillText(row, 60, y); y += 40; row = ''; } row += w + ' '; } x.fillText(row, 60, y);
  const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'my-amara-okoye-design.png'; a.click(); toast('Picture saved.');
});

(async () => {
  let seen = true, last = 0;
  try {
    const { Form } = await import('./form.js');
    form = new Form($('#form'), { preserve: true }); form.auto = false; form.onresize = form.onmove = kick;
    onScreen($('#form'), v => { seen = v; kick(); }, '0px');
    onFrame(t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return false; form.render(dt); return !REDUCE || Math.abs(form.aim - form.yaw) > .002; });
  } catch { document.documentElement.classList.add('flat-form'); }
  paint(50);
})();
