// Sessions: packages, and a booking planner that computes the real sun for Lisbon on the chosen date.
// The sun chart draws the day's elevation curve, the golden-hour band and the session window.
import { $, $$, esc, eur, store, REDUCE, reveal, plates, magnetic, toast, validate, liveValidate, successHTML } from './core.js';
import { PACKAGES, TESTIMONIALS, FAQ, BOOKED, STUDIO } from './data.js';
import { faqHTML } from './ui.js';

/* ---------------- sun maths (NOAA approximation, good to a minute or two) ---------------- */
const RAD = Math.PI / 180;
function solar(date) {
  const start = Date.UTC(date.getFullYear(), 0, 1), n = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 864e5) + 1;
  const g = 2 * Math.PI / 365 * (n - 1);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  return { eq, decl };
}
/** UTC minutes of the day when the sun crosses `elev` degrees, rising and setting. */
function crossing(date, elev, lat = STUDIO.lat, lon = STUDIO.lon) {
  const { eq, decl } = solar(date), z = (90 - elev) * RAD;
  const c = Math.cos(z) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl);
  const ha = Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
  return [720 - 4 * (lon + ha) - eq, 720 - 4 * (lon - ha) - eq];
}
function elevation(date, utcMin, lat = STUDIO.lat, lon = STUDIO.lon) {
  const { eq, decl } = solar(date);
  const ha = ((utcMin + eq + 4 * lon) / 4 - 180) * RAD;
  return Math.asin(Math.sin(lat * RAD) * Math.sin(decl) + Math.cos(lat * RAD) * Math.cos(decl) * Math.cos(ha)) / RAD;
}
const tzFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const hm = (date, utcMin) => tzFmt.format(new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) + Math.round(utcMin) * 6e4));
const r5 = m => Math.round(m / 5) * 5;
const dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

/* ---------------- packages ---------------- */
$('[data-packages]').innerHTML = PACKAGES.map((p, i) => `<article class="pk-card" data-reveal style="--d:${i * 90}ms">
  <div class="pk-top"><h3 class="h3">${esc(p.name)}</h3><p class="pk-price num">${eur(p.price)}</p></div>
  <p class="body">${esc(p.text)}</p>
  <dl class="pk-facts num"><div><dt>Time</dt><dd>${p.hours} hours</dd></div><div><dt>Frames</dt><dd>${esc(p.frames)}</dd></div><div><dt>Delivered in</dt><dd>${esc(p.delivery)}</dd></div></dl>
  <ul class="pk-inc">${p.includes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <a class="btn magnetic" href="#book" data-pick="${p.id}"><span class="btn-in">Choose ${esc(p.name.toLowerCase())}</span></a>
</article>`).join('');

/* ---------------- booking state ---------------- */
const today = new Date(); today.setHours(0, 0, 0, 0);
const saved = store.get('booking', {});
const st = {
  pk: PACKAGES.some(p => p.id === saved.pk) ? saved.pk : 'golden',
  date: saved.date && fromIso(saved.date) > today ? saved.date : null,
  slot: saved.slot || null,
  view: null,
};
const save = () => store.set('booking', { pk: st.pk, date: st.date, slot: st.slot });
const pkg = () => PACKAGES.find(p => p.id === st.pk);

$('[data-pk-opts]').innerHTML = PACKAGES.map(p => `<label class="opt"><input type="radio" name="pk" value="${p.id}"${p.id === st.pk ? ' checked' : ''}><b>${esc(p.name)}</b><span class="meta">${p.hours} hours, ${esc(p.frames)} frames</span><span class="pr num">${eur(p.price)}</span></label>`).join('');
$('[data-pk-opts]').addEventListener('change', e => { st.pk = e.target.value; st.slot = null; save(); drawSlots(); drawSun(); summary(); });
$$('[data-pick]').forEach(a => a.addEventListener('click', () => {
  st.pk = a.dataset.pick; st.slot = null; save();
  $$('[name="pk"]').forEach(r => { r.checked = r.value === st.pk; });
  drawSlots(); drawSun(); summary();
}));

/* ---------------- calendar ---------------- */
const cal = $('[data-cal]');
const first = new Date(today.getFullYear(), today.getMonth(), 1);
st.view = st.date ? new Date(fromIso(st.date).getFullYear(), fromIso(st.date).getMonth(), 1) : first;
const lastMonth = new Date(first.getFullYear(), first.getMonth() + 5, 1);
const isBooked = d => { const shift = (d.getMonth() * 5) % 9; return BOOKED.includes(((d.getDate() + shift - 1) % 28) + 1); };

