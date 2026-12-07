// Contact: project estimator, scope-call booking in the visitor's time zone, and a brief form.
// Nothing is sent anywhere. State is kept in localStorage.
import { $, $$, esc, still, toast, revealAll, interactive } from './core.js';
import { offers, person } from './data.js';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
const eur = (n) => '€' + Math.round(n / 1000).toLocaleString('en-US') + 'k';

/* ---------- Lisbon clock ---------- */
const clock = $('#clock');
const tick = () => {
  const t = new Intl.DateTimeFormat('en-GB', { timeZone: person.tz, hour: '2-digit', minute: '2-digit', weekday: 'short' }).format(new Date());
  clock.textContent = `${t} in Lisbon`;
};
tick();
setInterval(() => { if (!document.hidden) tick(); }, 15000);

/* ---------- offers ---------- */
$('#offers').innerHTML = offers.map((o, i) => `<article class="offer fade${i === 2 ? ' hot' : ''}"><h3>${esc(o.name)}</h3><p class="price">${esc(o.price)}<small>${esc(o.unit)}</small></p><p>${esc(o.text)}</p><ul>${o.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></article>`).join('');

/* ---------- estimator ---------- */
const KINDS = [
  { v: 'site', t: 'Marketing site', s: 'Fast, content-managed', w: 3 },
  { v: 'web', t: 'Web app', s: 'Accounts, dashboards', w: 7 },
  { v: 'mobile', t: 'Mobile app', s: 'iOS and Android', w: 9 },
  { v: 'api', t: 'Platform or API', s: 'Services, data, scale', w: 8 },
];
const FEATS = [
  { v: 'auth', t: 'Accounts and roles', s: '+1 week', w: 1 },
  { v: 'pay', t: 'Payments and billing', s: '+2 weeks', w: 2 },
  { v: 'rt', t: 'Real-time updates', s: '+2 weeks', w: 2 },
  { v: 'off', t: 'Works offline', s: '+3 weeks', w: 3 },
  { v: 'admin', t: 'Admin dashboard', s: '+1.5 weeks', w: 1.5 },
  { v: 'int', t: 'Third-party integrations', s: '+1 week each', w: 1 },
];
const PACE = [
  { v: 'steady', t: 'Steady', s: 'Me, full time', f: 1, c: 1 },
  { v: 'fast', t: 'Faster', s: 'Me plus a senior I trust', f: 0.62, c: 1.7 },
];
const optHTML = (name, list, type) => list.map((o) => `<label class="opt"><input type="${type}" name="${name}" value="${o.v}"><span><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span></label>`).join('');
$('#o-kind').innerHTML = optHTML('kind', KINDS, 'radio');
$('#o-feat').innerHTML = optHTML('feat', FEATS, 'checkbox');
$('#o-pace').innerHTML = optHTML('pace', PACE, 'radio');

const DEF = { kind: 'web', feat: ['auth', 'admin'], pace: 'steady' };
let est = { ...DEF, ...load('arif:est', {}) };
const sync = () => {
  $$('input[name="kind"]').forEach((i) => { i.checked = i.value === est.kind; });
  $$('input[name="feat"]').forEach((i) => { i.checked = est.feat.includes(i.value); });
  $$('input[name="pace"]').forEach((i) => { i.checked = i.value === est.pace; });
};
sync();

const num = $('#est-num');
let shown = 0, raf = 0;
function animateTo(lo, hi) {
  const from = shown, to = lo, t0 = performance.now();
  cancelAnimationFrame(raf);
  const f = (now) => {
    const k = still ? 1 : Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 4);
    shown = from + (to - from) * e;
    num.textContent = `${eur(shown)} to ${eur(shown * (hi / lo))}`;
    if (k < 1) raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
}

