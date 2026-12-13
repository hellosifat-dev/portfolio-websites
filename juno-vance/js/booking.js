// Booking: pick a job, answer two or three questions, watch the estimate.
import { $, $$, esc, params, wireForm } from './core.js';
import './sound.js';

const eur = v => '€' + Math.round(v).toLocaleString('en'), FAR = [['Berlin', 0], ['Germany', 220], ['Europe', 480], ['Further', 1400]];
const K = {
  club: { name: 'DJ set', sub: 'Clubs, openings, festivals', q: [['hours', 'How long?', 'range', 1, 8, 3, v => `${v} ${v > 1 ? 'hours' : 'hour'}`], ['far', 'Where?', FAR.map(f => f[0])]], sum: o => [[`Set, ${o.hours} ${o.hours > 1 ? 'hours' : 'hour'}`, 700 + o.hours * 220], ['Travel and bed', FAR[o.far][1]]], note: 'Sound system and lights come from you. I bring the records.' },
  live: { name: 'Live with the disc', sub: 'Fifty minutes, real paint', q: [['size', 'How many people?', ['Up to 150', 'Up to 600', 'More']], ['far', 'Where?', FAR.map(f => f[0])]], sum: o => [['Show', [1900, 2800, 4600][o.size]], ['Camera and paint', 350], ['Travel for two', FAR[o.far][1] * 1.8]], note: 'Needs ninety minutes to set up and a floor that may get dirty.' },
  score: { name: 'Film or game score', sub: 'From a title to a season', q: [['mins', 'How much music?', 'range', 1, 60, 8, v => `${v} ${v > 1 ? 'minutes' : 'minute'}`], ['use', 'Where will it be seen?', ['Festivals', 'Streaming or TV', 'Advertising']], ['rush', 'How soon?', ['Two months or more', 'One month', 'Two weeks']]], sum: o => { const m = o.mins * (o.mins > 20 ? 210 : 260), u = m * [0, .5, 1.6][o.use], r = (m + u) * [0, .15, .35][o.rush]; return [[`Music, ${o.mins} min`, 400 + m], ['Licence', u], ['Short notice', r]]; }, note: 'Two rounds of changes are included. Stems too.' },
  remix: { name: 'Remix', sub: 'You send parts, I send trouble', q: [['vers', 'Versions', ['One', 'One and a dub']], ['rush', 'How soon?', ['Six weeks', 'Three weeks']]], sum: o => [['Remix', 1100], ['Dub version', [0, 300][o.vers]], ['Short notice', [0, 250][o.rush]]], note: 'You hear a sketch first. If you hate it you pay a third.' },
  record: { name: 'Produce my record', sub: 'Singers, bands, loners', q: [['songs', 'How many songs?', 'range', 1, 12, 4, v => `${v} ${v > 1 ? 'songs' : 'song'}`], ['mix', 'Mixing', ['I have somebody', 'You mix it']]], sum: o => [[`Production, ${o.songs} ${o.songs > 1 ? 'songs' : 'song'}`, o.songs * 850], ['Mixing', [0, 260][o.mix] * o.songs]], note: 'Four days of studio time per song, coffee included.' },
};
let kind = K[params.get('kind')] ? params.get('kind') : 'club'; const ans = {};
$('#kinds').innerHTML = Object.entries(K).map(([k, v]) => `<label><input type="radio" name="kind" value="${k}" ${k === kind ? 'checked' : ''}><span><b>${v.name}</b>${v.sub}</span></label>`).join('');
const val = () => ans[kind] ??= Object.fromEntries(K[kind].q.map(q => [q[0], q[2] === 'range' ? q[5] : 0]));
let before = 0, raf = 0;
function price() {
  const l = K[kind].sum(val()).filter(x => x[1]), s = l.reduce((a, x) => a + x[1], 0); $('#lines').innerHTML = l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${eur(b)}</dd></div>`).join(''); $('#quote-note').textContent = K[kind].note;
  cancelAnimationFrame(raf); const a = before, t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 350); before = a + (s - a) * (1 - (1 - k) ** 3); $('#sum').textContent = eur(before); if (k < 1) raf = requestAnimationFrame(f); }; f(t0); raf = requestAnimationFrame(f); $('.quote').classList.remove('hop'); void $('.quote').offsetWidth; $('.quote').classList.add('hop');
}
function opts() {
  const o = val(); $('#opts').innerHTML = K[kind].q.map(([id, label, t, a, b, , say]) => t === 'range' ? `<div class="ask"><label for="q-${id}">${label}</label><output id="o-${id}">${say(o[id])}</output><input type="range" id="q-${id}" data-q="${id}" min="${a}" max="${b}" value="${o[id]}" style="--f:${(o[id] - a) / (b - a)}"></div>` : `<fieldset class="ask"><legend>${label}</legend><div class="chips">${t.map((x, i) => `<button type="button" data-q="${id}" data-i="${i}" aria-pressed="${o[id] === i}">${x}</button>`).join('')}</div></fieldset>`).join(''); price();
}
$('#kinds').addEventListener('change', e => { kind = e.target.value; opts(); });
$('#opts').addEventListener('input', e => { const i = e.target, q = K[kind].q.find(x => x[0] === i.dataset.q); if (!q) return; val()[q[0]] = +i.value; i.style.setProperty('--f', (i.value - q[3]) / (q[4] - q[3])); $('#o-' + q[0]).textContent = q[6](+i.value); price(); });
$('#opts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; val()[b.dataset.q] = +b.dataset.i; $$(`#opts [data-q="${b.dataset.q}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); price(); });
opts();
const form = $('#book');
wireForm(form, d => {
  const who = d.get('name').trim().split(' ')[0], s = K[kind].sum(val()).reduce((a, x) => a + x[1], 0);
  form.innerHTML = `<div class="sent wide" tabindex="-1" role="status"><h2 class="huge">Got it, ${esc(who)}</h2><p class="lead">${esc(K[kind].name)} in ${esc(d.get('place'))}, about ${eur(s)}. I answer within two days, usually at a strange hour, to ${esc(d.get('email'))}.</p><div class="row"><a class="btn" href="machine.html">Make a loop while you wait</a><a class="btn line" href="releases.html">Listen to the records</a></div></div>`;
  form.firstChild.focus({ preventScroll: true }); form.scrollIntoView({ block: 'center' });
});