function drawCal(dir = 0) {
  const y = st.view.getFullYear(), m = st.view.getMonth();
  const days = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
  let cells = '';
  for (let k = 0; k < lead; k++) cells += '<span class="cd cd-pad" aria-hidden="true"></span>';
  for (let d = 1; d <= days; d++) {
    const dt = new Date(y, m, d), past = dt <= today, booked = !past && isBooked(dt), sel = st.date === iso(dt);
    const label = `${dayFmt.format(dt)}${booked ? ', already booked' : past ? ', not available' : ''}`;
    cells += `<button type="button" class="cd${booked ? ' booked' : ''}${sel ? ' sel' : ''}" data-d="${iso(dt)}" aria-label="${label}" aria-pressed="${sel}"${past || booked ? ' disabled' : ''}><span class="num">${d}</span></button>`;
  }
  cal.innerHTML = `<div class="cal-head"><button class="cal-nav" type="button" data-m="-1" aria-label="Previous month"${st.view <= first ? ' disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><p class="cal-title" aria-live="polite">${monthFmt.format(st.view)}</p><button class="cal-nav" type="button" data-m="1" aria-label="Next month"${st.view >= lastMonth ? ' disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>
  <div class="cal-dow" aria-hidden="true"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>
  <div class="cal-grid">${cells}</div>
  <p class="cal-key small"><span class="k-b" aria-hidden="true"></span>Booked <span class="k-s" aria-hidden="true"></span>Your date</p>
  <p class="err" id="date-err"></p>`;
  if (dir && !REDUCE) $('.cal-grid', cal).animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.16,1,.3,1)' });
}
cal.addEventListener('click', e => {
  const nav = e.target.closest('[data-m]');
  if (nav) { const k = +nav.dataset.m; st.view = new Date(st.view.getFullYear(), st.view.getMonth() + k, 1); drawCal(k); $(`[data-m="${k}"]`, cal)?.focus(); return; }
  const b = e.target.closest('[data-d]'); if (!b) return;
  st.date = b.dataset.d; st.slot = null; save();
  $$('.cd.sel', cal).forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
  b.classList.add('sel'); b.setAttribute('aria-pressed', 'true');
  $('#date-err').textContent = '';
  drawSlots(); drawSun(); summary();
});

/* ---------------- slots ---------------- */
function slotsFor(date) {
  const p = pkg(), [rise, set] = crossing(date, -0.833), dur = p.hours * 60;
  if (p.id === 'travel') return [
    { id: 'dawn', label: 'Sunrise start', start: r5(rise - 30) },
    { id: 'late', label: 'Through blue hour', start: r5(set + 35 - dur) },
  ];
  return [
    { id: 'dawn', label: 'Morning light', start: r5(rise - 15) },
    { id: 'eve', label: 'Golden hour', start: r5(set + 20 - dur) },
    { id: 'blue', label: 'Into blue hour', start: r5(set + 45 - dur) },
  ];
}
const slotsEl = $('[data-slots]');
function drawSlots() {
  if (!st.date) { slotsEl.innerHTML = '<p class="small">Choose a date to see start times for that day\'s light.</p>'; return; }
  const d = fromIso(st.date), dur = pkg().hours * 60;
  slotsEl.innerHTML = slotsFor(d).map(s => `<button type="button" class="slot" role="radio" aria-checked="${st.slot === s.id}" data-slot="${s.id}"><b class="num">${hm(d, s.start)} to ${hm(d, s.start + dur)}</b><span class="small">${s.label}</span></button>`).join('');
}
slotsEl.addEventListener('click', e => {
  const b = e.target.closest('[data-slot]'); if (!b) return;
  st.slot = b.dataset.slot; save();
  $$('.slot', slotsEl).forEach(x => x.setAttribute('aria-checked', x === b));
  $('#slot-err').textContent = '';
  drawSun(); summary();
});
slotsEl.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
  const all = $$('.slot', slotsEl), i = all.indexOf(document.activeElement); if (i < 0) return;
  e.preventDefault();
  const n = all[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length];
  n.focus(); n.click();
});

