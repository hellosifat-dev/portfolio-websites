import { SEASONS, JOBS, taka } from './data.js';
import { $, qs, wear, eyeStrip, wireForm } from './core.js';
let job = JOBS.find((j) => j.id === qs.get('job')) || JOBS[0], season = SEASONS[2];
const jobs = $('#jobs'); JOBS.forEach((j) => { const l = document.createElement('label'); l.className = 'chip'; l.innerHTML = `<input type="radio" name="job" value="${j.id}" ${j === job ? 'checked' : ''}><span>${j.label}</span>`; jobs.appendChild(l); });
const picks = $('#picks'); SEASONS.forEach((s) => { const l = document.createElement('label'); l.className = 'pick'; l.innerHTML = `<input type="radio" name="season" value="${s.id}" ${s === season ? 'checked' : ''}><i></i><span>${s.name}</span>`; picks.appendChild(l); eyeStrip($('i', l), s, 1.1); });
const rush = $('#rush'), figs = $('#figs'); rush.value = qs.get('rush') || 0;
const RUSH = [['No hurry', 1, 1], ['Within the month', 1.25, .7], ['It was due yesterday', 1.6, .45]], NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'A crowd'];
const cal = $('#cal'); let refit = eyeStrip($('#tstrip'), season, 1.2);
function addWorkdays(d, n) { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() !== 5) n--; } return x; }
function calc() { job = JOBS.find((j) => j.id === $('input[name=job]:checked').value); season = SEASONS.find((s) => s.id === $('input[name=season]:checked').value); wear(season);
  const r = RUSH[+rush.value], f = +figs.value; $('#rushout').textContent = r[0]; $('#figsout').textContent = NUM[f - 1];
  const price = job.base * r[1] * (1 + (f - 1) * .18), days = Math.max(4, Math.round(job.days * r[2] * (1 + (f - 1) * .1))), ready = addWorkdays(new Date(), days);
  $('#tjob').textContent = `${job.label}, in the mood of ${season.name}`; $('#tprice').textContent = taka(price); $('#tdays').textContent = days;
  $('#tdate').textContent = ready.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const t = $('#tstrip'); t.style.backgroundImage = `url(${season.img})`; refit = eyeStrip(t, season, 1.2);
  cal.innerHTML = ''; const n = Math.min(days, 70); for (let k = 0; k < 70; k++) { const c = document.createElement('i'); if (k < n) { c.className = 'on'; c.style.animationDelay = k * 9 + 'ms'; } if (k === n - 1) c.className = 'on last'; cal.appendChild(c); }
  const tk = $('#ticket'); tk.classList.remove('stamp'); void tk.offsetWidth; tk.classList.add('stamp'); }
$('.briefform').addEventListener('change', calc); $('.briefform').addEventListener('input', (e) => { if (e.target.type === 'range') calc(); }); calc();
wireForm($('.briefform'), (fd) => { const t = $('#thanks'); t.textContent = `Thank you, ${fd.get('name').split(' ')[0]}. I read every brief myself and will write to ${fd.get('email')} within two working days. The estimate stands at ${$('#tprice').textContent}.`; t.classList.add('on'); t.focus(); });
