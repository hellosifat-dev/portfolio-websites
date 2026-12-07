import { $, esc, fmtDate, params, reduce } from './site.js';
import { notes } from './data.js';
import { noteCard } from './cards.js';

const i = Math.max(0, notes.findIndex(n => n.id === params.get('id')));
const n = notes[i];
const SITE = 'https://mira-sol.sifat.codes/';
document.title = `${n.title}, Mira Sol`;
$('meta[name="description"]').setAttribute('content', n.excerpt);
$('link[rel="canonical"]').setAttribute('href', `${SITE}note.html?id=${n.id}`);
const ld = document.createElement('script'); ld.type = 'application/ld+json';
ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: n.title, datePublished: n.date, author: { '@type': 'Person', name: 'Mira Sol' }, description: n.excerpt });
document.head.appendChild(ld);

$('#crumbTag').textContent = n.tag;
$('#noteTitle').textContent = n.title;
$('#noteMeta').innerHTML = `<span>${fmtDate(n.date)}</span><span>${n.minutes} min read</span><span class="tag">${esc(n.tag)}</span>`;
const body = n.body.map(p => `<p>${esc(p)}</p>`);
body.splice(Math.min(2, body.length), 0, `<blockquote class="pull">${esc(n.pull)}</blockquote>`);
$('#noteBody').innerHTML = body.join('');
const others = notes.filter(x => x.id !== n.id);
const after = [...others.slice(i), ...others.slice(0, i)].slice(0, 3);
$('#related').innerHTML = after.map(x => noteCard(x, 'h3')).join('');

// reading progress: CSS scroll timeline where supported, otherwise rAF
const bar = $('#progress');
if (!CSS.supports('animation-timeline: scroll()')) {
  let t = false;
  const up = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--sp', h > 0 ? (scrollY / h).toFixed(4) : 0); t = false; };
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(up); } }, { passive: true }); up();
}
