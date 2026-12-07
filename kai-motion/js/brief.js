// Brief builder and quote estimator. Everything is computed from `pricing` in data.js,
// saved to localStorage, and nothing is ever sent anywhere.
import { pricing, services, euro } from './data.js';
import { boot, reduce, toast, playWhenVisible, clamp } from './site.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const KEY = 'km-brief';
const def = { type: 'product', style: 'clay', len: 30, ratios: ['16:9', '9:16'], extras: ['sound'], wk: 8 };
let st;
try { st = { ...def, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { st = { ...def }; }
if (!pricing.types.some((t) => t.id === st.type)) st.type = def.type;
if (!pricing.styles.some((t) => t.id === st.style)) st.style = def.style;
st.len = clamp(+st.len || def.len, 6, 90); st.wk = clamp(+st.wk || def.wk, 2, 16);
if (!Array.isArray(st.ratios)) st.ratios = [...def.ratios];
if (!Array.isArray(st.extras)) st.extras = [...def.extras];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* ignore */ } };

/* ------------------------------------------------ options */
const icons = { product: 'c-tangerine o-orb', brand: 'c-cobalt o-ring', character: 'c-bubble o-blob', social: 'c-butter o-cap', clay: 'c-bubble o-orb', real: 'c-chrome o-orb', mixed: 'c-butter o-star' };
const opt = (name, type, o, sub, price) => `<label class="opt">
  <input type="${type}" name="${name}" value="${o.id}">
  <span class="opt-in">${icons[o.id] ? `<span class="oi ${icons[o.id]}" aria-hidden="true"></span>` : ''}
    <span class="opt-t">${esc(o.label)}</span>${sub ? `<span class="opt-s">${esc(sub)}</span>` : ''}${price ? `<span class="opt-p">${price}</span>` : ''}
    <span class="opt-tick" aria-hidden="true"></span></span></label>`;
$('#optType').innerHTML = pricing.types.map((t) => opt('type', 'radio', t, t.note, `from ${euro(t.base)}`)).join('');
$('#optStyle').innerHTML = pricing.styles.map((t) => opt('style', 'radio', t, t.note, t.mult === 1 ? 'base price' : `+${Math.round((t.mult - 1) * 100)}%`)).join('');
$('#optRatio').innerHTML = pricing.ratios.map((t) => `<label class="opt opt-ratio">
  <input type="checkbox" name="ratio" value="${t.id}">
  <span class="opt-in"><span class="ratio-box" style="--rw:${t.id.split(':')[0]};--rh:${t.id.split(':')[1]}" aria-hidden="true"></span><span class="opt-t">${t.label}</span><span class="opt-s">${esc(t.note)}</span><span class="opt-tick" aria-hidden="true"></span></span></label>`).join('');
$('#optExtra').innerHTML = pricing.extras.map((t) => opt('extra', 'checkbox', t, t.weeks ? `adds ${t.weeks === 0.5 ? 'half a week' : t.weeks + ' weeks'}` : 'no extra time', `+${euro(t.cost)}`)).join('');

// length ruler ticks (every 2 s, labels every 15 s)
$('#lenRuler').innerHTML = Array.from({ length: 43 }, (_, i) => { const s = 6 + i * 2; return `<i class="${s % 30 === 0 ? 'big' : ''}" style="--p:${(s - 6) / 84}"></i>`; }).join('') +
  [15, 30, 45, 60, 75, 90].map((s) => `<b style="--p:${(s - 6) / 84}">${s}s</b>`).join('');

/* ------------------------------------------------ price model */
function quote() {
  const type = pricing.types.find((t) => t.id === st.type);
  const style = pricing.styles.find((t) => t.id === st.style);
  const ratios = Math.max(1, st.ratios.length);
  const extras = pricing.extras.filter((e) => st.extras.includes(e.id));
  const film = (type.base + Math.max(0, st.len - type.baseSec) * type.perSec) * style.mult;
  const sub = film + (ratios - 1) * pricing.ratioCost + extras.reduce((s, e) => s + e.cost, 0);
  let need = type.weeks + Math.max(0, st.len - type.baseSec) / 40 + extras.reduce((s, e) => s + e.weeks, 0) + (style.id === 'real' ? 0.5 : 0) + (ratios - 1) * 0.15;
  need = Math.ceil(need * 2) / 2;
  const rush = st.wk < Math.max(pricing.rushWeeks, need);
  const total = sub * (rush ? pricing.rushMult : 1);
  const r100 = (n) => Math.round(n / 100) * 100;
  return { lo: r100(total * (1 - pricing.spread)), hi: r100(total * (1 + pricing.spread)), mid: total, need, weeks: rush ? st.wk : need, rush, type };
}

