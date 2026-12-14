import { $, $$, esc, params, clamp, lerp, onFrame, reveal, REDUCE } from './core.js';
import './end.js';
import { FILMS, film, ph, ratioName } from './data.js';
const f = film(params.get('id')) || FILMS[0], i = FILMS.indexOf(f), next = FILMS[(i + 1) % FILMS.length], prev = FILMS[(i + FILMS.length - 1) % FILMS.length];
document.title = `${f.title} (${f.year}) | Mateo Rivas`;
$('meta[name=description]').content = f.logline;
$('link[rel=canonical]').href = `https://mateo-rivas.sifat.codes/film.html?id=${f.id}`;
$('meta[name=theme-color]').content = f.wall;
const NAMES = { sun: 'Sun or sky', hmi: 'HMI', tungsten: 'Tungsten', led: 'LED', practical: 'Light that was there', bounce: 'Bounce', flag: 'Flag, takes light away' };
const COL = { sun: '#f2a516', hmi: '#5b78ff', tungsten: '#ff7a3a', led: '#e0217e', practical: '#ffc95c', bounce: '#fff3f6', flag: '#1b0d1a' };

// Lighting plan seen from above: beams point at the subject, the camera cone matches the focal length
function plan(s, n) {
  const { cam, sub, lights } = s.plan, W = 100, H = 70, a = Math.atan2(sub[1] - cam[1], sub[0] - cam[0]), half = Math.atan(12.4 / s.lens), L = 78;
  const ray = k => `${(cam[0] + Math.cos(a + k * half) * L).toFixed(1)} ${(cam[1] + Math.sin(a + k * half) * L).toFixed(1)}`;
  const beams = lights.filter(l => l[0] !== 'flag').map(([k, x, y], q) => { const b = Math.atan2(sub[1] - y, sub[0] - x), d = Math.hypot(sub[0] - x, sub[1] - y) + 8, w = k === 'bounce' ? .34 : .2;
    return `<path class="beam" style="--q:${q}" fill="${COL[k]}" d="M${x} ${y}L${(x + Math.cos(b - w) * d).toFixed(1)} ${(y + Math.sin(b - w) * d).toFixed(1)}L${(x + Math.cos(b + w) * d).toFixed(1)} ${(y + Math.sin(b + w) * d).toFixed(1)}Z"/>`; }).join('');
  const marks = lights.map(([k, x, y, t]) => { const b = Math.atan2(sub[1] - y, sub[0] - x) * 180 / Math.PI;
    const shape = k === 'sun' ? `<circle r="4"/>${Array.from({ length: 8 }, (_, j) => `<path d="M0 -5.4V-7.2" transform="rotate(${j * 45})" stroke="${COL.sun}" stroke-width="1"/>`).join('')}` : k === 'flag' || k === 'bounce' ? `<rect x="-1" y="-7" width="2" height="14" rx=".6" transform="rotate(${b})"/>` : `<path d="M-4-3.4h5L4-5v10L1 3.4h-5z" transform="rotate(${b})"/>`;
    const ly = y < 12 ? y + 11.5 : y - 9, anc = x < 22 ? 'start' : x > 78 ? 'end' : 'middle', lx = x < 22 ? Math.max(3, x - 5) : x > 78 ? Math.min(97, x + 5) : x;
    return `<g transform="translate(${x} ${y})" fill="${COL[k]}">${shape}</g><text x="${lx}" y="${ly}" text-anchor="${anc}">${esc(t)}</text>`; }).join('');
  return `<svg class="plan" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lighting plan: ${esc(lights.map(l => `${NAMES[l[0]]}, ${l[3]}`).join('; '))}. ${s.lens} millimetre lens."><path class="cone" d="M${cam.join(' ')}L${ray(-1)}L${ray(1)}Z"/>${beams}<circle class="sub" cx="${sub[0]}" cy="${sub[1]}" r="3"/><path class="sub" d="M${sub[0] - 5.4} ${sub[1] + 1}a5.4 3 0 0 1 10.8 0z" transform="rotate(${a * 180 / Math.PI + 90} ${sub[0]} ${sub[1]})"/><g transform="translate(${cam[0]} ${cam[1]}) rotate(${a * 180 / Math.PI})" class="camera"><rect x="-6" y="-3" width="8" height="6" rx="1"/><path d="M2-1.6l3.4-1.2v5.6L2 1.6z"/></g>${marks}</svg>`;
}
const dl = o => Object.entries(o).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
$('#film').innerHTML = `
<section class="f-hero" style="--tl:${f.title.length};--wall:${f.wall};--paint:${f.paint};--slab:${f.slab}">
  <p class="f-title" aria-hidden="true" style="--len:${f.title.length}">${esc(f.title)}</p>
  <div class="f-still" style="--r:${f.ratio};view-transition-name:still-${f.id}"><img src="${ph(f.shots[0].img, 1900, f.ratio, 76)}" alt="Still from ${esc(f.title)}: ${esc(f.shots[0].title)}"></div>
</section>
<section class="wrap f-intro"><div><h1 class="huge">${esc(f.title)}</h1><p class="gloss">${esc(f.gloss)}</p></div>
  <div class="f-story"><p class="lead">${esc(f.logline)}</p>${f.story.map(p => `<p>${esc(p)}</p>`).join('')}<p class="facts"><span>${f.kind}</span><span>${f.year}</span><span>${f.min} min</span><span>${ratioName(f.ratio)}</span></p></div></section>
<section class="shots" aria-labelledby="sh" style="--wall:${f.wall};--paint:${f.paint}"><div class="wrap"><h2 id="sh" class="big">Shot by shot</h2><p class="legend">${[...new Set(f.shots.flatMap(s => s.plan.lights.map(l => l[0])))].map(k => `<span><i style="background:${COL[k]}"></i>${NAMES[k]}</span>`).join('')}</p></div>
  ${f.shots.map((s, n) => `<article class="sb wrap" data-in><figure style="--r:${f.ratio}"><img src="${ph(s.img, 1300, f.ratio, 74)}" alt="${esc(s.title)}" loading="lazy"></figure>
    <div class="sb-side"><h3>${esc(s.title)}</h3><p>${esc(s.note)}</p><dl>${dl({ Lens: s.lens + ' mm', Stop: 'T' + s.stop, Colour: s.kelvin.toLocaleString('en') + ' K', Movement: s.move })}</dl></div>${plan(s, n)}</article>`).join('')}
</section>
<section class="wrap f-data"><div><h2 class="big">Made with</h2><dl>${dl(f.tech)}</dl></div><div><h2 class="big">Made by</h2><dl>${dl(f.credits)}</dl></div><div><h2 class="big">Shown at</h2><ul>${f.laurels.map(l => `<li>${esc(l)}</li>`).join('')}</ul><p class="client">For ${esc(f.client)}</p></div></section>
<nav class="f-next" aria-label="More films" style="--wall:${next.wall};--paint:${next.paint}"><a class="f-prev" href="film.html?id=${prev.id}">Previous: ${esc(prev.title)}</a><a class="f-go" href="film.html?id=${next.id}"><span>Next film</span><b>${esc(next.title)}</b><img src="${ph(next.shots[0].img, 1000, next.ratio)}" alt="" loading="lazy" style="--r:${next.ratio}"></a></nav>`;
reveal($('#film'));
if (!REDUCE) { const h = $('.f-hero'), img = $('.f-still img'), t = $('.f-title'); onFrame(() => { const k = clamp(scrollY / h.offsetHeight); img.style.transform = `scale(${1.12 - k * .12})`; t.style.transform = `translateY(${k * 22}%)`; return false; }); }