/* ---------------- the sun chart ---------------- */
const sunEl = $('[data-sun]');
const NS = 'http://www.w3.org/2000/svg';
function drawSun() {
  const d = st.date ? fromIso(st.date) : new Date(today.getTime() + 864e5);
  const [rise, set] = crossing(d, -0.833), [g1, g2] = crossing(d, 6), [b1, b2] = crossing(d, -4);
  const t0 = rise - 70, t1 = set + 70, W = 560, H = 250, hz = 176, top = 26;
  const noonElev = elevation(d, (rise + set) / 2), k = (hz - top) / noonElev;
  const X = t => ((t - t0) / (t1 - t0)) * W, Y = e => hz - e * k;
  let path = '';
  for (let j = 0; j <= 72; j++) { const t = t0 + (t1 - t0) * j / 72, e = elevation(d, t); path += (j ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(Math.max(e, -9)).toFixed(1); }
  const slot = st.slot && slotsFor(d).find(s => s.id === st.slot), dur = pkg().hours * 60;
  const win = slot ? [Math.max(t0, slot.start), Math.min(t1, slot.start + dur)] : null;
  const sunT = slot ? slot.start + dur / 2 : set - 40, sunE = elevation(d, sunT);
  const ticks = [[rise, 'Sunrise'], [set, 'Sunset']];
  sunEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="sun-t sun-d">
    <title id="sun-t">Daylight in Lisbon on ${dayFmt.format(d)}</title>
    <desc id="sun-d">Sunrise ${hm(d, rise)}, evening golden hour from ${hm(d, g2)}, sunset ${hm(d, set)}, blue hour until ${hm(d, b2)}.</desc>
    <defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e39b3b" stop-opacity=".0"/><stop offset=".5" stop-color="#e39b3b" stop-opacity=".22"/><stop offset="1" stop-color="#6d7fb3" stop-opacity=".2"/></linearGradient>
    <clipPath id="above"><rect x="0" y="0" width="${W}" height="${hz}"/></clipPath></defs>
    <rect class="sun-band" x="0" y="${Y(6).toFixed(1)}" width="${W}" height="${(Y(-4) - Y(6)).toFixed(1)}" fill="url(#gold)"/>
    ${win ? `<rect class="sun-win" x="${X(win[0]).toFixed(1)}" y="${top - 10}" width="${(X(win[1]) - X(win[0])).toFixed(1)}" height="${H - top - 14}"/>` : ''}
    <line class="sun-hz" x1="0" x2="${W}" y1="${hz}" y2="${hz}"/>
    <path class="sun-path sun-ghost" d="${path}"/>
    <path class="sun-path sun-live" d="${path}" pathLength="1" clip-path="url(#above)"/>
    ${ticks.map(([t, l]) => `<g class="sun-tick" transform="translate(${X(t).toFixed(1)},${hz})"><line y1="0" y2="10"/><text y="30" text-anchor="middle">${l}</text><text class="v" y="54" text-anchor="middle">${hm(d, t)}</text></g>`).join('')}
    <text class="sun-gl" x="${W / 2}" y="${(Y(6) - 8).toFixed(1)}" text-anchor="middle">Golden hour from ${hm(d, g2)}</text>
    <g class="sun-dot" transform="translate(${X(sunT).toFixed(1)},${Y(Math.max(sunE, -6)).toFixed(1)})"><circle class="sun-glow" r="18"/><circle r="7"/></g>
  </svg>
  <dl class="sun-facts num"><div><dt>Golden hour</dt><dd>${hm(d, g2)} to ${hm(d, b2 > set ? set : b2)}</dd></div><div><dt>Blue hour ends</dt><dd>${hm(d, b2)}</dd></div><div><dt>Daylight</dt><dd>${Math.floor((set - rise) / 60)} h ${Math.round((set - rise) % 60)} min</dd></div></dl>`;
  if (!REDUCE) {
    $('.sun-live', sunEl).animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
    $('.sun-dot', sunEl).animate([{ opacity: 0, scale: .2 }, { opacity: 1, scale: 1 }], { duration: 600, delay: 700, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'both' });
  }
}

/* ---------------- summary and submit ---------------- */
const sumEl = $('[data-summary]');
function summary() {
  const p = pkg(), d = st.date ? fromIso(st.date) : null;
  const slot = d && st.slot ? slotsFor(d).find(s => s.id === st.slot) : null;
  const rows = [
    ['Session', p.name],
    ['Date', d ? dayFmt.format(d) : 'Not chosen yet'],
    ['Time', slot ? `${hm(d, slot.start)} to ${hm(d, slot.start + p.hours * 60)}` : 'Not chosen yet'],
    ['Price', eur(p.price)],
    ['Deposit to hold the date', eur(Math.round(p.price * .3))],
  ];
  sumEl.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
}

const form = $('#bk-form');
liveValidate(form);
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  if (!st.date) { $('#date-err').textContent = 'Choose a date in the calendar.'; ok = false; }
  else if (!st.slot) { $('#slot-err').textContent = 'Choose a start time for that day.'; ok = false; }
  const fieldsOk = validate(form);
  if (!ok) { (st.date ? $('.slot', slotsEl) : $('.cd:not([disabled])', cal))?.focus(); return; }
  if (!fieldsOk) return;
  const p = pkg(), d = fromIso(st.date), slot = slotsFor(d).find(s => s.id === st.slot);
  const name = form.elements.name.value.trim().split(' ')[0];
  const box = $('[data-booking]');
  box.innerHTML = successHTML(`Thank you, ${esc(name)}. ${esc(dayFmt.format(d))} is pencilled in.`, `${esc(p.name)}, ${hm(d, slot.start)} to ${hm(d, slot.start + p.hours * 60)}. I will confirm by email within a day and send a deposit link for ${eur(Math.round(p.price * .3))}. Nothing has been charged.`);
  $('.success', box).focus();
  store.set('booking', {});
  toast('Date requested');
});

drawCal(); drawSlots(); drawSun(); summary();

/* ---------------- quotes and FAQ ---------------- */
$('[data-quotes]').innerHTML = TESTIMONIALS.map((t, i) => `<figure class="qs" data-reveal style="--d:${i % 2 * 90}ms"><blockquote><p>${esc(t.quote)}</p></blockquote><figcaption><b>${esc(t.name)}</b><span class="small">${esc(t.context)}</span></figcaption></figure>`).join('');
$('[data-faq]').innerHTML = faqHTML(FAQ, 'sfaq');

plates(); reveal(); magnetic();