function calc() {
  const k = KINDS.find((x) => x.v === est.kind) || KINDS[1];
  const p = PACE.find((x) => x.v === est.pace) || PACE[0];
  const base = k.w + FEATS.filter((x) => est.feat.includes(x.v)).reduce((a, x) => a + x.w, 0);
  const weeks = Math.max(2, Math.round(base * p.f));
  const lo = weeks * person.rate * p.c, hi = lo * 1.25;
  return { k, p, weeks, lo, hi };
}
function renderEst() {
  const r = calc();
  animateTo(r.lo, r.hi);
  $('#est-wk').textContent = `${r.weeks} to ${Math.ceil(r.weeks * 1.25)} weeks`;
  const start = new Date(person.available + 'T12:00:00');
  const end = new Date(start.getTime() + r.weeks * 7 * 864e5);
  const d = (x) => x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#est-sub').textContent = `${r.k.t}, ${r.p.t.toLowerCase()} pace. Starting ${d(start)}, live around ${d(end)}.`;
  const ph = [['Scope', 0, 0.08], ['Prototype', 0.08, 0.2], ['Build', 0.25, 0.62], ['Handover', 0.86, 0.14]];
  const g = $('#gantt');
  if (!g.children.length) g.innerHTML = ph.map(([n]) => `<div class="g"><span>${n}</span><div class="gt"><i class="gb"></i></div><span></span></div>`).join('');
  [...g.children].forEach((row, i) => {
    const [, s, w] = ph[i];
    const b = row.querySelector('.gb');
    b.style.setProperty('--s', s);
    b.style.setProperty('--w', w);
    row.lastElementChild.textContent = `${Math.max(1, Math.round(w * r.weeks * 10) / 10)} wk`;
  });
  save('arif:est', est);
}
$('#est-in').addEventListener('change', (e) => {
  const i = e.target;
  if (i.name === 'kind') est.kind = i.value;
  if (i.name === 'pace') est.pace = i.value;
  if (i.name === 'feat') est.feat = $$('input[name="feat"]:checked').map((x) => x.value);
  renderEst();
});
$('#est-reset').addEventListener('click', () => { est = { ...DEF, feat: [...DEF.feat] }; sync(); renderEst(); toast('Estimate reset'); });
renderEst();

/* ---------- forms: shared validation ---------- */
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function setErr(input, msg) {
  const f = input.closest('.fld'), e = $('#' + input.getAttribute('aria-describedby'));
  f.classList.toggle('bad', !!msg);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (e) e.textContent = msg || '';
  return !msg;
}
function wire(form, rules, onOk) {
  let tried = false;
  const check = (only) => {
    let first = null;
    Object.entries(rules).forEach(([id, rule]) => {
      if (only && only !== id) return;
      const el = $('#' + id), msg = rule(el.value.trim());
      if (!setErr(el, msg) && !first) first = el;
    });
    return first;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    tried = true;
    const bad = check();
    const extra = onOk.pre ? onOk.pre() : null;
    if (bad || extra) { (bad || extra).focus(); toast('A few fields need a look', 'Errors are marked in red'); return; }
    onOk();
  });
  form.addEventListener('input', (e) => { if (tried && rules[e.target.id]) check(e.target.id); });
  form.addEventListener('focusout', (e) => { if (rules[e.target.id] && e.target.value.trim()) check(e.target.id); });
}
const need = (label) => (v) => (v ? '' : `Please add ${label}.`);
const mail = (v) => (!v ? 'Please add your email so I can reply.' : MAIL.test(v) ? '' : 'That email looks incomplete, for example name@company.com.');
function showDone(form, done, text) {
  form.hidden = true;
  $('pre', done).textContent = text;
  done.classList.add('on');
  done.focus();
}

