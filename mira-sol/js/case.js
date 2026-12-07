import { $, $$, esc, reduce, params, counters, reveal, avatar } from './site.js';
import { projects } from './data.js';
import { Proto, renderStatic } from './proto.js';

const idx = Math.max(0, projects.findIndex(p => p.id === params.get('id')));
const p = projects[idx];
const SITE = 'https://mira-sol.sifat.codes/';

document.title = `${p.name}, case study, Mira Sol`;
$('meta[name="description"]').setAttribute('content', p.summary);
$('link[rel="canonical"]').setAttribute('href', `${SITE}case.html?id=${p.id}`);
const ld = document.createElement('script'); ld.type = 'application/ld+json';
ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: `${p.name} case study`, about: p.summary, dateCreated: String(p.year), creator: { '@type': 'Person', name: 'Mira Sol' }, url: `${SITE}case.html?id=${p.id}` });
document.head.appendChild(ld);

const title = $('#caseTitle');
title.textContent = p.name; title.style.viewTransitionName = `t-${p.id}`;
$('#crumb').textContent = p.name;
$('#caseSum').textContent = p.summary;
$('#caseMeta').innerHTML = [['Client', p.client], ['Role', p.role], ['Team', p.team], ['Duration', p.duration], ['Platform', p.platform.join(', ')], ['Year', p.year]]
  .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');

// ---------- prototype ----------
const stage = $('#stage');
stage.classList.add(`tint-${p.tint}`);
stage.style.viewTransitionName = `v-${p.id}`;
stage.innerHTML = `<div class="ps-dev ${p.device}" aria-hidden="true"></div><p class="sr-only">An interactive prototype of ${esc(p.name)}. Use the screen buttons below to step through it.</p>`;
const proto = new Proto($('.ps-dev', stage), p, { autoplay: !reduce, specs: false });
setTimeout(() => {
  const s = stage.getBoundingClientRect(), d = $('.ps-dev', stage).getBoundingClientRect();
  if (p.flow.some(f => f.spec) && s.right - d.right > 260) { proto.o.specs = true; proto.drawSpecs(proto.i); }
}, 600);
const steps = $('#steps'), live = $('#stepLive'), play = $('#play');
steps.innerHTML = p.flow.map((f, i) => `<li><button type="button" data-i="${i}"><span class="n">${i + 1}</span>${esc(f.label)}</button></li>`).join('');
$('#flowNote').textContent = p.flowNote;
const PLAY = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 4.5v11l9-5.5z"/></svg>';
const PAUSE = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="3.2" height="12" rx="1"/><rect x="11.8" y="4" width="3.2" height="12" rx="1"/></svg>';
let lastI = -1;
proto.on((i, playing) => {
  $$('button', steps).forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  play.innerHTML = playing ? PAUSE : PLAY;
  play.setAttribute('aria-label', playing ? 'Pause prototype' : 'Play prototype');
  play.setAttribute('aria-pressed', String(playing));
  if (i !== lastI) { live.textContent = `Screen ${i + 1} of ${p.flow.length}: ${p.flow[i].label}`; lastI = i; }
});
proto.emit();
const goManual = i => { proto.pause(); proto.go((i + proto.n) % proto.n, { manual: true }); };
steps.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goManual(+b.dataset.i); });
$('#prev').addEventListener('click', () => goManual(proto.i - 1));
$('#next').addEventListener('click', () => goManual(proto.i + 1));
play.addEventListener('click', () => { proto.o.force = true; proto.toggle(); });

// ---------- results ----------
$('#metrics').innerHTML = p.metrics.map(m => `<div class="metric"><b>${m.prefix || ''}<span data-count="${m.value}" data-dec="${m.decimals || 0}">${m.value}</span>${m.suffix || ''}</b><span>${esc(m.label)}</span></div>`).join('');
$('#problem').innerHTML = p.problem.map(t => `<p>${esc(t)}</p>`).join('');
$('#approach').innerHTML = p.approach.map(t => `<p>${esc(t)}</p>`).join('');
$('#decisions').innerHTML = p.decisions.map(d => `<div class="decision"><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></div>`).join('');

// ---------- before / after ----------
const ba = $('#ba');
ba.innerHTML = `<div class="ba-side ba-before"><div class="ps-dev ${p.device}"></div><span class="ba-lbl">Before</span></div><div class="ba-side ba-after tint-${p.tint}"><div class="ps-dev ${p.device}"></div><span class="ba-lbl">After</span></div><input type="range" min="0" max="100" value="50" aria-label="Compare before and after: slide to reveal more of the new design"><span class="ba-handle" aria-hidden="true"></span>`;
$('.ba-before .ps-dev', ba).appendChild(renderStatic(p, p.flow[0].screen, { before: true }));
$('.ba-after .ps-dev', ba).appendChild(renderStatic(p, p.flow[0].screen));
const range = $('input', ba);
const setX = v => ba.style.setProperty('--x', v + '%');
range.addEventListener('input', () => { setX(range.value); hinted = true; });
let hinted = false;
if (!reduce && 'IntersectionObserver' in window) {
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting || hinted) return; o.disconnect();
    const kf = [50, 34, 64, 50]; const t0 = performance.now(); const dur = 1800;
    const f = now => { if (hinted) return; const t = Math.min(1, (now - t0) / dur); const seg = t * 3, k = Math.min(2, Math.floor(seg)), u = seg - k, e2 = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; const v = kf[k] + (kf[k + 1] - kf[k]) * e2; setX(v); range.value = Math.round(v); if (t < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }), { threshold: .5 }).observe(ba);
}

// ---------- flow strip ----------
const strip = $('#flowstrip');
p.flow.forEach((f, i) => {
  const fig = document.createElement('figure');
  fig.innerHTML = `<button type="button" aria-label="Show screen ${i + 1}, ${esc(f.label)}, in the prototype"><div class="fs-dev ${p.device}" aria-hidden="true"></div></button><figcaption><span class="n">${i + 1}</span>${esc(f.label)}</figcaption>`;
  $('.fs-dev', fig).appendChild(renderStatic(p, f.screen));
  $('button', fig).addEventListener('click', () => { goManual(i); stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); });
  strip.appendChild(fig);
});

// ---------- details, quote, pager ----------
$('#specs').innerHTML = `<tbody>${[['Client', p.client], ['My role', p.role], ['Team', p.team], ['Duration', p.duration], ['Deliverables', p.deliverables.join(', ')], ['Tools', p.tools]].map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody>`;
const q = p.quote;
$('#cquote').innerHTML = `<blockquote>${esc(q.text)}</blockquote><figcaption class="who">${avatar(q)}<div><b>${esc(q.name)}</b><span>${esc(q.role)}</span></div></figcaption>`;
const prev = projects[(idx - 1 + projects.length) % projects.length], next = projects[(idx + 1) % projects.length];
$('#pager').innerHTML = `<a href="case.html?id=${prev.id}"><small>Previous project</small><b>${esc(prev.name)}</b></a><a href="case.html?id=${next.id}"><small>Next project</small><b>${esc(next.name)}</b></a>`;

counters($('#metrics')); reveal(document.querySelector('main'));
