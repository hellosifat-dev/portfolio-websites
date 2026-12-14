import { SEASONS } from './data.js';
import { $, wear } from './core.js';
import { createWeather } from './weather.js';
const air = createWeather($('#air')), sky = $('#sky');
SEASONS.forEach((s, i) => { const l = document.createElement('label'); l.className = 'chip'; l.innerHTML = `<input type="radio" name="sky" value="${s.id}" ${i === 1 ? 'checked' : ''}><span>${s.name}</span>`; sky.appendChild(l); });
const set = (s) => { wear(s); air.set(s.weather); document.body.style.background = s.deep; };
sky.addEventListener('change', (e) => set(SEASONS.find((s) => s.id === e.target.value))); set(SEASONS[1]);
addEventListener('pointermove', (e) => air.pointer(e.clientX, e.clientY));
