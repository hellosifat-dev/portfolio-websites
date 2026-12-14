import { $, $$, esc, store, wireForm, validate, done, toast, REDUCE } from './core.js';
import { slate } from './slate.js';
import './end.js';
import { GRADES } from './looks.js';
import { ph } from './data.js';
const form = $('#brief'), steps = $$('.step', form), dots = $('#dots');
let at = 0; const moods = new Set();
const LEN = ['15 sec', '30 sec', '1 min', '2 min', '4 min', '8 min', '15 min', '25 min', '45 min', '80 min', '100 min'], MIN = [.25, .5, 1, 2, 4, 8, 15, 25, 45, 80, 100];
const KIND = { Commercial: { pace: 1.1, day: 14500, crew: 12, post: 1.5 }, 'Short fiction': { pace: 3, day: 6200, crew: 11, post: 1.2 }, Documentary: { pace: 6, day: 2900, crew: 4, post: 1.5 }, 'Music video': { pace: 3.4, day: 9800, crew: 13, post: 1.1 }, Feature: { pace: 3.1, day: 15500, crew: 29, post: 1.35 } };
$('#moods').innerHTML = ['Warm', 'Dry', 'Funny', 'Slow', 'Nervous', 'Tender', 'Loud', 'Dusty', 'Clean', 'Strange'].map(m => `<button type="button" aria-pressed="false">${m}</button>`).join('');
$('#moods').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const m = b.textContent; if (moods.has(m)) moods.delete(m); else if (moods.size < 3) moods.add(m); else { toast('Three words is the limit. Remove one first.'); return; } b.setAttribute('aria-pressed', moods.has(m)); });
dots.innerHTML = steps.map((s, i) => `<li><button type="button" data-go="${i}">${s.dataset.step}</button></li>`).join('');

const look = store.get('brief-look', null);
$('#look-card').innerHTML = look ? `<div class="lc"><img src="${ph(look.scene, 600, look.ratio)}" alt="" style="--r:${look.ratio};filter:${GRADES[look.grade].css}"><div><h2 class="h3">${esc(look.text)}</h2><p>${look.ratio}:1, tested on “${esc(look.sceneName)}”. It goes out with your brief.</p><a href="look.html">Change it in the look lab</a></div></div>` : `<div class="lc"><div><h2 class="h3">No look attached yet</h2><p>You can build one in the look lab and it will appear here. Skipping it is fine too.</p><a href="look.html">Open the look lab</a></div></div>`;

function go(i, check = true) {
  if (check && i > at) for (let k = at; k < i; k++) if (!validate(steps[k])) { at = k; break; } else at = k + 1; else if (i <= at) at = i;
  steps.forEach((s, k) => { s.hidden = k !== at; });
  $$('button', dots).forEach((b, k) => { b.classList.toggle('past', k < at); k === at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  $('#back').hidden = at === 0; $('#next').hidden = at === steps.length - 1; $('#send').hidden = at !== steps.length - 1;
  if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: 'start' });
  if (!REDUCE) steps[at].animate([{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
const usd = n => '$' + (Math.round(n / 500) * 500).toLocaleString('en');
let shownDays = -1; const board = slate($('.slate'), { rest: -9, onclap: n => { $('#s-take').textContent = n + 1; } });
if (store.get('title', '')) $('#b-title').value = store.get('title', ''); // written on the can, on any page
function estimate() {
  const k = KIND[$('#b-kind').value], m = MIN[$('#b-min').value], loc = +$('#b-loc').value, cast = +$('#b-cast').value, film = $('#b-film').checked, night = $('#b-night').checked, far = $('#b-far').checked;
  const days = Math.max(1, Math.ceil(m / k.pace + (loc - 1) * .34 + cast * .05 + (night ? Math.max(.5, m / k.pace * .2) : 0))), crew = Math.round(k.crew + loc * .25 + cast * .15 + (night ? 2 : 0));
  const parts = { 'Preparation': 2400 + loc * 380 + days * 420, 'Shooting': days * k.day * (night ? 1.12 : 1), 'Film stock and lab': film ? 1900 * days + m * 260 : 0, 'Travel': far ? 4200 + crew * 620 : 0, 'Edit, sound, grade': (3200 + m * 310) * k.post };
  const sum = Object.values(parts).reduce((a, b) => a + b, 0), max = Math.max(...Object.values(parts));
  $('#o-min').textContent = LEN[$('#b-min').value]; $('#o-loc').textContent = loc; $('#o-cast').textContent = cast || 'Nobody';
  $('#s-title').textContent = $('#b-title').value.trim() || 'Untitled'; $('#s-kind').textContent = $('#b-kind').value; $('#s-len').textContent = LEN[$('#b-min').value];
  $('#s-days').textContent = `${days} ${days === 1 ? 'day' : 'days'}`; $('#s-crew').textContent = crew + ' people'; $('#s-price').textContent = `${usd(sum * .9)} to ${usd(sum * 1.15)}`;
  $('#s-bars').innerHTML = Object.entries(parts).filter(p => p[1]).map(([n, v]) => `<li><span>${n}</span><i style="--w:${(v / max).toFixed(3)}"></i><b>${usd(v)}</b></li>`).join('');
  if (days !== shownDays && shownDays !== -1) board.clap(false);
  shownDays = days;
}
form.addEventListener('input', estimate); form.addEventListener('change', estimate);
$('#next').addEventListener('click', () => go(at + 1)); $('#back').addEventListener('click', () => go(at - 1));
dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.go); });
form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input') && at < steps.length - 1) { e.preventDefault(); go(at + 1); } });
// On submit, open the first step that still has a problem
form.addEventListener('submit', e => { const bad = steps.findIndex(s => { s.hidden = false; return !validate(s); }); if (bad >= 0) { e.stopImmediatePropagation(); e.preventDefault(); at = bad; go(bad, false); validate(steps[bad]); } else go(at, false); });
wireForm(form, d => { const n = d.get('b-name').trim().split(' ')[0], t = d.get('b-title').trim(), price = $('#s-price').textContent; done(form, `Got it, ${n}.`, `I will read “${t}” twice and write to ${d.get('b-mail')} within three working days. The treatment follows in six. Your working estimate is ${price}.`); });
go(0, false); estimate();