/* ------------------------------------------------ animated numbers */
const shown = { lo: 0, hi: 0 };
function tweenTo(key, el, to) {
  if (reduce) { shown[key] = to; el.textContent = euro(to); return; }
  const from = shown[key], t0 = performance.now(), dur = 700;
  const step = (now) => {
    const k = clamp((now - t0) / dur);
    const e = 1 - Math.pow(1 - k, 4);
    shown[key] = from + (to - from) * e;
    el.textContent = euro(Math.round(shown[key] / 10) * 10);
    if (k < 1 && el.dataset.to == to) requestAnimationFrame(step);
  };
  el.dataset.to = to;
  requestAnimationFrame(step);
}

/* ------------------------------------------------ the jar: one ball per €1,000 */
const jar = $('#jarIn');
const cols = ['tangerine', 'bubble', 'butter', 'cobalt', 'mint', 'milk'];
function fillJar(n) {
  n = Math.min(48, Math.max(1, Math.round(n)));
  const have = jar.children.length;
  for (let i = have; i < n; i++) {
    const b = document.createElement('span');
    b.className = 'jb c-' + cols[(i * 7) % cols.length];
    b.style.setProperty('--c', i % 12);
    b.style.setProperty('--r', Math.floor(i / 12));
    b.style.setProperty('--dl', ((i - have) * 28) + 'ms');
    b.style.setProperty('--jx', (((i * 37) % 9) - 4) + 'px');
    jar.appendChild(b);
  }
  for (let i = have - 1; i >= n; i--) {
    const b = jar.children[i];
    if (reduce) { b.remove(); continue; }
    b.classList.add('out');
    b.style.setProperty('--dl', ((have - 1 - i) * 18) + 'ms');
    setTimeout(() => b.remove(), 420 + (have - 1 - i) * 18);
  }
}