/* ---------- booking ---------- */
const LIS = ['09:30', '10:30', '11:30', '14:00', '15:00', '16:00', '17:00'];
const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || 'your time zone';
$('#tzname').textContent = tzName.replace(/_/g, ' ');
// The instant at which it is h:m on a given date in Lisbon.
function lisbonInstant(y, mo, d, h, mi) {
  const guess = Date.UTC(y, mo, d, h, mi);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: person.tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(guess)).map((p) => [p.type, p.value]));
  const asLis = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(guess - (asLis - guess));
}
const days = [];
for (let t = new Date(), n = 0; days.length < 10 && n < 30; n++) {
  t = new Date(t.getTime() + 864e5);
  if (t.getDay() !== 0 && t.getDay() !== 6) days.push(new Date(t));
}
const booked = load('arif:booking', null);
let sel = { day: 0, slot: null };
const taken = (di, si) => ((di * 7 + si * 3 + days[di].getDate()) % 5 === 0) || (booked && booked.key === `${days[di].toDateString()}|${LIS[si]}`);
$('#days').innerHTML = days.map((d, i) => `<button type="button" class="day" aria-pressed="${i === 0}" data-i="${i}"><small>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-GB', { month: 'short' })}</small></button>`).join('');
const slotsEl = $('#slots');
function renderSlots(delay) {
  const di = sel.day, d = days[di];
  const draw = () => {
    slotsEl.innerHTML = LIS.map((t, si) => {
      const [h, m] = t.split(':').map(Number);
      const at = lisbonInstant(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
      const local = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      const x = taken(di, si);
      return `<button type="button" class="slot" data-s="${si}" aria-pressed="${sel.slot === si}" ${x ? 'disabled aria-label="' + local + ', taken"' : ''}>${local}<small>${t} Lisbon</small></button>`;
    }).join('');
    if (!still) $$('.slot', slotsEl).forEach((b, k) => b.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: k * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  };
  if (delay && !still) { slotsEl.innerHTML = LIS.map(() => '<span class="skel" aria-hidden="true"></span>').join(''); setTimeout(draw, 320); } else draw();
}
function renderSum() {
  const s = $('#book-sum');
  if (sel.slot == null) { s.textContent = 'Pick a day and a time first.'; return; }
  const d = days[sel.day];
  s.innerHTML = `<b>${esc(d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }))}</b>, ${esc(slotsEl.querySelector(`[data-s="${sel.slot}"]`).firstChild.textContent)} your time (${LIS[sel.slot]} in Lisbon), 45 minutes on video.`;
}
$('#days').addEventListener('click', (e) => {
  const b = e.target.closest('.day'); if (!b) return;
  sel = { day: +b.dataset.i, slot: null };
  $$('.day').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  renderSlots(true); renderSum();
});
slotsEl.addEventListener('click', (e) => {
  const b = e.target.closest('.slot'); if (!b || b.disabled) return;
  sel.slot = +b.dataset.s;
  $$('.slot', slotsEl).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('#b-slot-e').textContent = '';
  renderSum();
});
renderSlots(false);

const bookForm = $('#book-form'), bookDone = $('#book-done');
const bookOk = () => {
  const d = days[sel.day], t = LIS[sel.slot];
  save('arif:booking', { key: `${d.toDateString()}|${t}` });
  showDone(bookForm, bookDone, `$ calendar hold --with arif\n✓ ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, ${t} Lisbon\n✓ Invite will go to ${$('#b-mail').value.trim()}\n\nThis is a demo, so nothing was sent.`);
  toast('Slot held', `${t} Lisbon time`);
};
bookOk.pre = () => { if (sel.slot == null) { $('#b-slot-e').textContent = 'Please pick a time slot on the left.'; return $('.slot:not(:disabled)', slotsEl); } return null; };
wire(bookForm, { 'b-name': need('your name'), 'b-mail': mail }, bookOk);
$('#book-again').addEventListener('click', () => { bookDone.classList.remove('on'); bookForm.hidden = false; bookForm.reset(); sel.slot = null; renderSlots(false); renderSum(); $('#b-name').focus(); });

/* ---------- brief ---------- */
const briefForm = $('#brief-form'), briefDone = $('#brief-done');
const fields = ['f-name', 'f-mail', 'f-co', 'f-budget', 'f-msg'];
const draft = load('arif:brief', {});
fields.forEach((id) => { if (draft[id]) $('#' + id).value = draft[id]; });
if (Object.values(draft).some(Boolean)) $('#draft-note').textContent = 'Draft restored from your last visit. Nothing is sent from this demo.';
let st;
briefForm.addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => save('arif:brief', Object.fromEntries(fields.map((id) => [id, $('#' + id).value]))), 300); });
wire(briefForm, {
  'f-name': need('your name'),
  'f-mail': mail,
  'f-budget': (v) => (v ? '' : 'Please choose a budget range, even a rough one.'),
  'f-msg': (v) => (!v ? 'Please describe the project in a sentence or two.' : v.length < 30 ? `A little more, please: ${30 - v.length} more characters.` : ''),
}, () => {
  showDone(briefForm, briefDone, `$ git commit -m "brief from ${$('#f-name').value.trim()}"\n✓ ${$('#f-msg').value.trim().length} characters, budget ${$('#f-budget').value}\n✓ Reply due within one working day\n\nThis is a demo, so nothing was sent.`);
  try { localStorage.removeItem('arif:brief'); } catch { /* ignore */ }
  toast('Brief received', 'Reply within one working day');
});
$('#brief-again').addEventListener('click', () => { briefDone.classList.remove('on'); briefForm.hidden = false; briefForm.reset(); $('#f-name').focus(); });

$('#est-send').addEventListener('click', () => {
  const r = calc();
  const feats = FEATS.filter((x) => est.feat.includes(x.v)).map((x) => x.t.toLowerCase());
  const msg = $('#f-msg');
  msg.value = `${r.k.t}${feats.length ? ` with ${feats.join(', ')}` : ''}. Estimate: ${eur(r.lo)} to ${eur(r.hi)}, about ${r.weeks} weeks at a ${r.p.t.toLowerCase()} pace.\n\n` + msg.value.replace(/^.*Estimate:.*\n\n/s, '');
  $('#f-budget').value = r.hi < 20000 ? 'Under €20k' : r.hi < 50000 ? '€20k to €50k' : r.hi < 100000 ? '€50k to €100k' : 'Over €100k';
  briefForm.dispatchEvent(new Event('input'));
  if (briefForm.hidden) $('#brief-again').click();
  $('#brief').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  setTimeout(() => $('#f-name').focus({ preventScroll: true }), still ? 0 : 700);
  toast('Estimate added to your brief');
});

revealAll();
interactive();
