import { $, $$, esc, reduce, store, toast, params } from './site.js';
import { estimator } from './data.js';
import { weeks, addWeeks, nice } from './avail.js';

const ws = weeks();
const draft = store.get('enq', {});
const st = {
  week: draft.week || null,
  type: estimator.types.some(t => t.id === (params.get('type') || draft.type)) ? (params.get('type') || draft.type) : 'product',
  addons: draft.addons || ['research', 'testing'],
  timeline: draft.timeline || 'quarter',
};
const form = $('#enqForm');
const fields = ['name', 'email', 'company', 'budget', 'msg'];
fields.forEach(f => { if (draft[f]) form.elements[f].value = draft[f]; });
const save = () => store.set('enq', { ...st, ...Object.fromEntries(fields.map(f => [f, form.elements[f].value])) });

// ---------- availability calendar ----------
const cal = $('#cal');
const okFor = w => w.status === 'open' || (w.status === 'limited' && st.type === 'audit');
function renderCal() {
  const months = [];
  ws.forEach((w, i) => {
    const key = `${w.year}-${w.month}`;
    let m = months.find(x => x.key === key);
    if (!m) months.push(m = { key, label: w.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }), weeks: [] });
    m.weeks.push({ ...w, i });
  });
  if (st.week && !okFor(ws.find(w => w.iso === st.week) || {})) st.week = null;
  const focusIso = st.week || ws.find(okFor)?.iso;
  cal.innerHTML = months.map(m => `<div class="cal-m" role="group" aria-label="${m.label}"><span class="mh" aria-hidden="true">${m.label}</span><div class="wks">${m.weeks.map(w => {
    const ok = okFor(w);
    const word = { open: 'open', limited: st.type === 'audit' ? 'one day a week, fine for an audit' : 'one day a week only', booked: 'booked', closed: 'studio closed' }[w.status];
    return `<button type="button" class="wkb ${w.status}" data-iso="${w.iso}" aria-pressed="${st.week === w.iso}"${ok ? '' : ' aria-disabled="true"'} tabindex="${w.iso === focusIso ? 0 : -1}" aria-label="Week of ${nice(w.iso, { day: 'numeric', month: 'long', year: 'numeric' })}, ${word}"><span>Mon ${w.date.getUTCDate()}</span><span class="sd" aria-hidden="true"></span></button>`;
  }).join('')}</div></div>`).join('');
}
cal.addEventListener('click', e => {
  const b = e.target.closest('.wkb'); if (!b) return;
  if (b.getAttribute('aria-disabled') === 'true') { toast(b.classList.contains('closed') ? 'The studio is closed that week.' : 'That week is booked. Pick an open week.'); return; }
  st.week = st.week === b.dataset.iso ? null : b.dataset.iso;
  $$('.wkb', cal).forEach(x => { x.setAttribute('aria-pressed', String(x.dataset.iso === st.week)); x.tabIndex = x === b ? 0 : -1; });
  update(); save();
});
cal.addEventListener('keydown', e => {
  const all = $$('.wkb', cal); const i = all.indexOf(document.activeElement); if (i < 0) return;
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -i, End: all.length - 1 - i }[e.key];
  if (step === undefined) return;
  e.preventDefault();
  const n = all[Math.max(0, Math.min(all.length - 1, i + step))];
  all.forEach(x => { x.tabIndex = x === n ? 0 : -1; }); n.focus();
});

// ---------- builder ----------
$('#types').innerHTML = estimator.types.map(t => `<label class="opt"><input type="radio" name="type" value="${t.id}"${t.id === st.type ? ' checked' : ''}><span class="box"><b>${esc(t.name)}</b><small>${esc(t.text)}</small></span></label>`).join('');
function renderAddons() {
  $('#addons').innerHTML = estimator.addons.map(a => {
    const ok = a.applies.includes(st.type);
    const note = a.flat ? `+ €${a.flat.toLocaleString('en-GB')}` : a.light ? `+ ${a.weeks} light weeks` : `+ ${a.weeks} ${a.weeks === 1 ? 'week' : 'weeks'}`;
    return `<label class="opt ck"><input type="checkbox" name="addon" value="${a.id}"${ok && st.addons.includes(a.id) ? ' checked' : ''}${ok ? '' : ' disabled'}><span class="box"><b>${esc(a.name)}</b><small>${ok ? note : 'Not part of this project type'}</small></span></label>`;
  }).join('');
}
$('#timelines').innerHTML = estimator.timelines.map(t => `<button type="button" class="chip" role="radio" data-t="${t.id}" aria-checked="${t.id === st.timeline}" aria-pressed="${t.id === st.timeline}">${esc(t.name)}</button>`).join('');
$('#types').addEventListener('change', e => { st.type = e.target.value; renderAddons(); renderCal(); update(); save(); });
$('#addons').addEventListener('change', () => { st.addons = $$('#addons input:checked').map(i => i.value); update(); save(); });
$('#timelines').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  st.timeline = b.dataset.t;
  $$('#timelines .chip').forEach(c => { const on = c === b; c.setAttribute('aria-checked', String(on)); c.setAttribute('aria-pressed', String(on)); });
  update(); save();
});

