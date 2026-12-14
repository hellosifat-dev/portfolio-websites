// Booking: place, day, time, then a ticket that fills in as you choose.
import { $, $$, esc, store, wireForm, params } from './core.js';
import { CITIES, describe, estimate, money } from './data.js';
import './end.js';

const st = { city: CITIES.find(c => c.id === params.get('city')) || CITIES[0], day: null, slot: null }, design = store.get('design', null);
let keep = !!design && params.has('design');
const now = new Date(); now.setHours(0, 0, 0, 0);
const soon = new Date(now); soon.setDate(soon.getDate() + 2);
const long = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
// some days are already full
const open = d => d >= soon && st.city.days.includes(d.getDay()) && (!st.city.range || st.city.range(d)) && (d.getDate() * 7 + d.getMonth() * 3) % 11 !== 0;
const first = () => { const d = new Date(soon); for (let i = 0; i < 300 && !open(d); i++) d.setDate(d.getDate() + 1); return new Date(d.getFullYear(), d.getMonth(), 1); };
let month = first();

$('#places').innerHTML = CITIES.map(c => `<label class="place"><input type="radio" name="city" value="${c.id}" ${c === st.city ? 'checked' : ''}><span><b>${c.name}</b>${c.place}<i>${c.when}</i></span></label>`).join('');

function cal() {
  const y = month.getFullYear(), mo = month.getMonth(), lead = (month.getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), lim = new Date(now.getFullYear(), now.getMonth() + 7, 1);
  const days = Array.from({ length: n }, (_, i) => { const d = new Date(y, mo, i + 1); return `<button type="button" data-d="${i + 1}" ${open(d) ? '' : 'disabled'} aria-pressed="${!!st.day && +st.day === +d}" aria-label="${long(d)}">${i + 1}</button>`; }).join('');
  $('#cal').innerHTML = `<div class="cal-head"><button type="button" data-m="-1" aria-label="Earlier month" ${month <= now ? 'disabled' : ''}>‹</button><b aria-live="polite">${month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b><button type="button" data-m="1" aria-label="Later month" ${month >= lim ? 'disabled' : ''}>›</button></div><div class="cal-days">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span class="dow" aria-hidden="true">${d}</span>`).join('')}${'<span></span>'.repeat(lead)}${days}</div>`;
  if (!$('[data-d]:not(:disabled)')) $('#cal').insertAdjacentHTML('beforeend', `<p class="soft">Nothing in ${st.city.name} this month. ${st.city.when}.</p>`);
}
function slots() {
  $('#slots').innerHTML = st.day ? st.city.slots.map((s, i) => `<button type="button" aria-pressed="${s === st.slot}" ${(st.day.getDate() + i * 3) % 5 === 0 ? 'disabled' : ''}>${s}</button>`).join('') : '<p class="soft">Choose a day first.</p>';
}
function ticket() {
  const d = keep && design ? `<div><dt>Your design</dt><dd>${esc(describe(design.g))}, about ${money(estimate(design.g, design.m).total)}<br><button type="button" class="link" id="drop">Leave it out</button></dd></div>` : '';
  $('#ticket').innerHTML = `<h2 class="mid">${st.day ? esc(long(st.day)) : 'Your fitting'}</h2><dl><div><dt>Where</dt><dd><b>${st.city.name}</b><br>${esc(st.city.place)}</dd></div><div><dt>Time</dt><dd>${st.slot || 'Not chosen yet'}</dd></div>${d}</dl>${!keep && design ? '<button type="button" class="link" id="add">Add the design I made</button>' : ''}`;
}
if ($('#name') && !$('#name').value) $('#name').value = store.get('name', '');
const all = () => { cal(); slots(); ticket(); };

$('#places').addEventListener('change', e => { st.city = CITIES.find(c => c.id === e.target.value); st.day = st.slot = null; month = first(); all(); });
$('#cal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.m) { const k = b.dataset.m; month = new Date(month.getFullYear(), month.getMonth() + +k, 1); cal(); ($(`[data-m="${k}"]:not(:disabled)`) || $('[data-m]:not(:disabled)')).focus(); return; }
  const d = b.dataset.d; st.day = new Date(month.getFullYear(), month.getMonth(), +d); st.slot = null; $('#day-err').textContent = ''; all(); $(`[data-d="${d}"]`).focus();
});
$('#slots').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.slot = b.textContent; $('#slot-err').textContent = ''; $$('#slots button').forEach(x => x.setAttribute('aria-pressed', x === b)); ticket(); });
$('#ticket').addEventListener('click', e => { if (e.target.id === 'drop') keep = false; else if (e.target.id === 'add') keep = true; else return; ticket(); });

const form = $('#fit');
form.addEventListener('submit', e => {
  $('#day-err').textContent = st.day ? '' : 'Choose a day.'; $('#slot-err').textContent = st.day && !st.slot ? 'Choose a time.' : '';
  if (st.day && st.slot) return;
  e.preventDefault(); e.stopImmediatePropagation(); const t = st.day ? $('#slots button:not(:disabled)') : $('[data-d]:not(:disabled)'); if (t) { t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'center' }); }
}, true);
wireForm(form, d => {
  const who = d.get('name').trim().split(' ')[0];
  form.innerHTML = `<div class="sent wide" tabindex="-1" role="status"><h2 class="big">See you on ${esc(long(st.day))}, ${esc(who)}.</h2><p class="lead">${st.slot}, ${esc(st.city.name)}. ${esc(st.city.place)}. We have sent the details to ${esc(d.get('email'))}. Move or cancel up to a day before.</p><div class="row"><a class="btn" href="fabrics.html">Order swatches first</a><a class="btn btn-line" href="collections.html">Look around</a></div></div>`;
  form.firstChild.focus({ preventScroll: true }); form.scrollIntoView({ block: 'center' });
});
all();