/* ------------------------------------------------ render */
const lenHints = [[10, 'A sting or a logo build. Short, sharp, loopable.'], [20, 'A social loop or a product reveal.'], [45, 'Long enough for a product story with a beginning, middle and end.'], [70, 'A full launch film. Plan for a voiceover or music.'], [91, 'An event opener or explainer. Worth a longer kickoff call.']];
function render(first = false) {
  document.querySelectorAll('input[name="type"]').forEach((i) => { i.checked = i.value === st.type; });
  document.querySelectorAll('input[name="style"]').forEach((i) => { i.checked = i.value === st.style; });
  document.querySelectorAll('input[name="ratio"]').forEach((i) => { i.checked = st.ratios.includes(i.value); });
  document.querySelectorAll('input[name="extra"]').forEach((i) => { i.checked = st.extras.includes(i.value); });
  $('#len').value = st.len; $('#wk').value = st.wk;
  $('#len').style.setProperty('--v', (st.len - 6) / 84);
  $('#wk').style.setProperty('--v', (st.wk - 2) / 14);
  $('#lenOut').textContent = `${st.len} s`;
  $('#wkOut').textContent = `${st.wk} weeks`;
  $('#lenHint').textContent = lenHints.find(([n]) => st.len < n)[1];

  const q = quote();
  $('#wkHint').textContent = q.rush
    ? (st.wk < q.need ? `Tight: this scope usually takes ${q.need} weeks. I would move other work to make it, which adds 25%.` : 'Under four weeks counts as a rush, which adds 25%.')
    : st.wk - q.need >= 4 ? 'Relaxed. There is time for an extra round of exploration at the start.' : 'Comfortable. Room for every round of changes.';
  tweenTo('lo', $('#estLo'), q.lo);
  tweenTo('hi', $('#estHi'), q.hi);
  const wkTxt = q.weeks === 1 ? '1 week' : `${String(q.weeks).replace('.5', '½')} weeks`;
  $('#estSub').textContent = `About ${wkTxt}, before VAT`;
  const rushEl = $('#estRush');
  if (rushEl.hidden === q.rush) { rushEl.hidden = !q.rush; if (q.rush && !reduce) rushEl.animate([{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34, 1.56, .64, 1)' }); }
  fillJar(q.mid / 1000);

  // phases bar chart
  const ph = $('#phases');
  if (first) ph.innerHTML = pricing.phases.map((p) => `<li><span class="ph-l">${esc(p.label)}</span><span class="ph-bar"><i style="--s:${p.share}"></i></span><span class="ph-w tnum"></span></li>`).join('');
  [...ph.children].forEach((li, i) => {
    const w = q.weeks * pricing.phases[i].share;
    li.querySelector('.ph-w').textContent = w < 1 ? `${Math.max(1, Math.round(w * 5))} d` : `${(Math.round(w * 2) / 2).toString().replace('.5', '½')} wk`;
    li.style.setProperty('--w', pricing.phases[i].share / 0.4);
  });

  // summary that rides along with the form
  const style = pricing.styles.find((s) => s.id === st.style);
  const ex = pricing.extras.filter((e) => st.extras.includes(e.id)).map((e) => e.label.toLowerCase());
  $('#sendSum').innerHTML = `<p class="sum-k">Your brief</p><ul>
    <li><span>Project</span><strong>${esc(q.type.label)}, ${st.len} s</strong></li>
    <li><span>Look</span><strong>${esc(style.label)}</strong></li>
    <li><span>Ratios</span><strong>${st.ratios.length ? st.ratios.join(', ') : '16:9'}</strong></li>
    <li><span>Extras</span><strong>${ex.length ? esc(ex.join(', ')) : 'none'}</strong></li>
    <li><span>Deadline</span><strong>${st.wk} weeks${q.rush ? ' (rush)' : ''}</strong></li>
    <li class="sum-total"><span>Estimate</span><strong class="tnum">${euro(q.lo)} to ${euro(q.hi)}</strong></li></ul>`;
  save();
}

/* ------------------------------------------------ input */
$('#builder').addEventListener('change', (e) => {
  const i = e.target;
  if (i.name === 'type') st.type = i.value;
  else if (i.name === 'style') st.style = i.value;
  else if (i.name === 'ratio') st.ratios = [...document.querySelectorAll('input[name="ratio"]:checked')].map((x) => x.value);
  else if (i.name === 'extra') st.extras = [...document.querySelectorAll('input[name="extra"]:checked')].map((x) => x.value);
  else return;
  const card = i.closest('.opt');
  if (card && !reduce) card.querySelector('.opt-in').animate([{ transform: 'scale(.94, .9)' }, { transform: 'scale(1.03, .98)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  render();
});
$('#len').addEventListener('input', (e) => { st.len = +e.target.value; render(); });
$('#wk').addEventListener('input', (e) => { st.wk = +e.target.value; render(); });
$('#brReset').addEventListener('click', () => {
  st = JSON.parse(JSON.stringify(def));
  render();
  toast('Brief reset to the defaults');
});

/* ------------------------------------------------ the form: validate inline, never send */
const form = $('#sendForm');
const ok = $('#sendOk');
const rules = {
  name: (v) => v.trim().length > 1,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  start: (v) => v !== '',
  message: (v) => v.trim().length >= 20,
};
const fieldOf = (name) => form.querySelector(`[data-f="${name}"]`);
function check(name) {
  const f = fieldOf(name);
  const input = f.querySelector('input, select, textarea');
  const good = rules[name](input.value);
  f.classList.toggle('invalid', !good);
  input.setAttribute('aria-invalid', String(!good));
  if (!good) input.setAttribute('aria-describedby', f.querySelector('.err').id); else input.removeAttribute('aria-describedby');
  return good;
}
Object.keys(rules).forEach((n) => {
  const input = fieldOf(n).querySelector('input, select, textarea');
  input.addEventListener('blur', () => { if (input.value) check(n); });
  input.addEventListener('input', () => { if (fieldOf(n).classList.contains('invalid')) check(n); });
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(rules).filter((n) => !check(n));
  if (bad.length) {
    fieldOf(bad[0]).querySelector('input, select, textarea').focus();
    toast(bad.length === 1 ? 'One field needs a look' : `${bad.length} fields need a look`);
    return;
  }
  const ref = `KM-27-${String(Math.floor(1000 + Math.random() * 9000))}`;
  $('#okName').textContent = form.elements.namedItem('name').value.trim().split(' ')[0];
  $('#okEmail').textContent = form.elements.namedItem('email').value.trim();
  $('#okRef').textContent = ref;
  form.hidden = true;
  ok.hidden = false;
  ok.focus();
  if (!reduce) ok.animate([{ opacity: 0, transform: 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  toast('Brief received. Nothing was sent: this is a demo.');
});
$('#okAgain').addEventListener('click', () => {
  form.reset();
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('invalid'));
  ok.hidden = true;
  form.hidden = false;
  form.querySelector('input').focus();
});

/* ------------------------------------------------ starting prices */
$('#price').innerHTML = services.map((s, i) => `<li class="pc rise" style="--k:${i}">
  <span class="oi oi-lg ${icons[s.id]}" aria-hidden="true"></span>
  <h3>${esc(s.title)}</h3>
  <p class="pc-p"><span>from</span> <strong class="tnum">${euro(s.from)}</strong></p>
  <p class="pc-w">${esc(s.weeks)}</p>
  <p class="pc-b">${esc(s.body)}</p>
</li>`).join('');

render(true);
boot();
playWhenVisible(document.querySelector('.phead-scene'));
