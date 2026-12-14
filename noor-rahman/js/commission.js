// Commission: a live quote with a price range and a calendar, then a short brief form.
import { $, $$, form, esc, store, reduced } from './core.js';
import { JOBS, DEPTHS, RIGHTS, taka } from './data.js';

const KEY = 'noor-quote', st = { job: 'book', n: 12, depth: 5, rights: 'one', rush: false, original: false, ...store.get(KEY, {}) }; if (!JOBS.some((j) => j.id === st.job)) st.job = 'book';
const job = () => JOBS.find((j) => j.id === st.job);
const opt = (name, l, on) => `<label class="opt"><input type="radio" name="${name}" value="${l.id}" ${on ? 'checked' : ''}><span><b>${l.label}</b>${l.note ? `<small>${l.note}</small>` : ''}</span></label>`;
$('#q-job').innerHTML = JOBS.map((j) => opt('job', j, j.id === st.job)).join(''); $('#q-depth').innerHTML = DEPTHS.map((d) => opt('depth', d, d.id === st.depth)).join(''); $('#q-rights').innerHTML = RIGHTS.map((r) => opt('rights', r, r.id === st.rights)).join('');
$('#q-rush').checked = st.rush; $('#q-original').checked = st.original;

const workdays = (from, n) => { const d = new Date(from); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5) n--; } return d; };
const date = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
let shown = 0, text = '';
function calc() {
  const j = job(), depth = DEPTHS.find((d) => d.id === st.depth), rights = RIGHTS.find((r) => r.id === st.rights); const r = $('#q-n'); r.min = j.min; r.max = j.max; st.n = Math.min(j.max, Math.max(j.min, st.n)); r.value = st.n;
  $('#q-unit').textContent = j.unit; $('#q-out').textContent = st.n; r.setAttribute('aria-valuetext', `${st.n} ${j.unit}`);
  const base = (j.base + j.each * st.n * depth.k) * rights.k * (st.rush ? 1.3 : 1) + (st.original ? 18000 : 0), lo = Math.round((base * 0.92) / 500) * 500, hi = Math.round((base * 1.12) / 500) * 500, days = Math.max(6, Math.ceil((5 + j.days * st.n * depth.k) * (st.rush ? 0.65 : 1)));
  const start = new Date(); start.setDate(start.getDate() + (st.rush ? 4 : 14)); const marks = [['Start, pencil sketches', 0], ['You approve the colours', 0.3], ['Cutting finished', 0.8], ['Files delivered', 1]].map(([l, k]) => [l, workdays(start, Math.round(days * k)), k]);
  $('#q-days').textContent = `${days} working days`; $('#q-marks').innerHTML = marks.map(([l, d, k]) => `<li style="--k:${k}"><b>${date(d)}</b><span>${l}</span></li>`).join('');
  const t0 = performance.now(), from = shown || lo; shown = lo; const f = (t) => { const k = Math.min(1, (t - t0) / 420), e = 1 - (1 - k) ** 3, v = from + (lo - from) * e; $('#q-price').textContent = `${taka(Math.round(v / 500) * 500)} to ${taka(Math.round((v * (hi / lo)) / 500) * 500)}`; if (k < 1 && shown === lo) requestAnimationFrame(f); }; f(t0 + (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches ? 1000 : 0)); if (from !== lo) requestAnimationFrame(f);
  text = `${j.label}, ${st.n} ${j.unit}, ${depth.label.toLowerCase()}`; $('#q-text').textContent = `${text}. ${rights.label}${st.rush ? ', rush' : ''}${st.original ? ', with the framed original' : ''}.`;
  $$('#paper-stack i').forEach((e, i) => e.classList.toggle('on', i < st.depth)); store.set(KEY, st);
}
$('#quote').addEventListener('input', (e) => { const t = e.target; if (t.name === 'job') { st.job = t.value; st.n = job().start; } else if (t.name === 'depth') st.depth = Number(t.value); else if (t.name === 'rights') st.rights = t.value; else if (t.id === 'q-n') st.n = Number(t.value); else if (t.id === 'q-rush') st.rush = t.checked; else if (t.id === 'q-original') st.original = t.checked; calc(); });
$('#quote').addEventListener('submit', (e) => { e.preventDefault(); $('#brief').scrollIntoView({ behavior: 'smooth' }); $('#c-name').focus({ preventScroll: true }); });
calc();
/* the brief folds itself into a plane and leaves */
const plane = () => { if (reduced) return; const r = $('#brief-form').getBoundingClientRect(), e = document.createElement('div'); e.className = 'plane'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<svg viewBox="0 0 200 120"><path fill="#fffdfa" d="M4 66 196 6 84 88z"/><path fill="#cdbdf0" d="M84 88 196 6 74 116z"/><path fill="#ffdc62" d="M84 88 196 6 112 106z"/></svg>'; e.style.left = `${r.left + r.width / 2}px`; e.style.top = `${Math.min(innerHeight * 0.6, r.top + r.height / 2)}px`; document.body.append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(1.7,1.2) rotate(8deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(12deg)', opacity: 1, offset: 0.16 }, { transform: 'translate(-90%,-20%) scale(1) rotate(2deg)', offset: 0.36 }, { transform: 'translate(40%,-160%) scale(.85) rotate(-14deg)', offset: 0.62 }, { transform: `translate(${innerWidth}px,-${innerHeight}px) scale(.3) rotate(-24deg)`, opacity: 1 }], { duration: 1900, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => e.remove(); };
form($('#brief-form'), (d) => plane() || `<h3>Thank you, ${esc(d.name.split(' ')[0])}. Your brief is on my desk.</h3><p>${esc(text)}. I read every brief myself and answer within two working days, with questions. This is a demo form, so nothing was sent.</p>`);