// ---------- live estimate ----------
const euro = v => '€' + (Math.round(v / 500) * 500).toLocaleString('en-GB');
function calc() {
  const t = estimator.types.find(x => x.id === st.type);
  const adds = estimator.addons.filter(a => a.applies.includes(st.type) && st.addons.includes(a.id));
  const core = t.weeks + adds.filter(a => !a.light).reduce((s, a) => s + a.weeks, 0);
  const light = adds.filter(a => a.light).reduce((s, a) => s + a.weeks, 0);
  const flat = adds.reduce((s, a) => s + (a.flat || 0), 0);
  const fee = t.fixed ? t.fixed + flat : t.rate * core + t.rate * .4 * light + flat;
  const start = st.week || (st.timeline === 'flexible' ? null : ws.find(okFor)?.iso);
  return { t, core, light, total: core + light, fee, start, end: start ? addWeeks(start, core + light) : null };
}
let prevTotal = null;
function update() {
  const r = calc();
  const wEl = $('#sWeeks');
  if (prevTotal !== null && prevTotal !== r.total && !reduce) { wEl.classList.remove('bump'); void wEl.offsetWidth; wEl.classList.add('bump'); }
  prevTotal = r.total;
  wEl.textContent = r.total;
  $('#sType').textContent = r.t.name;
  $('#sStart').textContent = r.start ? `${st.week ? '' : 'Earliest, '}${nice(r.start)}` : 'Whenever suits you';
  $('#sEnd').textContent = r.end ? nice(r.end) : 'To be agreed';
  $('#sFee').textContent = r.t.fixed ? euro(r.fee) + ' fixed' : `${euro(r.fee * .9)} to ${euro(r.fee * 1.12)}`;
  $('#sBar').innerHTML = Array.from({ length: r.total }, (_, i) => `<i class="${i >= r.core ? 'light' : ''}" style="--i:${i}"></i>`).join('');
  return r;
}

// ---------- validation ----------
const rules = {
  name: v => v.trim().length > 1,
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  msg: v => v.trim().length >= 20,
};
function check(name, show = true) {
  const el = form.elements[name], ok = rules[name](el.value), f = el.closest('.field');
  if (show) {
    f.classList.toggle('has-error', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    el.setAttribute('aria-describedby', ok ? (name === 'msg' ? 'msg-h' : '') : `${name}-e`);
  }
  return ok;
}
Object.keys(rules).forEach(n => {
  const el = form.elements[n];
  el.addEventListener('blur', () => { if (el.value) check(n); });
  el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) check(n); save(); });
});
['company', 'budget'].forEach(n => form.elements[n].addEventListener('change', save));

const success = $('#success'), enq = $('.enq');
form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = Object.keys(rules).filter(n => !check(n));
  if (bad.length) { form.elements[bad[0]].focus(); toast('A couple of fields need another look.'); return; }
  const r = calc();
  const adds = estimator.addons.filter(a => a.applies.includes(st.type) && st.addons.includes(a.id)).map(a => a.name);
  $('#brief').textContent = [
    `From: ${form.elements.name.value.trim()}, ${form.elements.email.value.trim()}${form.elements.company.value ? `, ${form.elements.company.value.trim()}` : ''}`,
    `Project: ${r.t.name}${adds.length ? `, with ${adds.join(', ').toLowerCase()}` : ''}`,
    `Timing: ${r.start ? `from ${nice(r.start)} to ${nice(r.end)}` : 'flexible'}, about ${r.total} weeks`,
    `Estimate: ${$('#sFee').textContent}${form.elements.budget.value ? `, budget ${form.elements.budget.value}` : ''}`,
    '', form.elements.msg.value.trim(),
  ].join('\n');
  enq.hidden = true; success.classList.add('show');
  success.focus({ preventScroll: true });
  success.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  store.set('enq', { ...st });
  toast('Brief ready. This demo sends nothing.');
});
$('#again').addEventListener('click', () => { success.classList.remove('show'); enq.hidden = false; form.elements.msg.value = ''; form.elements.msg.focus(); });
$('#resetEnq').addEventListener('click', () => {
  store.set('enq', {}); form.reset();
  Object.assign(st, { week: null, type: 'product', addons: ['research', 'testing'], timeline: 'quarter' });
  $$('#types input').forEach(i => { i.checked = i.value === 'product'; });
  $$('#timelines .chip').forEach(c => { const on = c.dataset.t === 'quarter'; c.setAttribute('aria-checked', String(on)); c.setAttribute('aria-pressed', String(on)); });
  $$('.field.has-error').forEach(f => f.classList.remove('has-error'));
  renderAddons(); renderCal(); update(); toast('Cleared. Starting fresh.');
});

renderAddons(); renderCal(); update();
